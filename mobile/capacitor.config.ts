import type { CapacitorConfig } from "@capacitor/cli";

const isDebugBuild = process.env.NODE_ENV !== "production";

const config: CapacitorConfig = {
  appId: "com.bytestorm.hervoicecare",
  appName: "HerVoice Care",
  webDir: "dist",
  // Restrict cleartext HTTP scheme strictly to non-production debug builds so
  // local emulator traffic (http://localhost -> http://localhost:4000 via adb reverse)
  // remains same-site for HttpOnly/SameSite=Lax session cookies and CSRF protection.
  server: isDebugBuild
    ? {
        androidScheme: "http",
        cleartext: true,
      }
    : {
        androidScheme: "https",
      },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: "DARK",
      backgroundColor: "#084a40",
    },
    Keyboard: {
      resize: "body",
      resizeOnFullScreen: true,
    },
  },
};

export default config;
