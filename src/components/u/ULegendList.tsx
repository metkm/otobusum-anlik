import { LegendList, type LegendListProps, type LegendListRef } from "@legendapp/list/react-native";
import type { ReactElement, Ref } from "react";
import { withUniwind, type ApplyUniwind } from "uniwind";

export const ULegendList = withUniwind(LegendList) as <ItemT>(
  props: ApplyUniwind<LegendListProps<ItemT>> & { ref?: Ref<LegendListRef> }
) => ReactElement;
