import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-blue-50">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-blue-600 mb-4">
          Hóa Học Thầy Lộc
        </h1>
        <p className="text-xl text-gray-700 mb-10">
          Chào mừng bạn đến với App Học Tập Cá Nhân Hóa!
        </p>
        
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          {/* Dành cho Học sinh */}
          <Link 
            href="/lo-trinh" 
            className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition text-lg shadow-md"
          >
            🎓 Học sinh: Xem lộ trình
          </Link>

          {/* Dành cho Giáo viên */}
          <Link 
            href="/upload" 
            className="bg-green-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-green-700 transition text-lg shadow-md"
          >
            📁 Giáo viên: Phân tích bài thi
          </Link>
        </div>

        {/* Đường dẫn ẩn cho quản trị */}
        <div className="mt-16">
          <Link href="/dashboard" className="text-gray-400 text-xs hover:underline">
            Khu vực quản trị
          </Link>
        </div>
      </div>
    </main>
  );
}