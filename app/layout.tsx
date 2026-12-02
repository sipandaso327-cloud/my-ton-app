import type { Metadata, Viewport } from "next";
import "./globals.css";
import TonProvider from "./TonProvider";

export const metadata: Metadata = {
  title: "Jury Token",
  description: "Mine • Earn • Grow",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#080d18",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="m-0 min-h-screen bg-[#080d18] text-white">
        <TonProvider>
          {children}
        </TonProvider>
      </body>
    </html>
  );
}
