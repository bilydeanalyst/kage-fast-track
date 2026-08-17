import type { CapacitorConfig } from "@capacitor/cli";

/**
 * KAGE Logistics — Capacitor configuration.
 *
 * This app is a TanStack Start (SSR) application, so the native shells load the
 * hosted KAGE web app instead of a static `dist` folder. Point `server.url` at
 * the published production URL before shipping to the stores.
 */
const config: CapacitorConfig = {
  appId: "com.kage.logistics",
  appName: "KAGE Logistics",
  webDir: ".output/public",
  server: {
    url: "https://id-preview--302d1c1f-709a-4bbf-96f3-e6e5709e5f2c.lovable.app",
    cleartext: false,
    androidScheme: "https",
  },
  backgroundColor: "#1A1A1A",
  android: {
    backgroundColor: "#1A1A1A",
    allowMixedContent: false,
  },
  ios: {
    backgroundColor: "#1A1A1A",
    contentInset: "never",
    limitsNavigationsToAppBoundDomains: false,
  },
  plugins: {
    SplashScreen: {
      backgroundColor: "#1A1A1A",
      showSpinner: true,
      spinnerColor: "#39B54A",
      androidSplashResourceName: "splash",
      launchAutoHide: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#1A1A1A",
    },
  },
};

export default config;
