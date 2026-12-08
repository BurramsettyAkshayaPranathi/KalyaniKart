import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AiAssistantWidget from "@/components/AiAssistantWidget";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kalyani Kart | Retail Store & Rao Agency Wholesale",
  description:
    "Fresh groceries and daily essentials at fair prices from Kalyani Kart and Rao Agency.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#f8faf9] text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <AiAssistantWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
