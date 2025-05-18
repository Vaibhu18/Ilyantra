import { Quicksand } from "next/font/google";
import "./globals.css";
import Provider from "@/providers/Provider";

export const metadata = {
  title: "GenPro – AI Productivity Assistant",
  description: "GenPro is an AI-powered productivity tool designed to help you write, plan, and automate tasks efficiently.",
};

const quicksand = Quicksand({
  subsets: ["latin"],
  variable: "--font-quicksand",
  weight: ["300", "400", "500", "600", "700"]
})

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${quicksand.className} antialiased`}
      >
        <Provider>
          {children}
        </Provider>
      </body>
    </html>
  );
}
