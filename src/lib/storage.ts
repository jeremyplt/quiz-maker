import { Quiz, QuizResult } from "./types";

const QUIZZES_KEY = "quizzes";
const RESULTS_KEY = "quiz_results";

export function getQuizzes(): Quiz[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(QUIZZES_KEY) || "[]");
}

export function saveQuizzes(quizzes: Quiz[]) {
  localStorage.setItem(QUIZZES_KEY, JSON.stringify(quizzes));
}

export function addQuiz(quiz: Omit<Quiz, "id" | "createdAt" | "plays" | "avgScore">): Quiz {
  const quizzes = getQuizzes();
  const newQuiz: Quiz = { ...quiz, id: crypto.randomUUID(), createdAt: new Date().toISOString(), plays: 0, avgScore: 0 };
  quizzes.push(newQuiz);
  saveQuizzes(quizzes);
  return newQuiz;
}

export function deleteQuiz(id: string) {
  saveQuizzes(getQuizzes().filter((q) => q.id !== id));
}

export function getResults(): QuizResult[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(RESULTS_KEY) || "[]");
}

export function saveResult(result: QuizResult) {
  const results = getResults();
  results.push(result);
  localStorage.setItem(RESULTS_KEY, JSON.stringify(results));

  // Update quiz stats
  const quizzes = getQuizzes();
  const quiz = quizzes.find((q) => q.id === result.quizId);
  if (quiz) {
    const quizResults = results.filter((r) => r.quizId === quiz.id);
    quiz.plays = quizResults.length;
    quiz.avgScore = quizResults.reduce((s, r) => s + r.percentage, 0) / quizResults.length;
    saveQuizzes(quizzes);
  }
}
