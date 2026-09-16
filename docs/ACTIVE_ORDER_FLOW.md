# Active Order Details Screen: Workflow & API Documentation

This document describes the end-to-end delivery lifecycle, API endpoints, HTTP methods, request/response schemas, validation rules, and state guards used across `ActiveOrderDetailsScreen.tsx` and its modular subcomponents.

---

## 1. Summary of APIs Used

There are **8 REST APIs** + **1 WebSocket event** used throughout the active order lifecycle:

| # | Endpoint | HTTP Method | Hook / Service | Purpose & Trigger |
|---|---|---|---|---|
| **1** | `/orders/:id` | `GET` | `useQuery` (`["activeOrderDetails", id]`) | Fetch complete order details (customer info, restaurant, status, items, payment) |
| **2** | `/orders/:id/status` | `PATCH` | `useUpdateRiderOrderStatus` | Updates order state (e.g. marking `out_for_delivery` upon restaurant pickup) |
| **3** | `/orders/:id/location` | `PATCH` | `useUpdateActiveOrderLocation` | Sends rider GPS coordinates to backend when navigation starts |
| **4** | `/orders/:id/geofence-arrival` | `POST` | `useGeofenceArrival` | Logs geofence arrival event at restaurant pickup or customer doorstep |
| **5** | `/delivery/share-location` | `POST` | `useShareLocation` | Generates a temporary live-tracking URL to share via SMS / WhatsApp |
| **6** | `/delivery/emergency-sos` | `POST` | `useEmergencySos` | Broadcasts emergency SOS alert with coordinates & battery level to dispatch |
| **7** | `/delivery/incident-report` | `POST` | `useReportIncident` | Logs accident, breakdown, or customer unavailable incident |
| **8** | `/orders/:id/delivery-verification/request` | `POST` | `useOrderOtpRequest` | Requests/resends 4-6 digit customer OTP (rate-limited by 30s cooldown) |
| **9** | `/orders/:id/delivery-verification/verify-only` | `POST` | `useOrderOtpVerification` | Pre-validates OTP without completing order (unlocks cash collection for COD) |
| **10** | `/orders/:id/payment` | `PATCH` | `useUpdateOrderPaymentStatus` | Marks Cash On Delivery (COD) payment as `paid` |
| **11** | `/orders/:id/delivery-verification/confirm` | `POST` | `useOrderOtpConfirm` | Validates OTP, finalizes delivery, and unlocks navigation to Done screen |
| **WS** | `rider:location` | Socket Emit | `useRiderSocket` | Real-time GPS coordinate stream to customer tracking socket |

---

## 2. Step-by-Step Delivery Flow Diagram

```mermaid
flowchart TD
    A[Rider opens ActiveOrderDetailsScreen] --> B[GET /orders/:id]
    B --> C{Order Status?}
    
    %% PICKUP STAGE
    C -->|Accepted / Preparing / Ready| D[Pickup Stage]
    D --> D1[Rider clicks 'Mark as Out for Delivery']
    D1 --> D2[PATCH /orders/:id/status -> status: out_for_delivery]
    D2 --> E[Delivery Stage]
    
    %% DELIVERY STAGE
    C -->|Out for Delivery| E
    E --> F[Delivery Handover & OTP Flow]
    
    %% OTP VERIFICATION
    F --> F1[Rider asks Customer for OTP]
    F1 -->|If Customer didn't get OTP| F2[POST .../delivery-verification/request<br/>30s Cooldown]
    F1 --> F3[Rider enters 4-6 Digit OTP]
    F3 --> F4[POST .../delivery-verification/verify-only]
    
    F4 -->|OTP Invalid| F5[Show Error Message / Retry]
    F4 -->|OTP Valid| G{Payment Method?}
    
    %% ONLINE PAYMENT
    G -->|Online / Prepaid| H[Payment Already Paid]
    H --> J[Complete Delivery Button Enabled]
    
    %% COD PAYMENT
    G -->|Cash On Delivery COD| K[COD Card Unlocks]
    K --> K1[Rider Collects Cash from Customer]
    K1 --> K2[Rider Taps 'Mark Paid']
    K2 --> K3[PATCH /orders/:id/payment -> status: paid]
    K3 --> K4[Cash Payment Recorded as Paid]
    K4 --> J
    
    %% BLOCKED COD GUARD
    K -.->|If NOT Paid: Complete Delivery Button is Locked| K_BLOCKED[Blocked: 'Mark Paid to Complete']
    
    %% FINAL HANDOVER
    J --> L[Rider Taps 'Complete Delivery']
    L --> M[POST .../delivery-verification/confirm]
    M --> N[Cache Invalidated & Sound Plays]
    N --> O[Redirect to Done Screen: /(tabs)/done]
```

---

## 3. Detailed API Specifications & Validations

### 1. Fetch Order Details
- **Endpoint**: `GET /orders/:id`
- **Hook**: `useQuery({ queryKey: ["activeOrderDetails", orderId] })`
- **Validation / Checks**:
  - Requires valid `orderId` parameter.
  - Formats initial data optimistically if passed via route navigation parameters.

---

### 2. Mark Out for Delivery (Pickup Completion)
- **Endpoint**: `PATCH /orders/:id/status`
- **Hook**: `useUpdateRiderOrderStatus()`
- **Request Body**:
  ```json
  {
    "status": "out_for_delivery",
    "orderStatus": "out_for_delivery"
  }
  ```
