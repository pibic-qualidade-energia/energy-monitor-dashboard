import type { Metadata } from "next";
import { AuthProvider } from "@/features/auth/hooks/use-auth";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "EnergiaLab", template: "%s · EnergiaLab" },
  description: "Monitoramento de qualidade de energia para pequenas e médias empresas.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
