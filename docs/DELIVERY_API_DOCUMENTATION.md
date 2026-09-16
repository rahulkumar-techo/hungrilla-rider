# Hungrilla Delivery API Documentation

Complete specification of all **Delivery APIs**, endpoints, parameters, request/response payloads, authentication requirements, and real-time WebSockets events for Hungrilla.

---

## Table of Contents

1. [Overview & Authentication](#overview--authentication)
2. [Delivery Zone APIs](#1-delivery-zone-apis)
3. [Delivery Order & Dispatch Lifecycle APIs](#2-delivery-order--dispatch-lifecycle-apis)
4. [OTP Verification & Delivery Completion APIs](#3-otp-verification--delivery-completion-apis)
5. [Delivery Partner Account & Profile APIs](#4-delivery-partner-account--profile-apis)
6. [Real-time WebSockets API (Socket.IO)](#5-real-time-websockets-api-socketio)
7. [Enums & Status Flow](#6-enums--status-flow)

---

## Overview & Authentication

- **Base HTTP URL:** `http://localhost:4000/api` (or Production domain + `/api`)
- **WebSocket URL:** `ws://localhost:4000` (or `wss://`)
- **Authentication:** Bearer JWT Token in request headers.

```http
Authorization: Bearer <your_jwt_token>
Content-Type: application/json
```

---

## 1. Delivery Zone APIs

Base Path: `/api/delivery-zones`

### 1.1 List All Delivery Zones
Retrieves all configured delivery zones with pricing and active status.

- **Method:** `GET`
- **Endpoint:** `/api/delivery-zones`
- **Access:** Public
- **Response (200 OK):**
```json
{
  "zones": [
    {
      "id": "zone-1722432000000-123",
      "pinCode": "110001",
      "areaName": "Connaught Place, New Delhi",
      "charge": 49.00,
      "isActive": true,
      "createdAt": "2026-07-31T12:00:00.000Z"
    }
  ]
}
```

---

### 1.2 Check Delivery Availability & Fee by PIN Code
Checks if delivery is available for a given PIN code and returns the delivery charge.

- **Method:** `GET`
- **Endpoint:** `/api/delivery-zones/check/:pinCode`
- **Access:** Public
- **URL Parameters:**
  - `pinCode` *(string)* - Postal/PIN code (e.g. `110001`)
- **Response (200 OK):**
```json
{
  "zone": {
    "id": "zone-1722432000000-123",
    "pinCode": "110001",
    "areaName": "Connaught Place, New Delhi",
    "charge": 49.00,
    "isActive": true
  }
}
```
- **Error Response (404 Not Found):**
```json
{
  "message": "Delivery not available in this area."
}
```

---

### 1.3 Add New Delivery Zone
Creates a new delivery zone for a PIN code.

- **Method:** `POST`
- **Endpoint:** `/api/delivery-zones`
- **Access:** Protected (`admin`)
- **Request Body:**
```json
{
  "pinCode": "110002",
  "charge": 35.00,
  "areaName": "Daryaganj, New Delhi"
}
```
- **Response (201 Created):**
```json
{
  "zone": {
    "id": "zone-1722432500000-456",
    "pinCode": "110002",
    "charge": 35.00,
    "areaName": "Daryaganj, New Delhi",
    "isActive": true
  }
}
```

---

### 1.4 Update Delivery Zone Active Status
Enables or disables delivery service for a specific zone.

- **Method:** `PATCH`
- **Endpoint:** `/api/delivery-zones/:id/status`
- **Access:** Protected (`admin`)
- **URL Parameters:** `id` - Zone ID
- **Request Body:**
```json
{
  "isActive": false
}
```
- **Response (200 OK):**
```json
{
  "zone": {
    "id": "zone-1722432500000-456",
    "pinCode": "110002",
    "charge": 35.00,
    "areaName": "Daryaganj, New Delhi",
    "isActive": false
  }
}
```

---

### 1.5 Delete Delivery Zone
Deletes a delivery zone entry.

- **Method:** `DELETE`
- **Endpoint:** `/api/delivery-zones/:id`
- **Access:** Protected (`admin`)
- **URL Parameters:** `id` - Zone ID
- **Response (200 OK):**
```json
{
  "success": true
}
```

---

## 2. Delivery Order & Dispatch Lifecycle APIs

Base Path: `/api/orders`

### 2.1 Get Orders for Delivery Partner
Fetches orders assigned to the logged-in delivery partner, plus any currently active broadcasted orders nearby.

- **Method:** `GET`
- **Endpoint:** `/api/orders/partner/:partnerId`
- **Access:** Protected (`admin`, or `delivery` matching `partnerId`)
- **URL Parameters:** `partnerId` - Delivery Partner User ID
- **Response (200 OK):**
```json
{
  "orders": [
    {
      "id": "order-101",
      "userId": "user-cust-1",
      "restaurantId": "rest-5",
      "orderStatus": "preparing",
      "paymentStatus": "pending",
      "paymentMethod": "cod",
      "totalAmount": 450.00,
      "deliveryPartnerId": "user-deliv-99",
      "deliveryPartnerName": "John Driver",
      "customerLocation": { "lat": 28.6139, "lng": 77.2090 },
      "partnerCurrentLocation": { "lat": 28.6120, "lng": 77.2050, "updatedAt": "2026-07-31T12:05:00.000Z" },
      "broadcastExpiresAt": 1785501000000
    }
  ]
}
```

---

### 2.2 Broadcast Order to Nearby Riders
Broadcasts an unassigned, preparing order to nearby delivery partners. Triggers a 30-second acceptance window.

- **Method:** `POST`
- **Endpoint:** `/api/orders/:id/broadcast`
- **Access:** Protected (`admin`, `vendor`)
- **URL Parameters:** `id` - Order ID
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Order broadcasted to nearby delivery partners.",
  "expiresAt": 1785501030000
}
```
- **Error Response (400 Bad Request / 409 Conflict):**
```json
{
  "message": "Order already has a delivery partner."
}
```

---

### 2.3 Accept Broadcasted Order (Rider Claim)
Allows an online delivery partner to accept a broadcasted order. First-come, first-served mechanism.

- **Method:** `POST`
- **Endpoint:** `/api/orders/:id/accept-broadcast`
- **Access:** Protected (`delivery`)
- **URL Parameters:** `id` - Order ID
- **Response (200 OK):**
```json
{
  "order": {
    "id": "order-101",
    "orderStatus": "preparing",
    "deliveryPartnerId": "user-deliv-99",
    "deliveryPartnerName": "John Driver"
  }
}
```
- **Error Response (409 Conflict):**
```json
{
  "message": "Order already accepted by another rider or broadcast expired."
}
```

---

### 2.4 Directly Assign Order to Delivery Partner
Directly assigns a delivery partner to an order (manual dispatch).

- **Method:** `PATCH`
- **Endpoint:** `/api/orders/:id/assign`
- **Access:** Protected (`admin`, `vendor`, `delivery` for self-assignment)
- **URL Parameters:** `id` - Order ID
- **Request Body:**
```json
{
  "partnerId": "user-deliv-99",
  "partnerName": "John Driver"
}
```
- **Response (200 OK):**
```json
{
  "order": {
    "id": "order-101",
    "deliveryPartnerId": "user-deliv-99",
    "deliveryPartnerName": "John Driver"
  }
}
```

---

### 2.5 Unassign Order from Delivery Partner
Removes assigned delivery partner from an order, allowing re-assignment or re-broadcasting.

- **Method:** `PATCH`
- **Endpoint:** `/api/orders/:id/unassign`
- **Access:** Protected (`admin`, `vendor`, `delivery` for unassigning self)
- **URL Parameters:** `id` - Order ID
- **Request Body:**
```json
{
  "partnerId": "user-deliv-99"
}
```
- **Response (200 OK):**
```json
{
  "order": {
    "id": "order-101",
    "deliveryPartnerId": null,
    "deliveryPartnerName": null
  }
}
```

---

### 2.6 Update Delivery Order Status
Updates order lifecycle status (e.g. marking `out_for_delivery` when picked up from restaurant).

- **Method:** `PATCH`
- **Endpoint:** `/api/orders/:id/status`
- **Access:** Protected (`admin`, `vendor`, `delivery` for assigned orders)
- **URL Parameters:** `id` - Order ID
- **Request Body:**
```json
{
  "status": "out_for_delivery"
}
```
- **Response (200 OK):**
```json
{
  "order": {
    "id": "order-101",
    "orderStatus": "out_for_delivery",
    "updatedAt": "2026-07-31T12:10:00.000Z"
  }
}
```

---

### 2.7 Update Order Payment Status
Updates payment status (e.g. marking COD payments as `paid` upon cash collection).

- **Method:** `PATCH`
- **Endpoint:** `/api/orders/:id/payment`
- **Access:** Protected (`admin`, `vendor`, `delivery` for assigned orders)
- **URL Parameters:** `id` - Order ID
- **Request Body:**
```json
{
  "status": "paid"
}
```
- **Response (200 OK):**
```json
{
  "order": {
    "id": "order-101",
    "paymentStatus": "paid"
  }
}
```

---

### 2.8 Update Real-Time Rider Location (HTTP API)
Updates live geographic coordinates for the delivery partner on a specific order.

- **Method:** `PATCH`
- **Endpoint:** `/api/orders/:id/location`
- **Access:** Protected (`admin`, `delivery` for assigned orders)
- **URL Parameters:** `id` - Order ID
- **Request Body:**
```json
{
  "lat": 28.6120,
  "lng": 77.2050,
  "updatedAt": "2026-07-31T12:10:00.000Z"
}
```
- **Response (200 OK):**
```json
{
  "order": {
    "id": "order-101",
    "partnerCurrentLocation": {
      "lat": 28.6120,
      "lng": 77.2050,
      "updatedAt": "2026-07-31T12:10:00.000Z"
    }
  }
}
```

---

### 2.9 Get Live Tracking Route & ETA
Fetches navigation route, polyline, traffic delays, and ETA between the delivery partner and customer (via Google Maps Directions API or OSRM fallback).

- **Method:** `GET`
- **Endpoint:** `/api/orders/:id/tracking-route`
- **Access:** Protected (`admin`, `delivery`, or customer owner)
- **URL Parameters:** `id` - Order ID
- **Response (200 OK):**
```json
{
  "route": {
    "polyline": "a~l~Fvh|uO...",
    "distanceText": "3.2 km",
    "durationText": "12 mins",
    "durationInTrafficText": "14 mins",
    "distanceMeters": 3200,
    "durationSeconds": 720,
    "durationInTrafficSeconds": 840,
    "trafficDelayMinutes": 2,
    "trafficDelayText": "+2 min due to traffic",
    "etaIso": "2026-07-31T12:24:00.000Z",
    "steps": [
      {
        "index": 1,
        "instruction": "Head south on Main St",
        "distanceText": "500 m",
        "durationText": "2 mins"
      }
    ]
  },
  "fromCache": false
}
```

---

## 3. OTP Verification & Delivery Completion APIs

Base Path: `/api/orders`

### 3.1 Request Delivery Verification OTP
Generates a 6-digit OTP for secure order handover. The code is attached to the order and notified to the customer.

- **Method:** `POST`
- **Endpoint:** `/api/orders/:id/delivery-verification/request`
- **Access:** Protected (`admin`, `delivery` for assigned orders)
- **URL Parameters:** `id` - Order ID
- **Response (200 OK):**
```json
{
  "message": "Verification code issued.",
  "order": {
    "id": "order-101",
    "deliveryVerificationCode": "482910",
    "deliveryVerificationRequestedAt": "2026-07-31T12:15:00.000Z"
  }
}
```

---

### 3.2 Verify Delivery OTP Code Only
Validates the customer-provided OTP code without completing the order yet.

- **Method:** `POST`
- **Endpoint:** `/api/orders/:id/delivery-verification/verify-only`
- **Access:** Protected (`admin`, `delivery` for assigned orders)
- **URL Parameters:** `id` - Order ID
- **Request Body:**
```json
{
  "code": "482910"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "OTP verified successfully.",
  "order": {
    "id": "order-101",
    "deliveryOtpVerified": true
  }
}
```

---

### 3.3 Confirm Delivery OTP & Complete Handover
Validates customer OTP, sets `orderStatus` to `delivered`, marks payment if COD, and completes the order.

- **Method:** `POST`
- **Endpoint:** `/api/orders/:id/delivery-verification/confirm`
- **Access:** Protected (`admin`, `delivery` for assigned orders)
- **URL Parameters:** `id` - Order ID
- **Request Body:**
```json
{
  "code": "482910"
}
```
- **Response (200 OK):**
```json
{
  "message": "Delivery verified successfully.",
  "order": {
    "id": "order-101",
    "orderStatus": "delivered",
    "deliveryVerifiedAt": "2026-07-31T12:16:30.000Z"
  }
}
```

---

## 4. Delivery Partner Account & Profile APIs

### 4.1 Delivery Partner Login
Authenticates delivery partner credentials and returns JWT access token & refresh token.

- **Method:** `POST`
- **Endpoint:** `/api/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "username": "rider_john",
  "password": "SecretPassword123!",
  "expectedRole": "delivery"
}
```
- **Response (200 OK):**
```json
{
  "user": {
    "id": "user-deliv-99",
    "name": "John Driver",
    "username": "rider_john",
    "role": "delivery",
    "phone": "+919876543210",
    "isOnline": true
  },
  "token": "eyJhbGciOi...",
  "refreshToken": "d8a1e2..."
}
```

---

### 4.2 Delivery Partner Registration
Registers a new account with the `delivery` role.

- **Method:** `POST`
- **Endpoint:** `/api/auth/signup`
- **Access:** Public
- **Request Body:**
```json
{
  "name": "John Driver",
  "username": "rider_john",
  "password": "SecretPassword123!",
  "role": "delivery",
  "phone": "+919876543210"
}
```
- **Response (201 Created):**
```json
{
  "user": {
    "id": "user-deliv-99",
    "name": "John Driver",
    "username": "rider_john",
    "role": "delivery"
  },
  "token": "eyJhbGciOi...",
  "refreshToken": "d8a1e2..."
}
```

---

### 4.3 Toggle Online / Offline Duty Status
Toggles rider availability for taking order broadcasts.

- **Method:** `PATCH`
- **Endpoint:** `/api/users/:id/online-status`
- **Access:** Protected (`admin`, or self matching `:id`)
- **URL Parameters:** `id` - User ID
- **Request Body:**
```json
{
  "isOnline": true
}
```
- **Response (200 OK):**
```json
{
  "success": true
}
```

---

### 4.4 Update Rider Base Location
Updates static or baseline GPS coordinates of the user.

- **Method:** `PATCH`
- **Endpoint:** `/api/users/:id/location`
- **Access:** Protected (`admin`, or self matching `:id`)
- **URL Parameters:** `id` - User ID
- **Request Body:**
```json
{
  "lat": 28.6139,
  "lng": 77.2090,
  "updatedAt": "2026-07-31T12:00:00.000Z"
}
```
- **Response (200 OK):**
```json
{
  "user": {
    "id": "user-deliv-99",
    "location": {
      "lat": 28.6139,
      "lng": 77.2090,
      "updatedAt": "2026-07-31T12:00:00.000Z"
    }
  }
}
```

---

### 4.5 Update Rider Profile Details
Updates profile image, name, or phone number.

- **Method:** `PATCH`
- **Endpoint:** `/api/users/:id/profile`
- **Access:** Protected (`admin`, or self matching `:id`)
- **URL Parameters:** `id` - User ID
- **Request Body:**
```json
{
  "name": "John Driver",
  "phone": "+919876543210",
  "profileImage": "https://example.com/images/john.jpg"
}
```
- **Response (200 OK):**
```json
{
  "success": true
}
```

---

## 5. Real-time WebSockets API (Socket.IO)

Connection authentication requires providing JWT token via socket handshake auth header or `auth.token`.

```javascript
const socket = io('http://localhost:4000', {
  auth: { token: 'YOUR_JWT_TOKEN' }
});
```

### 5.1 Inbound Events (Client → Server)

#### `delivery:location`
Sent continuously by active delivery partners to broadcast live GPS coordinates to customers and admins.

- **Sender Role:** `delivery`
- **Payload:**
```json
{
  "orderId": "order-101",
  "location": {
    "lat": 28.6139,
    "lng": 77.2090,
    "updatedAt": "2026-07-31T12:05:00.000Z"
  }
}
```

---

### 5.2 Outbound Events (Server → Client)

#### `rider:broadcast`
Emitted to all online riders in the `role:delivery` room when a new order is ready for dispatch.

- **Recipient Room:** `role:delivery`
- **Payload:**
```json
{
  "order": { ...orderObject... },
  "expiresAt": 1785501030000
}
```

#### `rider:expired`
Emitted when an order broadcast timer (30s) expires without being claimed.

- **Recipient Rooms:** `role:delivery`, `role:admin`
- **Payload:**
```json
{
  "orderId": "order-101"
}
```

#### `rider:assigned`
Emitted when a broadcast order is accepted by a rider.

- **Recipient Rooms:** `role:delivery`, `role:admin`
- **Payload:**
```json
{
  "orderId": "order-101",
  "partnerId": "user-deliv-99",
  "partnerName": "John Driver"
}
```

#### `order:updated`
Broadcasted whenever an order changes status, location, assignment, or payment state.

- **Recipient Rooms:** `role:admin`, `role:delivery`, `user:<customerId>`, `restaurant:<restaurantId>`
- **Payload:**
```json
{
  "eventType": "status_changed",
  "message": "Order order-101 status updated to out_for_delivery.",
  "order": { ...updatedOrderObject... },
  "timestamp": "2026-07-31T12:10:00.000Z"
}
```

---

## 6. Enums & Status Flow

### Order Status Lifecycle
```
placed ──► confirmed ──► preparing ──► out_for_delivery ──► delivered
                               │
                               └──► cancelled
```

### Order Status Values
- `placed` - Customer placed order.
- `confirmed` - Restaurant accepted order.
- `preparing` - Kitchen preparing order (ready for broadcast/dispatch).
- `out_for_delivery` - Picked up by delivery partner.
- `delivered` - OTP verified and delivered to customer.
- `cancelled` - Order cancelled.

### Payment Status Values
- `pending` - Payment not yet collected (e.g. COD).
- `paid` - Payment completed online or cash collected by rider.
- `failed` - Online payment failed.
- `refunded` - Order refunded.

---
*Documentation updated as of July 31, 2026 for Hungrilla Delivery System.*

---
---

# Hungrilla — Delivery Role API Access Reference

Endpoints and events accessible to the **`delivery`** role only.

---

## Delivery Zone APIs

None — all zone management endpoints are `admin`-only or public.

---

## Delivery Order & Dispatch Lifecycle APIs

| Endpoint | Method | Access Condition |
|---|---|---|
| `/api/orders/partner/:partnerId` | GET | `delivery` matching `partnerId` |
| `/api/orders/:id/accept-broadcast` | POST | `delivery` only |
| `/api/orders/:id/assign` | PATCH | `delivery` for self-assignment |
| `/api/orders/:id/unassign` | PATCH | `delivery` for unassigning self |
| `/api/orders/:id/status` | PATCH | `delivery` for assigned orders |
| `/api/orders/:id/payment` | PATCH | `delivery` for assigned orders |
| `/api/orders/:id/location` | PATCH | `delivery` for assigned orders |
| `/api/orders/:id/tracking-route` | GET | `delivery` (also admin/customer owner) |

---

## OTP Verification & Delivery Completion APIs

| Endpoint | Method | Access Condition |
|---|---|---|
| `/api/orders/:id/delivery-verification/request` | POST | `delivery` for assigned orders |
| `/api/orders/:id/delivery-verification/verify-only` | POST | `delivery` for assigned orders |
| `/api/orders/:id/delivery-verification/confirm` | POST | `delivery` for assigned orders |

---

## Delivery Partner Account & Profile APIs

| Endpoint | Method | Access Condition |
|---|---|---|
| `/api/auth/login` | POST | Public (login with `expectedRole: "delivery"`) |
| `/api/auth/signup` | POST | Public (register with `role: "delivery"`) |
| `/api/users/:id/online-status` | PATCH | self matching `:id` |
| `/api/users/:id/location` | PATCH | self matching `:id` |
| `/api/users/:id/profile` | PATCH | self matching `:id` |

---

## Real-time WebSockets (Socket.IO)

| Event | Direction | Role |
|---|---|---|
| `delivery:location` | Client → Server | `delivery` |
| `rider:broadcast` | Server → Client | Room `role:delivery` |
| `rider:expired` | Server → Client | Rooms `role:delivery`, `role:admin` |
| `rider:assigned` | Server → Client | Rooms `role:delivery`, `role:admin` |
| `order:updated` | Server → Client | Rooms include `role:delivery` |


# Hungrilla — Delivery Notification Events

| Trigger | Event | How Rider Gets It |
|---|---|---|
| New order ready | `rider:broadcast` | Listens on socket, room `role:delivery` |
| Broadcast timed out | `rider:expired` | Same room |
| Another rider claimed it | `rider:assigned` | Same room |
| Order state changes | `order:updated` | Room `role:delivery` (+ others) |