"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase"; // Import kết nối Supabase

// Định nghĩa kiểu dữ liệu cho câu hỏi
type Question = {
  id: number;
  content: string;
  options: string[];
  correct_answer: string;
  topic: string;
};

export default function QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  // Lấy dữ liệu từ Supabase khi trang vừa tải
  useEffect(() => {
    async function fetchQuestions() {
      const { data, error } = await supabase.from("questions").select("*");
      
      if (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      } else {
        setQuestions(data || []);
      }
      setIsLoading(false);
    }
    fetchQuestions();
  }, []);

  const handleAnswerClick = (option: string) => {
    setSelectedAnswer(option);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === questions[currentQuestion].correct_answer) {
      setScore(score + 1);
    }

    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      setShowResult(true);
    }
  };

  // Hiển thị màn hình chờ khi đang tải dữ liệu
  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-blue-50">
        <p className="text-xl font-bold text-blue-600">Đang tải câu hỏi...</p>
      </main>
    );
  }

  // Hiển thị nếu Database chưa có câu hỏi nào
  if (questions.length === 0) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-blue-50">
        <p className="text-xl text-gray-700">Chưa có câu hỏi nào trong hệ thống.</p>
        <Link href="/" className="mt-4 text-blue-600 underline">Về trang chủ</Link>
      </main>
    );
  }

  if (showResult) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-blue-50">
        <div className="bg-white p-10 rounded-xl shadow-lg text-center">
          <h1 className="text-4xl font-bold text-blue-600 mb-4">Hoàn Thành!</h1>
          <p className="text-2xl text-gray-700 mb-8">
            Điểm của bạn: <span className="font-bold text-green-600">{score}</span> / {questions.length}
          </p>
          <Link href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
            Về Trang Chủ
          </Link>
        </div>
      </main>
    );
  }

  const question = questions[currentQuestion];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-blue-50 p-6">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-2xl">
        <div className="mb-6 flex justify-between items-center text-sm text-gray-500 font-semibold">
          <span>Câu hỏi {currentQuestion + 1} / {questions.length}</span>
          <span>Điểm: {score}</span>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-6">{question.content}</h2>

        <div className="flex flex-col gap-3 mb-8">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerClick(option)}
              className={`p-4 rounded-lg border-2 text-left transition font-medium ${
                selectedAnswer === option
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <button
          onClick={handleNextQuestion}
          disabled={!selectedAnswer}
          className={`w-full py-3 rounded-lg font-bold text-white transition ${
            selectedAnswer ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          {currentQuestion + 1 === questions.length ? "Nộp Bài" : "Câu Tiếp Theo"}
        </button>
      </div>
    </main>
  );
}