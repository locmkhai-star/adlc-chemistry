import Link from "next/link";

export default function QuizPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-blue-50">
      <h1 className="text-3xl font-bold text-blue-600 mb-6">Trang Làm Bài Tập</h1>
      <p className="text-gray-700 mb-8">Chức năng làm bài đang được xây dựng...</p>
      
      {/* Nút quay lại trang chủ */}
      <Link href="/" className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition">
        Quay lại Trang Chủ
      </Link>
    </main>
  );
}