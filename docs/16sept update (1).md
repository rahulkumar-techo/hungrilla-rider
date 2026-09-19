# 📱 Hungrilla — Rider & Customer API Documentation

> **Complete Mobile Developer API Reference for Rider (Delivery Partner) & Customer Apps**  
> Covers: **Customer Reviews**, **Customer Menu & Ordering Browse**, and **Rider Earnings & Goals**.

---

## 🌐 Global Configuration

- **Base URL (Local / Dev):** `http://<YOUR_SERVER_IP>:5000` *(Android Emulator: `http://10.0.2.2:5000`)*
- **Base URL (Production):** `https://api.hungrilla.com`
- **Standard Request Headers:**
  ```http
  Content-Type: application/json
  Authorization: Bearer <JWT_AUTH_TOKEN>
  ```

---

## 📋 Table of Contents

1. [Customer Reviews API](#1--customer-reviews-api)
   - 1.1 [Submit Review (Customer)](#11-submit-review-customer)
   - 1.2 [List Restaurant Reviews (Customer View)](#12-list-restaurant-reviews-customer-view)
   - 1.3 [Report Abusive Review](#13-report-abusive-review)
2. [Customer Menu & Catalog API](#2--customer-menu--catalog-api)
   - 2.1 [Get Public Active Menu Items](#21-get-public-active-menu-items)
   - 2.2 [Get Menu Item Details with Variants & Add-ons](#22-get-menu-item-details-with-variants--add-ons)
   - 2.3 [Get Menu Categories List](#23-get-menu-categories-list)
3. [Rider (Delivery Partner) Earnings & Goals API](#3--rider-delivery-partner-earnings--goals-api)
   - 3.1 [Rider Earnings Summary](#31-rider-earnings-summary)
   - 3.2 [Rider Daily Goals & Bonus Progress](#32-rider-daily-goals--bonus-progress)
   - 3.3 [Rider COD Cash In Hand & Transactions Ledger](#33-rider-cod-cash-in-hand--transactions-ledger)
4. [Mobile Implementation Tips & Data Models](#4--mobile-implementation-tips--data-models)

---

# 1. 🌟 Customer Reviews API

### 1.1 Submit Review (Customer)
Customer jab delivered order complete hone par restaurant, food aur delivery partner ko review karta hai.

- **Method / URL:** `POST /api/reviews`
- **Auth Role:** `customer`
- **Headers:**
  ```http
  Authorization: Bearer <customer_jwt_token>
  Content-Type: application/json
  ```
- **Request Body:**
  ```json
  {
    "orderId": "ORD-2026-0012",
    "restaurantId": "rest-1",
    "rating": 5,
    "foodRating": 4,
    "deliveryRating": 5,
    "reviewType": "restaurant",
    "reviewText": "Amazing hot food and super fast delivery!",
    "images": [
      "https://hungrilla.com/uploads/reviews/food1.jpg"
    ]
  }
  ```
  *(Note: `reviewType` can be `"restaurant"` | `"food"` | `"delivery"`)*

- **Response Body (`201 Created` / `200 OK`):**
  ```json
  {
    "success": true,
    "review": {
      "id": "rev_7fa9b801a2bc41ef90",
      "userId": "usr-101",
      "orderId": "ORD-2026-0012",
      "restaurantId": "rest-1",
      "deliveryPartnerId": "delivery-1",
      "rating": 5,
      "foodRating": 4,
      "deliveryRating": 5,
      "reviewType": "restaurant",
      "reviewText": "Amazing hot food and super fast delivery!",
      "images": [
        "https://hungrilla.com/uploads/reviews/food1.jpg"
      ],
      "isVisible": true,
      "isReported": false,
      "createdAt": "2026-09-16T11:00:00.000Z",
      "updatedAt": "2026-09-16T11:00:00.000Z"
    }
  }
  ```

---

### 1.2 List Restaurant Reviews (Customer View)
Customer app mein kisi restaurant ke reviews aur ratings dekhne ke liye:

- **Method / URL:** `GET /api/restaurants/:id/reviews`
- **Auth Role:** Public (No token required)
- **Response Body (`200 OK`):**
  ```json
  {
    "success": true,
    "reviews": [
      {
        "id": "rev_7fa9b801a2bc41ef90",
        "customerName": "Rahul Sharma",
        "rating": 5,
        "foodRating": 4,
        "deliveryRating": 5,
        "reviewType": "restaurant",
        "reviewText": "Amazing hot food and super fast delivery!",
        "images": [],
        "createdAt": "2026-09-16T11:00:00.000Z"
      }
    ]
  }
  ```

---

### 1.3 Report Abusive Review
- **Method / URL:** `PATCH /api/reviews/:id/report`
- **Auth Role:** `customer`
- **Request Body:**
  ```json
  {
    "reportReason": "Inappropriate language / fake review"
  }
  ```
- **Response Body (`200 OK`):**
  ```json
  {
    "success": true,
    "review": {
      "id": "rev_7fa9b801a2bc41ef90",
      "isReported": true,
      "reportReason": "Inappropriate language / fake review"
    }
  }
  ```

---

# 2. 🍔 Customer Menu & Catalog API

### 2.1 Get Public Active Menu Items
Customer app me list aur browse karne ke liye approved & available dishes.

- **Method / URL:** `GET /api/menu`
- **Auth Role:** Public (No token required)
- **Response Body (`200 OK`):**
  ```json
  {
    "items": [
      {
        "id": 1,
        "name": "Chicken Dum Biryani",
        "description": "Slow-cooked aromatic basmati rice with succulent chicken pieces.",
        "price": 280,
        "category": "Biryani",
        "rating": 4.8,
        "image": "https://hungrilla.com/uploads/menu/biryani.jpg",
        "vegOrNonVeg": "NonVeg",
        "stock": 50,
        "isAvailable": true,
        "approvalStatus": "approved",
        "restaurantId": "rest-1",
        "restaurantName": "Biryani Palace"
      }
    ]
  }
  ```

---

### 2.2 Get Menu Item Details with Variants & Add-ons
Customer jab customization modal open karta hai (e.g., Half / Full, Extra Raita, etc.):

- **Method / URL:** `GET /api/menu/:id/variants`
- **Auth Role:** Public (No token required)
- **Response Body (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "menuItemId": 1,
      "name": "Chicken Dum Biryani",
      "basePrice": 280,
      "variants": [
        { "id": 10, "name": "Half (1 Person)", "price": 180 },
        { "id": 11, "name": "Full (2 Persons)", "price": 280 },
        { "id": 12, "name": "Jumbo Family Pack", "price": 550 }
      ],
      "addons": [
        { "id": 21, "name": "Extra Raita", "price": 30, "isVeg": true },
        { "id": 22, "name": "Mirchi Ka Salan", "price": 40, "isVeg": true },
        { "id": 23, "name": "Boiled Egg (2 pcs)", "price": 35, "isVeg": false }
      ]
    }
  }
  ```

---

### 2.3 Get Menu Categories List
- **Method / URL:** `GET /api/categories`
- **Auth Role:** Public (No token required)
- **Response Body (`200 OK`):**
  ```json
  {
    "categories": [
      { "id": 1, "name": "Biryani" },
      { "id": 2, "name": "Burgers & Wraps" },
      { "id": 3, "name": "Pizza" },
      { "id": 4, "name": "Desserts" }
    ]
  }
  ```

---

# 3. 🛵 Rider (Delivery Partner) Earnings & Goals API

### 3.1 Rider Earnings Summary
Rider app ke main dashboard ke liye live earnings summary:

- **Method / URL:** `GET /api/delivery/earnings`
- **Auth Role:** `delivery`
- **Headers:**
  ```http
  Authorization: Bearer <rider_jwt_token>
  ```
- **Response Body (`200 OK`):**
  ```json
  {
    "success": true,
    "earnings": {
      "totalEarnings": 4850.0,
      "todayEarnings": 540.0,
      "weeklyEarnings": 2350.0,
      "totalTripsToday": 8,
      "totalTrips": 68,
      "totalHoursOnline": 6.5,
      "totalPenalties": 0.0,
      "netEarnings": 4850.0,
      "cashInHand": 250.0,
      "maxCodLimit": 3000.0,
      "breakdown": {
        "basePay": 405.0,
        "distanceIncentive": 81.0,
        "customerTips": 27.0,
        "bonuses": 27.0,
        "penalties": 0.0
      },
      "recentEarnings": [
        {
          "id": "earn-101",
          "amount": 65.0,
          "type": "trip",
          "status": "credited",
          "orderId": "ORD-99120",
          "createdAt": "2026-09-16T09:45:00.000Z"
        },
        {
          "id": "earn-102",
          "amount": 100.0,
          "type": "bonus",
          "status": "credited",
          "orderId": null,
          "createdAt": "2026-09-16T07:00:00.000Z"
        }
      ],
      "recentPenalties": []
    }
  }
  ```

---

### 3.2 Rider Daily Goals & Bonus Progress
Rider ke target orders aur milestone bonuses (e.g., 10 orders = ₹100 bonus):

- **Method / URL:** `GET /api/delivery/goals/today`
- **Auth Role:** `delivery`
- **Headers:**
  ```http
  Authorization: Bearer <rider_jwt_token>
  ```
- **Response Body (`200 OK`):**
  ```json
  {
    "success": true,
    "goals": {
      "goalId": "goal_2026-09-16",
      "targetTrips": 10,
      "completedTrips": 8,
      "todayTrips": 8,
      "targetBonus": 100,
      "isGoalAchieved": false,
      "progressPercentage": 80,
      "currentTierBonus": 0,
      "nextTierTarget": 10,
      "nextTierBonus": 100,
      "allTiers": [
        { "target": 10, "bonus": 100 },
        { "target": 20, "bonus": 200 },
        { "target": 30, "bonus": 350 },
        { "target": 50, "bonus": 600 }
      ],
      "expiresAt": "2026-09-16T23:59:59Z",
      "date": "2026-09-16"
    }
  }
  ```

---

### 3.3 Rider COD Cash In Hand & Transactions Ledger
Rider ke paas kitna Cash on Delivery (COD) collect hua hai aur payouts ka ledger:

- **Method / URL:** `GET /api/delivery/ledger` *(or `GET /api/delivery/earnings`)*
- **Auth Role:** `delivery`
- **Response Body (`200 OK`):**
  ```json
  {
    "success": true,
    "cashInHand": 250.0,
    "maxCodLimit": 3000.0,
    "totalDeposited": 1000.0,
    "totalWithdrawn": 640.0,
    "walletBalance": 4210.0,
    "transactions": [
      {
        "id": "WTH-284910",
        "type": "withdrawal",
        "typeLabel": "Earning Withdrawal (Payout)",
        "amount": 320.0,
        "method": "UPI",
        "transactionReference": "UTR-2026091600129",
        "status": "completed",
        "createdAt": "2026-09-16T11:15:00.000Z"
      },
      {
        "id": "DEP-499666",
        "type": "deposit",
        "typeLabel": "Cash Deposit (COD Submission)",
        "amount": 500.0,
        "method": "Cash",
        "transactionReference": "DEP-REC-101",
        "status": "approved",
        "createdAt": "2026-09-14T10:41:00.000Z"
      }
    ]
  }
  ```

---

# 4. 📱 Mobile Implementation Tips & Data Models

### 4.1 TypeScript Models (React Native / Expo)
```typescript
// 1. Submit Review Request
export interface SubmitReviewRequest {
  orderId: string;
  restaurantId?: string;
  rating: number;
  foodRating?: number;
  deliveryRating?: number;
  reviewType?: "restaurant" | "food" | "delivery";
  reviewText?: string;
  images?: string[];
}

// 2. Rider Earnings Summary
export interface RiderEarningsResponse {
  success: boolean;
  earnings: {
    totalEarnings: number;
    todayEarnings: number;
    weeklyEarnings: number;
    totalTripsToday: number;
    totalTrips: number;
    totalHoursOnline: number;
    totalPenalties: number;
    netEarnings: number;
    cashInHand: number;
    maxCodLimit: number;
    breakdown: {
      basePay: number;
      distanceIncentive: number;
      customerTips: number;
      bonuses: number;
      penalties: number;
    };
    recentEarnings: Array<{
      id: string;
      amount: number;
      type: "trip" | "bonus" | "tip";
      status: string;
      orderId: string | null;
      createdAt: string;
    }>;
  };
}

// 3. Rider Goal Response
export interface RiderGoalResponse {
  success: boolean;
  goals: {
    goalId: string;
    targetTrips: number;
    completedTrips: number;
    todayTrips: number;
    targetBonus: number;
    isGoalAchieved: boolean;
    progressPercentage: number;
    currentTierBonus: number;
    nextTierTarget: number;
    nextTierBonus: number;
    allTiers: Array<{ target: number; bonus: number }>;
    expiresAt: string;
    date: string;
  };
}

// 4. Menu Item (Customer Catalog)
export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  vegOrNonVeg: "Veg" | "NonVeg";
  rating?: number;
  stock: number;
  isAvailable: boolean;
  approvalStatus: "approved" | "pending" | "rejected";
  restaurantId: string;
  restaurantName?: string;
  image?: string;
}
```

---

### 4.2 Best Practices for Mobile Developers
1. **Date Formatting:** Dates ISO-8601 UTC format mein aate hain (`yyyy-MM-dd'T'HH:mm:ss.SSS'Z'`). Local display ke liye `date-fns` ya `Intl.DateTimeFormat` with Indian time zone use karein.
2. **Currency Formatting:** Amount numbers Double/Float mein aate hain. Currency display ke liye `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })` use karein (e.g. `₹540.00`).
3. **Optimistic Updates:** Rider goal progress aur earnings list ko React Query ke sath cache aur pull-to-refresh refetch ke sath sync rakhein.