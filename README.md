# 🚴 Hungrilla Rider

> **Official Mobile Application for Hungrilla Delivery Fleet Partners**  
> Built with **React Native (0.86)**, **Expo SDK 57**, **Expo Router**, **TypeScript**, and **Socket.IO**.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Documentation & Guides](#-documentation--guides)
- [Tech Stack & Architecture](#-tech-stack--architecture)
- [Project Structure](#-project-structure)
- [Delivery Lifecycle Flow](#-delivery-lifecycle-flow)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Configuration](#environment-configuration)
  - [Installation & Running](#installation--running)
- [Available Scripts & CI](#-available-scripts--ci)
- [Troubleshooting](#-troubleshooting)

---

## 🌟 Overview

**Hungrilla Rider** is the mission-critical mobile companion for delivery partners. It handles the entire delivery operations cycle in real-time — from listening to nearby order broadcasts, accepting requests, navigating routes, verifying secure customer OTP handover, collecting COD cash, to tracking live earnings and notifications.

---

## ✨ Key Features

- **⚡ Real-Time Order Broadcasts**:
  - Live socket listeners (`rider:broadcast`) trigger full-screen modal alerts and ring alerts only when the rider is **Online**.
  - Interactive 30-second accept window with distance, restaurant details, items, and earnings preview.
- **🔐 Secure Handover OTP Verification**:
  - Sequential delivery completion: Mark Out for Delivery ➔ Send Customer OTP (with 30s rate-limit cooldown) ➔ Verify OTP ➔ Cash Collection (for COD) ➔ Final Handover.
- **🔊 Rich In-App Sounds & Haptics**:
  - Glitch-free audio feedback using `expo-audio` for incoming delivery alerts (looping siren), notification chimes, action success, and error alerts.
- **📍 Live GPS Location Tracking**:
  - Real-time location emission over WebSockets (`delivery:location`) and REST fallback during active deliveries.
- **💰 Earnings & Shift Management**:
  - Online/Offline status toggle with live radar pinging.
  - Complete breakdown of completed trips, daily earnings, and tips.
- **🔔 Real-Time Notification Inbox**:
  - In-app notification center with filter pills (All, Unread, Orders, System) and instant socket badge synchronization.

---

## 📚 Documentation & Guides

Click any document below to navigate directly to its technical specification:

### 📑 Feature & Flow Specifications
* [**Data Consistency Verification Report**](docs/DATA_CONSISTENCY_VERIFICATION.md) — 1-to-1 field mapping validation between the live backend REST broadcast response and `BroadcastOrderCard`.
* [**Active Order Flow Guide**](docs/ACTIVE_ORDER_FLOW.md) — Complete state machine, OTP verification, navigation, and cash collection lifecycle.
* [**Rider Done & Settlement Flow**](docs/RIDER_DONE_FLOW.md) — Architecture of the completed trips, daily breakdown, payouts, and cash handover flow.
* [**Push Notification Architecture Guide**](src/services/PUSH_NOTIFICATION_GUIDE.md) — Expo push notification handlers, foreground banners, and background deduplication.

### 🔌 API Contracts & Architecture
* [**API Implementation Status Matrix**](docs/API_IMPLEMENTATION_STATUS.md) — Detailed coverage status of all rider API endpoints.
* [**Delivery API Documentation**](docs/DELIVERY_API_DOCUMENTATION.md) — REST API specifications, query parameters, and payload contracts.
* [**Fixed API & Payloads Reference**](docs/FIXED_API.MD) — Changelog of fixed backend endpoints, types, and error handling.
* [**Working Rider APIs Guide**](docs/workingRider_apis.md) (or [Root Reference](workingRider_apis.md)) — Complete catalogue of working delivery partner endpoints.
* [**System Codebase Audit**](docs/audit.md) — Code audit notes, performance benchmarks, and best practices.
* [**16 Sept System Update Notes**](docs/16sept%20update%20(1).md) — Core architecture migration notes.

### 🤖 Workspace & Agent Rules
* [**AGENTS.md**](AGENTS.md) — Expo SDK 57 documentation rules and standards.
* [**CLAUDE.md**](CLAUDE.md) — Coding conventions and developer guidelines.

---

## 🛠 Tech Stack & Architecture

| Layer | Technology |
| :--- | :--- |
| **Framework** | [React Native 0.86](https://reactnative.dev/) / [Expo SDK 57](https://docs.expo.dev/) (New Architecture & React Compiler enabled) |
| **Routing** | [Expo Router](https://docs.expo.dev/router/introduction/) (File-based navigation) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Server State & Caching** | [@tanstack/react-query v5](https://tanstack.com/query/latest) |
| **Client State** | [Zustand](https://github.com/pmndrs/zustand) (with secure token storage & session hydration) |
| **Real-Time Communication** | [Socket.IO Client](https://socket.io/) |
| **Audio & Media** | [`expo-audio`](https://docs.expo.dev/versions/latest/sdk/audio/) (SDK 57 native audio player) |
| **Forms & Validation** | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) |
| **Animations & Gestures** | [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) & [Lottie](https://github.com/lottie-react-native/lottie-react-native) |

---

## 📁 Project Structure

```text
hungrilla-rider/
├── .github/
│   └── workflows/
│       └── ci.yml               # Automated GitHub Actions CI pipeline
├── assets/
│   ├── animations/              # Lottie loading animations
│   ├── app-icons/               # Adaptive icons and splash images
│   └── sounds/                  # Audio files (alert, notification, success, error)
├── src/
│   ├── api/                     # Axios instance, interceptors & API services
│   │   ├── auth.api.ts          # Authentication endpoints
│   │   ├── client.ts            # Normalized Axios client & token refresh
│   │   ├── driver.api.ts        # Earnings, status, order details & OTP APIs
│   │   └── socket.ts            # Socket.IO connection manager
│   ├── app/                     # Expo Router file-based screens
│   │   ├── (auth)/              # Login, Signup, Forgot Password
│   │   ├── (tabs)/              # Main bottom tab routes (Home, Available, Active, Earnings, Profile)
│   │   ├── _layout.tsx          # Root provider, global broadcast modal & sound listener
│   │   └── activeOrderDetails.tsx # Detailed active delivery workflow screen
│   ├── components/              # Modular UI components
│   │   ├── activeOrder/         # Active order hero, timeline, items, and action cards
│   │   ├── auth/                # Form inputs, headers, and footer components
│   │   └── DeliveryOtpVerification.tsx # Secure OTP handover component
│   ├── hooks/                   # Custom hooks (useRiderSocket, useAuthQuery, useUserStore)
│   ├── services/
│   │   └── sound.service.ts     # Expo Audio sound manager with debounce throttling
│   ├── store/
│   │   └── user.store.ts        # Zustand auth, tokens, and rider session state
│   ├── themes/                  # Design system tokens (colors, typography, spacing)
│   ├── types/                   # TypeScript interfaces & API models
│   └── utils/
│       └── socketEvents.ts      # Socket event constants and typed subscriptions
├── app.json                     # Expo configuration and permissions
├── package.json
└── tsconfig.json
```

---

## 🔄 Delivery Lifecycle Flow

```text
  ┌────────────────────────┐
  │  Rider Goes "Online"   │  ➔  Listens for "rider:broadcast" offers via Socket.IO
  └───────────┬────────────┘
              │ (Incoming Offer)
              ▼
  ┌────────────────────────┐
  │  Broadcast Modal Alert │  ➔  Displays 30s countdown with sound siren
  └───────────┬────────────┘
              │ (Rider Accepts)
              ▼
  ┌────────────────────────┐
  │ Step 1: Out for Deliv. │  ➔  POST /orders/:id/status (Sends OTP to customer)
  └───────────┬────────────┘
              │
              ▼
  ┌────────────────────────┐
  │ Step 2: Customer OTP   │  ➔  POST /orders/:id/delivery-verification/verify-only
  └───────────┬────────────┘
              │
              ▼
  ┌────────────────────────┐
  │ Step 3: COD Collection │  ➔  PATCH /orders/:id/payment (Mark paid if COD)
  └───────────┬────────────┘
              │
              ▼
  ┌────────────────────────┐
  │ Step 4: Handover Done  │  ➔  POST /orders/:id/delivery-verification/confirm ➔ Done!
  └────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `v20.x` or higher
- **npm**: `v10.x` or higher
- **Expo CLI**: Installed globally or executed via `npx`
- **Android Studio / Xcode** (for emulator/simulator) or **Expo Go** / development build on a physical device.

---

### Environment Configuration

Create a `.env` file in the project root directory:

```env
# API Base URL (must point to your backend /api endpoint)
EXPO_PUBLIC_API_URL=https://bnservice.online/api

# Real-time WebSocket Gateway
EXPO_SOCKET_URL=wss://bnservice.online

# Build & CI Flags
EAS_SKIP_AUTO_FINGERPRINT=1

# Optional Map & Payment Keys
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
RAZORPAY_API_KEY=your_razorpay_key
```

> **💡 Localhost Note**:
> - **Android Emulator**: Set `EXPO_PUBLIC_API_URL=http://10.0.2.2:<PORT>/api`
> - **Physical Device (Wi-Fi)**: Set `EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:<PORT>/api`

---

### Installation & Running

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the Expo development server**:
   ```bash
   npx expo start -c
   ```

3. **Run on Android**:
   ```bash
   npm run android
   ```

4. **Run on iOS**:
   ```bash
   npm run ios
   ```

---

## 🧪 Available Scripts & CI

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run start` | `expo start` | Starts the Metro bundler |
| `npm run typecheck` | `tsc --noEmit` | Runs full static TypeScript compilation check |
| `npm run lint` | `expo lint` | Lints project files against ESLint rules |
| `npm run doctor` | `expo-doctor` | Runs Expo project health and dependency diagnostics |
| `npm run export` | `expo export` | Compiles production assets into Hermes bytecode |
| `npm run ci` | `tsc && lint && doctor && export` | Complete end-to-end continuous integration pipeline |

### 🤖 GitHub Actions Workflow

The repository includes a GitHub Action in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) that automatically runs `typecheck`, `lint`, `expo-doctor`, and `expo export` on every pull request and push to `main`/`master`.

---

## 🛠 Troubleshooting

<details>
<summary><b>1. <code>ERR_NETWORK</code> during Login / API calls</b></summary>

- Verify that your `.env` contains `EXPO_PUBLIC_API_URL`.
- If using an Android Emulator or local backend, ensure you do not use `http://localhost`. Use `http://10.0.2.2:<port>/api` for the emulator or your computer's local Wi-Fi IP for physical devices.
- Clear cache and restart Expo: `npx expo start -c`.
</details>

<details>
<summary><b>2. Socket.IO not connecting</b></summary>

- Ensure `EXPO_SOCKET_URL` is accessible.
- Check that the rider is authenticated (token is stored and passed in `auth: { token }`).
</details>

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
