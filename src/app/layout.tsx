import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { AppShell } from "@/components/shell/AppShell";
import { COPY } from "@/copy/es";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { EstelaProvider } from "@/state/store";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${COPY.brand} · El espectro de tu perfume`,
    template: `%s · ${COPY.brand}`,
  },
  description: COPY.tagline,
  applicationName: COPY.brand,
  authors: [{ name: "Crafter Station" }],
  keywords: [
    "perfume",
    "afinidad olfativa",
    "espectro",
    "Lima",
    "tiendas de perfume",
    "recorrido mínimo",
  ],
  openGraph: {
    title: `${COPY.brand} · El espectro de tu perfume`,
    description: COPY.tagline,
    locale: "es_PE",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F2EC" },
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
  ],
};

const themeScript = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var raw=window.localStorage.getItem(k);var q=new URLSearchParams(window.location.search).get("theme");var pref=(q==="light"||q==="dark"||q==="system")?q:((raw==="light"||raw==="dark"||raw==="system")?raw:"system");var dark=pref==="dark"||(pref==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var root=document.documentElement;root.dataset.themePref=pref;root.dataset.theme=dark?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: single inline theme bootstrap, no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <EstelaProvider>
          <AppShell>{children}</AppShell>
        </EstelaProvider>
      </body>
    </html>
  );
}
