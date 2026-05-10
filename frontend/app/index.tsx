import React, { useRef, useState } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  Animated,
  Easing,
  TouchableOpacity,
  Platform,
  Dimensions,
} from "react-native";
import { WebView } from "react-native-webview";
import { SafeAreaView } from "react-native-safe-area-context";

const PORTAL_URL = "https://depth-portal-1.preview.emergentagent.com/";
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

// Inject styles & behaviour to make the site feel native:
// - Hide the floating "Made with Emergent" badge
// - Disable text selection / pull-to-refresh / overscroll
// - Lock viewport so motion graphics fill the device
// Set the viewport meta BEFORE content loads so the page renders at device width
// and prevents the WebView from using its default 980px virtual viewport.
const INJECTED_JS_BEFORE = `
(function() {
  try {
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      (document.head || document.documentElement).appendChild(meta);
    }
    meta.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
    );
  } catch (e) {}
  true;
})();
`;

// Inject styles & behaviour to make the site feel native:
// - Hide the floating "Made with Emergent" badge
// - Disable text selection / pull-to-refresh / overscroll
// - Clamp oversized headings on narrow viewports so the portal's own
//   absolute-positioned header (DEPTH / SIGNAL LOCK / XP) doesn't overlap
//   the question heading.
const INJECTED_JS = `
(function() {
  try {
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
    );

    var style = document.createElement('style');
    style.innerHTML = \`
      html, body, #root {
        background: #000 !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow-x: hidden !important;
        -webkit-tap-highlight-color: transparent !important;
        -webkit-touch-callout: none !important;
        -webkit-user-select: none !important;
        user-select: none !important;
        overscroll-behavior: none !important;
        -webkit-text-size-adjust: 100% !important;
        text-size-adjust: 100% !important;
      }
      /* Hide the floating badge — match every variant */
      #emergent-badge,
      a[id="emergent-badge"],
      a[href*="emergent.sh"],
      a[href*="app.emergent"] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      ::-webkit-scrollbar { display: none !important; width: 0 !important; }
      * { -webkit-tap-highlight-color: transparent !important; }

      /* The whole WebView is a mobile viewport — apply mobile sizing always */
      h1, h2, h3,
      [class*="text-7xl"], [class*="text-6xl"],
      [class*="text-5xl"], [class*="text-4xl"],
      .font-display.font-black,
      .font-display.font-bold {
        font-size: 26px !important;
        line-height: 1.15 !important;
        letter-spacing: -0.5px !important;
      }
      [class*="text-3xl"] { font-size: 18px !important; line-height: 1.2 !important; }
      [class*="text-2xl"] { font-size: 16px !important; line-height: 1.25 !important; }
      [class*="text-xl"]  { font-size: 14px !important; line-height: 1.3 !important; }
      [class*="text-lg"]  { font-size: 13px !important; line-height: 1.35 !important; }
      [class*="text-base"]{ font-size: 13px !important; }
      [class*="text-sm"]  { font-size: 12px !important; }

      /* ---- Top-right HUD: Depth / 0X / 07 / SIGNAL LOCK / XP ---- */
      .fixed.top-6, .fixed.top-8 { top: 10px !important; }
      .fixed.right-6, .fixed.right-8 { right: 10px !important; }
      .fixed.left-6,  .fixed.left-8  { left: 10px !important; }

      /* The big "01 / 07" page-number must stay compact on phones */
      .fixed [class*="text-3xl"],
      .fixed [class*="text-4xl"],
      .fixed .font-display.font-black {
        font-size: 18px !important;
        line-height: 1 !important;
        margin-top: 2px !important;
        letter-spacing: 0 !important;
      }

      /* Push the main content below the fixed HUD */
      main,
      [class*="min-h-screen"] {
        padding-top: 110px !important;
        padding-bottom: 32px !important;
      }
      section, .container,
      [class*="px-8"], [class*="px-6"], [class*="px-10"], [class*="px-12"] {
        padding-left: 16px !important;
        padding-right: 16px !important;
      }

      /* Option pill buttons readable */
      button[class*="rounded-full"], a[class*="rounded-full"] {
        font-size: 14px !important;
      }
    \`;
    document.head.appendChild(style);

    // Re-apply spacing on SPA navigation (the portal swaps content without reload)
    var observer = new MutationObserver(function() {
      var main = document.querySelector('main, [class*="min-h-screen"]');
      if (main && getComputedStyle(main).paddingTop !== '110px') {
        main.style.paddingTop = '110px';
      }
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }

    // Notify RN that page is fully ready
    window.ReactNativeWebView &&
      window.ReactNativeWebView.postMessage('READY');
  } catch (e) {
    window.ReactNativeWebView &&
      window.ReactNativeWebView.postMessage('ERR:' + e.message);
  }
  true;
})();
`;

