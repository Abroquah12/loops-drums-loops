import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/bagel-fat-one/latin.css";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = {
  title: { default: "Loops Drums Loops", template: "%s | Loops Drums Loops" },
  description: "Drum loops you can play, edit in the browser and download as WAV or MIDI.",
};
export const viewport: Viewport = { themeColor: "#ff9dbb" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
