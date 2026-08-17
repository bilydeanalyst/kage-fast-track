/**
 * Native (Capacitor) runtime helpers.
 *
 * Everything here is a no-op in a normal browser, so the deployed web app is
 * completely unaffected. Plugins are imported lazily so the web bundle never
 * pulls native code into the initial load.
 */

export function isNativeApp() {
  if (typeof window === "undefined") return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return !!cap?.isNativePlatform?.();
}

/** Applies native-only chrome (status bar + splash) once the app has hydrated. */
export async function initNativeShell() {
  if (!isNativeApp()) return;
  document.documentElement.classList.add("is-native");

  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: "#1A1A1A" }).catch(() => undefined);
  } catch {
    /* status bar plugin unavailable — ignore */
  }

  try {
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await SplashScreen.hide();
  } catch {
    /* splash plugin unavailable — ignore */
  }
}
