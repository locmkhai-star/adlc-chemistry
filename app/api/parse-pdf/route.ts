import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "Không tìm thấy file" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // 1. Đọc chữ từ PDF
    const pdf = await getDocumentProxy(buffer);
    const { text } = await extractText(pdf, { mergePages: true });

    // 2. Chuẩn bị prompt
    const prompt = `Bạn là một giáo viên Hóa học THPT tâm lý và giỏi chuyên môn.
Dưới đây là kết quả bài làm của học sinh:
---
${text}
---

Hãy làm 3 việc sau:
1. Trích xuất chính xác: Điểm số, và liệt kê các câu học sinh làm SAI (nếu có).
2. Viết một lời nhận xét ngắn gọn (khoảng 3-4 câu) để động viên học sinh, phân tích xem em ấy đang hổng kiến thức ở phần nào (dựa vào nội dung các câu sai).
3. Đề xuất 3 bài tập luyện tập cụ thể để học sinh tự làm ở nhà. Mỗi bài tập cần có:
   - Nội dung bài tập.
   - Đáp án hoặc hướng dẫn giải ngắn gọn.

QUY TẮC TRÌNH BÀY BẮT BUỘC:
- KHÔNG sử dụng các ký hiệu LaTeX (không dùng các ký hiệu toán học phức tạp như phần trăm, dấu gạch chéo, dấu mũ, frac, rightarrow, uparrow, text).
- Viết công thức hóa học và phương trình bằng văn bản thuần túy (Ví dụ: viết "M + 2H2O -> M(OH)2 + H2" thay vì dùng ký hiệu toán học).
- Sử dụng ký hiệu đơn giản như ->, ↑, ↓, H2O, H2, CO2.
- Xưng hô là "Thầy/Cô" và "Em". Trả lời bằng tiếng Việt, trình bày rõ ràng.`;

    // 3. Hàm gọi Gemini có tự động thử lại khi gặp lỗi 503
    async function callGeminiWithRetry(prompt: string, maxRetries = 3) {
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        
        const data = await res.json();
        
        // Nếu thành công, trả về kết quả
        if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
          return data.candidates[0].content.parts[0].text;
        }
        
        // Nếu là lỗi 503 (quá tải) và còn lượt thử, chờ rồi thử lại
        if (data.error?.code === 503 && attempt < maxRetries) {
          const waitTime = attempt * 3000; // Chờ 3s, 6s, 9s...
          console.log(`Gemini quá tải (lần ${attempt}), thử lại sau ${waitTime/1000}s...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
        
        // Các lỗi khác thì trả về thông báo
        return `Lỗi AI: ${data.error?.message || "Không có phản hồi."}`;
      }
      return "Lỗi AI: Model quá tải sau nhiều lần thử.";
    }

    // 4. Gọi Gemini với retry
    const analysis = await callGeminiWithRetry(prompt);

    return NextResponse.json({ text, analysis });
  } catch (error) {
    console.error("Lỗi xử lý:", error);
    return NextResponse.json({ error: "Lỗi xử lý file PDF" }, { status: 500 });
  }
}