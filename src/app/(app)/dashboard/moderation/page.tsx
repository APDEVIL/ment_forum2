import type { Metadata } from "next";
import { ReportQueue } from "@/components/_components/moderation/ReportQueue";

export const metadata: Metadata = { title: "Reports · Moderation" };

export default function ModerationPage() {
  return <ReportQueue />;
}