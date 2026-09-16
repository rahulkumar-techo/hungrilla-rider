# Rider Completed Deliveries (Done Screen): Workflow & API Documentation

This document provides a comprehensive breakdown of the APIs, HTTP methods, query hooks, date-grouping dividers, metrics computation, and bottom-sheet audit inspection used across `RiderDoneScreen.tsx` and its subcomponents.

---

## 1. Summary of APIs Used in `RiderDoneScreen.tsx`

| # | Endpoint | HTTP Method | Hook / Cache Key | Purpose & Data Ingested |
|---|---|---|---|---|
| **1** | `/orders?partnerId=:id&status=delivered&page=1&limit=20` | `GET` | `useDeliveredItems`<br/>`["deliveryOrders", "list", ...]` | Fetches paginated history of orders successfully delivered by the logged-in rider. |
| **2** | `/delivery/earnings` | `GET` | `useRiderEarnings`<br/>`["earnings", "summary"]` | Fetches real-time payout metrics: today earnings, today completed trips, weekly earnings, net unpaid earnings, lifetime totals, and cash-in-hand. |

---

## 2. End-to-End Screen Architecture & Flow

```mermaid
flowchart TD
    A[Rider Navigates to Done Tab /(tabs)/done] --> B[Wait for Native Transition Lock: isTransitionComplete]
    B --> C[Execute Parallel React Queries]
    
    %% API QUERIES
    C --> D[GET /orders?partnerId=:riderId&status=delivered]
    C --> E[GET /delivery/earnings]
    
    %% HERO & METRICS
    E --> F[1. RiderDoneEarningsHero]
    F --> F1[Today's Earnings: ₹todayEarnings]
    F --> F2[Completed Today: totalTripsToday]
    F --> F3[Weekly Earnings: ₹weeklyEarnings]
    F --> F4[Pending Settlement: ₹netEarnings]
    
    E --> G[2. RiderDoneMetricsGrid]
    G --> G1[Total Lifetime Earnings: ₹totalEarnings]
    G --> G2[Total Lifetime Deliveries: totalTrips]
    
    %% ORDERS LIST & DATE DIVIDERS
    D --> H[3. RiderDoneOrdersList]
    H --> H1[Group Orders by createdAt / deliveredAt]
    H1 --> I1[Date Divider: 'Today' • trips count • sum earnings]
    H1 --> I2[Date Divider: 'Yesterday' • trips count • sum earnings]
    H1 --> I3[Date Divider: 'DD MMM YYYY' • trips count • sum earnings]
    
    %% ROW CLICK & BOTTOM SHEET
    I1 & I2 & I3 --> J[Rider Taps an Order Row]
    J --> K[4. DeliveredOrderDetailsBottomSheet]
    K --> K1[Trip Payout & Delivery Time Audit]
    K --> K2[Customer Phone & 1-Tap Call]
    K --> K3[Drop Address & Pincode]
    K --> K4[Ordered Items with Veg/Non-Veg Badges]
    K --> K5[Bill Breakdown & Applied Coupons]
    K --> K6[Delivery Verification OTP Stamp]
```

---

## 3. Date Grouping & Divider Logic

