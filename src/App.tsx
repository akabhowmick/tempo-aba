import React from "react";
import { Header } from "./components/Shared/Header";
import { Footer } from "./components/Shared/Footer";
import SupportChat from "./components/Shared/SupportChat";
import { SkipLink } from "./components/Shared/SkipLink";
import { RouteSEO } from "./components/Shared/SEO";

// Root layout. Header renders the routed page through its <Outlet />.
const App: React.FC = () => {
  return (
    <div className="relative">
      <RouteSEO />
      <SkipLink />
      <Header />
      <SupportChat />
      <Footer />
    </div>
  );
};

export default App;
