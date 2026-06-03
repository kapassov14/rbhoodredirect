import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Telegram Tracking",
  description: "Tracking redirect for Telegram bot starts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
