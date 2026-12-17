# HSK 3 Speaking Practice

Website tĩnh luyện nói tiếng Trung HSK 3, giao diện trắng–đỏ, dùng HTML/CSS/JavaScript thuần. Không cần backend, không cần cài đặt thư viện.

## Chức năng
- 17 nhóm chủ đề, bao gồm chủ đề khách sạn, chủ đề 5–14 và 6 phần luyện nói mở rộng.
- Câu hỏi tiếng Trung, gợi ý từ vựng/cấu trúc, đáp án mẫu và bản dịch tiếng Việt.
- Đọc câu hỏi/đáp án bằng giọng máy tiếng Trung (Web Speech Synthesis, tùy trình duyệt).
- Nhận diện giọng nói tiếng Trung bằng micro (Web Speech Recognition, tùy trình duyệt).
- Nhập, lưu câu trả lời và đánh dấu tiến độ bằng `localStorage` trên thiết bị/trình duyệt hiện tại.
- Chế độ sáng/tối, tìm kiếm chủ đề, điều hướng câu hỏi.

## Chạy thử trên máy
1. Tải hoặc giải nén thư mục này.
2. Mở `index.html` bằng trình duyệt để xem giao diện.
3. Để thử micro, nên chạy trên HTTPS hoặc localhost. Có thể dùng VS Code + tiện ích Live Server.

## Xuất bản miễn phí bằng GitHub Pages
1. Đăng nhập hoặc tạo tài khoản tại https://github.com/.
2. Chọn **New repository**.
3. Đặt tên ví dụ `hsk3-speaking-practice`, chọn **Public**, rồi chọn **Create repository**.
4. Trong repository, chọn **Add file → Upload files**.
5. Tải lên 4 tệp: `index.html`, `style.css`, `app.js`, `data.js` (và `README.md` nếu muốn).
6. Chọn **Commit changes**.
7. Mở **Settings → Pages**.
8. Trong **Build and deployment**, chọn **Deploy from a branch**.
9. Chọn branch `main`, folder `/ (root)`, rồi bấm **Save**.
10. Chờ GitHub triển khai. Đường dẫn thường có dạng:
   `https://TEN-TAI-KHOAN.github.io/hsk3-speaking-practice/`
   Thay `TEN-TAI-KHOAN` bằng tên tài khoản GitHub của bạn.
11. Mỗi lần sửa website, tải tệp mới lên và commit; GitHub Pages sẽ tự cập nhật.

## Lưu ý về micro
- Nhận diện giọng nói phụ thuộc trình duyệt và dịch vụ nhận diện của trình duyệt; Chrome/Edge thường có hỗ trợ tốt hơn.
- Cần cấp quyền sử dụng micro khi trình duyệt hỏi.
- Micro cần HTTPS hoặc localhost. GitHub Pages cung cấp HTTPS.
- Trên một số thiết bị/trình duyệt, Web Speech Recognition không khả dụng hoặc cần kết nối Internet.
- Website chỉ hiển thị văn bản nhận diện để bạn tự nghe và sửa; không chấm điểm thanh điệu/phát âm chuyên sâu.
- Nút đọc văn bản dùng giọng tiếng Trung có sẵn trên thiết bị/trình duyệt. Nếu thiết bị không có giọng zh-CN, giọng đọc có thể không tự nhiên.

## Dữ liệu và quyền riêng tư
Câu trả lời và tiến độ được lưu trong `localStorage` của trình duyệt trên thiết bị hiện tại. Dữ liệu không tự đồng bộ giữa các thiết bị và không được gửi lên máy chủ của website. Xóa dữ liệu trang web trong trình duyệt có thể làm mất tiến độ.

## Cấu trúc
- `index.html` — cấu trúc trang
- `style.css` — giao diện responsive trắng/đỏ và chế độ tối
- `app.js` — điều hướng, lưu tiến độ, đọc văn bản, nhận diện micro
- `data.js` — câu hỏi, gợi ý, đáp án và bản dịch
