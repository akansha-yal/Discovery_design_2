# SIGNAL/NET — Mobile Native

A native Expo mobile experience inspired by `https://depth-portal-1.preview.emergentagent.com/`.
Replicates the theme, motion graphics, copy and depth-flow as native React Native
screens — no WebView, full mobile control over layout, scroll regions and animation.

## Screens
- `/` — Landing: animated vortex tunnel + particle network background, "descend
  into your signal." hero, BEGIN DESCENT CTA → goes to phone gate.
- `/auth/phone` — Phone gate: country picker (bottom sheet with flag list),
  dial-code chip + formatted phone input, SEND CODE.
- `/auth/otp` — OTP verify: "Check your Message" with masked phone, 6-cell OTP
  boxes (auto-advance, paste-distribute, backspace-back), Edit no., 00:30 →
  Resend OTP, VERIFY CTA. **Mock OTP** — any 6 digits passes the gate (except
  `111111` which triggers error/shake to demo the error state).
- `/descent` — 7-layer question flow with three input kinds:
    - Layer 1, 7 → text (name, imprint word)
    - Layer 2, 3, 5, 6 → single-choice (4 options per layer)
    - Layer 4 → solo↔crowd slider 0-100
  Compact top HUD (`SYNC.PROTOCOL` left, `DEPTH 0X / 07`, `STATUS`, `XP` right) +
  progress dots row sits *above* a bordered question card. Options scroll inside
  the card, the CTA stays pinned to the bottom of the screen.
- `/signal` — Final reveal: glowing core, "welcome, <name>", computed archetype
  from cluster scoring, affinity-cluster bars, imprint word, signal Hz / confidence /
  nodes / edges stats, "RUN AGAIN" CTA.

## Tech
- Expo SDK 54, expo-router 6, expo-haptics
- react-native-reanimated for the vortex rings, particle pulse, screen transitions
- Custom PanResponder slider (no external slider lib)
- `react-native-safe-area-context` everywhere
- In-memory store (`components/state.ts`) keeps answers + XP across screens

## Theme
- Background pure black, cyan `#00E5FF` primary, violet `#7C3AED / #A78BFA`
  accent, monospace HUD/labels, sans-serif heavy hero text.
- All text-sizes are absolute `sp` numbers (no percentage style props) for stable
  Android rendering and Material-aligned scale.

## Test IDs
`landing-root`, `begin-descent-btn`, `descent-root`, `descent-back-btn`,
`descent-next-btn`, `question-card`, `question-heading`, `question-sub`,
`text-input`, `options-scroll`, `option-<id>`, `signal-root`, `signal-name`,
`signal-archetype`, `signal-restart-btn`, `affinity-card`, `progress-dots`, `hud`.
