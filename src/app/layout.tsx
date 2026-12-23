import type { Viewport } from "next";
import { Hanken_Grotesk, Source_Serif_4 } from "next/font/google";
import type { ReactNode } from "react";
import { AppTopBar } from "@/components/layout/AppTopBar";
import { BottomNavigation } from "@/components/layout/BottomNavigation";
import { PreferencesSync } from "@/components/preferences/PreferencesSync";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import { StructuredData } from "@/components/seo/StructuredData";
import { PREPAINT_SCRIPT, THEME_COLORS } from "@/lib/preferences";
import { createRootMetadata, site } from "@/lib/site-metadata";
import "./globals.css";

const uiFont = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
const lyricFont = Source_Serif_4({ subsets: ["latin"], variable: "--font-lyrics", display: "swap" });

export const metadata = createRootMetadata();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: THEME_COLORS.light,
  colorScheme: "light dark"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={site.language} className={`${uiFont.variable} ${lyricFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <StructuredData />
        <PwaRegister />
        <PreferencesSync />
        <AppTopBar />
        <main className="main-with-top-bar main-with-bottom-nav mx-auto min-h-dvh w-full max-w-[720px] px-5 md:px-10 lg:pb-4">
          {children}
        </main>
        <BottomNavigation />
      </body>
    </html>
  );
}
