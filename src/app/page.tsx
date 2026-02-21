"use client";

import { useState, useEffect, useCallback } from "react";
import { Quiz, Question } from "@/lib/types";
import { getQuizzes, addQuiz, deleteQuiz, saveResult } from "@/lib/storage";

type View = "list" | "create" | "play" | "result";

export default function Home() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [view, setView] = useState<View>("list");
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [score, setScore] = useState(0);

  // Create form
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [questions, setQuestions] = useState<{ text: string; options: string[]; correctIndex: number; explanation: string }[]>([
    { text: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" },
  ]);

  const refresh = useCallback(() => setQuizzes(getQuizzes()), []);
  useEffect(() => { refresh(); }, [refresh]);

  const addQuestion = () => setQuestions([...questions, { text: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" }]);

  const updateQuestion = (idx: number, field: string, value: any) => {
    const newQ = [...questions];
    (newQ[idx] as any)[field] = value;
    setQuestions(newQ);
  };

  const updateOption = (qIdx: number, oIdx: number, value: string) => {
    const newQ = [...questions];
    newQ[qIdx].options[oIdx] = value;
    setQuestions(newQ);
  };

  const handleCreate = () => {
    if (!title.trim() || questions.length === 0) return;
    addQuiz({
      title: title.trim(),
      description: desc.trim(),
      questions: questions.filter((q) => q.text.trim()).map((q) => ({
        id: crypto.randomUUID(),
        text: q.text,
        type: "multiple_choice" as const,
        options: q.options.filter(Boolean),
        correctIndex: q.correctIndex,
        explanation: q.explanation || undefined,
      })),
    });
    setTitle(""); setDesc("");
    setQuestions([{ text: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" }]);
    setView("list");
    refresh();
  };

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentQ(0);
    setAnswers([]);
    setScore(0);
    setView("play");
  };

  const answerQuestion = (optionIdx: number) => {
    if (!activeQuiz) return;
    const newAnswers = [...answers, optionIdx];
    setAnswers(newAnswers);
    const correct = activeQuiz.questions[currentQ].correctIndex === optionIdx;
    const newScore = score + (correct ? 1 : 0);
    setScore(newScore);

    if (currentQ < activeQuiz.questions.length - 1) {
      setTimeout(() => setCurrentQ(currentQ + 1), 800);
    } else {
      const total = activeQuiz.questions.length;
      saveResult({
        quizId: activeQuiz.id,
        score: newScore,
        total,
        percentage: Math.round((newScore / total) * 100),
        answers: newAnswers,
        completedAt: new Date().toISOString(),
      });
      refresh();
      setTimeout(() => setView("result"), 800);
    }
  };

  // LIST VIEW
  if (view === "list") {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Quiz Maker</h1>
              <p className="text-gray-500">{quizzes.length} quizzes</p>
            </div>
            <button onClick={() => setView("create")} className="px-4 py-2 bg-blue-600 text-white rounded-lg">+ New Quiz</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quizzes.map((q) => (
              <div key={q.id} className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow">
                <h3 className="font-bold text-lg mb-1">{q.title}</h3>
                <p className="text-sm text-gray-500 mb-3">{q.description || `${q.questions.length} questions`}</p>
                <div className="flex justify-between items-center">
                  <div className="text-xs text-gray-400">
                    {q.plays} plays {q.avgScore > 0 && `| Avg: ${q.avgScore.toFixed(0)}%`}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startQuiz(q)} className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg">Play</button>
                    <button onClick={() => { deleteQuiz(q.id); refresh(); }} className="text-xs text-red-500 px-2">✕</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {quizzes.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <p className="text-6xl mb-4">🧠</p>
              <p>No quizzes yet. Create your first one!</p>
            </div>
          )}
        </div>
      </main>
    );
  }

  // CREATE VIEW
  if (view === "create") {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Create Quiz</h1>
            <button onClick={() => setView("list")} className="text-sm text-gray-500">← Back</button>
          </div>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quiz title *"
            className="w-full rounded-lg border px-4 py-3 text-lg dark:bg-gray-800" />
          <input type="text" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description"
            className="w-full rounded-lg border px-4 py-2 dark:bg-gray-800" />

          {questions.map((q, qi) => (
            <div key={qi} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm font-semibold text-gray-500">Question {qi + 1}</span>
                {questions.length > 1 && (
                  <button onClick={() => setQuestions(questions.filter((_, i) => i !== qi))} className="text-xs text-red-500">Remove</button>
                )}
              </div>
              <input type="text" value={q.text} onChange={(e) => updateQuestion(qi, "text", e.target.value)}
                placeholder="Question text" className="w-full rounded border px-3 py-2 dark:bg-gray-800" />
              {q.options.map((opt, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  <input type="radio" name={`correct-${qi}`} checked={q.correctIndex === oi}
                    onChange={() => updateQuestion(qi, "correctIndex", oi)} />
                  <input type="text" value={opt} onChange={(e) => updateOption(qi, oi, e.target.value)}
                    placeholder={`Option ${oi + 1}`} className="flex-1 rounded border px-3 py-1.5 text-sm dark:bg-gray-800" />
                </div>
              ))}
              <input type="text" value={q.explanation} onChange={(e) => updateQuestion(qi, "explanation", e.target.value)}
                placeholder="Explanation (shown after answer)" className="w-full rounded border px-3 py-1.5 text-sm dark:bg-gray-800" />
            </div>
          ))}

          <button onClick={addQuestion} className="w-full py-2 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl text-gray-400 hover:text-gray-600">
            + Add Question
          </button>
          <button onClick={handleCreate} className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold">
            Create Quiz
          </button>
        </div>
      </main>
    );
  }

  // PLAY VIEW
  if (view === "play" && activeQuiz) {
    const q = activeQuiz.questions[currentQ];
    const answered = answers.length > currentQ;
    const selectedIdx = answered ? answers[currentQ] : -1;

    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-xl w-full space-y-6">
          <div className="flex justify-between text-sm text-gray-500">
            <span>{activeQuiz.title}</span>
            <span>{currentQ + 1} / {activeQuiz.questions.length}</span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 transition-all" style={{ width: `${((currentQ + 1) / activeQuiz.questions.length) * 100}%` }} />
          </div>
          <h2 className="text-2xl font-bold">{q.text}</h2>
          <div className="space-y-3">
            {q.options.map((opt, i) => {
              let bg = "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-blue-500";
              if (answered) {
                if (i === q.correctIndex) bg = "bg-green-50 dark:bg-green-900/20 border-green-500";
                else if (i === selectedIdx) bg = "bg-red-50 dark:bg-red-900/20 border-red-500";
              }
              return (
                <button key={i} onClick={() => !answered && answerQuestion(i)} disabled={answered}
                  className={`w-full text-left p-4 rounded-xl border ${bg} transition-all`}>
                  <span className="font-medium">{opt}</span>
                </button>
              );
            })}
          </div>
          {answered && q.explanation && (
            <p className="text-sm text-gray-500 bg-gray-100 dark:bg-gray-800 rounded-xl p-3">{q.explanation}</p>
          )}
        </div>
      </main>
    );
  }

  // RESULT VIEW
  if (view === "result" && activeQuiz) {
    const total = activeQuiz.questions.length;
    const pct = Math.round((score / total) * 100);
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-6 bg-white dark:bg-gray-900 rounded-2xl p-8 border border-gray-200 dark:border-gray-800">
          <p className="text-6xl">{pct >= 80 ? "🏆" : pct >= 50 ? "👍" : "📚"}</p>
          <h2 className="text-3xl font-bold">{pct}%</h2>
          <p className="text-gray-500">{score} / {total} correct</p>
          <p className="text-lg font-medium">
            {pct >= 80 ? "Excellent!" : pct >= 50 ? "Good job!" : "Keep learning!"}
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => startQuiz(activeQuiz)} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Try Again</button>
            <button onClick={() => setView("list")} className="px-4 py-2 border rounded-lg">Back to Quizzes</button>
          </div>
        </div>
      </main>
    );
  }

  return null;
}
