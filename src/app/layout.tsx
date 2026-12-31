import type { Metadata, Viewport } from "next";
import { Manrope, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";
import { InstallPrompt } from "@/components/InstallPrompt";
import { SkipLink } from "@/components/SkipLink";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { NativePlatformIntegration } from "@/components/NativePlatformIntegration";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  variable: "--font-noto-naskh-arabic",
  subsets: ["arabic"],
  display: "swap",
  preload: false, // loads on demand when Arabic text renders
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // Required for safe area insets on iOS
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f5ec" },
    { media: "(prefers-color-scheme: dark)", color: "#061116" },
  ],
};

export const metadata: Metadata = {
  title: { default: "Deen Companion", template: "%s | Deen Companion" },
  description: "A modern, minimal web app to assist with daily Islamic worship and reflection.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Deen",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${manrope.variable} ${notoNaskhArabic.variable} app-shell font-sans antialiased min-h-screen flex flex-col`}
      >
        <SkipLink />
        <ThemeProvider>
          <AuthProvider>
            <NativePlatformIntegration />
            <Header />
            <main id="main-content" className="app-main flex flex-1 flex-col" tabIndex={-1}>
              {children}
            </main>
            <Footer />
            <BottomNavigation />
          </AuthProvider>
        </ThemeProvider>
        <ServiceWorkerRegistration />
        <InstallPrompt />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
