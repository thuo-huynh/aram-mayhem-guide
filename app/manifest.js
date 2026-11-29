export const dynamic = 'force-static';

export default function manifest() {
  return {
    name: 'ARAM Hỗn Loạn',
    short_name: 'Hỗn Loạn',
    description: 'Chọn lõi theo tướng trong ARAM Hỗn Loạn.',
    lang: 'vi',
    start_url: '/',
    display: 'standalone',
    background_color: '#090d14',
    theme_color: '#090d14',
    icons: [192, 512].map(size => ({ src: `/icons/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png' })),
  };
}
