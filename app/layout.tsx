import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "EUDR Predictive Blast Radius Terminal",
  description: "EUDR compliance monitoring and predictive foresight dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-screen overflow-hidden bg-slate-950 font-sans text-slate-100">
        {children}
      </body>
    </html>
  );
}
