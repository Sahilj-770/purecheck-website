import type { Metadata } from 'next';
import { Barlow_Condensed, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-barlow',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PURECHECK // Smart IoT Water Purity Telemetry',
  description: 'Pure Water, Pure Life: Your Health in Every Drop. Industrial-grade telemetry and real-time ESP8266 water diagnostics.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#000000] text-[#F4F4F5] font-sans antialiased selection:bg-white selection:text-black min-h-screen overflow-x-hidden">
        {/* Fine Tactile Film Grain Overlay */}
        <div
          className="fixed inset-0 pointer-events-none z-50 grain-overlay opacity-[0.028]"
          aria-hidden="true"
        />
        {/* Content Container */}
        <div className="relative z-10 min-h-screen flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
