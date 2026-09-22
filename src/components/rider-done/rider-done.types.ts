import { DeliveredOrder } from "@/api/rider-api.type";

export type DoneListItem =
  | {
      type: "date_header";
      id: string;
      title: string;
      totalEarnings: number;
      count: number;
    }
  | {
      type: "order";
      id: string;
      order: DeliveredOrder;
      isFirstInGroup: boolean;
      isLastInGroup: boolean;
    };
