# Bàn giao: đọc trước khi làm tiếp trên máy khác

Tài liệu này ghi lại mọi thứ cần biết để làm tiếp dự án trên một máy mới (ví dụ MacBook): dự án là gì, các quyết định đã chốt, cách dựng môi trường, trạng thái hiện tại và việc còn dở. Bộ nhớ của Claude Code không theo repo sang máy khác, nên mọi quyết định quan trọng phải nằm ở đây.

Cập nhật lần cuối: 2026-12-07.

## 1. Dự án là gì

"ARAM Hỗn Loạn" (ARAM: Mayhem) là chế độ chơi của Liên Minh Huyền Thoại. Dự án giúp người chơi Việt Nam chọn lõi (augment) và lên đồ cho từng tướng. Có hai phần:

| Phần | Công nghệ | Ở đâu |
|---|---|---|
| Web | Next.js 16, React 19, xuất web tĩnh (`output: 'export'`) | https://aram-mayhem-guide.vercel.app, mã ở thư mục gốc |
| Overlay | Tauri v2 (Rust) + HTML/JS thuần, **Windows** (bản macOS đang làm, cùng mã nguồn) | `apps/desktop/`, file `.exe` trong GitHub Releases (`overlay-v0.1.0`, đang để **bản nháp** nên chỉ chủ repo thấy) |

Repo `thuo-huynh/aram-mayhem-guide` là **công khai**, mã nguồn theo giấy phép MIT (file `LICENSE`). Không commit bí mật nào vào repo.

## 2. Quy tắc bắt buộc (không được phá)

### Chính sách Riot

Người dùng đã gửi ảnh chụp chính sách của Riot, và các điểm dưới đây đã chốt:

- **Không hiện tỉ lệ thắng của lõi ở bất cứ đâu**: không trên web, không trong overlay, không trong dữ liệu gửi xuống trình duyệt (`apps/web/data/site.json` dùng khi build, `apps/web/public/overlay.json`). Thay vào đó, mỗi lõi có:
  - Điểm S+ đến D (`gradeOf` trong `lib/build.mjs`), so với mức trung bình của chính tướng đó.
  - Số trận.

  Có test kiểm tra rằng `overlay.json` không chứa chữ `winRate`.
- Tỉ lệ thắng của **tướng** thì được phép hiện.
- Không đọc ba thẻ lõi đang được mời chọn trong trận, không gợi ý "nên lấy", không làm gì kiểu ra quyết định thay người chơi. Công cụ chọn lõi trước đây ("picker") đã bị xóa vì lý do này; đừng làm lại.
- Overlay chỉ hiện dữ liệu tĩnh, là những gì người chơi đã xem được trước trận. Không đọc bộ nhớ game, không đổi theo diễn biến trận.
- Overlay chưa phát cho người khác cho đến khi đăng ký và được Riot duyệt. Release `overlay-v0.1.0` đang để bản nháp (draft); chỉ chuyển sang công khai sau khi Riot duyệt. Trang giới thiệu ghi Windows và macOS là "Sắp ra mắt", chưa có nút tải.

### Giấy phép dữ liệu

