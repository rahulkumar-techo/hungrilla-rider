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

