import { Suspense } from "react";
import { type Metadata } from "next";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { FullPageLoader } from "@/components/loaders/full-page-loader";
import { poppins, shadowsIntoLight, bricolageGrotesque, jetbrainsMono, ibmPlexMono } from "@/lib/fonts";
import { PostHogProvider } from "@/Providers/PostHogProvider";
import { Providers } from "@/Providers/Providers";
import { WalletProviderWrapper } from "@/Providers/WalletWrapper";
import { Toaster } from "sonner";
import  Script  from "next/script";

export const metadata: Metadata = {
  title: "Generalized AI",
  description: "Generalized - AI-powered learning platform",
  icons: {
    icon: [
      { url: "/generalized-logo.svg" },
      { url: "/generalized-logo.svg", sizes: "32x32", type: "image/svg+xml" },
    ],
    apple: { url: "/generalized-logo.svg" },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {



  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={` ${poppins.variable} ${shadowsIntoLight.variable} ${bricolageGrotesque.variable} ${jetbrainsMono.variable} ${ibmPlexMono.variable}`}
    >
      <body className="antialiased" suppressHydrationWarning>
        <NextTopLoader
          color="#000000"
          height={5}
          zIndex={1600}
          easing="ease"
          initialPosition={0.4}
          crawlSpeed={500}
          crawl={true}
          showSpinner={false}
          speed={500}
        />
    <PostHogProvider>
            <Suspense fallback={<FullPageLoader />}>
              <WalletProviderWrapper>
                <Providers>
                  {children}
                  <Toaster />
                </Providers>
              </WalletProviderWrapper>
            </Suspense>
 
        </PostHogProvider>
        <Script
          src="https://atlos.io/packages/app/atlos.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
