import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResultData, AnalysisMode } from "../types";

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const FOOD_PROMPT = `
  Ты эксперт по питанию. Проанализируй изображение.
  1. Сначала проверь, является ли это изображением еды или напитка.
  2. Если НЕТ (это человек, животное, предмет, пейзаж и т.д.), установи поле 'isValidFood' в false.
  3. Если ДА, установи 'isValidFood' в true и заполни остальные поля: название, калории, БЖУ, ингредиенты.
  Отвечай на русском языке.
`;

const BODY_PROMPT = `
  Ты фитнес-тренер и эксперт по физиологии. Проанализируй изображение.
  1. Сначала проверь, изображен ли на фото человек (селфи в зеркале, фото торса, полный рост, спортивная форма, вид сверху на ноги/живот).
  2. Если это явно НЕ человек и не относится к оценке формы (например, еда, пейзаж, текст, автомобиль), установи поле 'isValidBody' в false.
  3. Если человек обнаружен (даже частично, если видна фигура или ее часть), установи 'isValidBody' в true.
  4. Проведи визуальный анализ телосложения (соматотип), примерный процент жира, мышечную массу и дай рекомендации по тренировкам.
  Отвечай на русском языке. Будь тактичен и профессионален.
`;

const DETECTION_PROMPT = `
  Classify this image. 
  Is it primarily:
  1. FOOD (a dish, meal, drink, fruit, vegetable, ingredients)? 
  2. BODY (a person, selfie, fitness check, body shape)?
  
  Return strictly JSON: { "mode": "FOOD" | "BODY" }.
  If unsure, default to "FOOD".
`;

export const detectImageMode = async (
  base64Image: string,
  mimeType: string,
  apiKey?: string | null
): Promise<AnalysisMode> => {
  const activeKey = apiKey || process.env.API_KEY;
  if (!activeKey) throw new Error("API Key required");

  const ai = new GoogleGenAI({ apiKey: activeKey });
  const modelId = 'gemini-3-flash-preview';

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: base64Image } },
          { text: DETECTION_PROMPT }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mode: { type: Type.STRING, enum: ["FOOD", "BODY"] }
          },
          required: ["mode"]
        }
      }
    });

    const json = JSON.parse(response.text || '{}');
    return (json.mode as AnalysisMode) || 'FOOD';
  } catch (error) {
    console.warn("Auto-detection failed, defaulting to FOOD", error);
    return 'FOOD';
  }
};

export const analyzeImage = async (
  base64Image: string, 
  mimeType: string, 
  mode: AnalysisMode,
  apiKey?: string | null
): Promise<AnalysisResultData> => {
  
  const activeKey = apiKey || process.env.API_KEY;
  if (!activeKey) throw new Error("API Key required");

  const ai = new GoogleGenAI({ apiKey: activeKey });
  const modelId = 'gemini-3-flash-preview'; // Good balance of speed and reasoning

  try {
    let schema: Schema;
    let prompt: string;

    if (mode === 'FOOD') {
      prompt = FOOD_PROMPT;
      schema = {
        type: Type.OBJECT,
        properties: {
          isValidFood: { type: Type.BOOLEAN, description: "True только если это еда или напиток" },
          dishName: { type: Type.STRING, description: "Название блюда" },
          calories: { type: Type.NUMBER, description: "Калории (число)" },
          macros: {
            type: Type.OBJECT,
            properties: {
              protein: { type: Type.NUMBER },
              fat: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER }
            }
          },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          summary: { type: Type.STRING }
        },
        required: ["isValidFood"]
      };
    } else {
      prompt = BODY_PROMPT;
      schema = {
        type: Type.OBJECT,
        properties: {
          isValidBody: { type: Type.BOOLEAN, description: "True только если это фигура человека" },
          bodyType: { type: Type.STRING, description: "Соматотип (Эктоморф, Мезоморф, Эндоморф)" },
          estimatedBodyFat: { type: Type.STRING, description: "Примерный % жира (диапазон)" },
          muscleMass: { type: Type.STRING, description: "Оценка мышечной массы (Низкая, Средняя, Высокая)" },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-4 совета по тренировкам" },
          summary: { type: Type.STRING, description: "Общее заключение" }
        },
        required: ["isValidBody"]
      };
    }

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");
    
    const json = JSON.parse(text);

    // Validation Check
    if (mode === 'FOOD') {
      if (!json.isValidFood) {
        throw new Error("NOT_FOOD_DETECTED");
      }
      return {
        type: 'FOOD',
        dishName: json.dishName || "Неизвестное блюдо",
        calories: json.calories || 0,
        macros: json.macros || { protein: 0, fat: 0, carbs: 0 },
        ingredients: json.ingredients || [],
        summary: json.summary || ""
      };
    } else {
      if (!json.isValidBody) {
        throw new Error("NOT_BODY_DETECTED");
      }
      return {
        type: 'BODY',
        bodyType: json.bodyType || "Не определен",
        estimatedBodyFat: json.estimatedBodyFat || "-",
        muscleMass: json.muscleMass || "-",
        recommendations: json.recommendations || [],
        summary: json.summary || ""
      };
    }

  } catch (error: any) {
    console.error("Analysis failed:", error);
    if (error.message.includes("403") || error.message.includes("API key")) {
        throw new Error("INVALID_API_KEY");
    }
    throw error;
  }
};