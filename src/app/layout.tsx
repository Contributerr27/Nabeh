import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nabeh",
  description: "A calm, second-monitor meeting whisperer and silent note-taker.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* Browser extensions (e.g. Grammarly) inject attributes on <body> before React hydrates */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
