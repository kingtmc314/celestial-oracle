import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#060913',
};

export const metadata: Metadata = {
  title: '天機全維度命理觀星台 | Celestial Oracle · 24-School Local Prediction',
  description:
    '100% Local Zero-Cloud 24-School Full-Lineage Metaphysics Engine combining Eastern Metaphysics, Western Astrology & Occult, and Modern Holistic Systems with <0.005% astronomical precision.',
  manifest: './manifest.webmanifest',
  icons: {
    icon: [
      { url: './icon.svg', type: 'image/svg+xml' },
      { url: './icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: './apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: '天機觀星台',
    statusBarStyle: 'black-translucent',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" className="dark">
      <body className="celestial-bg min-h-screen overflow-x-hidden text-[#f4efe6] antialiased selection:bg-[#d4af63]/30 selection:text-[#f8e7bc]">
        {children}
      </body>
    </html>
  );
}
