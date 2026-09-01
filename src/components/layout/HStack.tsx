
//Horizontal Stack.
// Children are arranged horizontally. 
// e.g   Avatar   Rahul   Badge

import { ComponentProps } from "react";
import Stack from "./Stack";

type HStackProps = Omit<ComponentProps<typeof Stack>, "direction">;

export default function HStack(props: HStackProps) {
  return <Stack direction="row" {...props} />;
}