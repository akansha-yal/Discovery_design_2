import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withRepeat,
  Easing,
  withSequence,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import VortexBackground from "../components/VortexBackground";
import { CLUSTERS, ClusterId } from "../components/questions";
import { getAllAnswers, getAnswer, getXP, resetState } from "../components/state";

const CYAN = "#00E5FF";
const VIOLET = "#A78BFA";
const MONO = Platform.select({ ios: "Menlo", android: "monospace" });

export default function Signal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Compute cluster percentages from chosen options
  const clusterScores = useMemo(() => {
    const counts: Record<ClusterId, number> = {
      "late-night-creatives": 0,
      "tech-mystics": 0,
      "quiet-explorers": 0,
      "signal-seekers": 0,
    };
    let total = 0;
    getAllAnswers().forEach((a) => {
      if (a.cluster) {
        counts[a.cluster] += 1;
        total += 1;
      }
    });
    const safe = Math.max(total, 1);
    // Smooth distribution — give every cluster at least 5%
    const result = CLUSTERS.map((c) => {
      const raw = (counts[c.id] / safe) * 80 + 5;
      return { ...c, pct: Math.round(raw) };
    });
    // Normalise to 100
    const sum = result.reduce((s, r) => s + r.pct, 0);
    if (sum !== 100 && result.length) {
      result[0].pct += 100 - sum;
    }
    return result.sort((a, b) => b.pct - a.pct);
  }, []);

  const top = clusterScores[0];
  const name =
    getAnswer("name")?.value && getAnswer("name")!.value.length > 0
      ? getAnswer("name")!.value
      : "operator";
  const word = getAnswer("signal-word")?.value || "—";

  const energy = parseInt(getAnswer("energy")?.value || "50", 10);
  const hz = (0.3 + (energy / 100) * 1.4).toFixed(2);
  const confidence = Math.min(95, 55 + Math.round((getXP() / 80) * 30));
  const nodes = 6 + Math.round(getXP() / 6);
  const edges = nodes * 3;

  /* Animations */
  const heroOpacity = useSharedValue(0);
  const heroY = useSharedValue(20);
  const pulse = useSharedValue(0);

  useEffect(() => {
    heroOpacity.value = withTiming(1, { duration: 700 });
    heroY.value = withTiming(0, { duration: 800, easing: Easing.out(Easing.cubic) });
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, [heroOpacity, heroY, pulse]);

  const heroStyle = useAnimatedStyle(() => ({
    opacity: heroOpacity.value,
    transform: [{ translateY: heroY.value }],
  }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + pulse.value * 0.55,
    transform: [{ scale: 1 + pulse.value * 0.18 }],
  }));

  const restart = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    resetState();
    router.replace("/");
  };

  return (
    <View style={styles.root} testID="signal-root">
      <VortexBackground />

      <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Top brand row */}
          <View style={styles.topRow}>
            <View style={styles.protocolRow}>
              <View style={styles.dot} />
              <Text style={styles.protocolText}>SIGNAL.LOCKED</Text>
            </View>
            <Text style={styles.depthLabel}>
              <Text style={{ color: CYAN }}>07</Text>
              <Text style={{ color: "rgba(255,255,255,0.3)" }}> / 07</Text>
            </Text>
          </View>

          {/* Hero */}
          <Animated.View style={[styles.hero, heroStyle]}>
            <View style={styles.haloWrap}>
              <Animated.View style={[styles.halo, haloStyle]} />
              <View style={styles.coreOrb} />
            </View>

            <Text style={styles.greeting}>welcome,</Text>
            <Text style={styles.name} testID="signal-name">
              {name.toLowerCase()}
            </Text>

            <Text style={styles.archLabel}>YOUR SIGNAL ARCHETYPE</Text>
            <Text style={styles.archetype} testID="signal-archetype">
              {top.label}
            </Text>
          </Animated.View>

          {/* Affinity card */}
          <View style={styles.card} testID="affinity-card">
            <View style={styles.cardHeader}>
              <View style={styles.cardDot} />
              <Text style={styles.cardLabel}>AFFINITY CLUSTERS</Text>
            </View>
            {clusterScores.map((c) => (
              <View key={c.id} style={styles.clusterRow}>
                <Text style={styles.clusterName}>{c.label}</Text>
                <View style={styles.clusterBar}>
                  <View
                    style={[
                      styles.clusterFill,
                      {
                        width: `${c.pct}%`,
                        backgroundColor: c.color,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.clusterPct, { color: c.color }]}>
                  {c.pct}%
                </Text>
              </View>
            ))}
          </View>

          {/* Imprint card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardDot, { backgroundColor: VIOLET }]} />
              <Text style={[styles.cardLabel, { color: VIOLET }]}>
                IMPRINT
              </Text>
            </View>
            <Text style={styles.imprintWord}>“{word}”</Text>
            <Text style={styles.imprintSub}>
              First word at depth 07 — read by the engine without filter.
            </Text>
          </View>

          {/* Stats grid */}
          <View style={styles.statsGrid}>
            <Stat label="SIGNAL" value={`${hz} Hz`} color={CYAN} />
            <Stat label="CONFIDENCE" value={`${confidence}%`} color={CYAN} />
            <Stat label="NODES" value={String(nodes).padStart(3, "0")} color={VIOLET} />
            <Stat label="EDGES" value={String(edges).padStart(3, "0")} color={VIOLET} />
          </View>

          {/* CTA */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.cta}
            onPress={restart}
            testID="signal-restart-btn"
          >
            <Text style={styles.ctaText}>RUN AGAIN</Text>
          </TouchableOpacity>

          <Text style={styles.foot}>SIGNAL/NET · DISCOVERY ENGINE V0.7</Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 12,
  },
  protocolRow: { flexDirection: "row", alignItems: "center" },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: CYAN,
    marginRight: 8,
  },
  protocolText: {
    color: "rgba(0, 229, 255, 0.85)",
    fontSize: 11,
    letterSpacing: 3,
    fontFamily: MONO,
  },
  depthLabel: {
    fontSize: 16,
    fontWeight: "900",
    fontFamily: MONO,
    letterSpacing: 2,
  },

  hero: { alignItems: "center", marginTop: 14, marginBottom: 22 },
  haloWrap: {
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  halo: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: CYAN,
  },
  coreOrb: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: CYAN,
    shadowColor: CYAN,
    shadowOpacity: 1,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 0 },
  },
  greeting: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 12,
    letterSpacing: 3,
    fontFamily: MONO,
    marginBottom: 4,
  },
  name: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: 18,
  },
  archLabel: {
    color: "rgba(124, 58, 237, 0.85)",
    fontSize: 11,
    letterSpacing: 3,
    fontFamily: MONO,
    marginBottom: 6,
  },
  archetype: {
    color: CYAN,
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
    textAlign: "center",
  },

  card: {
    backgroundColor: "rgba(8,10,18,0.78)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(0, 229, 255, 0.18)",
    padding: 18,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  cardDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: CYAN,
    marginRight: 8,
  },
  cardLabel: {
    color: "rgba(0, 229, 255, 0.85)",
    fontSize: 11,
    letterSpacing: 3,
    fontFamily: MONO,
  },

  clusterRow: { marginBottom: 14 },
  clusterName: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    fontFamily: MONO,
    marginBottom: 6,
  },
  clusterBar: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 2,
    overflow: "hidden",
  },
  clusterFill: {
    height: 4,
    borderRadius: 2,
  },
  clusterPct: {
    fontSize: 11,
    fontFamily: MONO,
    marginTop: 4,
    letterSpacing: 1.5,
  },

  imprintWord: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 8,
    textAlign: "center",
  },
  imprintSub: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 11,
    fontFamily: MONO,
    letterSpacing: 0.5,
    lineHeight: 16,
    textAlign: "center",
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
    marginBottom: 18,
  },
  stat: {
    width: "50%",
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  statLabel: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 10,
    letterSpacing: 2.5,
    fontFamily: MONO,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "900",
    fontFamily: MONO,
    letterSpacing: 0.5,
  },

  cta: {
    alignSelf: "center",
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: CYAN,
    marginTop: 4,
    marginBottom: 16,
  },
  ctaText: {
    color: CYAN,
    fontWeight: "900",
    fontSize: 12,
    letterSpacing: 3,
    fontFamily: MONO,
  },
  foot: {
    color: "rgba(255,255,255,0.3)",
    textAlign: "center",
    fontSize: 9.5,
    letterSpacing: 2.5,
    fontFamily: MONO,
  },
});
