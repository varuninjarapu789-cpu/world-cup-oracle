import type { Metadata } from "next";
import "@fontsource-variable/archivo";
import "@fontsource-variable/geist-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "World Cup Oracle — Match Simulation Engine",
  description:
    "Pick two national teams, adjust three sliders and see the odds, based on every men's international in the dataset since 1872.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-canvas font-mono text-ink">
        {children}
      </body>
    </html>
  );
}