Orders in [RiderDoneOrdersList.tsx](file:///e:/hungrilla-rider/src/components/rider-done/RiderDoneOrdersList.tsx) are dynamically categorized into chronological date buckets based on `order.createdAt` (or `order.deliveryVerificationVerifiedAt`):

```ts
const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const diffDays = Math.round((targetDate - today) / (1000 * 60 * 60 * 24));

if (diffDays === 0) return "Today";
if (diffDays === -1) return "Yesterday";
if (diffDays === 1) return "Tomorrow";
return date.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
```

### Visual Structure per Date Bucket:
1. **Header Row**:
   - Calendar / Clock icon + Date badge (`Today`, `Yesterday`, or `14 Sep, 2026`).
   - Group Summary: `{N} trips • +₹{totalEarning}`.
2. **Order Cards Box**:
   - Food summary / item list.
   - Short Order ID (`#AB12CD`) & customer name.
   - Drop-off address snippet.
   - Delivered time (`10:30 AM`).
   - Payment method badge (`COD` / `ONLINE`) & payment status (`PAID`).
   - Rider trip earning (`+₹80`) with navigation chevron.

---

## 4. API Specifications & Payload Schemas

### 1. Delivered Orders List
- **Endpoint**: `GET /orders?partnerId=:riderId&status=delivered&page=1&limit=20`
- **Hook**: `useDeliveredItems` in `src/hooks/userRider.ts`
- **Response Schema**:
  ```json
  {
    "success": true,
    "count": 20,
    "total": 37,
    "orders": [
      {
        "id": "ORD-1783926459047-335",
        "customerName": "Rahul Sharma",
        "customerPhone": "+919876543210",
        "deliveryAddress": "Flat 402, Green Valley Apartments, Kanke Road, Ranchi",
        "pinCode": "834008",
        "orderStatus": "delivered",
        "paymentMethod": "cod",
        "paymentStatus": "paid",
        "riderFee": 80,
        "deliveryCharge": 40,
        "subtotal": 450,
        "discountAmount": 50,
        "totalAmount": 440,
        "items": [
          {
            "id": "item-1",
            "name": "Paneer Butter Masala",
            "quantity": 1,
            "price": 280,
            "vegOrNonVeg": "Veg"
          }
        ],
        "deliveryVerificationCode": "4829",
        "deliveryVerificationVerifiedAt": "2026-09-16T12:45:00.000Z",
        "createdAt": "2026-09-16T12:10:00.000Z"
      }
    ]
  }
  ```

---

### 2. Earnings Summary & Lifetime Totals
- **Endpoint**: `GET /delivery/earnings`
- **Hook**: `useRiderEarnings` in `src/hooks/userRider.ts`
- **Response Schema**:
  ```json
  {
    "success": true,
    "earnings": {
      "todayEarnings": 240,
      "totalTripsToday": 3,
      "weeklyEarnings": 1820,
      "netEarnings": 1820,
      "totalEarnings": 14500,
      "totalTrips": 185,
      "cashInHand": 1200,
      "maxCodLimit": 3000,
      "totalHoursOnline": 6.5,
      "breakdown": {
        "basePay": 200,
        "distanceIncentive": 30,
        "customerTips": 10,
        "bonuses": 0,
        "penalties": 0
      }
    }
  }
  ```

---

## 5. Component Modular Hierarchy (< 330 Lines Per File)

```
src/
├── screens/
│   └── RiderDoneScreen.tsx                    # Screen container & parallel queries orchestrator (146 lines)
├── components/
│   ├── rider-done/
│   │   ├── RiderDoneEarningsHero.tsx          # Today's earning, trip count, weekly & unpaid cards (112 lines)
│   │   ├── RiderDoneMetricsGrid.tsx           # Lifetime total income & all-time trips grid (88 lines)
│   │   ├── RiderDoneOrdersList.tsx            # Date grouped sections with Today/Yesterday headers (248 lines)
│   │   └── RiderDoneOrderRow.tsx              # Single delivered trip row with badges & chevron (219 lines)
│   └── delivered-sheet/
│       ├── DeliveredOrderDetailsBottomSheet.tsx # Modal sheet orchestrator (142 lines)
│       ├── DeliveredSheetHeader.tsx           # Order #ID, timestamp, and close button (55 lines)
│       ├── DeliveredSheetHero.tsx             # Large trip payout amount & status pills (84 lines)
│       ├── DeliveredSheetCustomer.tsx         # Customer name, phone dialer button & drop address (128 lines)
│       ├── DeliveredSheetItems.tsx            # Item list with veg/non-veg indicators (138 lines)
│       ├── DeliveredSheetBilling.tsx          # Item subtotal, delivery fee, promo discount, total (82 lines)
│       └── DeliveredSheetAudit.tsx            # Verified delivery time & OTP verification code (68 lines)
```
