import type { Metadata } from "next";
// FIX: Replaced non-standard Geist imports with the standard Google Font: Inter
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";

// Configure Inter font. We map it to the old Geist variable name
// to ensure it works seamlessly with the existing app/globals.css file.
const inter = Inter({
  variable: "--font-geist-sans", // This defines the CSS variable
  subsets: ["latin"],
});

// Removed geistMono as it's not strictly necessary for the design and caused errors.

export const metadata: Metadata = {
  title: "Document Classification & QA System",
  description: "An AI tool for document classification and question answering.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        // FIX: The CSS variable needs to be applied to the <html> tag, 
        // using the font-sans utility class to ensure Tailwind picks it up.
        className={`font-sans ${inter.variable} antialiased`}
      >
        <Header />
        <main className="py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}