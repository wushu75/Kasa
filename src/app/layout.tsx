import type { Metadata, Viewport } from "next";
import "@fontsource-variable/noto-sans";
import "@fontsource-variable/unbounded";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Kasa: voice AI for Ghana", template: "%s | Kasa" },
  description: "Kasa answers mobile money and bank customers by voice in Twi, Fante, Ga, Ewe, Pidgin and Ghanaian English.",
};

export const viewport: Viewport = { themeColor: "#0b4431" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GH" className="antialiased">
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
