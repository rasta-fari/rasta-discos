import type { Metadata } from 'next';
import { DM_Sans, Epilogue } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500'],
});

const epilogue = Epilogue({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['700', '900'],
});

export const metadata: Metadata = {
  title: 'Rasta Discos — Admin',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable} ${epilogue.variable}`}>
      <body className="bg-black text-white font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
