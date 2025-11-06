# 🎤 Vikara Karaoke Desktop

Ứng dụng karaoke desktop chuyên nghiệp với React, Electron và YouTube API. Hỗ trợ phát video trên màn hình thứ 2 với giao diện điều khiển trên màn hình chính.

## ✨ Tính năng

- 🔍 **Tìm kiếm bài hát**: Tìm kiếm video karaoke từ YouTube hoặc nhập link trực tiếp
- 📋 **Quản lý playlist**: Thêm, xóa, sắp xếp bài hát trong danh sách phát
- 🖥️ **Màn hình kép**: Phát video trên màn hình thứ 2, điều khiển từ màn hình chính
- 🎮 **Điều khiển đầy đủ**: Phát, tạm dừng, chuyển bài, phát lại
- 💾 **Lưu trữ**: Tự động lưu danh sách phát vào localStorage
- 🎨 **Giao diện đẹp**: UI tối giản với hiệu ứng neon, màu nền đen

## 🚀 Cài đặt

### 1. Clone repository và cài đặt dependencies

```bash
npm install
```

### 2. Cấu hình YouTube API Key

1. Tạo file `.env` từ `.env.example`:
```bash
cp .env.example .env
```

2. Lấy YouTube Data API v3 key tại [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

3. Thêm API key vào file `.env`:
```
VITE_YOUTUBE_API_KEY=your_api_key_here
```

### 3. Chạy ứng dụng

**Chế độ development:**
```bash
# Chạy React dev server và Electron cùng lúc
npm run electron:dev
```

**Hoặc chạy riêng:**
```bash
# Chỉ chạy React dev server
npm run dev

# Chỉ chạy Electron (sau khi React server đã chạy)
npm run electron
```

### 4. Build ứng dụng desktop

```bash
# Build React app
npm run build

# Build Electron app (Windows .exe / Mac .dmg / Linux AppImage)
npm run electron:build
```

File build sẽ được tạo trong thư mục `dist-electron/`.

## 📁 Cấu trúc dự án

```
/app
├── /src
│   ├── components/      # React components
│   │   ├── SearchBar.jsx
│   │   ├── SearchResults.jsx
│   │   ├── Playlist.jsx
│   │   └── ControlPanel.jsx
│   ├── utils/           # Utilities
│   │   └── youtubeApi.js
│   ├── App.jsx          # Main React app
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles
├── /electron
│   ├── main.js         # Electron main process
│   └── preload.js      # Electron preload script
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🎯 Hướng dẫn sử dụng

1. **Tìm kiếm bài hát**:
   - Nhập tên bài hát vào ô tìm kiếm
   - Hoặc dán link YouTube trực tiếp
   - Click "Tìm kiếm"

2. **Thêm vào playlist**:
   - Click nút "➕ Thêm" trên video muốn thêm
   - Video sẽ xuất hiện trong danh sách phát

3. **Phát video trên màn hình 2**:
   - Click vào bài hát trong playlist (hoặc chọn bài hiện tại)
   - Click "▶️ Phát trên màn hình 2"
   - Video sẽ tự động mở trên màn hình phụ ở chế độ toàn màn hình

4. **Điều khiển**:
   - **⏸️ Tạm dừng**: Tạm dừng video
   - **▶️ Tiếp tục**: Tiếp tục phát video
   - **⏮️ Trước**: Chuyển về bài trước
   - **⏭️ Tiếp**: Chuyển sang bài tiếp theo
   - **❌ Đóng màn hình 2**: Đóng cửa sổ video

5. **Xóa bài hát**:
   - Click icon 🗑️ trên bài hát trong playlist

## 🔧 Yêu cầu hệ thống

- Node.js 16+ và npm
- Electron 28+
- Màn hình thứ 2 (tùy chọn, nhưng khuyến nghị để có trải nghiệm tốt nhất)

## 📝 Ghi chú

- Ứng dụng cần YouTube Data API v3 key để tìm kiếm video
- Video sẽ tự động chuyển bài khi kết thúc
- Danh sách phát được lưu tự động vào localStorage
- Nhấn ESC trên màn hình video để đóng cửa sổ

## 🐛 Xử lý lỗi

**Lỗi "API Error"**:
- Kiểm tra API key trong file `.env`
- Đảm bảo API key có quyền truy cập YouTube Data API v3

**Màn hình 2 không hiển thị**:
- Kiểm tra kết nối màn hình thứ 2
- Đảm bảo màn hình được nhận diện trong Windows/Mac

**Video không phát**:
- Kiểm tra kết nối internet
- Đảm bảo video không bị giới hạn vùng địa lý

## 📄 License

MIT

## 👨‍💻 Tác giả

Tạo bởi AI Assistant - Dựa trên thiết kế của vikara.vercel.app/karaoke

