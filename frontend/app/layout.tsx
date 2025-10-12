import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import "@rainbow-me/rainbowkit/styles.css";
import { RainbowKitProviders } from "@/lib/rainbowkit-provider";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Voting app",
  description: "A decentralized voting application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
      style={{overflowX: "hidden"}}
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <RainbowKitProviders>
          {children}
        </RainbowKitProviders>
        <Toaster />
      </body>
    </html>
  );
}
