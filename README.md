# ARAM Hỗn Loạn

Hướng dẫn chọn lõi và lên đồ cho chế độ ARAM Hỗn Loạn, gồm hai phần:

- **Web** (Next.js, web tĩnh): https://aram-mayhem-guide.vercel.app. Trang giới thiệu: https://aram-mayhem-guide.vercel.app/gioi-thieu
- **Overlay cho Windows và macOS** (Tauri, sắp ra mắt): hiện build của tướng đang chơi đè lên game, khỏi alt-tab. Mã nguồn trong [`apps/desktop/`](apps/desktop/README.md).

## Cấu trúc thư mục

Một repo, nhiều app (npm workspaces, bố cục `apps/` theo ví dụ [with-npm](https://github.com/vercel/turborepo/tree/main/examples/with-npm) của Turborepo):

```
apps/
  web/       Next.js: trang web và bước lấy dữ liệu (lib/, scripts/)
  desktop/   Tauri: overlay. Cùng mã nguồn build ra bản Windows và macOS
design/      artboard thiết kế
docs/        tài liệu (HANDOFF.md, agents/)
```

Lệnh ở thư mục gốc: `npm run data | dev | build | test` cho web, `npm run desktop` (chạy overlay khi phát triển), `npm run desktop:build` (chỉ file `.exe`) và `npm run desktop:package` (thêm bộ cài setup `.exe` và `.msi`).

## Tính năng

**Web**
- Trang từng tướng: bậc tướng, bộ đồ chính, giày, phép bổ trợ, lõi theo độ hiếm và theo lối chơi.
- Trang lõi: danh sách lõi kèm điểm (S+ đến D) và những tướng hợp nhất với từng lõi.
- Lối chơi mặc định cho mỗi tướng (lối chơi được chọn nhiều nhất), đổi được.
- Có ghi chú giải thích các con số % trên mỗi màn hình; giữ màn hình sáng khi đang xem; nhớ các tướng xem gần đây.

**Overlay**
- Tự nhận ra tướng: lúc chọn tướng (qua client LoL) và trong trận (qua Live Client Data API của game). Không cần đăng nhập, không cần nhập đường dẫn cài game.
- Phím tắt:
  - `Ctrl+Shift+A`: đổi kiểu hiển thị (đầy đủ → gọn → ẩn).
  - `Ctrl+Shift+S`: đổi lối chơi.
  - `Ctrl+Shift+D`: bật chế độ chỉnh. Ở chế độ này kéo được overlay đi chỗ khác, và rê chuột lên lõi để xem mô tả.
  - `Ctrl+Shift+F`: đổi độ đậm của nền khung (75% → 55% → 95%), app nhớ mức đã chọn.
- Chỉ hiện build ở ARAM Hỗn Loạn. Ở chế độ khác (Xếp hạng, ARAM thường…) overlay chỉ báo "Chỉ hỗ trợ ARAM Hỗn Loạn" rồi ẩn.
- Biểu tượng ở khay hệ thống: bấm trái để ẩn/hiện; bấm phải mở menu Ẩn/Hiện, Chỉnh vị trí, Mở web, Khởi động cùng Windows, Thoát.
- Game phải để chế độ **Borderless** (không viền); overlay không hiện được trên chế độ Fullscreen.

## Tải overlay

Chưa mở tải: overlay đang chờ Riot duyệt. Bấm **Watch → Custom → Releases** trên repo này để được báo khi có bản đầu tiên.

Khi mở tải: vào mục [Releases](../../releases), tải bộ cài `ARAM-Hon-Loan-Overlay_..._x64-setup.exe` (cài cho tài khoản của bạn, không cần quyền admin, gỡ trong Settings → Apps). Bản `.msi` và bản chạy trực tiếp `aram-overlay.exe` cũng có sẵn. Windows SmartScreen có thể cảnh báo vì file chưa được ký số; bấm **More info → Run anyway**.

## Chính sách Riot

Dự án tuân theo chính sách dành cho ứng dụng bên thứ ba của Riot:

- **Không hiện tỉ lệ thắng của lõi** ở bất cứ đâu, kể cả trong dữ liệu gửi xuống trình duyệt. Thay vào đó, mỗi lõi được chấm điểm S+ đến D so với mức trung bình của chính tướng đó, kèm số trận.
- Không đọc các lõi đang được mời chọn trong trận, và không bảo người chơi phải chọn gì.
- Overlay chỉ hiện dữ liệu tĩnh, là những gì người chơi đã xem được trước trận.

## Chạy web trên máy (Node 22 trở lên)

```
npm install
npm run data   # lấy số liệu, tải hình (khoảng 40 MB), tạo apps/web/public/overlay.json
npm run dev    # http://localhost:3000
npm test
```

Cách chạy và build overlay: xem [`apps/desktop/README.md`](apps/desktop/README.md).

## Cập nhật khi game ra bản mới

1. Chờ [aramhex-data](https://github.com/czgreat/aramhex-data) có bản mới (`latest.json`).
2. Xóa `apps/web/public/img/` để tải lại hình (hình đã có sẽ không được tải lại).
3. Chạy `npm run data`. Xem các dòng cảnh báo, số lõi thiếu mô tả và dòng `images: x/y`. Bước này dừng lại báo lỗi nếu thiếu quá 10% dữ liệu hoặc có hình tải hỏng.
4. Chạy `npm run dev`, mở vài trang tướng để kiểm tra.
5. Deploy lại. Số phiên bản ở chân trang tự đổi theo dữ liệu.

Overlay tự tải `overlay.json` mới từ web mỗi 6 giờ, nên **không cần build lại app** khi dữ liệu đổi.

## Deploy lên Vercel

`npm run build` tự chạy bước lấy dữ liệu rồi xuất web tĩnh, nên mỗi lần deploy đều dùng số liệu mới nhất.

```
npx vercel --prod
```

## Tự cập nhật mỗi ngày

GitHub Actions (`.github/workflows/refresh.yml`) gọi một Deploy Hook của Vercel lúc 05:00 giờ Việt Nam để build lại với số liệu mới. Cách thiết lập (chỉ làm một lần):

1. Trên Vercel: project `aram-mayhem-guide` → Settings → Git → Deploy Hooks. Tạo hook cho nhánh `main`, rồi sao chép địa chỉ.
2. Trên GitHub: repo → Settings → Secrets and variables → Actions → New repository secret. Đặt tên `VERCEL_DEPLOY_HOOK`, giá trị là địa chỉ vừa chép. Không dán địa chỉ này vào code hay chat: ai có nó đều kích hoạt build được.
3. Thử ngay: tab Actions → Refresh data → Run workflow, rồi xem bản deploy mới trên Vercel.

Với repo công khai, GitHub tự tắt lịch chạy nếu repo không có hoạt động nào trong 60 ngày. Khi đó vào tab Actions → Refresh data → **Enable workflow** để bật lại.

## Lối chơi

Nhãn lối chơi được đoán từ tên và mô tả của lõi, trong file `apps/web/lib/styles.mjs`. Nếu một lõi bị gắn sai hoặc thiếu nhãn, thêm nó vào `OVERRIDES` trong file đó, rồi chạy lại `npm run data`.

## Nguồn và giấy phép

- Mã nguồn: giấy phép [MIT](LICENSE).
- Số liệu: aramhex-data, giấy phép CC BY-NC 4.0. **Không được dùng cho mục đích thương mại** (không quảng cáo, không nhận donate).
- Tên và hình: Data Dragon và CommunityDragon. Hình ảnh © Riot Games. Dự án không liên kết với Riot Games.

## Giới hạn

- Số liệu lấy từ máy chủ Trung Quốc.
- Dữ liệu game không có giá trị số trong mô tả lõi, nên những chỗ đó hiện bằng chữ, ví dụ "một phần", "vài giây", "một lượng". Một số lõi không có mô tả.
- Overlay chưa được thử trong một trận thật.
