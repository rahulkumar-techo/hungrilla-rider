# 📱 Hungrilla Rider Push Notification System Guide

Yeh guide Hungrilla Rider app ke **Modular, Hardened Push Notification System** (`src/services/push-notification/`) ke pure architecture, lifecycle flows, aur backend payload standards ko simple **Hinglish** mein explain karti hai.

---

## 📑 Index
1. [Core Purpose & Overview](#1-core-purpose--overview)
2. [Modular Architecture (`src/services/push-notification/`)](#2-modular-architecture)
3. [Lifecycle & State Management](#3-lifecycle--state-management)
   - Cold Boot & Pending Notification Queue
   - Event Deduplication (Socket + Push)
   - Foreground vs Background Routing
   - In-App Banner Toasts & Order Highlight
4. [PushNotificationService Class Methods](#4-pushnotificationservice-class-methods)
5. [Standard Backend Payload Formats](#5-standard-backend-payload-formats)
6. [Comprehensive Edge Case Decision Matrix](#6-comprehensive-edge-case-decision-matrix)
7. [Key Guarantees Implemented](#7-key-guarantees-implemented)
8. [Testing & Verification](#8-testing--verification)

---

## 1. Core Purpose & Overview
Hungrilla Rider app mein alerts do tareeqo se deliver hote hain:
1. **Real-time Socket.IO (`rider:broadcast`):** Jab rider online ho aur app foreground mein open ho.
2. **Expo Push Notifications (FCM / APNs):** Jab app minimized (background) ya completely killed (band) ho.

Notification system **Server-Authoritative** hai: Push payload sirf app ko wake aur navigate karta hai; order ki actual availability aur status hamesha authoritative backend REST API (`/orders/broadcasts`, `/orders/:id`) se verify hoti hai.

---

## 2. Modular Architecture

Folder structure: `src/services/push-notification/`

```text
src/services/push-notification/
├── types.ts                  // Standard payloads, PendingNotification, Schema interfaces
├── validation.ts             // Safe payload parser (schemaVersion, orderId, type validation)
├── deduplication.ts          // Bounded LRU/TTL cache (Socket + Push deduplication)
├── store.ts                  // Zustand store (Pending queue, highlightOrderId, in-app banner)
├── router.ts                 // Central lifecycle-aware navigation router (auth/router guards)
├── handlers.ts               // Business handlers (order_broadcast, order_assigned, payout)
├── index.ts                  // Main PushNotificationService entrypoint & exports
```

*Note: Root file `src/services/push-notification.service.ts` backwards-compatibility ke liye sab kuch `push-notification/` se re-export karta hai.*

### File Responsibilities:

| File | Kaam / Responsibility |
| :--- | :--- |
| **`types.ts`** | Standard payload interfaces (`order_broadcast`, `order_assigned`, `payout`), PendingNotification aur context types. |
| **`validation.ts`** | `validateNotificationPayload()` incoming payload ko safely sanitize karta hai taaki malformed data se app crash na ho. |
| **`deduplication.ts`** | `DeduplicationService` memory-safe LRU/TTL cache (5 min TTL) use karta hai taaki Push + Socket duplicate cards ya double-tap navigation na ho. |
| **`store.ts`** | `useNotificationStore` cold-start pending notifications, `highlightOrderId`, aur floating in-app banner toast state manage karta hai. |
| **`handlers.ts`** | `handleOrderBroadcast`, `handleOrderAssigned`, aur `handlePayout` business logic aur query cache invalidation handle karte hain. |
| **`router.ts`** | `handleNotification()` aur `flushPendingNotification()` auth hydration aur router mounting check karke safely route karte hain. |
| **`index.ts`** | Android notification channels, TaskManager background worker, aur Expo push token backend sync manage karta hai. |

---

## 3. Lifecycle & State Management

### 🧊 1. Cold Boot Launch & Pending Queue
- Agar rider ne notification banner par click kiya jab app completely **Killed / Band** thi:
  1. `handleInitialNotification()` click event capture karta hai.
  2. Agar authentication session abhi hydrate nahi hua (`!isHydrated || !isAuthenticated`), to notification `useNotificationStore.pendingNotification` mein queue ho jata hai.
  3. `_layout.tsx` mein auth hydration complete hote hi `flushPendingNotification()` trigger hota hai aur rider ko correct screen par smoothly navigate karta hai.

### 🛡️ 2. Event Deduplication (Socket + Push)
- Agar ek hi broadcast order ka event **Socket.IO** aur **FCM Push** dono se aata hai, to `DeduplicationService` order ID aur event type ke deterministic hash se check karta hai.
- Duplicate event bina UI recreate kiye drop ho jata hai.

### 📱 3. Foreground vs Background Behavior
- **Jab Rider Available Screen par ho:**
  - Push banner suppress hota hai.
  - Available order list refresh hoti hai aur naya order highlight border ke sath pulse karta hai (`highlightOrderId`).
- **Jab Rider Dusri Screen (Home, Profile, Active Trip) par ho:**
  - Screen se forcibly navigate nahi karta.
  - Upar ek sleek floating toast banner (`InAppNotificationBanner.tsx`) dikhta hai jisme order details aur **View Order** action hota hai.
- **Jab App Minimized / Background ho:**
  - Phone ke status bar mein loud sound, vibration aur banner alert aata hai.

### 🔄 4. Socket Reconnect Auto-Sync
- Jab socket network drop ke baad reconnect hota hai, `useRiderSocket` turant `["broadcasts"]`, `["deliveryOrders"]`, aur `["earnings"]` REST queries invalidate karta hai taaki network loss ke dauraan chhootey huye orders recover ho sakein.

---

## 4. PushNotificationService Class Methods

### 1️⃣ `initialize(): Promise<void>`
App launch par `_layout.tsx` mein call hota hai. Channels, listeners, background task, aur cold-start notification check initialize karta hai.

### 2️⃣ `setupNotificationChannels(): Promise<void>` *(Android Only)*
Android 8.0+ ke liye 3 high-priority notification channels create karta hai:
- **`orders`:** `importance: MAX`, custom vibration, bypass DND (Broadcast & Trip alerts).
- **`default`:** `importance: MAX` (General updates & payouts).
- **`emergency`:** `importance: MAX`, red light, long vibration (Critical alerts).

### 3️⃣ `registerForPushNotifications(forceReRegister = false): Promise<string | null>`
Device check karta hai, permission leta hai, EAS Project ID ke sath Expo Push Token retrieve karta hai, aur backend API `POST /api/notifications/register-token` par sync karta hai.

### 4️⃣ `scheduleLocalNotification(title, body, data, channelId, seconds)`
Programmatic in-app ya delay ke sath local notification schedule karta hai.

### 5️⃣ `cleanup(): void`
App unmount hone par listeners remove karke memory leaks prevent karta hai.

---

## 5. Standard Backend Payload Formats

Backend push notification dispatch karte waqt exact yeh 3 payloads use karta hai:

### 1️⃣ Order Broadcast (`type: "order_broadcast"`)
```json
{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "New Order Available! 🚨",
  "body": "Order #ORD-1789726615957-383 from Store 1 is ready for pickup. Tap to view & accept!",
  "sound": "alert",
  "priority": "high",
  "channelId": "orders",
  "data": {
    "schemaVersion": 1,
    "type": "order_broadcast",
    "orderId": "ORD-1789726615957-383",
    "broadcastId": "BRD-1789726615957-383",
    "screen": "available",
    "createdAt": "2026-09-22T06:00:00.000Z"
  }
}
```
➡️ **Action:** App opens `/(tabs)/available` (Available Orders screen) & highlights order.

---

### 2️⃣ Order Assigned (`type: "order_assigned"`)
```json
{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Order Assigned! 📦",
  "body": "Order #ORD-1789726615957-383 from Store 1 has been assigned to you.",
  "sound": "alert",
  "priority": "high",
  "channelId": "orders",
  "data": {
    "schemaVersion": 1,
    "type": "order_assigned",
    "orderId": "ORD-1789726615957-383",
    "screen": "activeOrderDetails",
    "createdAt": "2026-09-22T06:01:00.000Z"
  }
}
```
➡️ **Action:** App opens `/activeOrderDetails?orderId=...` (Active trip screen).

---

### 3️⃣ Payout / Earnings Update (`type: "payout"`)
```json
{
  "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Payout / Earnings Update 💵",
  "body": "Daily payout of ₹500.00 has been transferred and settled.",
  "sound": "default",
  "priority": "high",
  "channelId": "default",
  "data": {
    "schemaVersion": 1,
    "type": "payout",
    "screen": "done",
    "createdAt": "2026-09-22T06:05:00.000Z"
  }
}
```
➡️ **Action:** App opens `/(tabs)/done` (Earnings / History screen).

---

## 6. Comprehensive Edge Case Decision Matrix

| Scenario / State | Screen / Context | Notification / UI Display | Sound / Vibration | Action / Navigation on Tap |
| :--- | :--- | :--- | :--- | :--- |
| **1. Rider Offline** | Any screen / Background | ❌ **Do NOT display** modal, in-app banner, or available offer cards. Shows *"You are currently offline"* on Available tab. | 🔇 **Silent** (No ringing/vibration) | If tapped from system tray, opens Available screen with prompt to go Online. |
| **2. Rider Online + App in Foreground (On Available Tab)** | `/(tabs)/available` | ✅ **Display card in list** with real-time countdown progress bar.<br>❌ **Suppress full-screen modal** (avoid blocking user's active view). | 📳 **Single subtle ping** (No intrusive modal sound loop since rider is already looking at the list). | Direct tap on **Accept** or **Decline** button on the card. |
| **3. Rider Online + App in Foreground (On Other Screens)** | `Home`, `Active Orders`, `Earnings`, `Profile`, `Support` | ✅ **Display Global Modal Popup** `<BroadcastOrderCard />` on top of current screen with 30s timer. | 🚨 **Looping Alert Sound + Vibration** | **Accept**: Claims order & navigates to `/activeOrderDetails`.<br>**Decline**: Closes modal & keeps current screen. |
| **4. Rider Online + App Minimized / Backgrounded** | OS Background / Device Lockscreen | ✅ **OS Push Notification Banner** (`orders` high-priority channel). | 🔔 **OS High-Priority Ring / Vibrate** | Tapping opens app -> routes to `/(tabs)/available` -> highlights the incoming card. |
| **5. Rider Online + App Killed (Cold Start)** | Cold Boot | ⏳ **Queued in `pendingNotification`** until authentication & Zustand hydration finish. | 🔔 Standard system notification ring | Automatically flushes and routes rider to the correct screen once auth hydrates. |
| **6. 30s Offer Auto-Expires (No action taken)** | Modal or Available screen | 🗑️ **Card is removed from UI**. Modal closes cleanly. | ⏹️ **Stops ringing and vibration**. | **CRITICAL FIX**: Does **NOT** record a driver rejection or block future re-broadcasts. |
| **7. Rider Explicitly Clicks "Decline"** | Modal or Available screen | 🗑️ Card is removed immediately. | ⏹️ Stops ringing and vibration. | Sends `POST /orders/:id/reject-broadcast`. Recorded in `declinedOrderIds` (60s TTL). |
| **8. Rider Clicks "Accept"** | Modal or Available screen | ⏳ Disables button (prevents double-tap), calls `POST /orders/:id/accept-broadcast`. | ⏹️ Stops ringing and vibration. | Routes immediately to active trip tracking (`/(tabs)/active` or `/activeOrderDetails`). |
| **9. Another Rider Accepts Order (`rider:assigned`)** | Any screen | 🗑️ Removes offer card instantly from all other online riders' screens & query cache. | ⏹️ Stops ringing if currently showing that modal. | Modal dismisses automatically; toast notification informs offer was claimed. |
| **10. Multiple Simultaneous Broadcasts** | Any screen | Available screen displays all active offers as a scrollable list, each with its own timer. Modal shows latest offer. | 🚨 Rings for active modal. | Dismissing or accepting modal allows viewing remaining active offers in Available tab. |
| **11. App Minimized while Modal is Ringing** | `active` -> `background` state transition | 🔄 OS background notification is posted. | ⏹️ In-app audio loop & vibration **instantly stop** upon app blur (prevents background sound leaks). | - |
| **12. Network / Socket Disconnect & Reconnect** | Reconnect Event | 🔄 REST query cache automatically refetches `broadcasts`, `deliveryOrders`, and `earnings`. | - | Synchronizes authoritative state without missing events. |

---

## 7. Key Guarantees Implemented

1. **No Phantom Rejections**:
   - Timeouts no longer call the reject API. If a rider ignores an offer while riding, the backend can re-broadcast or expand the search radius without the app suppressing it.
2. **Instant Race Deduplication (3s TTL)**:
   - Eliminates duplicate bursts when Socket.IO and Expo Push deliver the exact same event at the same second without permanently locking out future notifications for 5 minutes.
3. **Strict Offline Shielding**:
   - Toggling offline purges all active modals, banners, and alarms immediately. No ringing or cards will ever appear when offline.

---

## 8. Testing & Verification

Automated test runner script available at `scripts/test-notification-system.js`.

Command to run test suite:
```bash
node scripts/test-notification-system.js
```

Command for TypeScript validation:
```bash
npx tsc --noEmit
```
