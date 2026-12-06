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
    mode: "prototype"
  });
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
    return res.status(404).json({ error: "Không tìm thấy công việc." });
  }

  task.status = "approved_for_manual_action";

  res.json({
    task,
    note: "Đã duyệt nội bộ, chưa đăng lên mạng xã hội."
  });
});

app.listen(PORT, () => {
  console.log(`AI Social Agent running on port ${PORT}`);
});
