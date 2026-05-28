import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import GlobalAudioPlayer from "@/components/GlobalAudioPlayer";
import Providers from "@/components/Providers";

import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { cookies } from 'next/headers';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic", "latin-ext"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "LitLab — Laborator Literar Interactiv",
  description:
    "Un laborator literar interactiv multi-lingvistic. Conectează cărțile din bibliotecă prin coduri QR la conținut multimedia creat de studenți — podcasturi, jocuri, infografice și multe altele.",
  keywords: ["literatură", "bibliotecă", "educație", "podcast", "cod QR", "multilingvistic", "cărți"],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const messages = await getMessages();
  const cookieStore = await cookies();
  const locale = cookieStore.get('NEXT_LOCALE')?.value ?? 'ro';

  return (
    <html lang={locale} className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <GlobalAudioPlayer />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
