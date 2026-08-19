"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function addGameToLibrary(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Vous devez être connecté.");
  }

  const libraryId = formData.get("libraryId") as string;
  const platformName = formData.get("platformName") as string;
  const gameExternalId = parseInt(formData.get("gameExternalId") as string);
  const gameTitle = formData.get("gameTitle") as string;
  const gameCoverUrl = formData.get("gameCoverUrl") as string;

  if (!libraryId || !platformName || !gameExternalId) {
    throw new Error("Veuillez remplir tous les champs.");
  }

  // 1. Gérer la plateforme : on la cherche via son "slug" (ex: "ps5"). 
  // Si elle n'existe pas encore dans notre base, on la crée automatiquement.
  const platformSlug = platformName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const platform = await prisma.platform.upsert({
    where: { slug: platformSlug },
    update: {},
    create: { name: platformName, slug: platformSlug },
  });

  // 2. Gérer le jeu : on l'enregistre dans notre propre base (cache) 
  // pour ne plus dépendre de l'API externe lors de l'affichage de la bibliothèque.
  const game = await prisma.game.upsert({
    where: { externalId: gameExternalId },
    update: {}, // Si le jeu existe déjà chez nous, on ne fait rien
    create: { 
      externalId: gameExternalId, 
      title: gameTitle, 
      coverUrl: gameCoverUrl 
    },
  });

  // 3. Créer la relation entre la Bibliothèque, le Jeu, et la Plateforme
  try {
    await prisma.libraryGame.create({
      data: {
        libraryId,
        gameId: game.id,
        platformId: platform.id,
      },
    });
  } catch (error: any) {
    // P2002 est le code d'erreur Prisma quand on enfreint une règle d'unicité (@@unique)
    if (error.code === 'P2002') {
      throw new Error("Ce jeu est déjà dans cette bibliothèque sur cette plateforme.");
    }
    throw error;
  }

  revalidatePath(`/libraries/${libraryId}`);
}

export async function removeGameFromLibrary(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Vous devez être connecté.");
  
    const libraryId = formData.get("libraryId") as string;
    const gameId = formData.get("gameId") as string;
    const platformId = formData.get("platformId") as string;
  
    // Sécurité : Vérifier que la bibliothèque appartient bien à l'utilisateur
    const library = await prisma.library.findUnique({ where: { id: libraryId } });
    if (library?.userId !== session.user.id) throw new Error("Non autorisé");
  
    // Suppression de la relation
    await prisma.libraryGame.deleteMany({
      where: { libraryId, gameId, platformId },
    });
  
    revalidatePath(`/libraries/${libraryId}`);
  }
  
  export async function moveGameToLibrary(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Vous devez être connecté.");
  
    const currentLibraryId = formData.get("currentLibraryId") as string;
    const newLibraryId = formData.get("newLibraryId") as string;
    const gameId = formData.get("gameId") as string;
    const platformId = formData.get("platformId") as string;
  
    // Sécurité : Vérifier que les DEUX bibliothèques appartiennent à l'utilisateur
    const libraries = await prisma.library.findMany({
      where: { id: { in: [currentLibraryId, newLibraryId] } },
    });
    if (libraries.length !== 2 || libraries.some(l => l.userId !== session.user.id)) {
      throw new Error("Non autorisé");
    }
  
    try {
      // Déplacement : on met à jour l'ID de la bibliothèque
      await prisma.libraryGame.updateMany({
        where: { libraryId: currentLibraryId, gameId, platformId },
        data: { libraryId: newLibraryId },
      });
    } catch (error) {
      throw new Error("Le jeu est peut-être déjà présent dans la bibliothèque de destination.");
    }
  
    revalidatePath(`/libraries/${currentLibraryId}`);
    revalidatePath(`/libraries/${newLibraryId}`);
  }