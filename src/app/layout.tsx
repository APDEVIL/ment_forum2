import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { Providers } from "@/providers/Providers";
import "@/styles/globals.css";


const dmSans = DM_Sans({
  subsets:  ["latin"],
  variable: "--font-sans",
  weight:   ["300", "400", "500", "600"],
  display:  "swap",
});

const fraunces = Fraunces({
  subsets:  ["latin"],
  variable: "--font-serif",
  weight:   ["300", "400"],
  style:    ["normal", "italic"],
  display:  "swap",
});

export const metadata: Metadata = {
  title:       { default: "Mend — Mental Health Forum", template: "%s · Mend" },
  description: "A safe space to share, support, and heal — together.",
  icons:       { icon: "/favicon.svg" },
  metadataBase: new URL("https://mend.app"),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)",  color: "#0d0f0e" },
    { media: "(prefers-color-scheme: light)", color: "#f7f9f5" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${dmSans.variable} ${fraunces.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}