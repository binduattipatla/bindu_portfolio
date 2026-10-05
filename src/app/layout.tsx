import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { PROFILE } from "@/lib/data";
import { ScrollProvider } from "@/lib/scroll";
import { StyledJsxRegistry } from "@/lib/StyledJsxRegistry";
import "./globals.css";

const interTight = localFont({
  src: [
    { path: "../fonts/InterTight-Variable.woff2", style: "normal", weight: "100 900" },
    { path: "../fonts/InterTight-Italic-Variable.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--font-inter-tight",
  display: "swap",
});

const instrumentSerif = localFont({
  src: [
    { path: "../fonts/InstrumentSerif-Regular.woff2", style: "normal", weight: "400" },
    { path: "../fonts/InstrumentSerif-Italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: [{ path: "../fonts/JetBrainsMono-Variable.woff2", style: "normal", weight: "100 800" }],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const title = `${PROFILE.name} — ${PROFILE.role}`;
const description = PROFILE.resumeSummary.slice(0, 155).trim() + "…";

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.portfolio),
  title,
  description,
  openGraph: {
    title,
    description,
    url: PROFILE.portfolio,
    siteName: PROFILE.name,
    images: [{ url: "/og.jpg?v=2", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.jpg?v=2"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f1e3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <StyledJsxRegistry>
          <ScrollProvider>{children}</ScrollProvider>
        </StyledJsxRegistry>
      </body>
    </html>
  );
}
