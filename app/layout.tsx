import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WellnessSignInBanner } from "@/components/wellness-signin-banner";
import { HelpAssistant } from "@/components/help-assistant";

export const metadata: Metadata = {
  title: "The Girlie Hour | Create • Connect • Unwind",
  description: "A community for women to connect, create and explore wellness together.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="site-shell">
          <SiteHeader />
          <WellnessSignInBanner />
          {children}
          <HelpAssistant />
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
