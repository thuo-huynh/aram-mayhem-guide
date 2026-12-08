# Overlay ARAM Hỗn Loạn (Windows)

App nhỏ chạy cạnh game. Khi bạn vào trận, khung ở góc màn hình hiện build soạn sẵn của tướng bạn đang chơi: bộ ba trang bị, giày, phép, lối chơi và lõi hợp nhất (chỉ chữ bậc).

Chỉ dùng thử trên máy của bạn. Chưa phát cho người khác cho đến khi đăng ký và được Riot duyệt.

## Không làm

Không đọc 3 thẻ đang được đưa ra, không gợi ý "nên lấy", không hiện tỉ lệ thắng của lõi, không đổi theo diễn biến trận, không đọc bộ nhớ game. Tướng lấy từ API chính thức của Riot: lúc chọn tướng qua client LoL (LCU), trong trận qua Live Client Data API (`https://127.0.0.1:2999`).

## Dùng

- Game để chế độ **Borderless** (không viền); ở Fullscreen overlay không hiện.
- `Ctrl+Shift+A`: chuyển vòng đầy đủ → gọn (một hàng: tướng, ba món, giày) → ẩn → đầy đủ.
- `Ctrl+Shift+S`: đổi lối chơi; app nhớ lối đã chọn cho từng tướng.
- `Ctrl+Shift+D`: chế độ tương tác. Kéo khung để đổi vị trí, rê chuột lên một lõi để xem mô tả, rồi Enter hoặc Esc để xong; sau đó bấm chuột vào game một lần để game nhận lại bàn phím. Ngoài chế độ này, chuột bấm xuyên qua khung vào game.
- Khay hệ thống (góc phải thanh taskbar): bấm trái để ẩn/hiện; bấm phải để Chỉnh vị trí, Mở web, bật/tắt Khởi động cùng Windows, hoặc Thoát.
- Chỉ hiện build ở ARAM Hỗn Loạn (client báo chế độ chơi `KIWI`); chế độ khác chỉ hiện thông báo ngắn.
- `Ctrl+Shift+F`: đổi độ đậm của nền khung (75% → 55% → 95%) để thấy game phía sau nhiều hay ít; app nhớ mức đã chọn.

## Chạy khi phát triển

Cần Rust (rustup) và Visual Studio Build Tools (C++).

```
npm install        # ở thư mục gốc của repo
npm run desktop
```

Thử khi không có trận: đặt `ARAM_FAKE_CHAMPION=Alistar`. Đổi nguồn số liệu: `ARAM_DATA_URL=http://localhost:3000/overlay.json` (sau `npm run data` và `npm run dev` ở thư mục gốc). Mặc định app đọc `overlay.json` trên web công khai.

Test: `cargo test` trong `apps/desktop/src-tauri`.
