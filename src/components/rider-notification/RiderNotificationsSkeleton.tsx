import React from "react";
import { SkeletonScreen } from "@/components/common";

export default function RiderNotificationsSkeleton() {
  return <SkeletonScreen preset="notifications" cardCount={4} />;
}

