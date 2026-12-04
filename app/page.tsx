import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-blue-50">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-blue-600 mb-4">
          Hóa Học THPT
        </h1>
        <p className="text-xl text-gray-700 mb-8">
          Chào mừng bạn đến với App Học Tập Cá Nhân Hóa!
        </p>
        
        <div className="flex gap-4 justify-center">
          {/* Nút Bắt đầu làm bài - Trỏ đến thư mục /quiz */}
          <Link 
            href="/quiz" 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Bắt đầu làm bài
          </Link>

          {/* Nút Xem lộ trình - Tạm thời chưa có trang nên để vậy */}
          <button className="bg-white text-blue-600 border border-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition">
            Xem lộ trình
          </button>
        </div>
      </div>
    </main>
  );
}