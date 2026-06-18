# Jira Telegram Bot

Bot Telegram để kiểm tra task Jira nhanh chóng sử dụng Personal Access Token với Jira của VNPT (https://cntt.vnpt.vn/).

## Tính năng

- ✅ Xem chi tiết task theo mã (ví dụ: PROJ-123)
- ✅ Xem danh sách task được gán cho bạn
- ✅ Tìm kiếm task bằng JQL (Jira Query Language)
- ✅ Xác thực bằng Personal Access Token
- ✅ Deploy miễn phí lên Render.com
- ✅ Hỗ trợ giới hạn người dùng được phép

## Yêu cầu

- Node.js (phiên bản 14 trở lên)
- Tài khoản Telegram
- Tài khoản Jira tại https://cntt.vnpt.vn/
- Jira Personal Access Token

## Cài đặt

### 1. Clone hoặc tải project

```bash
cd h:/demo/bot_jira
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Tạo Telegram Bot

1. Mở Telegram và tìm [@BotFather](https://t.me/BotFather)
2. Gửi lệnh `/newbot`
3. Đặt tên cho bot của bạn
4. Đặt username cho bot (phải kết thúc bằng `bot`)
5. Lưu lại **Bot Token** mà BotFather cung cấp

### 4. Lấy Jira Personal Access Token

1. Đăng nhập vào https://cntt.vnpt.vn/
2. Vào **Profile** → **Personal Access Tokens**
3. Tạo token mới với quyền phù hợp:
   - Read access cho projects
   - Read access cho issues
4. Lưu lại token (chỉ hiển thị một lần)

### 5. Cấu hình môi trường

Tạo file `.env` từ file mẫu:

```bash
copy .env.example .env
```

Chỉnh sửa file `.env` với thông tin của bạn:

```env
# Telegram Bot Token (lấy từ @BotFather)
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz

# Jira Configuration
JIRA_BASE_URL=https://cntt.vnpt.vn
JIRA_EMAIL=your_email@vnpt.vn
JIRA_API_TOKEN=your_jira_personal_access_token_here

# Optional: Telegram User IDs được phép (phân cách bằng dấu phẩy)
# Để trống để cho phép tất cả người dùng
ALLOWED_USER_IDS=
```

**Lưu ý:** Để lấy Telegram User ID của bạn:
1. Gửi tin nhắn cho bot [@userinfobot](https://t.me/userinfobot)
2. Bot sẽ trả về User ID của bạn

## Chạy Bot

### Development mode (tự động restart khi có thay đổi):

```bash
npm run dev
```

### Production mode:

```bash
npm start
```

Khi bot chạy thành công, bạn sẽ thấy:

```
✅ Jira Telegram Bot is running...
📡 Connected to Jira: https://cntt.vnpt.vn
🤖 Bot is ready to receive commands!
```

## Sử dụng

### Các lệnh có sẵn

1. **Xem chi tiết task**
   ```
   /task PROJ-123
   ```
   Hiển thị thông tin chi tiết của task PROJ-123

2. **Xem task của bạn**
   ```
   /mytasks
   ```
   Hiển thị tất cả task chưa giải quyết được gán cho bạn

3. **Tìm kiếm task bằng JQL**
   ```
   /search project = PROJ AND status = "In Progress"
   ```
   Tìm kiếm task theo JQL query

4. **Trợ giúp**
   ```
   /help
   ```
   Hiển thị danh sách lệnh và hướng dẫn

### Ví dụ JQL Query

- Tìm task của bạn đang In Progress:
  ```
  /search assignee = currentUser() AND status = "In Progress"
  ```

- Tìm task priority cao:
  ```
  /search project = PROJ AND priority = High
  ```

- Tìm task được tạo trong 7 ngày qua:
  ```
  /search project = PROJ AND created >= -7d
  ```

- Tìm task chưa được gán:
  ```
  /search project = PROJ AND assignee is EMPTY
  ```

## Cấu trúc Project

```
bot_jira/
├── index.js              # File chính của bot
├── jiraClient.js         # Client để tương tác với Jira API
├── package.json          # Dependencies và scripts
├── .env                  # Cấu hình môi trường (không commit)
├── .env.example          # Mẫu file cấu hình
├── .gitignore           # Git ignore rules
└── README.md            # Tài liệu này
```

## Bảo mật

⚠️ **Quan trọng:**
- **KHÔNG BAO GIỜ** commit file `.env` lên Git
- Giữ bí mật Telegram Bot Token và Jira API Token
- Sử dụng `ALLOWED_USER_IDS` để giới hạn người dùng được phép
- Personal Access Token nên có quyền tối thiểu cần thiết

## Xử lý lỗi thường gặp

### Bot không phản hồi
- Kiểm tra Bot Token có đúng không
- Kiểm tra bot đã được start chưa (`/start`)
- Xem logs để biết lỗi cụ thể

### Lỗi kết nối Jira
- Kiểm tra `JIRA_BASE_URL` có đúng không
- Kiểm tra Personal Access Token còn hiệu lực không
- Kiểm tra quyền của token có đủ không

### Không tìm thấy task
- Kiểm tra mã task có đúng không (ví dụ: PROJ-123)
- Kiểm tra bạn có quyền xem task đó không
- Kiểm tra JQL query có đúng cú pháp không

## Tài liệu tham khảo

- [Jira REST API Documentation](https://developer.atlassian.com/cloud/jira/platform/rest/v2/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [JQL (Jira Query Language)](https://support.atlassian.com/jira-software-cloud/docs/use-advanced-search-with-jira-query-language-jql/)

## License

ISC

## Hỗ trợ

Nếu gặp vấn đề, vui lòng:
1. Kiểm tra logs của bot
2. Xem lại cấu hình trong file `.env`
3. Đảm bảo tất cả dependencies đã được cài đặt

## Deploy lên Render.com

Xem hướng dẫn chi tiết tại [DEPLOY_RENDER.md](DEPLOY_RENDER.md)

**Tóm tắt nhanh:**
1. Push code lên GitHub
2. Tạo Web Service trên Render.com
3. Kết nối với GitHub repository
4. Thêm Environment Variables
5. Deploy và sử dụng!

---

## Chạy Local
