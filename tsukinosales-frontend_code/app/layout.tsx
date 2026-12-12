import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import MoonAssistant from "@/components/MoonAssistant";

export const metadata: Metadata = {
  title: "Tsuki No Tsales (TᴖT) | Garage sale",
  description:
    "Tsuki's end-of-year garage sale. Everything that went wrong this year, turned into used objects you can actually buy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Navbar />
        <main className="main-content">{children}</main>
        <Footer />
        <MoonAssistant />
      </body>
    </html>
  );
}
