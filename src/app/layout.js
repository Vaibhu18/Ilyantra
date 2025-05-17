import { Montserrat } from "next/font/google";
import "./globals.css";
import Provider from "@/providers/Provider";
import ConvexClientProvider from "@/providers/ConvexClientProvider";
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "GenPro – AI Productivity Assistant",
  description: "GenPro is an AI-powered productivity tool designed to help you write, plan, and automate tasks efficiently.",
};

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"]
})


export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${montserrat.className} antialiased`}
      >
        <ConvexClientProvider>
          <Provider>
            <Toaster/>
            {children}
          </Provider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