Số liệu từ [aramhex-data](https://github.com/czgreat/aramhex-data) theo giấy phép CC BY-NC 4.0, nên **không được dùng cho mục đích thương mại**: không quảng cáo, không nhận donate.

### Bí mật

- Địa chỉ Deploy Hook của Vercel chỉ nằm trong GitHub secret `VERCEL_DEPLOY_HOOK`. Không dán nó vào code, log hay chat.
- Mật khẩu LCU (trong lockfile của client LoL) không bao giờ được in ra.

## 3. Kiến trúc

### Cấu trúc thư mục

npm workspaces: `apps/web` (Next.js, kèm `lib/` và `scripts/` của bước lấy dữ liệu) và `apps/desktop` (Tauri, một mã nguồn cho Windows và macOS). Hai app không import code của nhau: overlay chỉ tải `overlay.json` từ web qua HTTP. Chạy lệnh từ thư mục gốc (`npm run dev`, `npm run desktop`...), xem `package.json` ở gốc.

Vercel build từ thư mục gốc theo `vercel.json` (cài riêng workspace web, xuất ra `apps/web/out`).

### Luồng dữ liệu (web)

Các đường dẫn dưới đây tính từ `apps/web/`.

```
aramhex-data (GitHub)  ┐
Data Dragon vi_VN      ├─► scripts/data.mjs ─► lib/build.mjs buildSite() ─► data/site.json      (web đọc khi build)
CommunityDragon        ┘                    └► lib/overlay.mjs buildOverlay() ─► public/overlay.json (overlay tải về)
                                             └► tải hình về public/img/
```

`data/`, `public/img/` và `public/overlay.json` không nằm trong git. Muốn có chúng thì chạy `npm run data`.

Bước `npm run data` dừng lại báo lỗi khi:
- dưới 90% tướng có đủ lõi, phép, giày hoặc bộ đồ; hoặc
- có hình tải về bị hỏng.

### Các file chính (trong `apps/web/`)

- `lib/build.mjs`: hàm thuần.
  - `buildSite`: dựng dữ liệu cho web.
  - `tierOf`: bậc tướng. Tính trên tỉ lệ thắng (%), làm tròn 1 chữ số: S ≥54, A ≥52, B ≥50, C ≥48, còn lại là D.
  - `gradeOf`: điểm lõi. Tính trên độ chênh so với trung bình của tướng, đơn vị điểm %: S+ ≥5, S ≥3, A ≥1, B ≥-1, C ≥-3, còn lại là D.
  - `cleanDesc`: dọn mô tả lõi. Giá trị số không có trong dữ liệu game được thay bằng chữ ("một phần", "vài giây", "một lượng").
- `lib/styles.mjs`: gắn nhãn lối chơi cho lõi (haste, ultimate, crit, attack, magic, tank, heal) bằng từ khóa. Sửa nhãn sai bằng cách thêm vào `OVERRIDES`. Lối chơi mặc định của một tướng là lối có độ "được chọn nhiều hơn mức thường" cao nhất, không xét tỉ lệ thắng.
- `lib/build.test.mjs`: test, chạy bằng `npm test` (19 test).
- `app/`: các trang web.
  - `/tuong/[slug]`: trang tướng.
  - `/loi`, `/loi/[id]`: trang lõi.
  - `/xep-hang`: bảng xếp hạng.
  - `/gioi-thieu`: trang giới thiệu (landing) cho web, Windows và macOS. Mã ở `app/gioi-thieu/`, CSS riêng trong `landing.css`, thiết kế ở artboard Landing trong canvas.
- `.github/workflows/refresh.yml`: chạy mỗi ngày lúc 22:00 UTC (05:00 giờ Việt Nam), gọi Deploy Hook để Vercel build lại với số liệu mới.

### Overlay (`apps/desktop/`)

- `src-tauri/src/main.rs`:
  - Cửa sổ trong suốt, luôn nằm trên cùng, chuột bấm xuyên qua (trừ khi đang ở chế độ chỉnh).
  - Phím tắt toàn cục: `Ctrl+Shift+A` (đổi kiểu hiển thị), `Ctrl+Shift+S` (đổi lối chơi), `Ctrl+Shift+D` (chế độ chỉnh), `Ctrl+Shift+F` (độ đậm nền khung, lưu trong `localStorage`).
  - Khay hệ thống (`tray()` trong `main.rs`): ẩn/hiện, chỉnh vị trí, mở web, khởi động cùng Windows (`tauri-plugin-autostart`), thoát.
  - Chế độ chơi: `lcu::mode` đọc `/lol-gameflow/v1/session`; chỉ `KIWI` (ARAM Hỗn Loạn) mới hiện build, chế độ khác trang chỉ báo ngắn (sự kiện `other-mode`).
  - Lệnh `overlay_data` tải `overlay.json` từ phía Rust.
- `src-tauri/src/live.rs`: mỗi 3 giây xác định tướng đang chơi.
  - Ưu tiên Live Client Data API `https://127.0.0.1:2999/liveclientdata` (khi đang trong trận).
  - Nếu không có thì hỏi LCU (lúc chọn tướng).
  - `Hold` giữ tướng cũ thêm khoảng 60 giây, để overlay không bị trống lúc màn hình tải trận.
- `src-tauri/src/lcu.rs`: đọc lockfile của client (định dạng `name:pid:port:password:protocol`), rồi gọi `/lol-champ-select/v1/session`.
  - Thư mục cài game:
    - Windows: biến môi trường `ARAM_LOL_DIR`, rồi registry `HKCU`/`HKLM` `...\Uninstall\Riot Game league_of_legends.live` → `InstallLocation`.
    - Máy khác: chỉ đọc `ARAM_LOL_DIR`.
- `src-tauri/src/view.rs`: ba kiểu hiển thị theo vòng: đầy đủ → gọn → ẩn.
- `ui/main.js`: giao diện.
  - Ở chế độ chỉnh, bấm giữ ở bất cứ đâu trên overlay là kéo được (`startDragging`).
  - Rê chuột lên lõi để xem mô tả.
  - Lối chơi đã chọn được lưu riêng cho từng tướng trong `localStorage`.
  - Tự tải lại dữ liệu mỗi 6 giờ.
- Biến môi trường dùng khi thử:
  - `ARAM_FAKE_CHAMPION=Alistar`: giả lập tướng đang chơi.
  - `ARAM_DATA_URL=http://localhost:3000/overlay.json`: đọc dữ liệu từ web chạy trên máy.
- Test: `cargo test` trong `apps/desktop/src-tauri` (8 test).

### Thiết kế

`design/canvas/project/` chứa các artboard thiết kế (web và overlay), được xuất bản thành một canvas artifact trên claude.ai. Giao diện nên bám theo các artboard này.

## 4. Dựng môi trường trên MacBook

```
brew install node@22 gh            # hoặc dùng nvm
gh auth login                      # tài khoản thuo-huynh
gh repo clone thuo-huynh/aram-mayhem-guide
cd aram-mayhem-guide
npm install
npm run data                       # khoảng 40 MB hình
npm run dev                        # http://localhost:3000
npm test
```

Deploy thủ công lên Vercel (bình thường không cần, vì đã có workflow chạy mỗi ngày):

```
npm i -g vercel
vercel login
vercel link                        # chọn scope thuong-huynhs-projects, project aram-mayhem-guide
vercel --prod
```

Làm với overlay trên Mac:

```
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
xcode-select --install
cd apps/desktop/src-tauri && cargo test     # test chạy được trên Mac
```

`npm run desktop` chạy được trên Mac, nhưng overlay được viết cho Windows. Xem mục 6.

Claude Code: `CLAUDE.md` đã cấu hình bộ kỹ năng của Matt Pocock:
- Issue nằm trên GitHub Issues.
- Nhãn phân loại xem ở `docs/agents/`.

## 5. Trạng thái hiện tại

Đã xong:
- Web chạy công khai và tự cập nhật mỗi ngày.
- Bản overlay `v0.1.0` đã đóng gói. Đã thử: nhận tướng khi có `ARAM_FAKE_CHAMPION`, kết nối LCU ở sảnh chờ, kéo overlay ở chế độ chỉnh.

Chưa thử:
- Chọn tướng thật trong client và một trận thật.
- Các phím tắt trong lúc đang chơi.

Issue đang mở: #19 (ý tưởng: lọc theo phân khúc). #20 (mở rộng chế độ khác) đã đóng: giữ tập trung ARAM Hỗn Loạn. Thuật ngữ xem `GLOSSARY.md`, quyết định lớn xem `docs/adr/`.

## 6. Việc có thể làm tiếp

1. **Thử overlay trong trận thật** trên Windows, sửa những lỗi gặp phải.
2. **Dự phòng khi không đọc được registry**: đọc dòng lệnh của tiến trình `LeagueClientUx.exe` (`--app-port`, `--remoting-auth-token`) để tìm cổng và mật khẩu LCU. Đã đề xuất nhưng chưa làm.
3. **Đăng ký app với Riot** (developer portal) trước khi phát cho người khác.
4. **Hỗ trợ macOS cho overlay** (chưa làm và chưa kiểm chứng). Những điểm cần xử lý:
   - Lockfile trên Mac thường ở `/Applications/League of Legends.app/Contents/LoL/lockfile`. Thêm nhánh `#[cfg(target_os = "macos")]` cho `install_dir()` trong `lcu.rs`.
   - Cửa sổ trong suốt trên macOS cần bật `"macOSPrivateApi": true` trong `tauri.conf.json` (mục `app`).
   - Phím tắt `Ctrl+Shift+...` vẫn chạy trên Mac, nhưng người dùng Mac quen `Cmd`. Có thể dùng `CommandOrControl`.
   - Cần kiểm tra overlay có hiện được đè lên game LoL trên Mac không (cấp độ cửa sổ, Spaces, chế độ toàn màn hình).
   - Đóng gói: `npm run desktop:package` trên Mac sẽ ra `.app`/`.dmg`. `bundle.targets` hiện chỉ có `nsis` và `msi`, cần thêm `app`/`dmg`.

## 7. Lưu ý khi làm việc

- Trước khi thêm tính năng mới có dùng số liệu, đối chiếu với mục 2 (chính sách Riot).
- Sau khi sửa `apps/web/lib/`, chạy `npm test`. Sau khi sửa Rust, chạy `cargo test`.
- Đổi định dạng `overlay.json` thì phải sửa cả `apps/desktop/ui/main.js`, vì app đã phát hành vẫn đọc file trên web.
- Commit lên nhánh `main` và push là Vercel tự deploy.
- Phát hành bản overlay mới (trên Windows):
  1. Tăng `version` trong `apps/desktop/src-tauri/tauri.conf.json`.
  2. `npm run desktop:package`: ra bộ cài `bundle/nsis/*-setup.exe` (cài cho người dùng hiện tại, không cần admin) và `bundle/msi/*.msi`, kèm `aram-overlay.exe` chạy trực tiếp, trong `apps/desktop/src-tauri/target/release/`. Tên publisher phải không dấu, vì MSI không nhận chữ tiếng Việt.
  3. Đổi tên file cho khỏi dấu cách (ví dụ `ARAM-Hon-Loan-Overlay_X.Y.Z_x64-setup.exe`), rồi `gh release create overlay-vX.Y.Z <các file> --draft`. Chỉ bỏ `--draft` (hoặc `gh release edit ... --draft=false`) sau khi Riot duyệt. Khi sửa ghi chú hay thay file của release nháp bằng `gh release edit`, luôn thêm `--draft=true`: thiếu cờ này, `gh` công khai release luôn (đã xảy ra một lần, ngày 2026-12-07).
