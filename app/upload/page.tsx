"use client";

import { useState } from "react";
import Link from "next/link";
import JSZip from "jszip";
import { supabase } from "@/lib/supabase";

type AnalysisResult = {
  name: string;
  analysis: string;
};

export default function UploadPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState<AnalysisResult[]>([]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.name.endsWith(".zip")) {
      alert("Vui lòng chọn file .zip");
      return;
    }

    setIsProcessing(true);
    setResults([]);
    setProgress("Đang giải nén file...");

    try {
      const zip = new JSZip();
      const contents = await zip.loadAsync(file);
      
      const pdfFiles: { name: string, fileObj: JSZip.JSZipObject }[] = [];
      contents.forEach((relativePath, zipEntry) => {
        if (zipEntry.name.endsWith(".pdf")) {
          pdfFiles.push({ name: zipEntry.name, fileObj: zipEntry });
        }
      });

      const allResults: AnalysisResult[] = [];
      
      for (let i = 0; i < pdfFiles.length; i++) {
        const pdfInfo = pdfFiles[i];
        setProgress(`Đang phân tích: ${i + 1}/${pdfFiles.length} - ${pdfInfo.name}`);
        
        const pdfBlob = await pdfInfo.fileObj.async("blob");
        const formData = new FormData();
        formData.append("file", pdfBlob, pdfInfo.name);

        const res = await fetch("/api/parse-pdf", {
          method: "POST",
          body: formData,
        });
        
        const data = await res.json();
        
        const rawName = pdfInfo.name.split("_")[0]; // Ví dụ: KQKT15P-1/trinh-duong-van-anh
        const studentCode = rawName.split("/").pop() || rawName; // Lấy phần sau dấu / cuối cùng
        const studentName = studentCode.replace(/-/g, " ").toUpperCase();
                
        // Lưu vào Supabase (bảng student_paths)
        const { error: dbError } = await supabase.from("student_paths").upsert([
          {
            student_code: studentCode,
            student_name: studentName,
            analysis: data.analysis || "Không có phản hồi.",
          }
        ], { onConflict: "student_code" });

if (dbError) {
  console.error("Lỗi lưu DB:", {
    message: dbError.message,
    code: dbError.code,
    details: dbError.details,
    hint: dbError.hint,
  });
}
        

        allResults.push({ 
          name: studentName, 
          analysis: data.analysis || "Không có phản hồi." 
        });

        // Nghỉ 5 giây giữa mỗi lần gọi AI
        await new Promise(resolve => setTimeout(resolve, 8000)); 
      }
      
      setResults(allResults);
      setProgress("Hoàn thành!");

    } catch (error) {
      console.error("Lỗi:", error);
      alert("Có lỗi xảy ra.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
      <div className="max-w-4xl w-full bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-blue-700">Phân Tích Bài Thi Cả Lớp</h1>
          <Link href="/" className="text-blue-500 hover:underline text-sm">
            &larr; Về trang chủ
          </Link>
        </div>

        <div className="border-2 border-dashed border-blue-300 bg-blue-50 rounded-xl p-10 text-center mb-8">
          <p className="text-gray-600 mb-4">Tải lên file .ZIP (Nên chia nhỏ 5-10 file/lần)</p>
          <input 
            type="file" 
            accept=".zip" 
            onChange={handleFileUpload}
            disabled={isProcessing}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
          />
        </div>

        {isProcessing && (
          <div className="text-center bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
            <p className="text-blue-700 font-medium animate-pulse">{progress}</p>
            <p className="text-sm text-gray-500 mt-2">Vui lòng không tắt trình duyệt.</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-green-600 border-b pb-2">
              Kết quả phân tích ({results.length} học sinh)
            </h2>
            
            {results.map((result, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <h3 className="text-xl font-bold text-blue-800 mb-3 flex items-center gap-2">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">HS {index + 1}</span>
                  {result.name}
                </h3>
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">{result.analysis}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}