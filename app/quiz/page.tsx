"use client"; // Bắt buộc phải có dòng này để dùng được các nút bấm

import { useState } from "react";
import Link from "next/link";
import { mockQuestions } from "@/data/questions";

export default function QuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const handleAnswerClick = (option: string) => {
    setSelectedAnswer(option);
  };

  const handleNextQuestion = () => {
    // 1. Kiểm tra đúng sai và cộng điểm
    if (selectedAnswer === mockQuestions[currentQuestion].correctAnswer) {
      setScore(score + 1);
    }

    // 2. Chuyển câu tiếp theo hoặc kết thúc
    if (currentQuestion + 1 < mockQuestions.length) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null); // Reset lựa chọn cho câu mới
    } else {
      setShowResult(true);
    }
  };

  // Màn hình kết quả
  if (showResult) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-blue-50">
        <div className="bg-white p-10 rounded-xl shadow-lg text-center">
          <h1 className="text-4xl font-bold text-blue-600 mb-4">Hoàn Thành!</h1>
          <p className="text-2xl text-gray-700 mb-8">
            Điểm của bạn: <span className="font-bold text-green-600">{score}</span> / {mockQuestions.length}
          </p>
          <Link href="/" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
            Về Trang Chủ
          </Link>
        </div>
      </main>
    );
  }

  // Màn hình làm bài
  const question = mockQuestions[currentQuestion];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-blue-50 p-6">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-2xl">
        {/* Thanh tiến độ */}
        <div className="mb-6 flex justify-between items-center text-sm text-gray-500 font-semibold">
          <span>Câu hỏi {currentQuestion + 1} / {mockQuestions.length}</span>
          <span>Điểm: {score}</span>
        </div>

        {/* Nội dung câu hỏi */}
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{question.question}</h2>

        {/* Các đáp án */}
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

        {/* Nút chuyển câu */}
        <button
          onClick={handleNextQuestion}
          disabled={!selectedAnswer} // Không cho bấm nếu chưa chọn đáp án
          className={`w-full py-3 rounded-lg font-bold text-white transition ${
            selectedAnswer ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          {currentQuestion + 1 === mockQuestions.length ? "Nộp Bài" : "Câu Tiếp Theo"}
        </button>
      </div>
    </main>
  );
}