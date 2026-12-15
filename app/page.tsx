import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-blue-50">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-blue-600 mb-4">
          Hóa Học Thầy Lộc
        </h1>
        <p className="text-xl text-gray-700 mb-8">
          Chào mừng bạn đến với App Học Tập Cá Nhân Hóa!
        </p>
        
                <div className="flex flex-col md:flex-row gap-4 justify-center">
          <Link 
            href="/quiz" 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition text-center"
          >
            Bắt đầu làm bài
          </Link>

          <button className="bg-white text-blue-600 border border-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition">
            Xem lộ trình
          </button>

          <Link 
            href="/dashboard" 
            className="bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-900 transition text-center"
          >
            Vào trang Giáo viên
          </Link>
          <Link 
            href="/upload" 
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition text-center"
          >
            Tải file ZIP
          </Link>
        </div>
      </div>
    </main>
  );
}
