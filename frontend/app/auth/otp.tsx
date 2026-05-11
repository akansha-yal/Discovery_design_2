import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  withSequence,
} from "react-native-reanimated";
import VortexBackground from "../../components/VortexBackground";
import { getCountry, getPhone, setVerified } from "../../components/auth";

const CYAN = "#00E5FF";
const VIOLET = "#A78BFA";
const MONO = Platform.select({ ios: "Menlo", android: "monospace" });
const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;
// Mock OTP — any 6 digits passes; '000000' or '123456' both shown as hints.
// For real production, hook up Twilio / SMS provider via integration playbook.

function maskPhone(num: string): string {
  if (!num) return "**********";
  if (num.length <= 2) return "*".repeat(num.length);
  return num.slice(0, 0) + "*".repeat(Math.max(0, num.length - 2)) + num.slice(-2);
}

export default function OtpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const country = getCountry();
  const phone = getPhone();

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const inputs = useRef<Array<TextInput | null>>([]);
  const shakeX = useSharedValue(0);

  useEffect(() => {
    // Auto-focus first cell shortly after mount
    const t = setTimeout(() => inputs.current[0]?.focus(), 250);
    return () => clearTimeout(t);
  }, []);

  // Resend countdown
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(
      () => setSecondsLeft((s) => Math.max(0, s - 1)),
      1000
    );
    return () => clearInterval(id);
  }, [secondsLeft]);

  const onChange = (idx: number, val: string) => {
    const v = val.replace(/\D/g, "");
    if (!v) {
      const next = [...digits];
      next[idx] = "";
      setDigits(next);
      setError(null);
      return;
    }
    // If a multi-char string is pasted, distribute
    if (v.length > 1) {
      const arr = v.slice(0, OTP_LENGTH).split("");
      const next = Array(OTP_LENGTH).fill("");
      for (let i = 0; i < OTP_LENGTH; i++) next[i] = arr[i] ?? "";
      setDigits(next);
      const lastIdx = Math.min(arr.length, OTP_LENGTH) - 1;
      inputs.current[lastIdx]?.blur();
      if (arr.length >= OTP_LENGTH) {
        verify(next.join(""));
      } else {
        inputs.current[lastIdx + 1]?.focus();
      }
      setError(null);
      return;
    }
    const next = [...digits];
    next[idx] = v;
    setDigits(next);
    setError(null);
    if (idx < OTP_LENGTH - 1) {
      inputs.current[idx + 1]?.focus();
    } else {
      Keyboard.dismiss();
      verify(next.join(""));
    }
  };

  const onKeyPress = (idx: number, key: string) => {
    if (key === "Backspace" && !digits[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
      const next = [...digits];
      next[idx - 1] = "";
      setDigits(next);
    }
  };

  const verify = (code: string) => {
    if (code.length !== OTP_LENGTH) return;
    setSubmitting(true);
    // Mock verification — accept any 6 digits, reject obvious all-zero
    setTimeout(() => {
      const ok = /^\d{6}$/.test(code) && code !== "111111";
      setSubmitting(false);
      if (ok) {
        if (Platform.OS !== "web")
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setVerified(true);
        router.replace("/descent");
      } else {
        if (Platform.OS !== "web")
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError("Code didn't match. Try again.");
        shakeX.value = withSequence(
          withTiming(-10, { duration: 60 }),
          withTiming(10, { duration: 60 }),
          withTiming(-7, { duration: 55 }),
          withTiming(7, { duration: 55 }),
          withTiming(0, { duration: 50 })
        );
        setDigits(Array(OTP_LENGTH).fill(""));
        inputs.current[0]?.focus();
      }
    }, 380);
  };

  const onResend = () => {
    if (secondsLeft > 0) return;
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setSecondsLeft(RESEND_SECONDS);
    setError(null);
    setDigits(Array(OTP_LENGTH).fill(""));
    inputs.current[0]?.focus();
  };

  const otpRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <View style={styles.root} testID="otp-root">
      <VortexBackground />
      <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {/* Header */}
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={12}
              style={styles.iconBtn}
              testID="otp-back-btn"
            >
              <Ionicons name="chevron-back" size={22} color="rgba(255,255,255,0.75)" />
            </TouchableOpacity>
            <View style={styles.protocolRow}>
              <View style={styles.dot} />
              <Text style={styles.protocolText}>SYNC.PROTOCOL</Text>
            </View>
            <View style={{ width: 32 }} />
          </View>

          <View style={styles.body}>
            <Text style={styles.eyebrow}>◉ GATE · VERIFY</Text>

            <Text style={styles.h1}>Check your Message</Text>

            <Text style={styles.sub}>
              We've sent a 6-digit code to{" "}
              <Text style={styles.subStrong}>
                {country.dial}-{maskPhone(phone)}
              </Text>
              . Make sure you enter the correct code.
            </Text>

            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.editBtn}
              testID="otp-edit-btn"
            >
              <Text style={styles.editText}>Edit no.</Text>
              <View style={styles.editUnderline} />
            </TouchableOpacity>

            <Animated.View style={[styles.otpRow, otpRowStyle]} testID="otp-row">
              {digits.map((d, i) => {
                const filled = !!d;
                const active = !filled && (i === 0 || digits[i - 1]);
                return (
                  <View
                    key={i}
                    style={[
                      styles.otpCell,
                      filled && styles.otpCellFilled,
                      active && styles.otpCellActive,
                      error ? styles.otpCellError : null,
                    ]}
                  >
                    <TextInput
                      ref={(el) => {
                        inputs.current[i] = el;
                      }}
                      style={styles.otpInput}
                      value={d}
                      onChangeText={(v) => onChange(i, v)}
                      onKeyPress={({ nativeEvent }) =>
                        onKeyPress(i, nativeEvent.key)
                      }
                      keyboardType="number-pad"
                      maxLength={i === 0 ? OTP_LENGTH : 1}
                      selectTextOnFocus
                      autoComplete={Platform.OS === "ios" ? "one-time-code" : "sms-otp"}
                      textContentType="oneTimeCode"
                      testID={`otp-cell-${i}`}
                      caretHidden
                    />
                    {!filled && (
                      <View style={styles.cellPlaceholder} pointerEvents="none" />
                    )}
                  </View>
                );
              })}
            </Animated.View>

            {error ? (
              <Text style={styles.errorText} testID="otp-error">
                {error}
              </Text>
            ) : (
              <Text style={styles.hintText}>
                Hint: any 6 digits will pass the gate.
              </Text>
            )}

            <View style={styles.resendRow}>
              <Text style={styles.timer}>{formatTimer(secondsLeft)}</Text>
              <TouchableOpacity
                onPress={onResend}
                disabled={secondsLeft > 0}
                hitSlop={8}
                testID="otp-resend-btn"
              >
                <Text
                  style={[
                    styles.resendText,
                    secondsLeft > 0 && styles.resendDisabled,
                  ]}
                >
                  Resend OTP
                </Text>
                <View
                  style={[
                    styles.resendUnderline,
                    secondsLeft > 0 && { backgroundColor: "rgba(255,255,255,0.18)" },
                  ]}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.ctaWrap, { paddingBottom: insets.bottom + 16 }]}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                const code = digits.join("");
                if (code.length !== OTP_LENGTH || submitting) {
                  if (Platform.OS !== "web")
                    Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Warning
                    );
                  inputs.current[digits.findIndex((d) => !d)]?.focus();
                  return;
                }
                verify(code);
              }}
              style={[
                styles.cta,
                (digits.join("").length !== OTP_LENGTH || submitting) &&
                  styles.ctaDisabled,
              ]}
              testID="otp-verify-btn"
            >
              <Text
                style={[
                  styles.ctaText,
                  (digits.join("").length !== OTP_LENGTH || submitting) &&
                    styles.ctaTextDisabled,
                ]}
              >
                {submitting ? "VERIFYING…" : "VERIFY"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const FIELD_BG = "rgba(14, 22, 36, 0.78)";
const FIELD_BORDER = "rgba(0, 229, 255, 0.18)";

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  safe: { flex: 1, paddingHorizontal: 22 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    paddingBottom: 8,
  },
  iconBtn: {
    width: 32,
    height: 32,
    alignItems: "flex-start",
    justifyContent: "center",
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
    fontSize: 10,
    letterSpacing: 3,
    fontFamily: MONO,
  },

  body: { flex: 1, paddingTop: 18 },
  eyebrow: {
    color: "rgba(124, 58, 237, 0.85)",
    fontSize: 11,
    letterSpacing: 3,
    fontFamily: MONO,
    marginBottom: 12,
  },
  h1: {
    color: "#fff",
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "900",
    letterSpacing: -0.6,
    marginBottom: 12,
  },
  sub: {
    color: "rgba(255,255,255,0.62)",
    fontSize: 12,
    lineHeight: 18,
    fontFamily: MONO,
    letterSpacing: 0.3,
    marginBottom: 16,
  },
  subStrong: { color: CYAN, fontWeight: "800" },

  editBtn: { alignSelf: "flex-start", marginBottom: 22 },
  editText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  editUnderline: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.7)",
    marginTop: 2,
    width: 64,
  },

  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  otpCell: {
    flex: 1,
    height: 58,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: FIELD_BG,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    alignItems: "center",
    justifyContent: "center",
  },
  otpCellFilled: {
    borderColor: CYAN,
    backgroundColor: "rgba(0, 229, 255, 0.08)",
  },
  otpCellActive: {
    borderColor: "rgba(0, 229, 255, 0.55)",
  },
  otpCellError: {
    borderColor: "rgba(244, 63, 94, 0.7)",
    backgroundColor: "rgba(244, 63, 94, 0.06)",
  },
  otpInput: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    fontFamily: MONO,
    textAlign: "center",
    alignSelf: "stretch",
    flex: 1,
    padding: 0,
  },
  cellPlaceholder: {
    position: "absolute",
    bottom: 14,
    width: 18,
    height: 2,
    borderRadius: 1,
    backgroundColor: "rgba(255,255,255,0.35)",
  },

  errorText: {
    color: "#fb7185",
    fontSize: 12,
    fontFamily: MONO,
    letterSpacing: 0.5,
    marginTop: 4,
    marginBottom: 8,
    textAlign: "center",
  },
  hintText: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 10.5,
    fontFamily: MONO,
    letterSpacing: 1,
    marginTop: 4,
    marginBottom: 8,
    textAlign: "center",
  },

  resendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginTop: 14,
  },
  timer: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 13,
    fontWeight: "700",
    fontFamily: MONO,
    letterSpacing: 1,
    marginRight: 16,
  },
  resendText: {
    color: CYAN,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  resendDisabled: {
    color: "rgba(255,255,255,0.4)",
  },
  resendUnderline: {
    height: 1,
    backgroundColor: CYAN,
    marginTop: 2,
    alignSelf: "stretch",
  },

  ctaWrap: { alignItems: "center", paddingTop: 10 },
  cta: {
    paddingHorizontal: 38,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: CYAN,
    shadowColor: CYAN,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
  },
  ctaDisabled: {
    backgroundColor: "rgba(0, 229, 255, 0.18)",
    shadowOpacity: 0,
  },
  ctaText: {
    color: "#000",
    fontWeight: "900",
    letterSpacing: 3,
    fontSize: 13,
    fontFamily: MONO,
  },
  ctaTextDisabled: { color: "rgba(0,0,0,0.45)" },
});
