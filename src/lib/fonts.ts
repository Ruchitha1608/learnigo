import { Prata, Bricolage_Grotesque, JetBrains_Mono, IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";

export const prata = Prata({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-prata",
});

export const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const bricolageGrotesque = Bricolage_Grotesque({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-bricolage-grotesque",
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const shadowsIntoLight = localFont({
  src: "../../public/fonts/shadows-into-light.regular.ttf",
  variable: "--font-shadows-into-light",
  display: "swap",
});

export const poppins = localFont({
  src: "../../public/fonts/poppins.regular.ttf",
  variable: "--font-poppins",
  display: "swap",
});