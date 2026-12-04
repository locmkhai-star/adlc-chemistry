import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentName, score, total } = body;

    const prompt = `Bạn là một giáo viên Hóa học THPT tâm lý và giỏi chuyên môn. 
Học sinh tên là ${studentName} vừa làm bài kiểm tra môn Hóa và đạt ${score}/${total} điểm.
Hãy viết một lời nhận xét ngắn gọn (khoảng 3-4 câu) để động viên học sinh, phân tích xem em ấy đang yếu ở đâu, và gợi ý 1 hành động cụ thể để cải thiện (ví dụ: ôn lại lý thuyết phần nào, làm thêm dạng bài nào). 
Xưng hô là "Thầy/Cô" và "Em". Không dùng từ ngữ quá hoa mỹ, hãy chân thành và mang tính xây dựng.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const recommendation = response.choices[0].message.content;

    return NextResponse.json({ recommendation });
  } catch (error) {
    console.error("Lỗi gọi AI:", error);
    return NextResponse.json({ error: "Không thể kết nối với AI" }, { status: 500 });
  }
}