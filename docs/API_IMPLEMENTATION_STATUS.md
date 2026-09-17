# Hungrilla Rider App — API Implementation & Audit Report

> **Target App:** Hungrilla Rider (Delivery Partner Mobile App)  
> **Source Documents Audited:**  
> - [`docs/DELIVERY_API_DOCUMENTATION.md`](file:///e:/hungrilla-rider/docs/DELIVERY_API_DOCUMENTATION.md)  
> - [`docs/ACTIVE_ORDER_FLOW.md`](file:///e:/hungrilla-rider/docs/ACTIVE_ORDER_FLOW.md)  
> - [`docs/FIXED_API.MD`](file:///e:/hungrilla-rider/docs/FIXED_API.MD)  
> - [`docs/RIDER_DONE_FLOW.md`](file:///e:/hungrilla-rider/docs/RIDER_DONE_FLOW.md)  
> - [`docs/workingRider_apis.md`](file:///e:/hungrilla-rider/docs/workingRider_apis.md)  
>  
> **Codebase Target:** `src/api/`, `src/hooks/`, `src/services/`, `src/screens/`

---

## Executive Summary

| Category | Total Documented | Implemented | Remaining | Completion Rate |
| :--- | :---: | :---: | :---: | :---: |
| 🚴 **Rider Core REST APIs** | 32 | 30 | 2 | **93.8%** |
| 🔐 **Authentication & Account APIs** | 5 | 2 | 3 | **40.0%** |
| ⚡ **Real-Time WebSockets (Socket.IO)** | 6 | 6 | 0 | **100.0%** |
| **Total (Rider Mobile App Scope)** | **43** | **38** | **5** | **88.4%** |
| 🏢 *Admin & Customer APIs in Docs (Out of Rider Scope)* | *20* | *0* | *N/A (Admin/Cust App)* | *N/A* |

---

## 1. Implemented Rider APIs (38 Endpoints & Events)

### 1.1 Earnings, Finance & Revenue (5 / 5 Implemented)

| # | HTTP Method | Endpoint | API Service Function | React Query Hook | Status |
|---|---|---|---|---|---|
| 1 | `GET` | `/api/delivery/earnings` | `driverApi.getEarnings()` | `useRiderEarnings()` | ✅ Implemented |
| 2 | `GET` | `/api/delivery/goals/today` | `driverApi.getRiderGoal()` | `useRiderGoals()` | ✅ Implemented |
| 3 | `GET` | `/api/delivery/payouts` | `driverApi.getPayouts()` | `useRiderPayouts()` | ✅ Implemented |
| 4 | `GET` | `/api/delivery/cash-deposits` | `driverApi.getCashDeposits()` | `useCashDeposits()` | ✅ Implemented |
| 5 | `POST` | `/api/delivery/cash-deposits` | `driverApi.submitCashDeposit(payload)` | `useSubmitCashDeposit()` | ✅ Implemented |

---

### 1.2 Broadcasts, Offers & Dispatch (3 / 3 Implemented)

| # | HTTP Method | Endpoint | API Service Function | React Query Hook | Status |
|---|---|---|---|---|---|
| 6 | `GET` | `/api/orders/broadcasts` | `driverApi.getBroadcasts()` | `useBroadcastOffersQuery()` | ✅ Implemented |
| 7 | `POST` | `/api/orders/:id/accept-broadcast` | `driverApi.acceptBroadcast(orderId)` | `useRiderSocket` / inline | ✅ Implemented |
| 8 | `POST` | `/api/orders/:id/reject-broadcast` | `driverApi.rejectBroadcast(orderId, payload)` | `useRejectBroadcast()` | ✅ Implemented |

---

### 1.3 Order Lifecycle & Active Delivery Operations (8 / 8 Implemented)

| # | HTTP Method | Endpoint | API Service Function | React Query Hook | Status |
|---|---|---|---|---|---|
| 9 | `GET` | `/api/orders/partner/:partnerId` | `driverApi.deliveredItems({ riderId, params })` | `useDeliveredItems()` | ✅ Implemented |
| 10 | `GET` | `/api/orders/:id` | `driverApi.getOrderDetails(orderId)` | `useQuery(["activeOrderDetails", id])` | ✅ Implemented |
| 11 | `PATCH` | `/api/orders/:id/status` | `driverApi.updateOrderStatus(orderId, status)` | `useUpdateRiderOrderStatus()` | ✅ Implemented |
| 12 | `PATCH` | `/api/orders/:id/payment` | `driverApi.updatePaymentStatus(orderId, status)` | `useUpdateOrderPaymentStatus()` | ✅ Implemented |
| 13 | `PATCH` | `/api/orders/:id/location` | `driverApi.updateOrderLocation(orderId, payload)` | `useUpdateActiveOrderLocation()` | ✅ Implemented |
| 14 | `POST` | `/api/orders/:id/delivery-verification/request` | `driverApi.requestOtp(orderId)` | `useOrderOtpRequest()` | ✅ Implemented |
| 15 | `POST` | `/api/orders/:id/delivery-verification/verify-only` | `driverApi.orderOtpVerification(orderId, otp)` | `useOrderOtpVerification()` | ✅ Implemented |
| 16 | `POST` | `/api/orders/:id/delivery-verification/confirm` | `driverApi.orderOtpConfirm(orderId, otp)` | `useOrderOtpConfirm()` | ✅ Implemented |

---

### 1.4 Shifts, Duty & Online Status (4 / 4 Implemented)

| # | HTTP Method | Endpoint | API Service Function | React Query Hook | Status |
|---|---|---|---|---|---|
| 17 | `PATCH` | `/api/users/:id/online-status` | `driverApi.riderStatus(riderId, isOnline)` | `useRiderStatus()` | ✅ Implemented |
| 18 | `POST` | `/api/delivery/shifts/clock-in` | `driverApi.clockIn(payload)` | `useClockIn()` | ✅ Implemented |
| 19 | `POST` | `/api/delivery/shifts/clock-out` | `driverApi.clockOut(payload)` | `useClockOut()` | ✅ Implemented |
| 20 | `POST` | `/api/delivery/shifts/pause-break` | `driverApi.pauseBreak(payload)` | `usePauseBreak()` | ✅ Implemented |

---

### 1.5 Safety, Geofence & Location (4 / 4 Implemented)

| # | HTTP Method | Endpoint | API Service Function | React Query Hook | Status |
|---|---|---|---|---|---|
| 21 | `POST` | `/api/orders/:id/geofence-arrival` | `driverApi.geofenceArrival(orderId, payload)` | `useGeofenceArrival()` | ✅ Implemented |
| 22 | `POST` | `/api/delivery/share-location` | `driverApi.shareLocation()` | `useShareLocation()` | ✅ Implemented |
| 23 | `POST` | `/api/delivery/emergency-sos` | `driverApi.emergencySos(payload)` | `useEmergencySos()` | ✅ Implemented |
| 24 | `POST` | `/api/delivery/incident-report` | `driverApi.reportIncident(payload)` | `useReportIncident()` | ✅ Implemented |

---

### 1.6 Push Notifications & Rider Support (6 / 6 Implemented)

| # | HTTP Method | Endpoint | API Service Function | React Query Hook | Status |
|---|---|---|---|---|---|
| 25 | `POST` | `/api/notifications/register-token` | `driverApi.registerPushToken(payload)` | `useRegisterPushToken()` & `PushNotificationService` | ✅ Implemented |
| 26 | `GET` | `/api/notifications` | `driverApi.getNotifications(params)` | `useRiderNotification()` | ✅ Implemented |
| 27 | `PATCH` | `/api/notifications/:id/read` | `driverApi.markNotificationAsRead(id)` | `markAsRead` in `useRiderNotification` | ✅ Implemented |
| 28 | `PATCH` | `/api/notifications/read-all` | `driverApi.markAllNotificationsAsRead()` | `markAllAsRead` in `useRiderNotification` | ✅ Implemented |
| 29 | `GET` | `/api/support/tickets` | `driverApi.getSupportTickets()` | `useSupportTickets()` | ✅ Implemented |
| 30 | `POST` | `/api/support/tickets` | `driverApi.createSupportTicket(payload)` | `useCreateSupportTicket()` | ✅ Implemented |

---

### 1.7 Profile & Base Location (2 / 2 Implemented)

| # | HTTP Method | Endpoint | API Service Function | React Query Hook | Status |
|---|---|---|---|---|---|
| 31 | `PATCH` | `/api/users/:id/location` | `driverApi.updateRiderLocation(id, payload)` | `useUpdateRiderLocation()` | ✅ Implemented |
| 32 | `PATCH` | `/api/users/:id/profile` | `driverApi.updateRiderProfile(id, payload)` | `useUpdateRiderProfile()` | ✅ Implemented |

---

### 1.8 Authentication APIs (2 / 5 Implemented)

| # | HTTP Method | Endpoint | API Service Function | React Query Hook | Status |
|---|---|---|---|---|---|
| 33 | `POST` | `/api/auth/login` | `authApi.login(payload)` | `useLogin()` | ✅ Implemented |
| 34 | `POST` | `/api/auth/signup` (or `/auth/register`) | `authApi.register(payload)` | `useRegister()` | ✅ Implemented |

---

### 1.9 Real-Time WebSockets Events (6 / 6 Implemented)

| # | Direction | Event Name | Handler / Service | Purpose | Status |
|---|---|---|---|---|---|
| 35 | Client → Server | `delivery:location` | `emitDeliveryLocation()` in `socketEvents.ts` | Continuous GPS broadcast to customer/admin | ✅ Implemented |
| 36 | Server → Client | `rider:broadcast` | `onRiderBroadcast()` in `useRiderSocket.ts` | Incoming 30s nearby order broadcast | ✅ Implemented |
| 37 | Server → Client | `rider:expired` | `onRiderExpired()` in `useRiderSocket.ts` | Broadcast expired cleanup | ✅ Implemented |
| 38 | Server → Client | `rider:assigned` | `onRiderAssigned()` in `useRiderSocket.ts` | Offer claimed confirmation / dropped notification | ✅ Implemented |
| 39 | Server → Client | `order:updated` | `onOrderUpdated()` in `useRiderSocket.ts` | Order lifecycle and status sync | ✅ Implemented |
| 40 | Server → Client | `notification:new` | `onNotificationNew()` in `useRiderSocket.ts` | Instant in-app notification chime & badge update | ✅ Implemented |

---

## 2. Remaining / Unimplemented APIs in Rider App (5 Endpoints)

These 5 APIs are specified in the documentation for the Rider/Delivery Partner or User account management, but are **not yet implemented** in `src/api/driver.api.ts` or `src/api/auth.api.ts`:

| # | HTTP Method | Endpoint | Document Reference | Purpose & Missing Scope | Priority |
|---|---|---|---|---|---|
| **1** | `GET` | `/api/orders/:id/tracking-route` | `DELIVERY_API_DOCUMENTATION.md` (§2.9 & §7.2) | Server-calculated Google Maps/OSRM directions, polylines, traffic delay, and turn-by-turn steps. *(Currently client uses straight-line interpolation in `MapNavigationScreen.tsx`)* | **High** |
| **2** | `PATCH` | `/api/orders/:id/unassign` | `DELIVERY_API_DOCUMENTATION.md` (§2.5 & §7.2) | Allows rider to voluntarily drop/unassign an assigned order back to pool on vehicle breakdown. | **Medium** |
| **3** | `PATCH` | `/api/orders/:id/assign` | `DELIVERY_API_DOCUMENTATION.md` (§2.4 & §7.2) | Direct manual assignment / self-assignment endpoint. | **Low** |
| **4** | `POST` | `/api/auth/password/reset-request` & `/api/auth/password/reset` | `FIXED_API.MD` (§A Line 36) | Password recovery via phone/email OTP for riders who forgot credentials. | **Medium** |
| **5** | `DELETE` | `/api/users/:id/account` | `FIXED_API.MD` (§A Line 35) | App Store & Google Play compliance self account deletion with PII wipeout. | **Medium** |

---

## 3. Reference: Non-Rider Endpoints in Docs (Admin & Customer Scope)

The following endpoints are documented in `DELIVERY_API_DOCUMENTATION.md` and `FIXED_API.MD`, but belong to the **Backend Admin Portal** or **Customer Mobile App** (not meant for `hungrilla-rider`):

### 3.1 Delivery Zone Management (Admin / Public)
- `GET /api/delivery-zones` — Public listing of all delivery zones & base charges.
- `GET /api/delivery-zones/check/:pinCode` — Check delivery availability at customer checkout.
- `POST /api/delivery-zones` — Admin: Add new delivery zone & fee.
- `PATCH /api/delivery-zones/:id/status` — Admin: Enable/disable zone.
- `DELETE /api/delivery-zones/:id` — Admin: Delete delivery zone.
- `POST /api/orders/:id/broadcast` — Admin / Kitchen: Trigger 30s broadcast dispatch to nearby riders.

### 3.2 Customer App & Payment Endpoints (`FIXED_API.MD`)
- `POST /api/checkout/calculate-bill` — Checkout tax, delivery fee, packaging & surge calculation.
- `POST /api/checkout/cart-validate` — Real-time inventory check.
- `POST /api/orders/:id/cancel` — Customer order cancellation & automated refund.
- `POST /api/orders/:id/reorder` — 1-click re-order.
- `GET /api/orders/:id/invoice` — Customer tax invoice.
- `PATCH /api/orders/:id/instructions` — Customer special delivery notes.
- `GET /api/menu/:id/variants` — Menu customization options.
- `GET /api/offers/active` — Public discount offers.
- `POST /api/coupons/validate` — Apply voucher coupon.
- `GET /api/payments/methods` — Customer payment methods.
- `POST /api/payments/razorpay/refund` — Razorpay payment refund trigger.
- `PATCH /api/users/:userId/addresses/:addressId` — Customer address management.
- `POST /api/notifications/send` — Admin dispatch push notification broadcast.

---

## 4. File Mapping & Implementation Reference

```
hungrilla-rider/
├── docs/
│   ├── DELIVERY_API_DOCUMENTATION.md    # Master Delivery API spec
│   ├── ACTIVE_ORDER_FLOW.md             # Active order lifecycle & state guards
│   ├── FIXED_API.MD                     # Mobile app endpoint audit list
│   ├── RIDER_DONE_FLOW.md               # Delivered orders & metrics spec
│   ├── workingRider_apis.md             # 2026 API verification report
│   └── API_IMPLEMENTATION_STATUS.md     # Complete Implementation Audit (This File)
│
└── src/
    ├── api/
    │   ├── auth.api.ts                  # Auth APIs: login, register, me, refresh, logout
    │   ├── driver.api.ts                # 28+ Rider HTTP endpoints (Axios)
    │   ├── rider-api.type.ts            # TypeScript schemas for all payloads & responses
    │   └── socket.ts                    # Socket.IO client configuration
    │
    ├── hooks/
    │   ├── useRiderSocket.ts            # Real-time WebSocket listener & emitter hook
    │   ├── useRiderNotification.ts      # Paginated notifications & mark-read mutations
    │   ├── useOtpVerification.ts        # OTP request, verify-only & confirm delivery
    │   └── rider/
    │       ├── useRiderBroadcast.ts     # Broadcast polling & reject mutations
    │       ├── useRiderEarningsQuery.ts # Earnings summary & daily goal metrics
    │       ├── useRiderFinance.ts       # Bank payouts & COD deposit submission
    │       ├── useRiderOrders.ts        # Delivered history & active order status/location
    │       ├── useRiderProfile.ts       # Profile updates & base location
    │       ├── useRiderSafety.ts        # Geofence arrival, SOS, share link, incident report
    │       ├── useRiderShiftDuty.ts     # Online status, clock-in, clock-out, pause-break
    │       └── useRiderSupport.ts       # Support tickets & push token registration
    │
    └── services/
        ├── push-notification.service.ts # Expo push token registration & background tasks
        └── sound.service.ts             # Audio chimes for order alerts & sirens
```

---
*Report generated on September 17, 2026 for Hungrilla Rider Mobile Application.*
