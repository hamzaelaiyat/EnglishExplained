import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { DesktopOnlyGate } from "@/components/DesktopOnlyGate";
import { WordLookupProvider } from "@/components/WordLookupProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "The English, Explained | G10 B2 Study Hub",
  description:
    "Grade 10 B2 English study guide covering vocabulary in context, Grammarway 3 dialogues, practice quizzes, writing frames, and novel revision.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="light" data-accent="lavender" data-font-size="md">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=PT+Serif:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <PreferencesProvider>
          <DesktopOnlyGate>
            <WordLookupProvider>{children}</WordLookupProvider>
          </DesktopOnlyGate>
        </PreferencesProvider>
        <Analytics />
      </body>
    </html>
  );
}
