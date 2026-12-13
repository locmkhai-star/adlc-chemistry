import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentName, score, total } = body;

    const prompt = `Bạn là một giáo viên Hóa học THPT tâm lý và giỏi chuyên môn. 
Học sinh tên là ${studentName} vừa làm bài kiểm tra môn Hóa và đạt ${score}/${total} điểm.
Hãy viết một lời nhận xét ngắn gọn (khoảng 3-4 câu) để động viên học sinh, phân tích xem em ấy đang yếu ở đâu, và gợi ý 1 hành động cụ thể để cải thiện (ví dụ: ôn lại lý thuyết phần nào, làm thêm dạng bài nào). 
Xưng hô là "Thầy/Cô" và "Em". Không dùng từ ngữ quá hoa mỹ, hãy chân thành và mang tính xây dựng.`;

    // Gọi API của Google Gemini
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    
    // Trích xuất câu trả lời từ Gemini
    const recommendation = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!recommendation) {
      throw new Error("Không nhận được phản hồi từ Gemini");
    }

    return NextResponse.json({ recommendation });
  } catch (error) {
    console.error("Lỗi gọi AI:", error);
    return NextResponse.json({ error: "Không thể kết nối với AI" }, { status: 500 });
  }
}