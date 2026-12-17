import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tern.ai — Personal AI Agent",
  description: "Personal AI agent with its own browser and approval guardrails.",
};

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cpath d='M60 22 C60 12 68 10 68 10' stroke='%238B72F2' stroke-width='6' stroke-linecap='round' fill='none'/%3E%3Ccircle cx='70' cy='10' r='8' fill='%238B72F2'/%3E%3Cpath d='M20 70 C20 36 38 22 60 22 C82 22 100 36 100 70 C100 96 84 106 60 106 C36 106 20 96 20 70 Z' fill='%23FF6B8B'/%3E%3Cellipse cx='44' cy='40' rx='14' ry='7' transform='rotate(-24 44 40)' fill='%23FFD6E0'/%3E%3Ccircle cx='46' cy='62' r='7' fill='%23231F3A'/%3E%3Ccircle cx='74' cy='62' r='7' fill='%23231F3A'/%3E%3Ccircle cx='44' cy='59' r='2.5' fill='%23fff'/%3E%3Ccircle cx='72' cy='59' r='2.5' fill='%23fff'/%3E%3Cpath d='M52 76 Q60 83 68 76' stroke='%23231F3A' stroke-width='4.5' stroke-linecap='round' fill='none'/%3E%3C/svg%3E";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href={FAVICON} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://agent-backend-66db.onrender.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body style={{ background: "#FFFDF9", color: "#231F3A" }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
