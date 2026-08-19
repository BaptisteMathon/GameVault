import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GameVault | Gère ta collection de jeux vidéo",
  description: "Recherche des jeux, crée des bibliothèques personnalisées et suis ta progression.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <body className={`${inter.className} min-h-screen flex flex-col bg-background text-foreground`}>
        <Navbar/>
        <main className="flex-1 flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}