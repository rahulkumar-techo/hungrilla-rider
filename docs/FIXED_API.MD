A. Customer Mobile App Endpoints


Calculate Checkout Bill:
POST /api/checkout/calculate-bill (Item totals, CGST + SGST tax breakdown from tax_config, delivery charge, packaging, surge/platform fee, tip, coupon discount & grand total).
POST /api/checkout/cart-validate (Real-time stock and item availability check prior to order placement).


Order Lifecycle & Tracking:
GET /api/orders/:id (Single order retrieval for order tracking and deep links).
POST /api/orders/:id/cancel (Customer order cancellation with reason, status check & automated refund trigger).
POST /api/orders/:id/reorder (1-click re-order with availability verification).
GET /api/orders/:id/invoice (Tax-compliant customer invoice with restaurant details).
PATCH /api/orders/:id/instructions (Special delivery instructions).


Menu Item Customization & Variants:
GET /api/menu/:id/variants (Item sizes, crust/base variants, and paid add-ons).



Coupons & Offers:
GET /api/offers/active (Public active offers list).
POST /api/coupons/validate (Alias for /api/coupons/apply).


Payment Gateway & Refund:
GET /api/payments/methods (Returns available payment options: UPI, Card, Netbanking, COD).
POST /api/payments/razorpay/refund (Razorpay gateway refund processing).


Addresses & Compliance:
PATCH /api/users/:userId/addresses/:addressId (Existing address update).
PATCH /api/users/:userId/addresses/:addressId/default (Set primary address).
DELETE /api/users/:id/account (App Store / Play Store mandatory self account deletion with PII wipeout).
POST /api/auth/password/reset-request & POST /api/auth/password/reset (Password reset with OTP).


---

🚴 B. Rider / Delivery Partner App Endpoints
Earnings & Revenue:
GET /api/delivery/earnings (Aligned with mobile app schema: cashInHand, maxCodLimit, totalHoursOnline, breakdown).
GET /api/delivery/goals/today (Milestone progress, daily targets, bonus amount, completion percentage).


GET /api/delivery/payouts (Bank settlements and payouts history).
GET & POST /api/delivery/cash-deposits (COD cash handover submission via UPI/cash drop and instant limit reset).


Broadcasts & Dispatch:
GET /api/orders/broadcasts (REST polling fallback for incoming broadcasts).
POST /api/orders/:id/reject-broadcast (Reject broadcast to re-route to next nearby rider).


Shifts & Duty:
POST /api/delivery/shifts/clock-in
POST /api/delivery/shifts/clock-out
POST /api/delivery/shifts/pause-break
Safety & Real-Time Tracking:
POST /api/delivery/share-location (Generates temporary live tracking link for WhatsApp/SMS).
POST /api/delivery/emergency-sos (Emergency broadcast with GPS coordinates and battery percentage).
POST /api/delivery/incident-report (Vehicle breakdown and accident reporting).
POST /api/orders/:id/geofence-arrival (Automatic arrival at pickup or doorstep).


Push Notifications & Support:
POST /api/notifications/register-token (Expo / FCM push token registration for background order sirens).
GET /api/notifications/user/:userId (User notification inbox).
POST & GET /api/support/tickets (Support ticketing system for riders and customers).

=============


1. Register Mobile Device Push Token (Android / iOS)
Jab customer ya delivery boy mobile app open/login karta hai, tab uska FCM ya Expo push token backend pe register karne ke liye:

Endpoint: POST /api/notifications/register-token
Headers: Authorization: Bearer <JWT_TOKEN>
Request Body:
json
{
  "token": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]", // ya FCM device token
  "deviceType": "android", // "android" | "ios" | "web"
  "appVersion": "1.0.0"
}
Response (200 OK):
json
{
  "success": true,
  "message": "Push notification token registered successfully."
}
2. Send / Dispatch Push Notification (Admin / Backend Trigger)
Admin panel ya system se kisi specific user, specific role (delivery / customer / vendor), ya sabhi ko push notification bhejne ke liye:

Endpoint: POST /api/notifications/send
Headers: Authorization: Bearer <ADMIN_JWT_TOKEN>
Request Body (Targeting by Role):
json
{
  "role": "delivery", // "customer" | "delivery" | "vendor" | null (agar sabhi ko bhejna ho)
  "title": "New Delivery Incentive 🚀",
  "message": "Earn ₹50 extra on completing 5 orders today!",
  "type": "system", // "order" | "system" | "promo" | "payment"
  "deepLink": "/delivery/dashboard"
}
Request Body (Targeting a Specific User / Customer):
json
{
  "userId": "user-1789542216794-484",
  "title": "Order Out for Delivery 🛵",
  "message": "Your rider has picked up your food and is on the way!",
  "type": "order",
  "orderId": "ORD-1789545607461-959",
  "deepLink": "/order/track/ORD-1789545607461-959"
}
Response (201 Created):
json
{
  "success": true,
  "notification": {
    "id": "65276e97-1a26-4897-a976-e997c41a17a5",
    "userId": null,
    "role": "delivery",
    "type": "system",
    "title": "New Delivery Incentive 🚀",
    "message": "Earn ₹50 extra on completing 5 orders today!",
    "read": false,
    "timestamp": "2026-09-16T08:13:12.000Z"
  },
  "message": "Push notification dispatched successfully."
}
3. Get User Notification Inbox (List)
Customer ya Rider ki personal notifications retrieve karne ke liye:

Endpoint: GET /api/notifications?page=1&limit=20
Headers: Authorization: Bearer <JWT_TOKEN>
Response (200 OK):
json
{
  "success": true,
  "data": [
    {
      "id": "65276e97-1a26-4897-a976-e997c41a17a5",
      "userId": null,
      "role": "delivery",
      "type": "system",
      "category": "general",
      "priority": "normal",
      "title": "New Delivery Incentive 🚀",
      "message": "Earn ₹50 extra on completing 5 orders today!",
      "read": false,
      "orderId": null,
      "timestamp": "2026-09-16T08:13:12.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "hasMore": false
  }
}
4. Mark Notification as Read
Endpoint: PATCH /api/notifications/:id/read
Headers: Authorization: Bearer <JWT_TOKEN>
Response:
json
{
  "success": true,
  "message": "Notification marked as read"
}
5. Mark All Notifications as Read
Endpoint: PATCH /api/notifications/read-all
Headers: Authorization: Bearer <JWT_TOKEN>
Response:
json
{
  "success": true,
  "message": "Marked 3 notifications as read"
}
6. Real-Time Socket.IO Listener (App / Web Client)
Web and Mobile clients can listen to live push events:

javascript
import { io } from 'socket.io-client';
const socket = io('http://localhost:5000', {
  auth: { token: 'YOUR_JWT_TOKEN' }
});
// Listen for incoming notifications in real time
socket.on('notification:new', (notification) => {
  console.log('New notification received:', notification.title, notification.message);
  // Play alert chime / show native device toast
});