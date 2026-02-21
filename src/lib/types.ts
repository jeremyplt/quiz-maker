export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: string;
  plays: number;
  avgScore: number;
}

export interface Question {
  id: string;
  text: string;
  type: "multiple_choice" | "true_false";
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface QuizResult {
  quizId: string;
  score: number;
  total: number;
  percentage: number;
  answers: number[];
  completedAt: string;
}
