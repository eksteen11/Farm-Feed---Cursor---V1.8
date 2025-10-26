import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { Providers } from './providers';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Farm Feed - South Africa's Agricultural Trading Platform",
  description: "Unified agricultural trading platform where every user can sell, buy, and transport from a single account.",
  keywords: ["agriculture", "trading", "farming", "South Africa", "crops", "transport"],
  icons: {
    icon: '/images/logo-colored.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
        <html lang="en">
          <body
            className={`${inter.variable} ${poppins.variable} antialiased`}
            suppressHydrationWarning={true}
          >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
