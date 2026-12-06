
const API = "https://ai-social-agent-ri4t.onrender.com";

const list = document.getElementById("tasks");
const command = document.getElementById("command");

let tasks = [];
let done = 0;

// Tạo giao diện soạn phản hồi AI
function createAIBox() {
  const box = document.createElement("section");
  box.id = "aiReplyBox";
  box.style.cssText = "background:#fff;padding:16px;margin:16px 0;border-radius:12px;border:1px solid #ddd;color:#222";

  box.innerHTML = `
    <h2>Soạn phản hồi AI</h2>
    <p>Tin nhắn khách hàng</p>
    <textarea id="customerMessage" placeholder="Nhập câu hỏi của khách..." style="width:100%;min-height:75px;padding:10px;box-sizing:border-box"></textarea>
    <p>Tên sản phẩm</p>
    <input id="productName" placeholder="Tên sản phẩm" style="width:100%;padding:10px;box-sizing:border-box">
    <p>Giá sản phẩm</p>
    <input id="productPrice" placeholder="Ví dụ: 230.000đ" style="width:100%;padding:10px;box-sizing:border-box">
    <p>Thông tin sản phẩm</p>
    <textarea id="productInfo" placeholder="Mô tả, màu sắc, kích thước..." style="width:100%;min-height:65px;padding:10px;box-sizing:border-box"></textarea>
    <button id="makeReply" style="margin-top:12px;padding:12px 18px">Soạn phản hồi</button>
    <div id="aiReplyResult" style="margin-top:14px;white-space:pre-wrap"></div>
  `;

  const dashboard = document.getElementById("tasks");
  dashboard.parentNode.insertBefore(box, dashboard);

  document.getElementById("makeReply").onclick = async () => {
    const button = document.getElementById("makeReply");
    const result = document.getElementById("aiReplyResult");

    const customerMessage = document.getElementById("customerMessage").value.trim();

    if (!customerMessage) {
      alert("Hãy nhập tin nhắn của khách.");
      return;
    }

    button.disabled = true;
    result.textContent = "AI đang soạn phản hồi...";

    try {
      const response = await fetch(`${API}/api/draft-reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerMessage,
          productName: document.getElementById("productName").value.trim(),
          productPrice: document.getElementById("productPrice").value.trim(),
          productInfo: document.getElementById("productInfo").value.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Không tạo được phản hồi.");
      }

      result.textContent = data.draft || "AI chưa trả về nội dung.";
    } catch (error) {
      result.textContent = "Lỗi: " + error.message;
    } finally {
      button.disabled = false;
    }
  };
}

async function loadTasks() {
  try {
    const response = await fetch(`${API}/api/tasks`);
    if (!response.ok) throw new Error("API error");

    const data = await response.json();

    tasks = data.tasks.filter(
      t => t.status === "pending_review"
    );

    done = data.tasks.filter(
      t => t.status === "approved_for_manual_action"
    ).length;

    render();
  } catch (error) {
    list.textContent = "Không kết nối được máy chủ. Hãy tải lại trang.";
  }
}

function render() {
  list.innerHTML = "";

  tasks.forEach(task => {
    const el = document.createElement("article");
    el.className = "task";

    const title = document.createElement("h3");
    title.textContent = task.title;

    const desc = document.createElement("p");
    desc.textContent = task.description;

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = task.platform || "Công việc mới";

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const approve = document.createElement("button");
    approve.textContent = "Duyệt công việc";

    approve.onclick = async () => {
      approve.disabled = true;

      try {
        const r = await fetch(
          `${API}/api/tasks/${task.id}/approve`,
          { method: "POST" }
        );

        if (!r.ok) throw new Error("Approve failed");
        await loadTasks();
      } catch {
        alert("Không duyệt được. Thử lại.");
        approve.disabled = false;
      }
    };

    actions.append(approve);
    el.append(title, desc, tag, actions);
    list.append(el);
  });

  document.getElementById("pendingCount").textContent = tasks.length;
  document.getElementById("doneCount").textContent = done;
}

document.getElementById("addTask").onclick = async () => {
  const value = command.value.trim();

  if (!value) {
    alert("Hãy nhập yêu cầu.");
    return;
  }

  try {
    const response = await fetch(`${API}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Yêu cầu mới",
        description: value,
        platform: "manual"
      })
    });

    if (!response.ok) throw new Error("Create failed");

    command.value = "";
    await loadTasks();
  } catch {
    alert("Không gửi được công việc lên máy chủ.");
  }
};

createAIBox();
loadTasks();
