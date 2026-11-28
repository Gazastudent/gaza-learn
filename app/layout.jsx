import './globals.css';

export const metadata = {
  title: 'غزة تتعلم',
  description: 'منصة تعلّم عن بعد لطلاب غزة، تعمل بإنترنت ضعيف وبدون اتصال',
};

export const viewport = {
  themeColor: '#0f7b3d',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="manifest" href="/gaza-learn/manifest.webmanifest" />
      </head>
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  window.addEventListener('load', () => navigator.serviceWorker.register('/gaza-learn/sw.js').catch(() => {}));
}`,
          }}
        />
      </body>
    </html>
  );
}
