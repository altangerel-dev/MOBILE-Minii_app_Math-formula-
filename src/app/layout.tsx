import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Томьёоны дэвтэр · Математик",
  description:
    "1–12-р ангийн математик болон хэмжих нэгжийн томьёонуудыг хайж, хадгалж, давтаарай.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
