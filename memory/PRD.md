# SIGNAL/NET — Mobile Portal

## Overview
Native Expo mobile app that delivers a 1:1 experience of the SIGNAL/NET "Descend Into Your Signal" web portal (https://depth-portal-1.preview.emergentagent.com/), including its motion graphics, theme, colors, copy and full interactive functionality.

## Approach
- Per user choice, the mobile app uses a **WebView wrapper** to render the live web experience exactly — this guarantees identical theme, vortex/tunnel animation, particle network background, typography and behaviour without re-implementing the canvas/WebGL motion graphics in React Native.
- A native, themed loading screen (cyan accent on pure black, SIGNAL/NET branding, "DISCOVERY ENGINE — V0.7" footer with progress bar) is shown until the portal finishes loading.
- A native error/retry screen is shown if the portal fails to load.

## Implementation
- `app/_layout.tsx` — Expo Router root layout, status bar light on black, fade transitions.
- `app/index.tsx` — Single screen:
  - On native (iOS / Android): `react-native-webview` with JS injected to hide the "Made with Emergent" badge, lock the viewport to device width, kill page-level scroll bouncing.
  - On web preview: native `<iframe>` (created via `React.createElement`) since `react-native-webview` does not run in browsers.
  - Themed overlay loader (animated rings, pulsing core dot, scanning progress bar).
  - Error state with "RECONNECT" retry CTA.
- Black status bar, full SafeArea coverage, no rubber-band scrolling.

## Tech
- Expo SDK 54, expo-router 6, react-native-webview 13.15.0
- No backend changes (uses the existing remote portal directly).

## Test IDs
- `depth-portal-root`, `portal-webview`, `portal-loader`, `portal-loader-protocol`, `portal-error`, `portal-retry-btn`.
