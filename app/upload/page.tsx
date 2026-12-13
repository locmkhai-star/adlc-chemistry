"use client";

import { useState } from "react";
import Link from "next/link";
import JSZip from "jszip";
// Tạm thời chưa dùng đến pdf-parse, chúng ta sẽ dùng ở bước sau

export default function UploadPage() {
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".zip")) {
      alert("Vui lòng chọn file .zip");
      return;
    }

    setIsProcessing(true);
    setFileNames([]);

    try {
      // 1. Đọc file ZIP
      const zip = new JSZip();
      const contents = await zip.loadAsync(file);
      
      // 2. Lấy danh sách các file bên trong
      const pdfFiles: string[] = [];
      contents.forEach((relativePath, zipEntry) => {
        if (zipEntry.name.endsWith(".pdf")) {
          pdfFiles.push(zipEntry.name);
        }
      });

      setFileNames(pdfFiles);
    } catch (error) {
      console.error("Lỗi đọc file ZIP:", error);
      alert("Có lỗi xảy ra khi đọc file ZIP.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
      <div className="max-w-2xl w-full bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-blue-700">Phân Tích Bài Thi</h1>
          <Link href="/" className="text-blue-500 hover:underline text-sm">
            &larr; Về trang chủ
          </Link>
        </div>

        <div className="border-2 border-dashed border-blue-300 bg-blue-50 rounded-xl p-10 text-center mb-8">
          <p className="text-gray-600 mb-4">Tải lên file .ZIP chứa bài làm của học sinh (xuất từ LMS)</p>
          <input 
            type="file" 
            accept=".zip" 
            onChange={handleFileUpload}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
          />
        </div>

        {isProcessing && (
          <p className="text-center text-blue-600 animate-pulse">Đang giải nén file...</p>
        )}

        {fileNames.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4 text-gray-800">
              Đã tìm thấy {fileNames.length} file PDF:
            </h2>
            <ul className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
              {fileNames.map((name, index) => (
                <li key={index} className="text-sm text-gray-700 py-1 border-b border-gray-200 last:border-0">
                  📄 {name}
                </li>
              ))}
            </ul>
            <p className="text-sm text-gray-500 mt-4 italic">
              (Bước tiếp theo: Chúng ta sẽ viết code để đọc nội dung từng file PDF này).
            </p>
          </div>
        )}
      </div>
    </main>
  );
}