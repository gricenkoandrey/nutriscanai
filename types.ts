export type AnalysisMode = 'FOOD' | 'BODY';

export interface FoodData {
  type: 'FOOD';
  dishName: string;
  calories: number;
  macros: {
    protein: number;
    fat: number;
    carbs: number;
  };
  ingredients: string[];
  summary: string;
}

export interface BodyData {
  type: 'BODY';
  bodyType: string; // e.g., Ectomorph, Mesomorph
  estimatedBodyFat: string; // Range or textual description
  muscleMass: string; // Low, Medium, High
  recommendations: string[];
  summary: string;
}

export type AnalysisResultData = FoodData | BodyData;

export interface HistoryItem {
  id: string;
  timestamp: number;
  mode: AnalysisMode;
  data: AnalysisResultData;
  feedback?: 'positive' | 'negative';
  imagePreview?: string; // Base64 thumbnail string
}

export interface WeightLog {
  date: string; // ISO Date string YYYY-MM-DD
  weight: number;
}

export type UserGoal = 'LOSE' | 'MAINTAIN' | 'GAIN';

export enum AppState {
  SPLASH = 'SPLASH', // Initial loading animation
  ONBOARDING = 'ONBOARDING', // Start screen with instructions
  AUTH = 'AUTH',
  IDLE = 'IDLE',
  DETECTING_MODE = 'DETECTING_MODE',
  CROP = 'CROP',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR',
  HISTORY = 'HISTORY',
  STATS = 'STATS',
  ADMIN = 'ADMIN',
  LEADERBOARD = 'LEADERBOARD'
}