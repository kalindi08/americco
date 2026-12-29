"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { canUseHistory, fallbackHref } from "@/features/nav/history";

export function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <Button
      type="button"
      className="page-back"
      onClick={() => {
        if (canUseHistory()) router.back();
        else router.replace(fallbackHref(pathname));
      }}
    >
      <span className="page-back-icon" aria-hidden="true">
        <ArrowLeft size={18} strokeWidth={2} />
      </span>
      <span>Back</span>
    </Button>
  );
}