export default function Index() {
  const webRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pulse = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Safety fallback: hide loader after 6s even if onLoadEnd doesn't fire
    const timeout = setTimeout(() => setLoading(false), 6000);
    return () => clearTimeout(timeout);
  }, []);

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [pulse, spin]);

  const ringScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.15],
  });
  const ringOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 0.35],
  });
  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    webRef.current?.reload();
  };

  return (
    <View style={styles.root} testID="depth-portal-root">
      <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
        {Platform.OS === "web"
          ? React.createElement("iframe", {
              "data-testid": "portal-webview",
              src: PORTAL_URL,
              onLoad: () => setLoading(false),
              style: {
                flex: 1,
                width: "100%",
                height: "100%",
                border: "none",
                backgroundColor: "#000",
                display: "block",
              },
              allow:
                "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture",
            })
          : (
          <WebView
            ref={webRef}
            testID="portal-webview"
            source={{ uri: PORTAL_URL }}
            style={styles.web}
            containerStyle={styles.web}
            javaScriptEnabled
            domStorageEnabled
            originWhitelist={["*"]}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            startInLoadingState={false}
            injectedJavaScriptBeforeContentLoaded={INJECTED_JS_BEFORE}
            injectedJavaScript={INJECTED_JS}
            onLoadEnd={() => setLoading(false)}
            onError={(e) =>
              setError(e.nativeEvent.description || "Failed to load portal")
            }
            onHttpError={(e) => {
              if (e.nativeEvent.statusCode >= 500) {
                setError(
                  "Portal unavailable (" + e.nativeEvent.statusCode + ")"
                );
              }
            }}
            decelerationRate="normal"
            bounces={false}
            overScrollMode="never"
            androidLayerType={
              Platform.OS === "android" ? "hardware" : undefined
            }
            setSupportMultipleWindows={false}
            scalesPageToFit={false}
            textZoom={100}
            mixedContentMode="always"
          />
        )}

        {loading && !error && (
          <View style={styles.overlay} pointerEvents="none" testID="portal-loader">
            {/* Background grid lines */}
            <View style={styles.grid} pointerEvents="none">
              {Array.from({ length: 8 }).map((_, i) => (
                <View
                  key={"h" + i}
                  style={[styles.gridLine, { top: ((i + 1) * SCREEN_H) / 9 }]}
                />
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <View
                  key={"v" + i}
                  style={[
                    styles.gridLineV,
                    { left: ((i + 1) * SCREEN_W) / 7 },
                  ]}
                />
              ))}
            </View>

            {/* Pulsing rings */}
            <Animated.View
              style={[
                styles.ring,
                styles.ringOuter,
                { transform: [{ scale: ringScale }, { rotate }], opacity: ringOpacity },
              ]}
            />
            <Animated.View
              style={[
                styles.ring,
                styles.ringMid,
                { transform: [{ scale: ringScale }] },
              ]}
            />
            <View style={styles.coreDot} />

            {/* Texts - top brand cluster */}
            <View style={styles.topCluster} testID="portal-loader-protocol">
              <View style={styles.protocolRow}>
                <View style={styles.dot} />
                <Text style={styles.protocolText}>SYNC.PROTOCOL</Text>
              </View>
              <Text style={styles.brand}>SIGNAL/NET</Text>
            </View>

            <View style={styles.bottomLabelWrap}>
              <Text style={styles.tagline}>
                {"\u2022 DISCOVERY ENGINE — V0.7"}
              </Text>
              <View style={styles.barWrap}>
                <Animated.View
                  style={[
                    styles.bar,
                    {
                      transform: [
                        {
                          translateX: pulse.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-120, 120],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              </View>
              <Text style={styles.connecting}>connecting to signal…</Text>
            </View>
          </View>
        )}

        {error && (
          <View style={styles.errorOverlay} testID="portal-error">
            <Text style={styles.errorTitle}>SIGNAL LOST</Text>
            <Text style={styles.errorMsg}>{error}</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={handleRetry}
              testID="portal-retry-btn"
              activeOpacity={0.8}
            >
              <Text style={styles.retryText}>RECONNECT</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const CYAN = "#00E5FF";

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000",
  },
  safe: {
    flex: 1,
    backgroundColor: "#000",
  },
  web: {
    flex: 1,
    backgroundColor: "#000",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.18,
  },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(0, 229, 255, 0.25)",
  },
  gridLineV: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: "rgba(124, 58, 237, 0.25)",
  },
  ring: {
    position: "absolute",
    borderRadius: 999,
    borderWidth: 1,
  },
  ringOuter: {
    width: 240,
    height: 240,
    borderColor: CYAN,
    borderStyle: "dashed",
  },
  ringMid: {
    width: 140,
    height: 140,
    borderColor: "rgba(0, 229, 255, 0.55)",
  },
  coreDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: CYAN,
    shadowColor: CYAN,
    shadowOpacity: 1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  topCluster: {
    position: "absolute",
    top: 24,
    left: 20,
    right: 20,
  },
  protocolRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: CYAN,
    marginRight: 10,
  },
  protocolText: {
    color: CYAN,
    fontSize: 12,
    letterSpacing: 2,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  brand: {
    color: "#ffffff",
    fontSize: 20,
    letterSpacing: 3,
    fontWeight: "800",
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  bottomLabelWrap: {
    position: "absolute",
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  tagline: {
    color: "rgba(0, 229, 255, 0.8)",
    fontSize: 12,
    letterSpacing: 2,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
    marginBottom: 18,
  },
  barWrap: {
    width: 180,
    height: 2,
    backgroundColor: "rgba(0, 229, 255, 0.15)",
    overflow: "hidden",
    borderRadius: 1,
  },
  bar: {
    width: 80,
    height: 2,
    backgroundColor: CYAN,
    shadowColor: CYAN,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  connecting: {
    marginTop: 18,
    color: "rgba(255,255,255,0.55)",
    fontSize: 12,
    letterSpacing: 1.5,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  errorTitle: {
    color: CYAN,
    fontSize: 22,
    letterSpacing: 3,
    fontWeight: "800",
    marginBottom: 12,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  errorMsg: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 28,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  retryBtn: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    backgroundColor: CYAN,
    borderRadius: 999,
  },
  retryText: {
    color: "#000",
    fontWeight: "800",
    letterSpacing: 2,
    fontSize: 14,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
});
