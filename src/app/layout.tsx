import React from "react";
import type { Metadata } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/ui/Sidebar";
import GlobalHeader from "@/components/GlobalHeader";

const robotoMono = Roboto_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-roboto-mono" });

export const metadata: Metadata = {
  title: "XP — Personal Life OS",
  description: "A single cockpit that replaces separate trackers for work, applications, creative writing, fitness, diet, coding, and a knowledge library.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={robotoMono.variable}>
        <div className="flex flex-row h-screen w-screen overflow-hidden bg-[#121214]">
          <React.Suspense fallback={<div className="w-16 h-full bg-[#121214] border-r border-[#2c2c2e]" />}>
            <Sidebar />
          </React.Suspense>
          <div className="flex-1 flex flex-col h-full overflow-hidden relative">
            <React.Suspense fallback={<div className="h-16 w-full bg-[#121214] border-b border-[#2c2c2e]" />}>
              <GlobalHeader />
            </React.Suspense>
            <main className="flex-1 overflow-y-auto w-full custom-scrollbar">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
