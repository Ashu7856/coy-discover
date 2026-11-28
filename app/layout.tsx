import type { Metadata, Viewport } from "next";
import TabBar from "./components/TabBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coy · Discover",
  description: "Swipe-based Discover tab for Coy",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full bg-lilac/60 text-ink">
        {/* Mobile-first: on desktop the app sits in a phone-width column. */}
        <div className="relative mx-auto flex h-dvh max-w-md flex-col overflow-hidden bg-white md:border-x-2 md:border-ink">
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
          <TabBar />
        </div>
      </body>
    </html>
  );
}
