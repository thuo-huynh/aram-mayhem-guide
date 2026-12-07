# Không hiện tỉ lệ thắng của lõi

Chính sách của Riot cho sản phẩm bên thứ ba cấm hiện tỉ lệ thắng của lõi (augment) ở mọi web, app và overlay. Nguồn số liệu có tỉ lệ thắng, nhưng dự án chỉ đưa ra **điểm lõi** (S+ đến D, so với mức trung bình của chính tướng đó) và số trận. Tỉ lệ thắng của lõi không được nằm trong bất cứ thứ gì gửi tới người dùng, kể cả dữ liệu tải xuống trình duyệt và `overlay.json`. Có test kiểm tra điều này.

## Consequences

- Bản đầu của web có hiện tỉ lệ thắng của lõi và một công cụ chọn lõi; cả hai đã bị gỡ. Không làm lại công cụ "nên lấy lõi nào", vì Riot cũng cấm app ra quyết định thay người chơi.
- Tỉ lệ thắng của **tướng** thì vẫn được hiện.