- **Validation / Checks**:
  - Updates query cache optimistically (`orderStatus: "out_for_delivery"`).
  - Advances timeline progress bar to step index 1.
  - Automatically activates the OTP verification card in the UI.

---

### 3. Send / Resend Customer Verification OTP
- **Endpoint**: `POST /orders/:id/delivery-verification/request`
- **Hook**: `useOrderOtpRequest()`
- **Validation / Checks**:
  - **30-Second Cooldown Guard**: UI disables resend button and counts down from 30 seconds to prevent `429 Too Many Requests` rate limiting.
  - On success, displays confirmation toast banner.

---

### 4. Verify OTP Code Only (Pre-Handover Verification)
- **Endpoint**: `POST /orders/:id/delivery-verification/verify-only`
- **Hook**: `useOrderOtpVerification()`
- **Request Body**:
  ```json
  {
    "otp": "4829"
  }
  ```
- **Validation / Checks**:
  - OTP length must be at least 4 digits.
  - Trims all leading and trailing whitespace.
  - On `200 OK`: Sets `isOtpVerified = true`.
  - For **COD orders**: Does **not** auto-redirect; instead, unlocks the **"Mark as Paid"** action card.

---

### 5. Mark COD Payment as Paid
- **Endpoint**: `PATCH /orders/:id/payment`
- **Hook**: `useUpdateOrderPaymentStatus()`
- **Request Body**:
  ```json
  {
    "status": "paid",
    "paymentStatus": "paid"
  }
  ```
- **Validation / Checks**:
  - **OTP Pre-Condition**: Blocked unless `isOtpVerified === true`.
  - Updates `localPaymentCollected = true` and shows success badge (`₹{amount} recorded as received`).
  - Unlocks the **"Complete Delivery"** button.

---

### 6. Confirm & Complete Delivery (Final Handover)
- **Endpoint**: `POST /orders/:id/delivery-verification/confirm`
- **Hook**: `useOrderOtpConfirm()`
- **Request Body**:
  ```json
  {
    "otp": "4829"
  }
  ```
- **Validation / Checks & Redirection Guard**:
  - **Guard 1 (OTP Check)**: OTP must be valid and verified.
  - **Guard 2 (COD Check)**: If `order.paymentMethod === 'cod'`, payment status **must** be `paid` (`isPaymentCollected === true`). If unpaid, the button is blocked with `"Mark Paid to Complete"` and completion cannot occur.
  - **On Success**:
    - Invalidates query keys: `["activeOrderDetails"]`, `["deliveryOrders"]`, and `["earnings"]`.
    - Plays success chime and triggers haptic vibration.
    - Redirects rider to `/(tabs)/done`.

---

### 7. Geofence Arrival Logging
- **Endpoint**: `POST /orders/:id/geofence-arrival`
- **Hook**: `useGeofenceArrival()`
- **Request Body**:
  ```json
  {
    "type": "pickup" | "drop",
    "lat": 28.6139,
    "lng": 77.2090
  }
  ```

---

### 8. Emergency SOS Broadcast
- **Endpoint**: `POST /delivery/emergency-sos`
- **Hook**: `useEmergencySos()`
- **Request Body**:
  ```json
  {
    "orderId": "ORD-123456",
    "lat": 28.6139,
    "lng": 77.2090,
    "batteryLevel": 85
  }
  ```
- **Action**: Broadcasts alert to dispatch and prompts device dialer to `tel:112`.

---

### 9. Incident Report
- **Endpoint**: `POST /delivery/incident-report`
- **Hook**: `useReportIncident()`
- **Request Body**:
  ```json
  {
    "orderId": "ORD-123456",
    "incidentType": "accident" | "vehicle_breakdown" | "customer_unavailable" | "wrong_address" | "other",
    "description": "Vehicle flat tire on highway"
  }
  ```

---

## 4. Component Architecture & File Mapping

```
src/
├── screens/
│   └── ActiveOrderDetailsScreen.tsx         # Root container & screen orchestrator (254 lines)
├── components/
│   ├── activeOrder/
│   │   ├── useActiveOrderFlow.ts            # Custom hook: geofence, SOS, incident & nav (211 lines)
│   │   ├── ActiveOrderHeroCard.tsx          # Order ID, earnings badge, category badge
│   │   ├── ActiveOrderLocationCard.tsx      # Pickup/Drop addresses & call/navigate buttons
│   │   ├── ActiveOrderSafetyQuickBar.tsx    # Geofence arrival, share location, SOS, incident triggers
│   │   ├── ActiveOrderItemsCard.tsx         # Itemized food list & payment breakdown
│   │   ├── ActiveOrderTimelineCard.tsx      # Step-by-step progress tracker
│   │   ├── ActiveOrderDeliveryAction.tsx    # Renders 'Out for Delivery' or OTP verification
│   │   ├── OrderIncidentModal.tsx           # Incident reporting modal dialog
│   │   └── OrderToastBanner.tsx             # Animated toast notification banner
│   └── deliveryOtp/
│       ├── DeliveryOtpVerification.tsx      # OTP & COD state orchestrator (324 lines)
│       ├── OtpHeader.tsx                    # Verification status header & instructions (108 lines)
│       ├── OtpInputField.tsx                # OTP PIN input & 30s resend timer (144 lines)
│       ├── CodPaymentCard.tsx               # COD collection card & 'Mark Paid' action (172 lines)
│       └── DeliveryOtpActions.tsx           # Verify OTP & gated Complete Delivery buttons (156 lines)
```
