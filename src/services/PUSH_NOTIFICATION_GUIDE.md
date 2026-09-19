# 📱 Push Notification Service Guide (`push-notification.service.ts`)

Yeh document **`push-notification.service.ts`** ke har ek block, function, aur lifecycle flow ko simple **Hinglish** mein explain karta hai taaki koi bhi developer iske logic ko aasani se samajh sake.

---

## 📑 Index
1. [Core Purpose (Yeh Service Kyun Hai?)](#1-core-purpose-yeh-service-kyun-hai)
2. [Global Blocks & Handlers](#2-global-blocks--handlers)
   - `BACKGROUND_NOTIFICATION_TASK` (Headless Background Worker)
   - `Notifications.setNotificationHandler` (Foreground Rules)
3. [PushNotificationService Class Methods](#3-pushnotificationservice-class-methods)
   - `initialize()`
   - `setupNotificationChannels()`
   - `registerBackgroundTask()`
   - `registerForPushNotifications()`
   - `attachNotificationListeners()`
   - `handleInitialNotification()`
   - `handleNotificationNavigation()`
   - `scheduleLocalNotification()`
   - `testBackgroundNotification()`
   - `getCachedToken()`
   - `cleanup()`
4. [Lifecycle Flow & Architecture](#4-lifecycle-flow--architecture)
5. [Backend Payload Format (Push Send Karne Ka Format)](#5-backend-payload-format)

---

## 1. Core Purpose (Yeh Service Kyun Hai?)
Hungrilla Rider app mein notifications do tareeqo se aate hain:
1. **Real-time Socket.IO:** Jab rider online aur app **Open (Foreground)** ho -> In-app Broadcast popup modal dikhata hai.
2. **Expo Push Notifications (FCM/APNs):** Jab app **Minimized (Background)** ya **Killed (Band)** ho -> Phone ke status bar mein push banner, sound, aur vibration provide karta hai.

Yeh service Expo Notifications, Android Channels, Permissions, Token Sync, aur Deep Linking navigation ko manage karti hai.

---

## 2. Global Blocks & Handlers

### ⚙️ `TaskManager.defineTask(BACKGROUND_NOTIFICATION_TASK, ...)`
- **Role:** **Headless Background Worker**
- **Kyun zaroori hai:** Jab app minimized ya closed hoti hai aur backend se background push payload aata hai, to OS is headless task ko background mein run karta hai.
- **Kya karta hai:** Agar backend ne data-only message bheja jisme OS ka banner direct nahi bana, to yeh block turant ek local notification schedule kar deta hai taaki rider ka koi order miss na ho.

---

### 🎨 `Notifications.setNotificationHandler(...)`
- **Role:** **Foreground Presentation Handler (Jab App Khuli Ho)**
- **Kyun zaroori hai:** Decide karta hai ki jab app screen par open ho, to kya mobile ke OS status bar se drop-down banner aana chahiye ya nahi.
- **Logic:**
  - **`isBroadcastOrOrder` (Broadcast / Orders):** `shouldShowBanner: false`, `shouldPlaySound: false` return karta hai, kyunki screen par already Socket.IO ka modal card khul raha hota hai (duplicate banner ko suppress karta hai).
  - **Other Alerts (Payout, Penalty, System):** `shouldShowBanner: true`, `shouldPlaySound: true` return karta hai taaki general alerts ka banner upar dikhe.

---

## 3. PushNotificationService Class Methods

### 1️⃣ `initialize(): Promise<void>`
- **Role:** Main Bootstrapper
- **Usage:** App launch par `src/app/_layout.tsx` mein ek baar call hota hai.
- **Steps:**
  1. `setupNotificationChannels()` run karta hai.
  2. `attachNotificationListeners()` se listeners activate karta hai.
  3. `handleInitialNotification()` se cold-start click check karta hai.
  4. `registerBackgroundTask()` se headless task register karta hai.

---

### 2️⃣ `setupNotificationChannels(): Promise<void>` *(Android Only)*
- **Role:** Android Notification Channels Configure Karna
- **Kyun zaroori hai:** Android 8.0+ mein notifications bina Channel ke display nahi hote.
- **Channels banaye gaye:**
  - **`orders`:** `importance: MAX`, custom vibration, lights, bypass DND, aur `lockscreenVisibility: PUBLIC` (Order broadcast aur trip alerts ke liye).
  - **`default`:** `importance: MAX` (General updates ke liye).
  - **`emergency`:** `importance: MAX`, red light, long vibration (Critical alerts ke liye).

---

### 3️⃣ `registerBackgroundTask(): Promise<void>`
- **Role:** Expo TaskManager ke sath `BACKGROUND-NOTIFICATION-TASK` ko bind karna.
- **Kya karta hai:** Check karta hai ki task registered hai ya nahi; agar nahi hai to `Notifications.registerTaskAsync` call karta hai.

---

### 4️⃣ `registerForPushNotifications(forceReRegister = false): Promise<string | null>`
- **Role:** Permission lena, Expo Push Token lena, aur Backend API par sync karna.
- **Kaise kaam karta hai:**
  1. Check karta hai ki real physical device hai ya emulator (`Device.isDevice`).
  2. Notification permission maangta hai (`requestPermissionsAsync`).
  3. EAS Project ID ke sath `Notifications.getExpoPushTokenAsync()` se unique token leta hai (`ExponentPushToken[...]`).
  4. Agar token naya hai ya `forceReRegister` true hai, to backend API `POST /api/notifications/register-token` par send karta hai.
  5. Token ko `AsyncStorage` mein store karta hai taaki baar-baar faltu API call na ho.

---

### 5️⃣ `attachNotificationListeners(): void`
- **Role:** Runtime Notification Events Listen Karna.
- **Isme 2 listeners hain:**
  1. **`addNotificationReceivedListener`:** Jab app open ho aur push notification phone ko deliver ho (Foreground logs/state).
  2. **`addNotificationResponseReceivedListener`:** Jab rider status bar ke notification banner par **Click / Tap** karta hai. Tap hone par yeh `handleNotificationNavigation(data)` call karta hai.

---

### 6️⃣ `handleInitialNotification(): void`
- **Role:** Cold Boot Launch Handler (App Band Hone Par Tap).
- **Kya karta hai:** Agar app completely band thi aur rider ne notification banner par click karke app open ki, to `Notifications.getLastNotificationResponse()` se payload nikaal kar correct screen par redirect karta hai.

---

### 7️⃣ `handleNotificationNavigation(data?: NotificationPayloadData): void`
- **Role:** Smart Deep Linking / Screen Router.
- **Rules:**
  - `type === "broadcast" || "broadcast_offer" || "order_broadcast"` ➡️ Navigate to `/(tabs)/available` (Available Orders Screen).
  - `data.orderId` present ho ➡️ Navigate to `/activeOrderDetails` (Active Trip Details).
  - `type === "payout" || "earnings"` ➡️ Navigate to `/(tabs)/done` (Earnings Screen).
  - `type === "system"` ➡️ Navigate to `/notifications` (Inbox Screen).

---

### 8️⃣ `scheduleLocalNotification(title, body, data, channelId, seconds)`
- **Role:** Programmatic Local Notification Show Karna.
- **Usage:** Custom delay ya immediate local push generate karne ke liye (e.g. Jab app minimized ho aur Socket broadcast receive ho).

---

### 9️⃣ `testBackgroundNotification(delaySeconds = 5)`
- **Role:** Debugging & Testing Helper.
- **Usage:** 5 seconds baad ek test broadcast alert trigger karta hai taaki developer app minimize karke background notification test kar sake.

---

### 🔟 `getCachedToken(): string | null`
- **Role:** Current stored Expo push token return karta hai.

---

### 1️⃣1️⃣ `cleanup(): void`
- **Role:** Memory Leak Cleanup.
- **Kya karta hai:** Notification listeners ko unmount hone par remove karta hai.

---

## 4. Lifecycle Flow & Architecture

```text
                                  ┌─────────────────────────────┐
                                  │      App Launch (_layout)   │
                                  └──────────────┬──────────────┘
                                                 │
                                       initialize() Call
                                                 │
                   ┌─────────────────────────────┼─────────────────────────────┐
                   ▼                             ▼                             ▼
       setupNotificationChannels()   registerBackgroundTask()     attachNotificationListeners()
       (Android MAX Channels)        (Headless Background Task)   (Foreground & Tap Listeners)
                   │
                   ▼
       registerForPushNotifications()
       (Token -> Backend POST /api/notifications/register-token)
```

### Event Handling Flow:

```text
                              ┌─────────────────────────────┐
                              │  New Order Broadcast Aaya   │
                              └──────────────┬──────────────┘
                                             │
                       ┌─────────────────────┴─────────────────────┐
                       │                                           │
             [App Open / Foreground]                    [App Minimized / Closed]
                       │                                           │
         Socket.IO `rider:broadcast`                  Expo Push API / FCM Request
                       │                                           │
         In-App Broadcast Modal Open               OS Status Bar Notification Alert
         (Push Banner Suppressed)                                  │
                                                      User Taps Notification
                                                                   │
                                                      handleNotificationNavigation()
                                                                   │
                                                      Open /available Screen
```

---

## 5. Backend Payload Format

Backend developer ko push notification dispatch karte waqt yeh payload bhejna chahiye:

```json
POST https://exp.host/--/api/v2/push/send
Content-Type: application/json

{
  "to": "ExponentPushToken[ay_mfQGKuKV_wegZuwBVNQ]",
  "title": "🛵 New Delivery Broadcast!",
  "body": "Order #ORD-1234 • ₹180.00 • Tap to accept",
  "sound": "default",
  "priority": "high",
  "channelId": "orders",
  "data": {
    "type": "broadcast",
    "orderId": "ORD-1234",
    "screen": "available"
  }
}
```
