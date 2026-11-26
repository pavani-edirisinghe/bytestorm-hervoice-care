import { useEffect } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Keyboard, KeyboardResize } from "@capacitor/keyboard";
import { StatusBar, Style } from "@capacitor/status-bar";
import { useLocation, useNavigate } from "react-router-dom";

const ROOT_EXIT_PATHS = new Set([
  "/",
  "/patient",
  "/patient/",
  "/patient/welcome",
  "/patient/dashboard",
]);

export function AndroidCapacitorBridge() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const configureNativeBars = async () => {
      try {
        await StatusBar.setOverlaysWebView({ overlay: false });
        await StatusBar.setBackgroundColor({ color: "#084a40" });
        await StatusBar.setStyle({ style: Style.Dark });
      } catch {
        // Ignore on unsupported WebViews
      }
      try {
        await Keyboard.setResizeMode({ mode: KeyboardResize.Body });
      } catch {
        // Ignore if keyboard plugin is unavailable
      }
    };

    void configureNativeBars();
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cancelled = false;
    let handle: { remove: () => Promise<void> } | null = null;

    void CapacitorApp.addListener("backButton", () => {
      if (ROOT_EXIT_PATHS.has(location.pathname)) {
        void CapacitorApp.exitApp();
        return;
      }

      const historyIdx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (historyIdx > 0) {
        navigate(-1);
      } else {
        navigate("/patient/dashboard", { replace: true });
      }
    }).then((listener) => {
      if (cancelled) {
        void listener.remove();
      } else {
        handle = listener;
      }
    });

    return () => {
      cancelled = true;
      if (handle) {
        void handle.remove();
      }
    };
  }, [location.pathname, navigate]);

  return null;
}

