import { notFound } from "next/navigation";
import { getContext } from "@/lib/contexts";
import { SessionClient } from "./SessionClient";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ contextId: string }>;
}) {
  const { contextId } = await params;

  // Special id: "random" — AI invents the scenario at runtime.
  if (contextId === "random") {
    return <SessionClient mode="random" />;
  }

  const context = getContext(contextId);
  if (!context) notFound();

  return <SessionClient mode="preset" contextId={context.id} />;
}
