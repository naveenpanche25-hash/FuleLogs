
import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/auth-context';
import { SettingsProvider } from '@/context/settings-context';
import { RatesProvider } from '@/context/rates-context';
import { TanksProvider } from '@/context/tanks-context';

export const metadata: Metadata = {
  title: 'FuelLog',
  description: 'Petrol Pump Daily Sales Record Management',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <AuthProvider>
                <SettingsProvider>
                    <RatesProvider>
                        <TanksProvider>
                            {children}
                        </TanksProvider>
                    </RatesProvider>
                </SettingsProvider>
            </AuthProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
