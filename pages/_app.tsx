import AuthProviderNew from "contexts/AuthProviderNew";
import type { AppProps } from "next/app";
import { Theme } from "@radix-ui/themes";
import { Open_Sans } from "next/font/google";
import localFont from "next/font/local";

import "components/Playoffs/Playoffs.css"; // Playoffs component styles
import GlobalStyles from "styles/globalStyles";
import "@radix-ui/themes/styles.css";

import { ThemeProvider as StyledThemeProvider } from "styled-components";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { theme } from "../theme";
import Layout from "components/Layout";
import { MaintenanceGuard } from "components/MaintenanceGuard";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

const bigShouldersDisplay = localFont({
  src: [
    { path: "../assets/fonts/BigShouldersDisplay-600.woff2", weight: "600", style: "normal" },
    { path: "../assets/fonts/BigShouldersDisplay-900.woff2", weight: "900", style: "normal" },
  ],
  display: "swap",
});

function App({ Component, pageProps }: AppProps) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes
        retry: 1,
      },
    },
  }));

  return (
    <div className={`${openSans.className} ${bigShouldersDisplay.className}`}>
      <QueryClientProvider client={queryClient}>
        <AuthProviderNew>
          <StyledThemeProvider theme={theme}>
            {/* @ts-ignore */}
            <Theme>
              <MaintenanceGuard>
                <Layout>
                  <GlobalStyles/>
                  <Component {...pageProps} />
                </Layout>
              </MaintenanceGuard>
            </Theme>
          </StyledThemeProvider>
        </AuthProviderNew>
      </QueryClientProvider>
    </div>
  );
}



export default App;
