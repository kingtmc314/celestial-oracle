import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '天機全維度命理觀星台 | Celestial Oracle · 12-System Local Prediction',
  description:
    '100% Local Zero-Cloud Multi-System Metaphysics Engine combining Eastern Metaphysics, Western Astrology & Occult, and Modern Holistic Systems with <0.005% astronomical precision.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" className="dark">
      <body className="celestial-bg min-h-screen text-[#f4efe6] antialiased selection:bg-[#d4af63]/30 selection:text-[#f8e7bc]">
        {children}
      </body>
    </html>
  );
}
