
const API = "https://ai-social-agent-ri4t.onrender.com";

const list = document.getElementById("tasks");
const command = document.getElementById("command");

let tasks = [];
let done = 0;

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

loadTasks();
