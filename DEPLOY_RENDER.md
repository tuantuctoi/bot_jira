# Hướng dẫn Deploy lên Render.com

Hướng dẫn chi tiết để deploy Jira Telegram Bot lên Render.com (miễn phí).

## Yêu cầu

- Tài khoản GitHub
- Tài khoản Render.com (đăng ký miễn phí tại https://render.com)
- Telegram Bot Token
- Jira Personal Access Token

## Bước 1: Chuẩn bị Repository

### 1.1. Tạo Git Repository

```bash
cd h:/demo/bot_jira
git init
git add .
git commit -m "Initial commit: Jira Telegram Bot"
```

### 1.2. Push lên GitHub

1. Tạo repository mới trên GitHub (https://github.com/new)
2. Đặt tên repository (ví dụ: `jira-telegram-bot`)
3. Chọn **Private** để bảo mật
4. Push code lên:

```bash
git remote add origin https://github.com/YOUR_USERNAME/jira-telegram-bot.git
git branch -M main
git push -u origin main
```

## Bước 2: Deploy trên Render

### 2.1. Tạo Web Service

1. Đăng nhập vào https://render.com
2. Click **New +** → **Web Service**
3. Chọn **Connect GitHub** và authorize Render
4. Chọn repository `jira-telegram-bot`
5. Click **Connect**

### 2.2. Cấu hình Service

Điền thông tin như sau:

- **Name**: `jira-telegram-bot` (hoặc tên bạn muốn)
- **Region**: Chọn region gần nhất (Singapore cho VN)
- **Branch**: `main`
- **Root Directory**: để trống
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Instance Type**: `Free`

### 2.3. Thêm Environment Variables

Trong phần **Environment**, click **Add Environment Variable** và thêm:

| Key | Value | Ghi chú |
|-----|-------|---------|
| `TELEGRAM_BOT_TOKEN` | `your_bot_token` | Lấy từ @BotFather |
| `JIRA_BASE_URL` | `https://cntt.vnpt.vn` | URL Jira công ty |
| `JIRA_EMAIL` | `your_email@vnpt.vn` | Email VNPT của bạn |
| `JIRA_API_TOKEN` | `your_jira_token` | Personal Access Token |
| `ALLOWED_USER_IDS` | `123456789,987654321` | (Tùy chọn) Telegram User IDs |

**Lưu ý:** 
- Click vào biểu tượng 🔒 để ẩn các giá trị nhạy cảm
- Để `ALLOWED_USER_IDS` trống nếu muốn cho phép tất cả người dùng

### 2.4. Deploy

1. Click **Create Web Service**
2. Render sẽ bắt đầu build và deploy
3. Đợi khoảng 2-3 phút để hoàn tất

## Bước 3: Kiểm tra

### 3.1. Xem Logs

1. Vào Dashboard của service
2. Click tab **Logs**
3. Bạn sẽ thấy:
   ```
   ✅ Jira Telegram Bot is running...
   📡 Connected to Jira: https://cntt.vnpt.vn
   🤖 Bot is ready to receive commands!
   🌐 Health check server running on port 10000
   ```

### 3.2. Test Bot

1. Mở Telegram
2. Tìm bot của bạn
3. Gửi `/start`
4. Bot sẽ phản hồi nếu deploy thành công

### 3.3. Health Check

Truy cập URL của service (ví dụ: `https://jira-telegram-bot.onrender.com`)
Bạn sẽ thấy:
```json
{
  "status": "ok",
  "message": "Jira Telegram Bot is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Bước 4: Quản lý

### Auto-Deploy

Render tự động deploy khi bạn push code mới lên GitHub:

```bash
git add .
git commit -m "Update bot features"
git push
```

### Xem Logs Real-time

```bash
# Trong Render Dashboard → Logs tab
# Hoặc sử dụng Render CLI
```

### Restart Service

1. Vào Dashboard
2. Click **Manual Deploy** → **Deploy latest commit**
3. Hoặc click **Restart**

### Update Environment Variables

1. Vào Dashboard → **Environment**
2. Sửa giá trị
3. Click **Save Changes**
4. Service sẽ tự động restart

## Lưu ý quan trọng

### Free Tier Limitations

- ⏰ Service sẽ sleep sau 15 phút không hoạt động
- 🔄 Tự động wake up khi có request (có thể mất 30-60 giây)
- 💾 750 giờ/tháng miễn phí
- 🌐 Health check endpoint giúp service không sleep

### Bảo mật

- ✅ Đã thêm `.gitignore` để không commit `.env`
- ✅ Sử dụng Environment Variables trên Render
- ✅ Repository nên để Private
- ✅ Không share URL service công khai

### Monitoring

Render cung cấp:
- 📊 Metrics (CPU, Memory, Network)
- 📝 Logs real-time
- 🔔 Email alerts khi service down
- 📈 Deploy history

## Troubleshooting

### Bot không phản hồi

1. Kiểm tra Logs có lỗi không
2. Verify Environment Variables đã đúng
3. Test Telegram Bot Token với @BotFather
4. Kiểm tra Jira API Token còn hiệu lực

### Service bị crash

1. Xem Logs để tìm lỗi
2. Kiểm tra tất cả Environment Variables
3. Test locally trước khi deploy
4. Restart service

### Deploy failed

1. Kiểm tra `package.json` có đúng không
2. Verify Build Command và Start Command
3. Xem Build Logs để tìm lỗi
4. Đảm bảo tất cả dependencies đã được khai báo

## Nâng cấp (Tùy chọn)

### Sử dụng Paid Plan

Nếu cần service chạy 24/7 không sleep:
- Starter Plan: $7/tháng
- Không giới hạn giờ
- Không sleep
- Nhiều resources hơn

### Thêm Custom Domain

1. Vào Dashboard → **Settings**
2. Scroll xuống **Custom Domain**
3. Thêm domain của bạn
4. Cấu hình DNS theo hướng dẫn

## Tài liệu tham khảo

- [Render Documentation](https://render.com/docs)
- [Render Node.js Guide](https://render.com/docs/deploy-node-express-app)
- [Environment Variables](https://render.com/docs/environment-variables)

## Hỗ trợ

Nếu gặp vấn đề:
1. Kiểm tra Logs trên Render
2. Xem phần Troubleshooting ở trên
3. Test bot locally trước
4. Liên hệ Render Support nếu cần