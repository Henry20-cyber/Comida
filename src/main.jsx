import React, { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./index.css";
import Storefront from "./pages/Storefront";
import { preloadHeroImage } from "./lib/heroImage";
import { checkConnectivity, useOnlineStatus } from "./hooks/useOnlineStatus";

const AdminApp = lazy(() => import("./pages/admin/AdminApp"));
const PwaManager = lazy(() => import("./components/PwaManager"));

if (window.location.pathname === "/") {
  preloadHeroImage();
}

// Capture Chrome's install prompt before the lazy PWA UI mounts. The prompt is
// only shown to the user from the explicit Install Comida button.
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  window.__comidaInstallPrompt = event;
  window.dispatchEvent(new Event("comida:installprompt-available"));
});

function RouteLoadingFallback() {
  return (
    <div className="login-loading grid min-h-screen place-items-center bg-brand-cream px-6 text-center font-sans text-[12px] text-[#776b63]">
      Loading...
    </div>
  );
}

class OptionalPwaBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prevProps) {
    if (
      this.state.failed &&
      prevProps.online === false &&
      this.props.online === true
    ) {
      this.setState({ failed: false });
    }
  }

  componentDidCatch(error) {
    // The storefront and admin app must keep working even if the optional PWA
    // UI chunk cannot be loaded (for example while offline). Confirm whether
    // the failure was caused by lost connectivity so the offline notice appears.
    console.warn("Comida PWA UI unavailable.", error);
    void checkConnectivity();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function App() {
  const online = useOnlineStatus();
  const [pwaEnabled, setPwaEnabled] = useState(online);

  useEffect(() => {
    if (online) setPwaEnabled(true);
  }, [online]);

  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<Storefront />} />
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
      <OptionalPwaBoundary online={online}>
        <Suspense fallback={null}>
          {pwaEnabled && <PwaManager online={online} />}
        </Suspense>
      </OptionalPwaBoundary>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
