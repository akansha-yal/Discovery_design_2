import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const CYAN = "#00E5FF";
const VIOLET = "#A78BFA";

type Props = {
  step: number; // 1..7
  total?: number;
  xp?: number;
  status?: string;
};

export default function HUD({ step, total = 7, xp = 0, status = "Initializing" }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="none"
      style={[styles.wrap, { paddingTop: insets.top + 8 }]}
      testID="hud"
    >
      <View style={styles.row}>
        {/* LEFT — brand */}
        <View style={styles.left}>
          <View style={styles.protocolRow}>
            <View style={styles.dot} />
            <Text style={styles.protocolText}>SYNC.PROTOCOL</Text>
          </View>
          <Text style={styles.brand}>
            SIGNAL<Text style={{ color: CYAN }}>/</Text>NET
          </Text>
        </View>

        {/* RIGHT — depth & xp */}
        <View style={styles.right}>
          <Text style={styles.smallLabel}>DEPTH</Text>
          <Text style={styles.depthLine}>
            <Text style={styles.depthCurrent}>
              {String(step).padStart(2, "0")}
            </Text>
            <Text style={styles.depthSlash}> / {String(total).padStart(2, "0")}</Text>
          </Text>
          <Text style={[styles.smallLabel, { color: VIOLET, marginTop: 2 }]}>
            {status.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Progress dots row — sits just under the HUD, above the question */}
      <View style={styles.progressRow} testID="progress-dots">
        {Array.from({ length: total }).map((_, i) => {
          const done = i < step - 1;
          const active = i === step - 1;
          return (
            <View
              key={i}
              style={[
                styles.progressDot,
                done && styles.progressDotDone,
                active && styles.progressDotActive,
              ]}
            />
          );
        })}
        <View style={styles.xpWrap}>
          <Text style={[styles.smallLabel, { color: CYAN }]}>XP </Text>
          <Text style={[styles.xpValue]}>{xp}</Text>
        </View>
      </View>
    </View>
  );
}

const MONO = Platform.select({ ios: "Menlo", android: "monospace" });

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    paddingBottom: 10,
    zIndex: 5,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  left: { alignItems: "flex-start" },
  right: { alignItems: "flex-end" },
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
    fontSize: 10,
    letterSpacing: 2.5,
    fontFamily: MONO,
  },
  brand: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    letterSpacing: 2,
    fontWeight: "800",
    fontFamily: MONO,
  },
  smallLabel: {
    color: "rgba(0, 229, 255, 0.7)",
    fontSize: 10,
    letterSpacing: 2.5,
    fontFamily: MONO,
  },
  depthLine: { marginTop: 2 },
  depthCurrent: {
    color: CYAN,
    fontSize: 22,
    fontWeight: "900",
    fontFamily: MONO,
  },
  depthSlash: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: MONO,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },
  progressDot: {
    width: 18,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.12)",
    marginRight: 6,
  },
  progressDotDone: {
    backgroundColor: "rgba(124, 58, 237, 0.8)",
  },
  progressDotActive: {
    backgroundColor: CYAN,
    shadowColor: CYAN,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  xpWrap: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "baseline",
  },
  xpValue: {
    color: CYAN,
    fontSize: 13,
    fontWeight: "800",
    fontFamily: MONO,
  },
});
