import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PSP Video Converter",
  description: "Convert videos to PSP-compatible MP4",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="bg-gray-950 text-gray-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
