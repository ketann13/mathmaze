import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
// Library CSS first, so our theme overrides in globals.css win.
import "mafs/core.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import { APP_NAME, APP_TAGLINE, colors } from "@/config";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: "600",
});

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
      className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-bg text-ink">
        <header className="mx-auto flex w-full max-w-7xl items-center px-4 sm:px-6">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 font-display text-lg tracking-tight"
          >
            <span aria-hidden className="inline-block size-2.5 rounded-full bg-yellow" />
            {APP_NAME}
          </Link>
        </header>
        {children}
      </body>
    </html>
  );
}
