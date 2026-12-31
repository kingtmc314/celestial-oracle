import type { Metadata, Viewport } from 'next';
import './globals.css';
import { RegisterServiceWorker } from '@/components/RegisterServiceWorker';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#060913',
};

export const metadata: Metadata = {
  title: '天機全維度命理觀星台 | Celestial Oracle · 28-School Local Prediction & Date Selector',
  description:
    '100% Local Zero-Cloud 28-School Full-Lineage Metaphysics & Auspicious Date Engine with Clarification Gate, Provenance Audit Cards, Solar Return, Firdaria, San Shi United & <0.005% astronomical precision.',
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
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
