import localFont from "next/font/local";
import "./globals.css";
import Provider from "@/context/Provider";
import SessionProvider from "@/context/SessionProvider";
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "Ilyantra – AI App Builder",
  description: "Describe an app and watch Ilyantra write it live with Gemini 3. Run it in the browser, refine it by chatting, then export or share it.",
};

export const viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

// Quicksand (variable, weights 300–700), self-hosted: no request to Google Fonts at build or
// run time, so builds work offline / in CI. Licence: ./fonts/OFL-Quicksand.txt
const quicksand = localFont({
  src: "./fonts/Quicksand-latin.woff2",
  variable: "--font-quicksand",
  weight: "300 700",
  display: "swap",
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${quicksand.className} antialiased`}>
        <SessionProvider>
          <Provider>
            <Toaster position="top-center" />
            {children}
          </Provider>
        </SessionProvider>
      </body>
    </html>
  );
}
