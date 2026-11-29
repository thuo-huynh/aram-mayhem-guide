# ARAM Hỗn Loạn

Web tĩnh (Next.js) tra lõi mạnh nhất theo tướng.

## Chạy trên máy (Node 22 trở lên)

```
npm install
npm run data   # lấy số liệu và tải hình (khoảng 40 MB)
npm run dev    # http://localhost:3000
npm test
```

## Cập nhật khi game ra bản mới

1. Chờ [aramhex-data](https://github.com/czgreat/aramhex-data) có bản mới (`latest.json`).
2. Xóa `public/img/` để tải lại hình (hình đã có sẽ không tải lại).
3. Chạy `npm run data`. Xem dòng cảnh báo, số lõi thiếu mô tả và `images: x/y`.
4. Chạy `npm run dev`, mở vài trang tướng để kiểm tra.
5. Deploy lại. Số bản ở chân trang tự đổi theo dữ liệu.

## Deploy lên Vercel

`npm run build` tự chạy bước lấy dữ liệu rồi xuất web tĩnh, nên mỗi lần deploy đều dùng số liệu mới nhất.

```
npx vercel --prod
```

## Nguồn và giấy phép

- Số liệu: aramhex-data, CC BY-NC 4.0. **Không được dùng cho mục đích thương mại** (không quảng cáo, không donate).
- Tên và hình: Data Dragon và CommunityDragon. Hình ảnh © Riot Games; dự án không liên kết với Riot Games.

## Giới hạn

- Số liệu từ máy chủ Trung Quốc.
- Dữ liệu game không có giá trị số trong mô tả lõi, nên các chỗ đó hiện là `X`. Một số lõi không có mô tả.

## Lối chơi

Nhãn lối chơi được đoán từ tên và mô tả lõi trong `lib/styles.mjs`. Lõi bị gắn sai hoặc thiếu thì thêm vào `OVERRIDES` trong file đó, rồi chạy lại `npm run data`.

## Tự cập nhật mỗi ngày

GitHub Actions (`.github/workflows/refresh.yml`) gọi một Deploy Hook của Vercel lúc 05:00 giờ Việt Nam để build lại với số liệu mới. Thiết lập một lần:

1. Trên Vercel: project `aram-mayhem-guide` → Settings → Git → Deploy Hooks → tạo hook cho nhánh `main`, rồi sao chép địa chỉ.
2. Trên GitHub: repo → Settings → Secrets and variables → Actions → New repository secret, tên `VERCEL_DEPLOY_HOOK`, giá trị là địa chỉ vừa chép. Không dán địa chỉ này vào code hay chat: ai có nó đều kích hoạt build được.
3. Thử ngay: tab Actions → Refresh data → Run workflow, rồi xem bản deploy mới trên Vercel.

GitHub tự tắt lịch nếu repo công khai không có hoạt động trong 60 ngày; repo riêng tư không bị.
