import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wallpaper Generator — Mesh Gradient",
  description:
    "Gerador de wallpapers mesh gradient por interpolação RBF thin-plate-spline. Roda inteiro no navegador.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className="min-h-full text-slate-50 antialiased">{children}</body>
    </html>
  );
}
