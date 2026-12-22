"use client";

import { createContext, useContext } from "react";

const Available = createContext(false);

export const EnquiryAvailability = Available.Provider;

export function useEnquiries() {
  return useContext(Available);
}
