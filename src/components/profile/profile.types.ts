import { RecentEarningItem, Trip } from "@/api/rider-api.type";

export type ProfileListItem =
  | { type: "profile_header"; id: "profile_header" }
  | { type: "role_badge"; id: "role_badge" }
  | { type: "today_earnings_card"; id: "today_earnings_card" }
  | {
      type: "today_trips_section_header";
      id: "today_trips_section_header";
      count: number;
    }
  | {
      type: "today_trip_item";
      id: string;
      trip: Trip | RecentEarningItem;
      isFirst: boolean;
      isLast: boolean;
    }
  | { type: "today_trips_empty"; id: "today_trips_empty" }
  | { type: "view_all_earnings_banner"; id: "view_all_earnings_banner" }
  | { type: "support_section"; id: "support_section" }
  | { type: "account_section"; id: "account_section" };
