import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GIFT City Mutual Funds Platform",
  description: "Enterprise workflow platform for IFSC mutual fund onboarding, compliance, and reporting.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
