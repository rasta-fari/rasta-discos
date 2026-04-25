import type { Metadata } from 'next';
import { DM_Sans, Epilogue } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import Script from 'next/script';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { COLLECTIONS, CONFIG_DOC_ID, SiteConfig } from '@rasta/shared';
import './globals.css';

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-sans', weight: ['300','400','500'] });
const epilogue = Epilogue({ subsets: ['latin'], variable: '--font-display', weight: ['700','900'] });

async function getConfig(): Promise<SiteConfig | null> {
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.CONFIG, CONFIG_DOC_ID));
    return snap.exists() ? (snap.data() as SiteConfig) : null;
  } catch { return null; }
}

export const metadata: Metadata = {
  metadataBase: new URL('https://rasta.com.br'),
  alternates: { canonical: '/' },
};

export default async function RootLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const messages = await getMessages();
  const config = await getConfig();
  const gaTag = config?.gaTag;

  return (
    <html lang={locale} className={`${dmSans.variable} ${epilogue.variable}`}>
      <head>
        {gaTag && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaTag}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">{`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaTag}');
            `}</Script>
          </>
        )}
      </head>
      <body className="bg-black text-white font-sans antialiased">
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
