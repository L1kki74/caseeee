import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CaseForge — CS2 Demo",
  description: "CS2 case platform demo"
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="ru"><body>{children}</body></html>;
}
