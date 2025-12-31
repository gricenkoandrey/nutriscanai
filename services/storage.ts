import { HistoryItem, WeightLog, UserGoal, BodyData } from '../types';

const HISTORY_KEY = 'nutriscan_history_v2';
const WEIGHT_KEY = 'nutriscan_weight_logs';
const GOAL_KEY = 'nutriscan_user_goal';
const HEIGHT_KEY = 'nutriscan_user_height'; // New key
const API_KEY_STORAGE = 'gemini_user_api_key';

export const saveApiKey = (key: string): void => {
  localStorage.setItem(API_KEY_STORAGE, key);
};

export const getApiKey = (): string | null => {
  return localStorage.getItem(API_KEY_STORAGE);
};

export const removeApiKey = (): void => {
  localStorage.removeItem(API_KEY_STORAGE);
};

export const saveHistoryItem = (item: HistoryItem): void => {
  try {
    const existingHistory = getHistoryItems();
    const updatedHistory = [item, ...existingHistory].slice(0, 50);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Failed to save history:', error);
  }
};

export const updateHistoryFeedback = (id: string, feedback: 'positive' | 'negative'): void => {
  try {
    const items = getHistoryItems();
    const index = items.findIndex(item => item.id === id);
    if (index !== -1) {
      items[index].feedback = feedback;
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    }
  } catch (error) {
    console.error('Failed to update feedback:', error);
  }
};

export const getHistoryItems = (): HistoryItem[] => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error('Failed to read history:', error);
    return [];
  }
};

// Helper to get latest body scan
export const getLatestBodyScan = (): BodyData | null => {
    const items = getHistoryItems();
    const bodyItem = items.find(i => i.mode === 'BODY');
    return bodyItem ? (bodyItem.data as BodyData) : null;
};

export const clearHistory = (): void => {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Failed to clear history:', error);
  }
};

// --- Weight Logic ---

export const getWeightLogs = (): WeightLog[] => {
  try {
    const raw = localStorage.getItem(WEIGHT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    return [];
  }
};

export const getLatestWeight = (): number => {
    const logs = getWeightLogs();
    if (logs.length === 0) return 75; // Default fallback
    // Sort by date descending
    const sorted = logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return sorted[0].weight;
};

export const saveWeightLog = (weight: number, dateOverride?: string): void => {
  try {
    const logs = getWeightLogs();
    const dateStr = dateOverride || new Date().toISOString().split('T')[0];
    
    // Remove existing entry for this date if exists
    const filtered = logs.filter(l => l.date !== dateStr);
    
    // Add new log and sort
    const newLogs = [...filtered, { date: dateStr, weight }].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    localStorage.setItem(WEIGHT_KEY, JSON.stringify(newLogs));
  } catch (error) {
    console.error('Failed to save weight:', error);
  }
};

// --- User Physics (Goal & Height) ---

export const getUserGoal = (): UserGoal => {
    return (localStorage.getItem(GOAL_KEY) as UserGoal) || 'MAINTAIN';
};

export const saveUserGoal = (goal: UserGoal): void => {
    localStorage.setItem(GOAL_KEY, goal);
};

export const getUserHeight = (): number => {
    const h = localStorage.getItem(HEIGHT_KEY);
    return h ? parseInt(h) : 175; // Default 175cm
};

export const saveUserHeight = (height: number): void => {
    localStorage.setItem(HEIGHT_KEY, height.toString());
};