"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import JSZip from "jszip";

type AnalysisResult = {
  name: string;
  analysis: string;
  date: string;
};

export default function UploadPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Tải lịch sử từ localStorage khi trang vừa mở
  useEffect(() => {
    const savedHistory = localStorage.getItem("adlc_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Lỗi đọc lịch sử:", e);
      }
    }
  }, []);

  // Lưu kết quả mới vào lịch sử
  const saveToHistory = (newResults: AnalysisResult[]) => {
    const updatedHistory = [...history, ...newResults];
    setHistory(updatedHistory);
    localStorage.setItem("adlc_history", JSON.stringify(updatedHistory));
  };

  // Xóa lịch sử
  const clearHistory = () => {
    if (confirm("Bạn có chắc muốn xóa toàn bộ lịch sử không?")) {
      setHistory([]);
      localStorage.removeItem("adlc_history");
    }
  };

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
      const currentDate = new Date().toLocaleString("vi-VN");
      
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
        
        allResults.push({ 
          name: pdfInfo.name.split("_")[0].replace(/-/g, " "), 
          analysis: data.analysis || "Không có phản hồi.",
          date: currentDate
        });

        // Nghỉ 5 giây giữa mỗi lần gọi (tăng lên để tránh bị chặn)
        await new Promise(resolve => setTimeout(resolve, 5000)); 
      }
      
      setResults(allResults);
      saveToHistory(allResults);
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
          <div className="flex gap-4">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="text-purple-600 hover:underline text-sm font-medium"
            >
              {showHistory ? "Ẩn lịch sử" : `Xem lịch sử (${history.length})`}
            </button>
            <Link href="/" className="text-blue-500 hover:underline text-sm">
              &larr; Về trang chủ
            </Link>
          </div>
        </div>

        {/* Khung Upload */}
        <div className="border-2 border-dashed border-blue-300 bg-blue-50 rounded-xl p-10 text-center mb-8">
          <p className="text-gray-600 mb-4">Tải lên file .ZIP (Nên chia nhỏ 5-10 file/lần để tránh bị chặn)</p>
          <input 
            type="file" 
            accept=".zip" 
            onChange={handleFileUpload}
            disabled={isProcessing}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
          />
        </div>

        {/* Thanh tiến độ */}
        {isProcessing && (
          <div className="text-center bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
            <p className="text-blue-700 font-medium animate-pulse">{progress}</p>
            <p className="text-sm text-gray-500 mt-2">Vui lòng không tắt trình duyệt.</p>
          </div>
        )}

        {/* Kết quả hiện tại */}
        {results.length > 0 && (
          <div className="space-y-6 mb-8">
            <h2 className="text-2xl font-bold text-green-600 border-b pb-2">
              Kết quả vừa phân tích ({results.length} học sinh)
            </h2>
            {results.map((result, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <h3 className="text-xl font-bold text-blue-800 mb-3 flex items-center gap-2">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">HS {index + 1}</span>
                  {result.name.toUpperCase()}
                </h3>
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">{result.analysis}</p>
              </div>
            ))}
          </div>
        )}

        {/* Lịch sử */}
        {showHistory && (
          <div className="border-t-4 border-purple-200 pt-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-purple-700">Lịch sử phân tích ({history.length})</h2>
              {history.length > 0 && (
                <button onClick={clearHistory} className="text-red-500 text-sm hover:underline">
                  Xóa toàn bộ lịch sử
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-gray-500 italic">Chưa có lịch sử.</p>
            ) : (
              <div className="space-y-6">
                {history.map((item, index) => (
                  <div key={index} className="bg-purple-50 border border-purple-200 rounded-xl p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-purple-800">{item.name.toUpperCase()}</h3>
                      <span className="text-xs text-gray-500">{item.date}</span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">{item.analysis}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}