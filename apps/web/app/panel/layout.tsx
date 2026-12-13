import type { ReactNode } from "react";
import { DemoBanner } from "@/features/demo/DemoBanner";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <DemoBanner />
      {children}
    </>
  );
}
