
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
  res.json({ name: "AI Social Agent API", status: "running", mode: "prototype" });
});

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.OPENAI_API_KEY),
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
    return res.status(400).json({ error: "Cần nhập tiêu đề và nội dung." });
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
    return res.status(404).json({ error: "Không tìm thấy công việc." });
  }

  task.status = "approved_for_manual_action";

  res.json({
    task,
    note: "Đã duyệt nội bộ, chưa đăng lên mạng xã hội."
  });
});

// AI soạn câu trả lời khách hàng
app.post("/api/draft-reply", async (req, res) => {
  try {
    const customerMessage = String(req.body?.customerMessage || "").trim();
    const productName = String(req.body?.productName || "").trim();
    const productPrice = String(req.body?.productPrice || "").trim();
    const productInfo = String(req.body?.productInfo || "").trim();

    if (!customerMessage) {
      return res.status(400).json({ error: "Thiếu nội dung khách hỏi." });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "Chưa cấu hình OPENAI_API_KEY trên Render."
      });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
        instructions:
          "Bạn là nhân viên tư vấn bán hàng tại Việt Nam. " +
          "Trả lời khách tự nhiên, lịch sự, ngắn gọn. " +
          "Không tự bịa giá, tồn kho, khuyến mãi hoặc chính sách. " +
          "Nếu thiếu thông tin, hãy hỏi lại khách.",
        input:
          `Tên sản phẩm: ${productName || "Chưa cung cấp"}\n` +
          `Giá: ${productPrice || "Chưa cung cấp"}\n` +
          `Thông tin sản phẩm: ${productInfo || "Chưa cung cấp"}\n` +
          `Tin nhắn khách: ${customerMessage}\n\n` +
          "Hãy viết câu trả lời gửi khách."
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "OpenAI API gặp lỗi."
      });
    }

    res.json({ draft: data.output_text || "AI chưa tạo được câu trả lời." });
  } catch (error) {
    res.status(500).json({ error: "Lỗi máy chủ khi tạo câu trả lời." });
  }
});

app.listen(PORT, () => {
  console.log(`AI Social Agent running on port ${PORT}`);
});
