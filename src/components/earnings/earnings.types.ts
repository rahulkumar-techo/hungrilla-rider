import {
  CashDepositItem,
  PayoutItem,
  RecentEarningItem,
  Trip,
} from "@/api/rider-api.type";

export type EarningsTabType = "trips" | "breakdown" | "payouts" | "deposits";

export type EarningsListItem =
  | {
      type: "trip_date_header";
      id: string;
      label: string;
      total: number;
    }
  | {
      type: "trip_item";
      id: string;
      trip: Trip | RecentEarningItem;
      isFirst: boolean;
      isLast: boolean;
    }
  | {
      type: "breakdown_content";
      id: "breakdown_content";
    }
  | {
      type: "payout_item";
      id: string;
      payout: PayoutItem;
      isFirst: boolean;
      isLast: boolean;
    }
  | {
      type: "deposit_summary";
      id: "deposit_summary";
    }
  | {
      type: "deposit_item";
      id: string;
      deposit: CashDepositItem;
      isFirst: boolean;
      isLast: boolean;
    }
  | {
      type: "empty_state";
      id: string;
      title: string;
      subtitle: string;
      icon: any;
    };
