// src/app/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Athlete Replay",
  description: "Concierge recruiting for JUCO women's basketball transfers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
