import type { Metadata } from "next";
import { Michroma, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const michroma = Michroma({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Streamly — Direct UPI Tipping & Alerts for Streamers | 0% Payout Delay",
  description:
    "Direct UPI tipping platform for live streamers. 100% of tips settle directly in your bank account instantly with ₹0 platform commission and zero payout delay.",
  keywords: [
    "Streamly",
    "UPI tipping for streamers",
    "Indian live stream donation",
    "OBS alertbox India",
    "YouTube superchat alternative",
    "Direct bank UPI tips",
    "0% payout delay",
  ],
  icons: {
    icon: "/brand/streamly-icon.png",
    shortcut: "/brand/favicon-32x32.png",
    apple: "/brand/streamly-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${michroma.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/brand/streamly-icon.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('streamly-theme');
                  if (stored === 'light') {
                    document.documentElement.classList.remove('dark');
                  } else {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body className="bg-white dark:bg-[#09090B] text-[#09090B] dark:text-white min-h-screen selection:bg-white selection:text-black font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
