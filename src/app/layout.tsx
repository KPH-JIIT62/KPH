import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-provider";
import { AccountProvider } from "@/components/account-provider";
import Footer16 from "@/components/ui/footer-16";
import { defaultTheme, themeInitScript, themeStyles } from "@/config/theme";
import "@fontsource/geist/400.css";
import "@fontsource/geist/500.css";
import "@fontsource/geist/600.css";
import "@fontsource/geist/700.css";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Knuth Programming Hub",
    template: "%s · Knuth Programming Hub",
  },
  description:
    "Explore competitive programming contests, learning sessions, and the KNUTH Programming Hub community at JIIT.",
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-theme={defaultTheme}
      suppressHydrationWarning
    >
      <head>
        <style id="app-theme">{themeStyles}</style>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <AuthProvider>
            <AccountProvider>
              <main className="flex-1">{children}</main>
              <Footer16 />
            </AccountProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
