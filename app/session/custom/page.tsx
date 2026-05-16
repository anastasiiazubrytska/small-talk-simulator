import { redirect } from "next/navigation";
import { SessionClient } from "../[contextId]/SessionClient";

export default async function CustomSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ desc?: string }>;
}) {
  const { desc } = await searchParams;
  if (!desc || desc.trim().length < 10) {
    redirect("/custom");
  }
  return <SessionClient mode="custom" customDescription={desc} />;
}
