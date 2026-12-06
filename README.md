# AI Social Agent — bản khởi đầu

## Mở bằng iPhone
1. Tải và giải nén ZIP.
2. Đưa 3 tệp `index.html`, `style.css`, `app.js` lên một repo GitHub mới.
3. Có thể bật GitHub Pages trong Settings → Pages để mở dashboard bằng Safari.

## Hiện có
- Dashboard tiếng Việt, tối ưu màn hình điện thoại.
- Danh sách công việc mẫu và ô nhập yêu cầu.
- Hàng đợi duyệt thủ công.

## Chưa có (nói rõ để tránh hiểu nhầm)
- Chưa đăng nhập/kết nối Facebook hoặc TikTok.
- Chưa đọc dữ liệu tài khoản thật.
- Chưa tự bình luận, nhắn tin, follow hoặc gửi lời mời kết bạn.
- Chưa dùng API token.

## Lộ trình triển khai thật
1. Chốt phạm vi: Facebook Page và TikTok Shop (không tự động spam tài khoản cá nhân).
2. Tạo backend bảo mật để giữ token ở máy chủ, không đặt token trong JavaScript chạy trên trình duyệt.
3. Kết nối API chính thức, xin đúng quyền và hoàn tất quy trình xét duyệt của nền tảng.
4. Bật từng tính năng được API cho phép; nội dung gửi ra ngoài cần có bước duyệt.

Không đưa mật khẩu hoặc API token vào file HTML/JS hay gửi trực tiếp trong chat.
