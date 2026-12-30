import type { Metadata } from "next";
import "@/styles/tokens.css";
import "@/styles/globals.css";
import { getPublicSiteSettings } from "@/lib/queries";
import { DEFAULT_DIRECTION } from "@/lib/directions";

export const dynamic = "force-dynamic";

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
  // Dark mode is the default platform theme unless explicitly set to light in Admin Settings
  const defaultTheme = settings.defaultTheme === "light" ? "light" : "dark";

  // Flash-free pre-paint bootstrap restoring persisted theme & client creative direction
  const bootstrapScript = `
    (function(){
      try {
        var t = localStorage.getItem('nd_theme');
        if (t === 'dark' || t === 'light') {
          document.documentElement.setAttribute('data-theme', t);
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
        }
        var d = localStorage.getItem('nd_direction');
        if (d === 'chambers' || d === 'broadsheet' || d === 'sandstone' || d === 'folio') {
          document.documentElement.setAttribute('data-direction', d);
        }
      } catch(e) {}
    })();
  `;

  return (
    <html
      lang="en-IN"
      data-theme={defaultTheme}
      data-direction={DEFAULT_DIRECTION}
      data-accent={accent}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Manrope:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&family=Noto+Sans+Devanagari:wght@400;500;600&family=Noto+Sans+Gurmukhi:wght@400;500;600&family=Noto+Serif+Devanagari:wght@500;600&family=Noto+Serif+Gurmukhi:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: bootstrapScript }} />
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
