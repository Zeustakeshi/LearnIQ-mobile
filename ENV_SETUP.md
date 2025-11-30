# 🔐 Hướng dẫn cấu hình biến môi trường

## 📋 Giới thiệu

File này chứa hướng dẫn thiết lập các biến môi trường cần thiết để chạy ứng dụng LearnIQ.

## 🚀 Bắt đầu nhanh

1. **Copy file mẫu**

   ```bash
   cp .env.example .env
   ```

2. **Điền thông tin vào file `.env`**
   - Mở file `.env` và thay thế các giá trị placeholder bằng credentials thực tế

## 🔑 Các biến môi trường cần thiết

### 1. Authentication (Clerk)

```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
```

**Cách lấy:**

- Truy cập [Clerk Dashboard](https://dashboard.clerk.com/)
- Chọn ứng dụng của bạn
- Vào **API Keys** → Copy **Publishable Key**

---

### 2. Firebase Configuration

```env
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:xxxxx
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

**Cách lấy:**

- Truy cập [Firebase Console](https://console.firebase.google.com/)
- Chọn project của bạn
- Vào **Project Settings** (⚙️) → **General**
- Scroll xuống phần **Your apps** → Chọn Web app
- Copy toàn bộ `firebaseConfig` object

---

### 3. Google Gemini AI

```env
EXPO_PUBLIC_GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
EXPO_PUBLIC_GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models
EXPO_PUBLIC_GEMINI_MODEL=gemini-2.0-flash
```

**Cách lấy:**

- Truy cập [Google AI Studio](https://aistudio.google.com/app/apikey)
- Đăng nhập bằng Google Account
- Click **Get API Key** → **Create API key**
- Copy API key vừa tạo

**Lưu ý:**

- Gemini API có quota miễn phí
- URL và Model có thể giữ nguyên như mặc định

---

### 4. API Base URL (Optional)

```env
EXPO_PUBLIC_API_BASE_URL=
```

**Sử dụng:**

- Để trống khi development
- Điền URL production khi deploy: `https://api.your-domain.com`

---

## ⚠️ Lưu ý bảo mật

### ✅ NÊN LÀM:

- ✅ Luôn commit file `.env.example` (không chứa credentials thật)
- ✅ Đảm bảo `.env` có trong `.gitignore`
- ✅ Không bao giờ commit file `.env` lên Git
- ✅ Sử dụng biến môi trường khác nhau cho mỗi môi trường (dev/staging/prod)
- ✅ Rotate (thay đổi) API keys định kỳ

### ❌ KHÔNG NÊN:

- ❌ Hardcode API keys trực tiếp trong source code
- ❌ Share file `.env` qua email/chat
- ❌ Upload `.env` lên public repository
- ❌ Screenshot file `.env` và share

---

## 🔍 Kiểm tra cấu hình

Sau khi thiết lập xong, chạy lệnh sau để kiểm tra:

```bash
npm start
```

Nếu thiếu biến môi trường, ứng dụng sẽ báo lỗi cụ thể.

---

## 📝 Cấu trúc file `.env`

```
.env                 # Credentials thật (KHÔNG commit)
.env.example         # Template mẫu (CÓ commit)
.gitignore           # Chứa .env để ignore
```

---

## 🆘 Troubleshooting

### Lỗi: "API Key not found"

→ Kiểm tra tên biến môi trường có đúng không (phải bắt đầu với `EXPO_PUBLIC_`)

### Lỗi: "Firebase configuration error"

→ Kiểm tra tất cả 7 biến Firebase đã được điền đầy đủ

### Lỗi: "Gemini API failed"

→ Kiểm tra API key có hợp lệ và chưa hết quota

---

## 📞 Hỗ trợ

Nếu gặp vấn đề, vui lòng:

1. Kiểm tra lại file `.env` có đúng format không
2. Đảm bảo tất cả credentials đã được copy chính xác
3. Restart development server: `npm start --reset-cache`

---

**Lưu ý:** File này được tạo tự động để hỗ trợ team dev. Mọi thắc mắc xin liên hệ lead developer.
