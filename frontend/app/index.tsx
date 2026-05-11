import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
  withSequence,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import VortexBackground from "../components/VortexBackground";
import { resetState } from "../components/state";

const CYAN = "#00E5FF";
const MONO = Platform.select({ ios: "Menlo", android: "monospace" });

export default function Landing() {
  const router = useRouter();

  // Entrance animation
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const arrowX = useSharedValue(0);

  useEffect(() => {
    resetState();
    opacity.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.ease) });
    translateY.value = withDelay(150, withTiming(0, { duration: 800 }));
    arrowX.value = withRepeat(
      withSequence(
        withTiming(6, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 700, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, [opacity, translateY, arrowX]);

  const heroStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: arrowX.value }],
  }));

  const begin = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/auth/phone");
  };

  return (
    <View style={styles.root} testID="landing-root">
      <VortexBackground />
      <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
        {/* Top brand */}
        <View style={styles.topBrand}>
          <View style={styles.protocolRow}>
            <View style={styles.dot} />
            <Text style={styles.protocolText}>SYNC.PROTOCOL</Text>
          </View>
          <Text style={styles.brand}>
            SIGNAL<Text style={{ color: CYAN }}>/</Text>NET
          </Text>
        </View>

        {/* Hero */}
        <Animated.View style={[styles.hero, heroStyle]}>
          <Text style={styles.label}>◉ DISCOVERY ENGINE · V0.7</Text>

          <Text style={styles.h1}>
            <Text style={{ color: CYAN }}>descend</Text>
            {"\n"}
            <Text style={styles.h1White}>into your</Text>
            {"\n"}
            <Text style={styles.h1White}>signal.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Seven layers. One you. The engine maps your frequency, your graph,
            your imprint — then drops you into a network tuned to your resonance.
          </Text>

          <TouchableOpacity
            style={styles.cta}
            onPress={begin}
            activeOpacity={0.85}
            testID="begin-descent-btn"
          >
            <Text style={styles.ctaText}>BEGIN DESCENT</Text>
            <Animated.View style={[styles.ctaArrow, arrowStyle]}>
              <View style={styles.arrowLine} />
              <View style={styles.arrowHead} />
            </Animated.View>
          </TouchableOpacity>
        </Animated.View>

        {/* Footer hint */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            7 LAYERS · ~90s · NO ACCOUNT
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  safe: { flex: 1, paddingHorizontal: 22, justifyContent: "space-between" },
  topBrand: { paddingTop: 10 },
  protocolRow: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: CYAN,
    marginRight: 8,
  },
  protocolText: {
    color: "rgba(0, 229, 255, 0.75)",
    fontSize: 11,
    letterSpacing: 3,
    fontFamily: MONO,
  },
  brand: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    letterSpacing: 2.5,
    fontWeight: "800",
    fontFamily: MONO,
  },
  hero: { gap: 22 },
  label: {
    color: "rgba(124, 58, 237, 0.85)",
    fontSize: 11,
    letterSpacing: 3,
    fontFamily: MONO,
    textAlign: "center",
  },
  h1: {
    fontSize: 48,
    lineHeight: 52,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: -1,
  },
  h1White: { color: "#ffffff" },
  subtitle: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    letterSpacing: 0.3,
    fontFamily: MONO,
    paddingHorizontal: 8,
  },
  cta: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CYAN,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 999,
    marginTop: 6,
    shadowColor: CYAN,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
  },
  ctaText: {
    color: "#000",
    fontWeight: "900",
    letterSpacing: 3,
    fontSize: 13,
    fontFamily: MONO,
    marginRight: 14,
  },
  ctaArrow: { flexDirection: "row", alignItems: "center" },
  arrowLine: { width: 22, height: 2, backgroundColor: "#000" },
  arrowHead: {
    width: 0,
    height: 0,
    borderTopWidth: 5,
    borderBottomWidth: 5,
    borderLeftWidth: 7,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: "#000",
    marginLeft: -1,
  },
  footer: { alignItems: "center", paddingBottom: 8 },
  footerText: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 10,
    letterSpacing: 3,
    fontFamily: MONO,
  },
});
