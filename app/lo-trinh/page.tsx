"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function LoTrinhPage() {
  const [code, setCode] = useState("");
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [studentName, setStudentName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = async () => {
    if (!code.trim()) return;
    
    setIsLoading(true);
    setAnalysis(null);
    setNotFound(false);

    // Chuẩn hóa mã: chữ thường, thay dấu cách bằng gạch ngang
    const normalizedCode = code.trim().toLowerCase().replace(/\s+/g, "-");

    const { data, error } = await supabase
      .from("student_paths")
      .select("*")
      .ilike("student_code", `%${normalizedCode}%`)
      .single();

    if (error || !data) {
      setNotFound(true);
    } else {
      setStudentName(data.student_name);
      setAnalysis(data.analysis);
    }
    
    setIsLoading(false);
  };

  return (
    <main className="min-h-screen bg-blue-50 p-8 flex flex-col items-center">
      <div className="max-w-3xl w-full bg-white p-8 rounded-xl shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-blue-700">Lộ Trình Học Tập Của Em</h1>
          <Link href="/" className="text-blue-500 hover:underline text-sm">
            &larr; Về trang chủ
          </Link>
        </div>

        <p className="text-gray-600 mb-4">
          Nhập <b>mã học sinh</b> của em (ví dụ: <code className="bg-gray-100 px-1">bui-hoang-viet</code>) để xem nhận xét và bài tập luyện tập:
        </p>

        <div className="flex gap-2 mb-8">
          <input 
            type="text" 
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Nhập mã học sinh..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button 
            onClick={handleSearch}
            disabled={isLoading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            {isLoading ? "Đang tìm..." : "Xem lộ trình"}
          </button>
        </div>

        {notFound && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-center">
            Không tìm thấy kết quả cho mã này. Vui lòng kiểm tra lại hoặc hỏi Thầy/Cô.
          </div>
        )}

        {analysis && (
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
            <h2 className="text-xl font-bold text-purple-800 mb-4">
              🤖 Lời khuyên dành cho: {studentName}
            </h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{analysis}</p>
          </div>
        )}
      </div>
    </main>
  );
}