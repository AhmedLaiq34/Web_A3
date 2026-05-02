import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import { Toaster } from "react-hot-toast";
import BackgroundText from "@/components/BackgroundText";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Property Dealer CRM",
  description: "A full-stack CRM system for property dealers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable}`}>
      <body className="min-h-full flex flex-col bg-[#09090B] text-[#FAFAFA] font-sans antialiased">
        <div className="fixed inset-0 pointer-events-none opacity-[0.03] mix-blend-overlay z-50" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }} />
        <BackgroundText />
        <AuthProvider>
          {children}
          <Toaster position="top-right" toastOptions={{
            style: {
              background: '#27272A',
              color: '#FAFAFA',
              border: '2px solid #DFE104',
              borderRadius: '0px',
            },
          }} />
        </AuthProvider>
      </body>
    </html>
  );
}