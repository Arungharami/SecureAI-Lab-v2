import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CommandPaletteProvider } from "@/components/layout/command-palette";
import { THEME_INIT_SCRIPT } from "@/components/layout/theme";
import { TooltipProvider } from "@/components/ui/tooltip";
import { COURSE } from "@/content/course-identity";
import "./globals.css";

const sans = Geist({ variable: "--font-sans-face", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono-face", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: `SecureAI Lab — ${COURSE.codes} · ${COURSE.semester}`,
    template: "%s · SecureAI Lab",
  },
  description:
    "An independent course-support prototype for security engineering with generative AI: TA operations, proposed curriculum, and safe browser-based security labs. Not an official university platform.",
  applicationName: "SecureAI Lab",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <TooltipProvider delayDuration={300}>
          <CommandPaletteProvider>{children}</CommandPaletteProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
