# bat-hu

Trang tĩnh có mật khẩu: https://dbfv.github.io/bat-hu/

Repo này chỉ chứa bản mã (`docs/payload.json`). Nội dung gốc và mật khẩu không nằm trong repo.

- Mã hoá: AES-256-GCM, khoá sinh từ mật khẩu bằng PBKDF2-SHA-256, 600.000 vòng.
- Trình duyệt tự giải mã sau khi nhập đúng mật khẩu. Tải lại trang thì phải nhập lại.
- Số lần nhập không giới hạn. Ai cũng tải được bản mã để dò offline, nên độ mạnh của mật khẩu là lớp bảo vệ duy nhất: tối thiểu 12 ký tự, nên sinh ngẫu nhiên.

## Sửa nội dung hoặc đổi mật khẩu

Cần Node.js 20 trở lên và 2 tệp đã được git bỏ qua, đặt ở thư mục gốc:

- `.password`: mật khẩu, 1 dòng.
- `quotes.json`: `{ "title": "...", "quotes": [{ "text": "...", "by": "...", "note": "không bắt buộc" }] }`

```sh
node tools/encrypt.mjs
git commit -am "Update payload" && git push
```

Đổi mật khẩu không khoá lại được các bản mã cũ trong lịch sử git.

Phông chữ: Barlow Condensed, giấy phép SIL OFL (`docs/fonts/LICENSE`).
