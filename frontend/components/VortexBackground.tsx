import React, { useEffect, useMemo } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";

const { width: W, height: H } = Dimensions.get("window");

const CYAN = "#00E5FF";
const VIOLET = "#7C3AED";

// Particle network background with concentric rotating tunnel rings.
// Lightweight (no canvas/WebGL) — uses RN Reanimated for 60fps transforms.

const RING_COUNT = 9;
const PARTICLE_COUNT = 28;

function Ring({ index }: { index: number }) {
  const rotation = useSharedValue(0);
  const speed = 18000 + index * 2500;

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: speed, easing: Easing.linear }),
      -1
    );
  }, [rotation, speed]);

  const size = 110 + index * 95;
  const isCyan = index % 2 === 0;

  const animated = useAnimatedStyle(() => ({
    transform: [
      { rotateZ: `${rotation.value}deg` },
      { scaleY: 0.42 },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderColor: isCyan
            ? "rgba(0, 229, 255, 0.18)"
            : "rgba(124, 58, 237, 0.16)",
          marginLeft: -size / 2,
          marginTop: -size / 2,
        },
        animated,
      ]}
    />
  );
}

function Particle({ x, y, delay, color }: { x: number; y: number; delay: number; color: string }) {
  const opacity = useSharedValue(0.2);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.9, { duration: 1800 + delay, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    scale.value = withRepeat(
      withTiming(1.4, { duration: 2200 + delay, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [opacity, scale, delay]);

  const aStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.particle,
        { left: x, top: y, backgroundColor: color },
        aStyle,
      ]}
    />
  );
}

export default function VortexBackground() {
  // Tunnel core pulse
  const corePulse = useSharedValue(0);
  useEffect(() => {
    corePulse.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [corePulse]);

  const coreStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + corePulse.value * 0.35,
    transform: [{ scale: 1 + corePulse.value * 0.18 }],
  }));

  const particles = useMemo(() => {
    const arr: { x: number; y: number; delay: number; color: string }[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Deterministic pseudo-random distribution
      const px = ((i * 73) % 100) / 100;
      const py = ((i * 137) % 100) / 100;
      arr.push({
        x: px * W,
        y: py * H,
        delay: (i % 7) * 220,
        color: i % 3 === 0 ? VIOLET : CYAN,
      });
    }
    return arr;
  }, []);

  return (
    <View style={styles.root} pointerEvents="none">
      {/* Vortex tunnel rings (centered) */}
      <View style={styles.center} pointerEvents="none">
        {Array.from({ length: RING_COUNT }).map((_, i) => (
          <Ring key={i} index={i} />
        ))}
        {/* Glowing core */}
        <Animated.View style={[styles.core, coreStyle]} />
      </View>

      {/* Floating particles */}
      {particles.map((p, i) => (
        <Particle key={i} x={p.x} y={p.y} delay={p.delay} color={p.color} />
      ))}

      {/* Soft vignette via top/bottom gradients (simulated with semi-transparent layers) */}
      <View style={styles.vignetteTop} pointerEvents="none" />
      <View style={styles.vignetteBottom} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
    overflow: "hidden",
  },
  center: {
    position: "absolute",
    left: W / 2,
    top: H / 2,
    width: 0,
    height: 0,
  },
  ring: {
    position: "absolute",
    borderWidth: 1,
    borderRadius: 9999,
  },
  core: {
    position: "absolute",
    width: 26,
    height: 26,
    borderRadius: 13,
    marginLeft: -13,
    marginTop: -13,
    backgroundColor: CYAN,
    shadowColor: CYAN,
    shadowOpacity: 1,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 0 },
    elevation: 20,
  },
  particle: {
    position: "absolute",
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  vignetteTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  vignetteBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 160,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
});
