import type { Metadata } from "next";
import "./globals.css";
import { Analytics } from '@vercel/analytics/next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';

export const metadata: Metadata = {
  title: 'Hallucination Detector - Olostep',
  description: 'Detect LLM Hallucinations in Your Content with Olostep API.',
  metadataBase: new URL('https://demo.olostep.com/hallucination-detector'),
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
  openGraph: {
    title: 'Hallucination Detector - Olostep',
    description: 'Detect LLM Hallucinations in Your Content.',
    url: 'https://demo.olostep.com/hallucination-detector',
    siteName: 'Hallucination Detector',
    images: [
      {
        url: '/opengraph-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Hallucination Detector',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hallucination Detector - Olostep',
    description: 'Detect LLM Hallucinations in Your Content.',
    images: ['https://demo.olostep.com/hallucination-detector/opengraph-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}


