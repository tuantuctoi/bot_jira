# Hướng dẫn nhanh - Jira Telegram Bot

## Các bước thiết lập nhanh

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Tạo Telegram Bot
1. Mở Telegram, tìm **@BotFather**
2. Gửi: `/newbot`
3. Đặt tên và username cho bot
4. Lưu **Bot Token**

### 3. Lấy Jira Personal Access Token
1. Truy cập: https://cntt.vnpt.vn/
2. Vào **Profile** → **Personal Access Tokens**
3. Tạo token mới
4. Lưu token (chỉ hiển thị 1 lần)

### 4. Cấu hình
```bash
copy .env.example .env
```

Sửa file `.env`:
```env
TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather
JIRA_BASE_URL=https://cntt.vnpt.vn
JIRA_EMAIL=your_email@vnpt.vn
JIRA_API_TOKEN=your_jira_token
```

### 5. Chạy bot
```bash
npm start
```

### 6. Sử dụng
Mở Telegram, tìm bot của bạn và gửi:
```
/start
```

## Lệnh cơ bản

| Lệnh | Mô tả | Ví dụ |
|------|-------|-------|
| `/task <KEY>` | Xem chi tiết task | `/task PROJ-123` |
| `/mytasks` | Xem task của bạn | `/mytasks` |
| `/search <JQL>` | Tìm kiếm task | `/search status = "In Progress"` |
| `/help` | Trợ giúp | `/help` |

## Ví dụ JQL

```
# Task của bạn đang In Progress
/search assignee = currentUser() AND status = "In Progress"

# Task priority cao
/search priority = High AND status != Done

# Task tạo trong 7 ngày
/search created >= -7d
```

## Lưu ý
- ⚠️ Không chia sẻ Bot Token và API Token
- 🔒 Sử dụng `ALLOWED_USER_IDS` để bảo mật
- 📝 Xem README.md để biết thêm chi tiết