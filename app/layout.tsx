import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Najah Audit Engine",
  description: "Internal brand audit tool — Najah Media",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#0D0D1A] text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
