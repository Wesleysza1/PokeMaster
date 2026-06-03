// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PokeMaster - Pokémon Roguelike",
  description: "Um roguelike estratégico de Pokémon jogável direto no browser.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="h-full bg-slate-950 antialiased select-none">
      <body
        className={`${inter.className} h-full overflow-hidden touch-none bg-slate-950 text-slate-100`}
      >
        {/* 🔥 CORREÇÃO: Removido o max-w-md rígido daqui para a UI respirar no monitor */}
        <main className="h-full w-full relative">
          {children}
        </main>
      </body>
    </html>
  );
}