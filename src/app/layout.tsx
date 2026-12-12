import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Inter, JetBrains_Mono } from "next/font/google";
// Library CSS first, so our theme overrides in globals.css win.
import "mafs/core.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Logo } from "@/components/Logo";
import { APP_NAME, APP_TAGLINE, colors } from "@/config";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: APP_TAGLINE,
};

export const viewport: Viewport = {
  themeColor: colors.bg,
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-bg text-ink">
        <header className="z-30 border-b border-line/70 bg-bg/85 backdrop-blur-md sm:sticky sm:top-0">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="flex min-h-11 items-center rounded-xl" aria-label={`${APP_NAME} home`}>
              <Logo />
            </Link>
            <Link href="/" className="btn btn-secondary min-h-11 text-sm">
              New question
            </Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
