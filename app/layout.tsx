import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./theme-provider";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import AppSessionProvider from "./session-provider";

const geistSans = Geist({  variable: "--font-geist-sans",  subsets: ["latin"],});
const geistMono = Geist_Mono({  variable: "--font-geist-mono",  subsets: ["latin"],});

export default function RootLayout({  children,}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white dark:bg-slate-900 font-sans`}
      >
        <AppSessionProvider>
          <ThemeProvider>
            <div className="flex flex-col min-h-screen">
              <Header />
              <main className="flex-grow pt-16">{children}</main>
              <Footer />
            </div>
          </ThemeProvider>
        </AppSessionProvider>
      </body>
    </html>
  );
}
