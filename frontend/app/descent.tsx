import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  PanResponder,
  Animated as RNAnimated,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import VortexBackground from "../components/VortexBackground";
import HUD from "../components/HUD";
import { QUESTIONS } from "../components/questions";
import {
  setAnswer,
  getAnswer,
  getXP,
  addXP,
  resetState,
} from "../components/state";

const CYAN = "#00E5FF";
const VIOLET = "#A78BFA";
const MONO = Platform.select({ ios: "Menlo", android: "monospace" });

const STATUSES = [
  "Initializing",
  "Listening",
  "Sampling",
  "Phasing",
  "Refining",
  "Mapping",
  "Locking",
];

export default function Descent() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [stepIdx, setStepIdx] = useState(0);
  const q = QUESTIONS[stepIdx];

  const [textVal, setTextVal] = useState("");
  const [choiceId, setChoiceId] = useState<string | null>(null);
  const [sliderVal, setSliderVal] = useState(50);

  // Hydrate previously saved answer when navigating between steps
  useEffect(() => {
    const prev = getAnswer(q.id);
    if (q.kind === "text") setTextVal(prev?.value ?? "");
    if (q.kind === "choice") setChoiceId(prev?.value ?? null);
    if (q.kind === "slider")
      setSliderVal(prev?.value ? parseInt(prev.value, 10) : 50);
  }, [stepIdx, q]);

  // Cross-step transition animation
  const cardOpacity = useSharedValue(1);
  const cardTranslate = useSharedValue(0);
  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslate.value }],
  }));

  const animateIn = () => {
    cardOpacity.value = 0;
    cardTranslate.value = 18;
    cardOpacity.value = withTiming(1, { duration: 380 });
    cardTranslate.value = withTiming(0, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
  };
  useEffect(() => {
    animateIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx]);

  const canProceed = useMemo(() => {
    if (q.kind === "text") return textVal.trim().length > 0;
    if (q.kind === "choice") return !!choiceId;
    return true; // slider always has a value
  }, [q, textVal, choiceId]);

  const ctaLabel = stepIdx === QUESTIONS.length - 1 ? "REVEAL" : "DESCEND";

  const goNext = () => {
    if (!canProceed) return;
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    if (q.kind === "text") {
      setAnswer({ qid: q.id, value: textVal.trim() });
    } else if (q.kind === "choice") {
      const opt = q.options.find((o) => o.id === choiceId);
      setAnswer({
        qid: q.id,
        value: choiceId!,
        cluster: opt?.cluster,
      });
    } else {
      setAnswer({ qid: q.id, value: String(sliderVal) });
    }
    addXP(q.kind === "text" ? 8 : q.kind === "choice" ? 12 : 10);

    cardOpacity.value = withTiming(0, { duration: 220 });
    cardTranslate.value = withTiming(-12, { duration: 240 }, () => {
      if (stepIdx === QUESTIONS.length - 1) {
        runOnJS(router.replace)("/signal");
      } else {
        runOnJS(setStepIdx)(stepIdx + 1);
      }
    });
  };

  const goBack = () => {
    if (stepIdx === 0) {
      resetState();
      router.replace("/");
      return;
    }
    cardOpacity.value = withTiming(0, { duration: 200 });
    cardTranslate.value = withTiming(12, { duration: 220 }, () => {
      runOnJS(setStepIdx)(stepIdx - 1);
    });
  };

  return (
    <View style={styles.root} testID="descent-root">
      <VortexBackground />

      {/* Fixed HUD on top */}
      <HUD
        step={q.step}
        total={QUESTIONS.length}
        xp={getXP()}
        status={STATUSES[stepIdx] || "Locking"}
      />

      <SafeAreaView
        style={styles.safe}
        edges={["bottom", "left", "right"]}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          {/* Back button */}
          <TouchableOpacity
            onPress={goBack}
            style={[styles.backBtn, { top: insets.top + 96 }]}
            hitSlop={12}
            testID="descent-back-btn"
          >
            <Ionicons name="chevron-back" size={16} color="rgba(255,255,255,0.65)" />
            <Text style={styles.backText}>BACK</Text>
          </TouchableOpacity>

          {/* Question card */}
          <View
            style={[
              styles.cardWrap,
              { paddingTop: insets.top + 130 },
            ]}
          >
            <Animated.View style={[styles.card, cardStyle]} testID="question-card">
              <Text style={styles.layerLabel}>
                LAYER {String(q.step).padStart(2, "0")} · {q.label.toUpperCase()}
              </Text>

              <Text style={styles.heading} testID="question-heading">
                {q.heading}
              </Text>

              <Text style={styles.sub} testID="question-sub">
                {q.sub}
              </Text>

              {/* Body — scrollable area sized to fit */}
              <View style={styles.bodyWrap}>
                {q.kind === "text" ? (
                  <View style={styles.textInputWrap}>
                    <TextInput
                      style={styles.input}
                      value={textVal}
                      onChangeText={setTextVal}
                      placeholder={q.placeholder}
                      placeholderTextColor="rgba(255,255,255,0.25)"
                      autoCorrect={false}
                      autoCapitalize="none"
                      maxLength={32}
                      returnKeyType="done"
                      onSubmitEditing={goNext}
                      testID="text-input"
                    />
                    <View style={styles.inputUnderline} />
                    {q.hint && (
                      <Text style={styles.hint}>{q.hint}</Text>
                    )}
                  </View>
                ) : q.kind === "choice" ? (
                  <ScrollView
                    style={styles.optionsScroll}
                    contentContainerStyle={styles.optionsContent}
                    showsVerticalScrollIndicator={false}
                    testID="options-scroll"
                  >
                    {q.options.map((opt) => {
                      const selected = choiceId === opt.id;
                      return (
                        <TouchableOpacity
                          key={opt.id}
                          activeOpacity={0.85}
                          onPress={() => {
                            setChoiceId(opt.id);
                            if (Platform.OS !== "web") {
                              Haptics.selectionAsync();
                            }
                          }}
                          style={[
                            styles.option,
                            selected && styles.optionSelected,
                          ]}
                          testID={`option-${opt.id}`}
                        >
                          <View
                            style={[
                              styles.optDot,
                              selected && styles.optDotSel,
                            ]}
                          />
                          <Text
                            style={[
                              styles.optText,
                              selected && styles.optTextSel,
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                ) : (
                  <SliderPicker value={sliderVal} onChange={setSliderVal} q={q} />
                )}
              </View>
            </Animated.View>
          </View>

          {/* CTA */}
          <View style={[styles.ctaWrap, { paddingBottom: insets.bottom + 16 }]}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={goNext}
              disabled={!canProceed}
              style={[styles.cta, !canProceed && styles.ctaDisabled]}
              testID="descent-next-btn"
            >
              <Text
                style={[
                  styles.ctaText,
                  !canProceed && styles.ctaTextDisabled,
                ]}
              >
                {ctaLabel}
              </Text>
              <View style={styles.ctaArrow}>
                <View
                  style={[
                    styles.arrowLine,
                    { backgroundColor: canProceed ? "#000" : "rgba(0,0,0,0.4)" },
                  ]}
                />
                <View
                  style={[
                    styles.arrowHead,
                    {
                      borderLeftColor: canProceed ? "#000" : "rgba(0,0,0,0.4)",
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
            <Text style={styles.pressHint}>
              PRESS {ctaLabel} TO CONTINUE
            </Text>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

/* ---------- Slider component (custom, native, draggable) ---------- */

function SliderPicker({
  value,
  onChange,
  q,
}: {
  value: number;
  onChange: (v: number) => void;
  q: any;
}) {
  const [trackW, setTrackW] = useState(1);
  const fillAnim = useRef(new RNAnimated.Value(value)).current;

  useEffect(() => {
    RNAnimated.timing(fillAnim, {
      toValue: value,
      duration: 80,
      useNativeDriver: false,
    }).start();
  }, [value, fillAnim]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_, g) => {
          const x = Math.max(0, Math.min(trackW, g.x0 - 24 + g.dx));
          const v = Math.round((x / trackW) * 100);
          onChange(v);
        },
      }),
    [trackW, onChange]
  );

  const fillW = fillAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });
  const knobX = fillAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [0, trackW],
  });

  return (
    <View style={styles.sliderWrap}>
      <View
        style={styles.sliderTrack}
        onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}
        {...responder.panHandlers}
      >
        <RNAnimated.View style={[styles.sliderFill, { width: fillW }]} />
        <RNAnimated.View
          style={[
            styles.sliderKnob,
            { transform: [{ translateX: knobX }] },
          ]}
        />
      </View>
      <View style={styles.sliderLabels}>
        <Text style={styles.sliderLabel}>{q.minLabel}</Text>
        <Text style={[styles.sliderLabel, { textAlign: "right" }]}>
          {q.maxLabel}
        </Text>
      </View>
      <Text style={styles.sliderValue}>{value}</Text>
    </View>
  );
}

/* ---------- styles ---------- */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  safe: { flex: 1 },

  backBtn: {
    position: "absolute",
    left: 18,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 4,
    zIndex: 6,
  },
  backText: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 11,
    letterSpacing: 2,
    fontFamily: MONO,
    marginLeft: 2,
  },

  cardWrap: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 8,
  },
  card: {
    flex: 1,
    backgroundColor: "rgba(8, 10, 18, 0.78)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(0, 229, 255, 0.18)",
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  layerLabel: {
    color: "rgba(124, 58, 237, 0.85)",
    fontSize: 10,
    letterSpacing: 2.5,
    fontFamily: MONO,
    marginBottom: 10,
  },
  heading: {
    color: "#fff",
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  sub: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 12,
    lineHeight: 18,
    fontFamily: MONO,
    letterSpacing: 0.3,
    marginBottom: 14,
  },
  bodyWrap: { flex: 1 },

  /* text input */
  textInputWrap: { paddingTop: 8 },
  input: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 0.5,
    paddingVertical: 8,
    fontFamily: MONO,
  },
  inputUnderline: {
    height: 2,
    backgroundColor: CYAN,
    borderRadius: 1,
    shadowColor: CYAN,
    shadowOpacity: 0.7,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  hint: {
    color: "rgba(0, 229, 255, 0.6)",
    fontSize: 10,
    letterSpacing: 2,
    fontFamily: MONO,
    marginTop: 12,
  },

  /* options */
  optionsScroll: { flex: 1 },
  optionsContent: { paddingBottom: 6, gap: 10 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  optionSelected: {
    backgroundColor: "rgba(0, 229, 255, 0.10)",
    borderColor: CYAN,
    shadowColor: CYAN,
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
  optDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
    marginRight: 14,
  },
  optDotSel: {
    backgroundColor: CYAN,
  },
  optText: {
    flex: 1,
    color: "rgba(255,255,255,0.78)",
    fontSize: 14,
    letterSpacing: 0.3,
    fontFamily: MONO,
  },
  optTextSel: {
    color: "#fff",
    fontWeight: "700",
  },

  /* slider */
  sliderWrap: { paddingTop: 24 },
  sliderTrack: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 3,
    justifyContent: "center",
  },
  sliderFill: {
    height: 6,
    backgroundColor: CYAN,
    borderRadius: 3,
    shadowColor: CYAN,
    shadowOpacity: 0.7,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  sliderKnob: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#fff",
    marginLeft: -11,
    borderWidth: 2,
    borderColor: CYAN,
    shadowColor: CYAN,
    shadowOpacity: 0.9,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  sliderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  sliderLabel: {
    flex: 1,
    color: "rgba(255,255,255,0.55)",
    fontSize: 11,
    letterSpacing: 1.5,
    fontFamily: MONO,
  },
  sliderValue: {
    marginTop: 28,
    alignSelf: "center",
    color: CYAN,
    fontSize: 38,
    fontWeight: "900",
    fontFamily: MONO,
  },

  /* CTA */
  ctaWrap: {
    paddingHorizontal: 18,
    paddingTop: 12,
    alignItems: "center",
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CYAN,
    paddingHorizontal: 28,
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
  ctaTextDisabled: {
    color: "rgba(0,0,0,0.45)",
  },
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
  pressHint: {
    marginTop: 10,
    color: "rgba(255,255,255,0.32)",
    fontSize: 9.5,
    letterSpacing: 2.5,
    fontFamily: MONO,
  },
});
