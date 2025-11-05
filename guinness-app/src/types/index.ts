export type RootStackParamList = {
  Home: undefined;
  Camera: undefined;
  Results: { score: number; imageUri: string; analysis: string };
};

export interface GuinnessScore {
  score: number;
  analysis: string;
  timestamp: Date;
  imageUri: string;
}

export interface AnalysisResult {
  score: number;
  analysis: string;
  splitAccuracy: number;
  foamQuality: number;
  positioning: number;
}
