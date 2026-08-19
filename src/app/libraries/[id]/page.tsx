import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { LibraryGameActions } from "@/components/libraries/LibraryGameActions";
import { LibrarySettings } from "@/components/libraries/LibrarySettings";

interface LibraryPageProps {
  params: Promise<{ id: string }>;
}

export default async function LibraryPage({ params }: LibraryPageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  const { id } = await params;

  // Récupération de la bibliothèque affichée
  const library = await prisma.library.findUnique({
    where: { id },
    include: {
      games: {
        include: {
          game: true,
          platform: true,
        },
      },
    },
  });

  if (!library || library.userId !== session.user.id) {
    notFound();
  }

  // Récupération des autres bibliothèques pour l'option "Déplacer"
  const otherLibraries = await prisma.library.findMany({
    where: { 
      userId: session.user.id,
      id: { not: id } // On exclut la bibliothèque actuelle
    },
    select: { id: true, name: true }
  });

  return (
    <div className="container py-8 px-4 md:px-8 mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{library.name}</h1>
          {library.description && (
            <p className="text-muted-foreground mt-2">{library.description}</p>
          )}
        </div>
        
        <LibrarySettings 
          library={{ 
            id: library.id, 
            name: library.name, 
            description: library.description 
          }} 
        />
      </div>

      {library.games.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-xl border-muted">
          <h3 className="text-lg font-semibold">Cette bibliothèque est vide</h3>
          <p className="text-muted-foreground mt-1 mb-4">
            Vous n'avez pas encore ajouté de jeux ici.
          </p>
          <Link href="/games" className="text-primary hover:underline font-medium">
            Parcourir le catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {library.games.map((libGame) => (
            <div key={`${libGame.gameId}-${libGame.platformId}`} className="relative group">
              {/* Le lien principal vers le jeu */}
              <Link href={`/games/${libGame.game.externalId}`}>
                <Card className="overflow-hidden transition-all hover:scale-105 hover:border-primary/50 cursor-pointer h-full border-muted">
                  <div className="relative aspect-[3/4] w-full bg-muted">
                    {libGame.game.coverUrl ? (
                      <Image
                        src={libGame.game.coverUrl}
                        alt={`Jaquette de ${libGame.game.title}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground text-sm p-4 text-center">
                        Image indisponible
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg line-clamp-1" title={libGame.game.title}>
                      {libGame.game.title}
                    </h3>
                    <div className="mt-2 inline-block bg-secondary text-secondary-foreground text-xs font-semibold px-2 py-1 rounded-md">
                      {libGame.platform.name}
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Le bouton d'actions positionné en haut à droite */}
              <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <LibraryGameActions 
                  currentLibraryId={library.id}
                  gameId={libGame.gameId}
                  platformId={libGame.platformId}
                  otherLibraries={otherLibraries}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}