"use client";

import { PlaceField } from "../search/place-field";
import type { Airport } from "./search";

export function AirportField(props: {
  id: string;
  label: string;
  airports: Airport[];
  code: string;
  change: (code: string) => void;
  problem?: string;
}) {
  return <PlaceField {...props} items={props.airports} />;
}
