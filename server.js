
import express from "express";
import cors from "cors";
import helmet from "helmet";
import crypto from "node:crypto";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "32kb" }));

const tasks = [];

app.get("/", (req, res) => {
  res.json({
    name: "AI Social Agent API",
    status: "running",
    mode: "prototype",
    ai: "Gemini"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    facebookConfigured: Boolean(process.env.META_ACCESS_TOKEN),
    tiktokConfigured: Boolean(process.env.TIKTOK_ACCESS_TOKEN)
  });
});

app.get("/api/tasks", (req, res) => {
  res.json({ tasks });
});

app.post("/api/tasks", (req, res) => {
  const title = String(req.body?.title || "").trim();
  const description = String(req.body?.description || "").trim();

  if (!title || !description) {
    return res.status(400).json({
      error: "Cần nhập tiêu đề và nội dung."
    });
  }

  const task = {
    id: crypto.randomUUID(),
    title,
    description,
    status: "pending_review",
    createdAt: new Date().toISOString()
  };

  tasks.unshift(task);
  res.status(201).json({ task });
});

app.post("/api/tasks/:id/approve", (req, res) => {
  const task = tasks.find(item => item.id === req.params.id);

  if (!task) {
    return res.status(404).json({
      error: "Không tìm thấy công việc."
    });
  }

  task.status = "approved_for_manual_action";

  res.json({
    task,
    note: "Đã duyệt nội bộ, chưa đăng lên mạng xã hội."
  });
});

// Gemini AI soạn câu trả lời khách hàng
app.post("/api/draft-reply", async (req, res) => {
  try {
    const customerMessage = String(
      req.body?.customerMessage || ""
    ).trim();

    const productName = String(
      req.body?.productName || ""
    ).trim();

    const productPrice = String(
      req.body?.productPrice || ""
    ).trim();

    const productInfo = String(
      req.body?.productInfo || ""
    ).trim();

    if (!customerMessage) {
      return res.status(400).json({
        error: "Thiếu nội dung khách hỏi."
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: "Chưa cấu hình GEMINI_API_KEY trên Render."
      });
    }

    const model =
      process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

    const prompt =
      `Bạn là nhân viên tư vấn bán hàng tại Việt Nam.\n` +
      `Trả lời khách tự nhiên, lịch sự, ngắn gọn.\n` +
      `Không tự bịa giá, tồn kho, khuyến mãi hoặc chính sách.\n` +
      `Nếu thiếu thông tin, hãy hỏi lại khách.\n\n` +
      `Tên sản phẩm: ${productName || "Chưa cung cấp"}\n` +
      `Giá: ${productPrice || "Chưa cung cấp"}\n` +
      `Thông tin sản phẩm: ${productInfo || "Chưa cung cấp"}\n` +
      `Tin nhắn khách: ${customerMessage}\n\n` +
      `Hãy viết câu trả lời gửi khách.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "Bạn là trợ lý bán hàng chuyên nghiệp. Chỉ soạn bản nháp, không tự gửi tin nhắn."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            maxOutputTokens: 512
          }
        }),
        signal: AbortSignal.timeout(45000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", response.status);

      const message =
        data.error?.message || "Gemini API gặp lỗi.";

      return res.status(502).json({
        error: `Gemini lỗi ${response.status}: ${message}`
      });
    }

    const draft = (
      data.candidates?.[0]?.content?.parts || []
    )
      .map(part => part.text || "")
      .join("")
      .trim();

    if (!draft) {
      return res.status(502).json({
        error: "Gemini chưa tạo được câu trả lời."
      });
    }

    res.json({ draft });

  } catch (error) {
    console.error("Draft reply error:", error.message);

    if (error.name === "TimeoutError") {
      return res.status(504).json({
        error: "Gemini phản hồi quá lâu. Hãy thử lại."
      });
    }

    res.status(500).json({
      error: "Lỗi máy chủ khi tạo câu trả lời."
    });
  }
});

app.listen(PORT, () => {
  console.log(`AI Social Agent running on port ${PORT}`);
});
