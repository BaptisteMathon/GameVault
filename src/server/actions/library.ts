"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createLibrary(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Vous devez être connecté.");

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  if (!name || name.trim() === "") throw new Error("Le nom est requis.");

  await prisma.library.create({
    data: {
      name: name.trim(),
      description: description.trim() || null,
      userId: session.user.id,
    },
  });

  revalidatePath("/libraries");
}

export async function updateLibrary(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Vous devez être connecté.");

  const libraryId = formData.get("libraryId") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;

  if (!name || name.trim() === "") throw new Error("Le nom est requis.");

  const library = await prisma.library.findUnique({ where: { id: libraryId } });
  if (library?.userId !== session.user.id) throw new Error("Non autorisé");

  await prisma.library.update({
    where: { id: libraryId },
    data: {
      name: name.trim(),
      description: description.trim() || null,
    },
  });

  revalidatePath(`/libraries/${libraryId}`);
  revalidatePath("/libraries");
}

export async function deleteLibrary(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Vous devez être connecté.");

  const libraryId = formData.get("libraryId") as string;

  const library = await prisma.library.findUnique({ where: { id: libraryId } });
  if (library?.userId !== session.user.id) throw new Error("Non autorisé");

  // La suppression de la bibliothèque supprimera automatiquement 
  // les relations avec les jeux grâce à la configuration de la base de données
  await prisma.library.delete({
    where: { id: libraryId },
  });

  revalidatePath("/libraries");
  redirect("/libraries");
}