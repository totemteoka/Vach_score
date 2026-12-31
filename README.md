# Vạch

Demo web app tỉ số thể thao trực tiếp, 11 môn, responsive. Toàn bộ tỉ số, cầu thủ, tỉ lệ và tin tức là dữ liệu giả lập.

## Chạy

Mở thẳng `index.html`, hoặc:

```
node serve.js
```

rồi vào http://localhost:5177. Không cần cài thư viện hay build.

## Cấu trúc

- `js/data.js`: môn, giải, đội
- `js/sim.js`: bộ mô phỏng trận đấu
- `js/ui.js`: thành phần giao diện, cài đặt
- `js/pages.js`: danh sách trận, giải, đội, cầu thủ, tin tức, dự đoán
- `js/match.js`: trang trận, sân mô phỏng, chat
- `js/app.js`: điều hướng, sự kiện, vòng lặp trực tiếp
- `css/app.css`: giao diện
