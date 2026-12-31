# Vạch

Demo web app tỉ số thể thao trực tiếp, 11 môn, responsive. Toàn bộ tỉ số, cầu thủ, tỉ lệ và tin tức là dữ liệu giả lập.

- [Mở demo](https://totemteoka.github.io/Vach_score/)
- [Hướng dẫn sử dụng](https://totemteoka.github.io/Vach_score/huong-dan/)
- [Tải APK Android](https://github.com/totemteoka/Vach_score/raw/main/apk/Vach-1.0.apk)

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
- `js/match.js`: trang trận, sân theo dõi bóng, chat
- `js/video.js`: video mô phỏng trận đấu cho 11 môn (canvas), các pha chính, âm thanh khán đài
- `js/extra.js`: chuyên gia và xu ảo, kèo giảm, tổng quan giải, xu hướng, xác suất trực tiếp, tỉ số ghim
- `js/app.js`: điều hướng, sự kiện, vòng lặp trực tiếp
- `css/app.css`: giao diện


## App Android

**[Tải Vach-1.0.apk](https://github.com/totemteoka/Vach_score/raw/main/apk/Vach-1.0.apk)**

Thư mục `android/` bọc bản web thành app (`com.tammi.vach.score`, Android 7.0 trở lên). App không có thư viện native nên một APK chạy trên mọi kiến trúc: arm64-v8a, armeabi-v7a, x86, x86_64.

```
cd android
./gradlew assembleRelease
```

Cần JDK 17 và Android SDK 36. APK nằm ở `android/app/build/outputs/apk/release/`, đang ký bằng khóa debug: cài thử được, chưa đưa lên Play Store được.
