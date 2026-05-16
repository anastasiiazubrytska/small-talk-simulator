import { notFound } from "next/navigation";
import { getPersona } from "@/lib/personas";
import { SessionClient } from "@/app/session/[contextId]/SessionClient";

export default async function PersonaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const persona = getPersona(id);
  if (!persona) notFound();
  return <SessionClient mode="persona" personaId={persona.id} />;
}
