import { notFound } from "next/navigation";
import { getExercise } from "@/lib/exercises";
import { ExerciseClient } from "./ExerciseClient";

export default async function ExercisePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const exercise = getExercise(id);
  if (!exercise) notFound();
  return <ExerciseClient exerciseId={exercise.id} />;
}
