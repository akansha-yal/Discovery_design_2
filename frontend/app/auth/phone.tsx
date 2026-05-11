import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Modal,
  FlatList,
  Keyboard,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import VortexBackground from "../../components/VortexBackground";
import {
  COUNTRIES,
  Country,
  getCountry,
  setCountry,
  setPhone,
  setVerified,
} from "../../components/auth";

const CYAN = "#00E5FF";
const VIOLET = "#A78BFA";
const MONO = Platform.select({ ios: "Menlo", android: "monospace" });

export default function PhoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [country, setCountryLocal] = useState<Country>(getCountry());
  const [phone, setPhoneLocal] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const valid = useMemo(() => {
    const digits = phone.replace(/\D/g, "");
    return digits.length >= 7;
  }, [phone]);

  const onChangePhone = (v: string) => {
    // keep digits, format as 3-3-4 (or just digit grouping)
    const digits = v.replace(/\D/g, "").slice(0, 15);
    let out = digits;
    if (digits.length > 6) out = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    else if (digits.length > 3) out = `${digits.slice(0, 3)}-${digits.slice(3)}`;
    setPhoneLocal(out);
  };

  const onContinue = () => {
    if (!valid) {
      if (Platform.OS !== "web")
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    Keyboard.dismiss();
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const digits = phone.replace(/\D/g, "");
    setCountry(country);
    setPhone(digits);
    setVerified(false);
    router.push("/auth/otp");
  };

  const pickCountry = (c: Country) => {
    setCountryLocal(c);
    setCountry(c);
    setPickerOpen(false);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  return (
    <View style={styles.root} testID="phone-root">
      <VortexBackground />
      <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {/* Header / back */}
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={12}
              style={styles.iconBtn}
              testID="phone-back-btn"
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
            <Text style={styles.eyebrow}>◉ GATE · IDENTIFY</Text>

            <Text style={styles.h1}>
              Your <Text style={{ color: CYAN }}>phone</Text>{"\n"}is the key.
            </Text>

            <Text style={styles.sub}>
              We'll send a 6-digit code to verify your signal. No spam, no shares.
            </Text>

            {/* Country picker */}
            <Text style={styles.label}>COUNTRY</Text>
            <TouchableOpacity
              style={styles.field}
              onPress={() => setPickerOpen(true)}
              activeOpacity={0.85}
              testID="country-picker-btn"
            >
              <Text style={styles.flag}>{country.flag}</Text>
              <Text style={styles.fieldText}>
                {country.name}  <Text style={styles.dial}>{country.dial}</Text>
              </Text>
              <Ionicons
                name="chevron-down"
                size={18}
                color="rgba(255,255,255,0.6)"
              />
            </TouchableOpacity>

            {/* Phone field */}
            <Text style={[styles.label, { marginTop: 18 }]}>PHONE NUMBER</Text>
            <View style={styles.phoneRow}>
              <View style={styles.dialChip}>
                <Text style={styles.dialChipText}>{country.dial}</Text>
              </View>
              <View style={[styles.field, styles.phoneInputWrap]}>
                <TextInput
                  style={styles.phoneInput}
                  value={phone}
                  onChangeText={onChangePhone}
                  placeholder="000-000-0000"
                  placeholderTextColor="rgba(255,255,255,0.28)"
                  keyboardType="phone-pad"
                  maxLength={17}
                  returnKeyType="done"
                  onSubmitEditing={onContinue}
                  testID="phone-input"
                />
              </View>
            </View>

            <Text style={styles.legal}>
              By continuing you agree to the{" "}
              <Text style={{ color: CYAN }}>protocol</Text> &{" "}
              <Text style={{ color: CYAN }}>privacy</Text> terms.
            </Text>
          </View>

          <View style={[styles.ctaWrap, { paddingBottom: insets.bottom + 16 }]}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onContinue}
              style={[styles.cta, !valid && styles.ctaDisabled]}
              testID="phone-continue-btn"
            >
              <Text
                style={[
                  styles.ctaText,
                  !valid && styles.ctaTextDisabled,
                ]}
              >
                SEND CODE
              </Text>
              <View style={styles.ctaArrow}>
                <View
                  style={[
                    styles.arrowLine,
                    { backgroundColor: valid ? "#000" : "rgba(0,0,0,0.4)" },
                  ]}
                />
                <View
                  style={[
                    styles.arrowHead,
                    { borderLeftColor: valid ? "#000" : "rgba(0,0,0,0.4)" },
                  ]}
                />
              </View>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <CountryPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={pickCountry}
        current={country.code}
      />
    </View>
  );
}

