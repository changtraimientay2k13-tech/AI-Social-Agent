const initial = [
 {title:"Soạn phản hồi khách hỏi giá",desc:"Khách hỏi giá sản phẩm. AI sẽ tạo bản nháp để bạn kiểm tra.",tag:"Facebook Page"},
 {title:"Phân loại bình luận mới",desc:"Tách câu hỏi mua hàng, hỏi kích cỡ và bình luận không liên quan.",tag:"Facebook Page"},
 {title:"Chuẩn bị nội dung video bán hàng",desc:"Gợi ý caption và lời kêu gọi hành động cho sản phẩm.",tag:"TikTok Shop"}
];
let tasks = [...initial], done = 0;
const list = document.getElementById("tasks");
function render(){
 list.innerHTML = "";
 tasks.forEach((t,i)=>{
  const el=document.createElement("article"); el.className="task";
  const top=document.createElement("div");top.className="task-top";
  const left=document.createElement("div");const h=document.createElement("h3");h.textContent=t.title;const p=document.createElement("p");p.textContent=t.desc;left.append(h,p);
  const tag=document.createElement("span");tag.className="tag";tag.textContent=t.tag;top.append(left,tag);
  const actions=document.createElement("div");actions.className="task-actions";
  const approve=document.createElement("button");approve.textContent="Đánh dấu đã xem";approve.onclick=()=>{tasks.splice(i,1);done++;render()};
  const later=document.createElement("button");later.className="secondary";later.textContent="Để sau";later.onclick=()=>{const x=tasks.splice(i,1)[0];tasks.push(x);render()};
  actions.append(approve,later);el.append(top,actions);list.append(el);
 });
 document.getElementById("pendingCount").textContent=tasks.length;
 document.getElementById("doneCount").textContent=done;
}
document.getElementById("addTask").onclick=()=>{
 const box=document.getElementById("command"),v=box.value.trim();if(!v)return;
 tasks.unshift({title:"Yêu cầu mới",desc:v,tag:"Chờ xử lý"});box.value="";render();
};
render();