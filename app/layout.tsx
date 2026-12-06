import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { TesteErroGlobal } from "./teste-erro/teste-erro-global"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Doaí - Conectando pessoas e doações",
  description: "Plataforma de doações locais",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // A variável da fonte fica no <html> porque o globals.css aplica font-sans no <html>
    <html lang="pt-br" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {process.env.E2E_TEST === "true" && <TesteErroGlobal />}
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}