import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NextGen IT Academy",
  description: "Advanced IT Education Platform",
};

export const dynamic = "force-dynamic";

import { Providers } from "./providers";
import {
  ConditionalNavbar,
  ConditionalFooter,
  ConditionalMain,
} from "../components/layout/ConditionalLayout";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased bg-[#0B0F1A] text-white flex flex-col min-h-screen overflow-x-hidden`}
      >
        <Providers>
          <ConditionalNavbar />
          <ConditionalMain>{children}</ConditionalMain>
          <ConditionalFooter />
        </Providers>
      </body>
    </html>
  );
}
