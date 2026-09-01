export interface AvailableOrder {
  id: string;
  orderNumber: string;
  category: "Food Delivery" | "Grocery Delivery" | "Pharmacy";
  distanceKm: number;
  restaurantName: string;
  restaurantAddress: string;
  restaurantPhone?: string;
  customerName: string;
  customerAddress: string;
  customerPhone?: string;
  payout: number;
  paymentType: "COD" | "ONLINE";
}

export interface ActiveDeliveryOrder extends AvailableOrder {
  statusStep: "accepted" | "reached_restaurant" | "picked_up" | "delivered";
  timeline: {
    acceptedAt: string;
    reachedAt: string;
    pickedUpAt?: string;
    deliveredAt?: string;
  };
}

export interface CompletedDelivery {
  id: string;
  title: string;
  completedTime: string;
  paymentType: "COD" | "ONLINE";
  earning: number;
}

export interface OrderResponseRequestOtp {
  id: string;
  deliveryVerificationCode: string,
  deliveryVerificationRequestedAt: string

}