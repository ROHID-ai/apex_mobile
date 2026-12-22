import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "@/styles/member.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "APEX Mobile — Member Experience · iPhone 18 Pro Max",
  description:
    "APEX Gym Member mobile experience showcased in an interactive iPhone 18 Pro Max Liquid Glass UI.",
  icons: {
    icon: "/brand/favicon.png",
    apple: "/brand/apple-touch-icon.png",
  },
  openGraph: { images: ["/og-share.png"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f8f9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full font-sans antialiased" suppressHydrationWarning>
        {children}
        <Script id="clean-extension-attrs" strategy="beforeInteractive">
          {`(function(){if(typeof document==="undefined"||typeof MutationObserver==="undefined")return;var stripAll=function(){var els=document.querySelectorAll("[bis_skin_checked]");for(var i=0;i<els.length;i++){els[i].removeAttribute("bis_skin_checked");}};stripAll();var mo=new MutationObserver(function(muts){for(var i=0;i<muts.length;i++){var t=muts[i].target;if(t&&t.nodeType===1&&t.hasAttribute("bis_skin_checked")){t.removeAttribute("bis_skin_checked");}}});mo.observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:["bis_skin_checked"]});document.addEventListener("DOMContentLoaded",stripAll,{once:true});window.setTimeout(function(){mo.disconnect();},4000);})();`}
        </Script>
      </body>
    </html>
  );
}
