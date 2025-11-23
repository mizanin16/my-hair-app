// Все шаги мастера
export type Step =
  | "region"
  | "regionStats"
  | "instructions"
  | "labs"
  | "labWaiting"
  | "questionnaire"
  | "results"
  | "recommendations";

// Идентификатор региона
export type RegionId = "ru_siberia" | "ru_moscow" | "eu_central" | "us_east";

// Описание региона
export interface Region {
  id: RegionId;
  country: string;
  name: string;
  exampleCity: string;
}

// Лаборатория
export interface Lab {
  id: string;
  name: string;
  city: string;
  regionId: RegionId;
  turnaround: string;
}

// Список микроэлементов
export const ELEMENT_KEYS = [
  "Ca",
  "Mg",
  "Zn",
  "Fe",
  "Cu",
  "Se",
  "I",
  "Na",
  "K",
] as const;

export type ElementKey = (typeof ELEMENT_KEYS)[number];

export type ElementStatus = "low" | "normal" | "high";

// Правило анкеты
export interface QuestionnaireRule {
  questionId: string;
  optionId: string;
  delta: number;
}

// Модель микроэлемента
export interface ElementModel {
  displayName: string;
  base: number;
  regionAdjust: Partial<Record<RegionId, number>>;
  questionnaireRules: QuestionnaireRule[];
  thresholds: {
    low: number;
    high: number;
  };
}

// Вопрос анкеты
export interface QuestionOption {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  text: string;
  group: string;
  options: QuestionOption[];
}

// Рекомендации по элементам
export interface ElementRecommendations {
  addFoods?: string[];
  limitFoods?: string[];
  lifestyle?: string[];
}

// Статистика региона
export interface RegionElementCounts {
  low: number;
  normal: number;
  high: number;
}

export type RegionAggregates = Record<
  RegionId,
  Record<ElementKey, RegionElementCounts>
>;

// Результат анализа
export interface AnalysisResult {
  scores: Record<ElementKey, number>;
  statuses: Record<ElementKey, ElementStatus>;
  interpretations: Record<ElementKey, string>;
}

// Гео
export interface UserLocation {
  country?: string;
  regionName?: string;
  city?: string;
  lat?: number;
  lon?: number;
}

export interface CitySuggestion {
  city: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
}
