import type { Metadata } from "next";
import "@/styles/tokens.css";
import "@/styles/globals.css";
import { getPublicSiteSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: {
    default: "Nyay Dwaar — Legal Services, Consultation & Knowledge Platform",
    template: "%s",
  },
  description:
    "An informational Indian legal services platform covering 35 practice areas, statutory guides, and confidential consultation scheduling.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSiteSettings();
  const accent = settings.accentToken || "oxblood";
  const defaultTheme = settings.defaultTheme === "dark" ? "dark" : "light";

  // Pre-paint script honors persisted user theme preference without flash
  const themeBootstrap = `
    (function(){
      try {
        var t = localStorage.getItem('nd_theme');
        if (t === 'dark' || t === 'light') {
          document.documentElement.setAttribute('data-theme', t);
        }
      } catch(e) {}
    })();
  `;

  return (
    <html lang="en-IN" data-theme={defaultTheme} data-accent={accent} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=IBM+Plex+Mono:wght@400;500&family=Noto+Sans+Devanagari:wght@400;500;600&family=Noto+Sans+Gurmukhi:wght@400;500;600&family=Noto+Serif+Devanagari:wght@500;600&family=Noto+Serif+Gurmukhi:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