function CountryPicker({
  open,
  onClose,
  onPick,
  current,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (c: Country) => void;
  current: string;
}) {
  const insets = useSafeAreaInsets();
  const ty = useSharedValue(open ? 0 : 600);
  React.useEffect(() => {
    ty.value = withTiming(open ? 0 : 600, {
      duration: 320,
      easing: Easing.out(Easing.cubic),
    });
  }, [open, ty]);
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: ty.value }],
  }));

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableOpacity
        style={pickerStyles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <Animated.View
        style={[
          pickerStyles.sheet,
          { paddingBottom: insets.bottom + 16 },
          sheetStyle,
        ]}
        testID="country-picker-sheet"
      >
        <View style={pickerStyles.handle} />
        <View style={pickerStyles.header}>
          <View style={pickerStyles.dot} />
          <Text style={pickerStyles.title}>SELECT COUNTRY</Text>
        </View>

        <FlatList
          data={COUNTRIES}
          keyExtractor={(c) => c.code}
          renderItem={({ item }) => {
            const sel = item.code === current;
            return (
              <TouchableOpacity
                style={[pickerStyles.row, sel && pickerStyles.rowSel]}
                onPress={() => onPick(item)}
                activeOpacity={0.85}
                testID={`country-${item.code}`}
              >
                <Text style={pickerStyles.flag}>{item.flag}</Text>
                <Text style={[pickerStyles.name, sel && { color: "#fff" }]}>
                  {item.name}
                </Text>
                <Text style={[pickerStyles.dial, sel && { color: CYAN }]}>
                  {item.dial}
                </Text>
                {sel ? (
                  <Ionicons name="checkmark" size={18} color={CYAN} />
                ) : null}
              </TouchableOpacity>
            );
          }}
          style={{ maxHeight: 420 }}
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>
    </Modal>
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
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: 12,
  },
  sub: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
    lineHeight: 18,
    fontFamily: MONO,
    letterSpacing: 0.3,
    marginBottom: 28,
  },
  label: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 10,
    letterSpacing: 2.5,
    fontFamily: MONO,
    marginBottom: 8,
  },

  field: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: FIELD_BG,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
  },
  flag: { fontSize: 22, marginRight: 12 },
  fieldText: {
    flex: 1,
    color: "rgba(255,255,255,0.92)",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  dial: {
    color: CYAN,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  phoneRow: { flexDirection: "row", alignItems: "center" },
  dialChip: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: FIELD_BG,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    marginRight: 10,
    minWidth: 64,
    alignItems: "center",
  },
  dialChipText: {
    color: CYAN,
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.5,
    fontFamily: MONO,
  },
  phoneInputWrap: { flex: 1 },
  phoneInput: {
    flex: 1,
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1.5,
    fontFamily: MONO,
    paddingVertical: 0,
  },

  legal: {
    marginTop: 22,
    color: "rgba(255,255,255,0.42)",
    fontSize: 11,
    lineHeight: 16,
    fontFamily: MONO,
    letterSpacing: 0.3,
  },

  ctaWrap: { alignItems: "center", paddingTop: 10 },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CYAN,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 999,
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
    marginRight: 14,
  },
  ctaTextDisabled: { color: "rgba(0,0,0,0.45)" },
  ctaArrow: { flexDirection: "row", alignItems: "center" },
  arrowLine: { width: 22, height: 2 },
  arrowHead: {
    width: 0,
    height: 0,
    borderTopWidth: 5,
    borderBottomWidth: 5,
    borderLeftWidth: 7,
    borderTopColor: "transparent",
    borderBottomColor: "transparent",
    marginLeft: -1,
  },
});

const pickerStyles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(10, 16, 28, 0.98)",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(0, 229, 255, 0.22)",
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.25)",
    marginBottom: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    marginBottom: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: CYAN,
    marginRight: 8,
  },
  title: {
    color: "rgba(0, 229, 255, 0.85)",
    fontSize: 11,
    letterSpacing: 3,
    fontFamily: MONO,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 2,
  },
  rowSel: {
    backgroundColor: "rgba(0, 229, 255, 0.08)",
  },
  flag: { fontSize: 22, marginRight: 14 },
  name: {
    flex: 1,
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    fontWeight: "600",
  },
  dial: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 13,
    fontWeight: "700",
    marginRight: 8,
    fontFamily: MONO,
  },
});
