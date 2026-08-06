import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "iPhone - Apple",
  description: "Designed for Apple Intelligence. Discover iPhone 17 Pro, iPhone Air, iPhone 17, and iPhone 17e, along with iPhone 16.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US">
      <body>{children}</body>
    </html>
  );
}
