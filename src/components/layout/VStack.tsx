
// Vertical Stack.
// Children are arranged vertically.

import { ComponentProps } from "react";
import Stack from "./Stack";

type VStackProps = Omit<ComponentProps<typeof Stack>, "direction">;

export default function VStack(props: VStackProps) {
    return <Stack direction="column" {...props} />;
}