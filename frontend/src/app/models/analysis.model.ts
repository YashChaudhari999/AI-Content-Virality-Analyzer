export interface AnalysisBreakdown {
  hook: number;
  engagement: number;
  visual: number;
  trend: number;
}

export interface AnalysisResult {
  score: number;
  breakdown: AnalysisBreakdown;
  feedback: string[];
  captions: string[];
  hashtags: string[];
}
