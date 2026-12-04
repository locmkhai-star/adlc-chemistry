"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Attempt = {
  id: number;
  student_name: string;
  score: number;
  total_questions: number;
  created_at: string;
};

export default function DashboardPage() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Trạng thái cho phần AI
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState("");

  useEffect(() => {
    async function fetchAttempts() {
      const { data, error } = await supabase
        .from("attempts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      } else {
        setAttempts(data || []);
      }
      setIsLoading(false);
    }
    fetchAttempts();
  }, []);

  // Hàm gọi AI
  const handleGetRecommendation = async (studentName: string, score: number, total: number) => {
    setSelectedStudent(studentName);
    setAiLoading(true);
    setAiResult(null);

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentName, score, total }),
      });
      const data = await res.json();
      if (data.recommendation) {
        setAiResult(data.recommendation);
      } else {
        setAiResult("Có lỗi xảy ra khi gọi AI.");
      }
    } catch (error) {
      setAiResult("Không thể kết nối đến máy chủ AI.");
    } finally {
      setAiLoading(false);
    }
  };

  if (isLoading) {
    return <div className="p-10 text-center">Đang tải dữ liệu lớp học...</div>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-blue-700">Dashboard Giáo Viên</h1>
          <Link href="/" className="text-blue-500 hover:underline">
            &larr; Về trang chủ
          </Link>
        </div>

        {/* Thống kê nhanh */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-gray-500 font-medium mb-2">Tổng số lượt làm bài</h3>
            <p className="text-3xl font-bold text-gray-800">{attempts.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-gray-500 font-medium mb-2">Điểm trung bình</h3>
            <p className="text-3xl font-bold text-green-600">
              {attempts.length > 0 
                ? (attempts.reduce((acc, curr) => acc + curr.score, 0) / attempts.length).toFixed(1)
                : 0}
            </p>
          </div>
        </div>

        {/* Bảng danh sách học sinh */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <th className="p-4 font-semibold">Học sinh</th>
                <th className="p-4 font-semibold">Điểm số</th>
                <th className="p-4 font-semibold">Thời gian nộp</th>
                <th className="p-4 font-semibold">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {attempts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-gray-500">
                    Chưa có học sinh nào làm bài.
                  </td>
                </tr>
              ) : (
                attempts.map((attempt) => (
                  <tr key={attempt.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4 font-medium text-gray-800">{attempt.student_name}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        attempt.score >= attempt.total_questions * 0.8 ? "bg-green-100 text-green-700" :
                        attempt.score >= attempt.total_questions * 0.5 ? "bg-yellow-100 text-yellow-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                        {attempt.score} / {attempt.total_questions}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500">
                      {attempt.created_at ? new Date(attempt.created_at).toLocaleString("vi-VN") : "N/A"}
                    </td>
                    <td className="p-4">
                      <button 
                        onClick={() => handleGetRecommendation(attempt.student_name, attempt.score, attempt.total_questions)}
                        className="bg-purple-100 text-purple-700 px-3 py-1 rounded-md text-sm font-semibold hover:bg-purple-200 transition"
                      >
                        ✨ Gợi ý AI
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Khung hiển thị kết quả AI */}
        {selectedStudent && (
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-bold text-purple-800 mb-3 flex items-center gap-2">
              <span className="text-2xl">🤖</span> Gợi ý lộ trình cho: {selectedStudent}
            </h3>
            {aiLoading ? (
              <p className="text-purple-600 animate-pulse font-medium">AI đang phân tích và viết lời khuyên...</p>
            ) : (
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{aiResult}</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}