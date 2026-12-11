import React from "react";
import { Header } from "./components/Shared/Header";
import { Footer } from "./components/Shared/Footer";
import { ThemeProvider } from "@mui/material/styles";
import { theme } from "./theme";
import SupportChat from "./components/Shared/SupportChat";
import { SkipLink } from "./components/Shared/SkipLink";
import { RouteSEO } from "./components/Shared/SEO";

// Root layout. Header renders the routed page through its <Outlet />.
const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <div className="relative bg-surface">
        <RouteSEO />
        <SkipLink />
        <div className="relative z-10">
          <Header />
          <SupportChat />
          <Footer />
        </div>
      </div>
    </ThemeProvider>
  );
};

export default App;
