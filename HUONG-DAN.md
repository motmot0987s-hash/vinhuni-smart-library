# Kết nối tài khoản cho Thư viện thông minh

1. Tạo một dự án Supabase riêng cho đồ án. Trong SQL Editor, chạy toàn bộ `setup.sql` để tạo quyền admin và hàm lấy danh sách đăng ký.
2. Trong Authentication → Users, tạo một tài khoản admin riêng và lấy User UID. Chạy lệnh INSERT đã chú thích ở cuối `setup.sql` với UID đó. Không đưa UID vào file cấu hình vì trang admin kiểm tra quyền tại cơ sở dữ liệu.
3. Điền Project URL và **Publishable key** vào `config.js`. Khóa công khai bắt đầu bằng `sb_publishable_`. Giữ secret key, service_role key và mật khẩu ngoài mã nguồn.
4. Trong Authentication → URL Configuration, thêm URL độc giả vào danh sách Redirect URLs và đặt Site URL cho demo. Với kho hiện tại, URL độc giả là:
   https://motmot0987s-hash.github.io/vinhuni-smart-library/indexnguyen.html
5. Bật đăng nhập Email và xác nhận email. Cấu hình SMTP của dự án nếu dùng đăng ký và thư xác minh với người ngoài nhóm quản trị Supabase. Kiểm tra thư xác minh và đặt lại mật khẩu trước khi chia sẻ.
6. Đưa `indexnguyen.html`, `admin.html` và `config.js` vào thư mục gốc của cùng kho GitHub. `setup.sql` chạy trong Supabase.
7. Mở trang độc giả ở cửa sổ riêng, đăng ký với email thử nghiệm, rồi mở trang admin và bấm Làm mới danh sách. Admin thấy cả tài khoản đang chờ xác minh. Đăng nhập bằng tài khoản độc giả trên trang admin phải bị từ chối.

Link admin sau khi phát hành:
https://motmot0987s-hash.github.io/vinhuni-smart-library/admin.html

Xác thực tài khoản và danh sách quản trị dùng Supabase. Các chức năng sách, thẻ và thanh toán còn dùng dữ liệu mô phỏng trên trình duyệt. Trang độc giả chỉ hiển thị giao diện chính sau khi có phiên đăng nhập. Mã nguồn và dữ liệu mô phỏng trên GitHub Pages là công khai.
