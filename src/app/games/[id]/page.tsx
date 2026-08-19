import { fetchIGDB } from "@/lib/igdb";
import { IGDBGame } from "@/types/igdb";
import Image from "next/image";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { AddGameButton } from "@/components/games/AddGameButton";

interface GameDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  const { id } = await params;

  // 1. Récupération des détails du jeu via IGDB
  const query = `
    fields name, cover.url, summary, first_release_date, platforms.name, genres.name, rating, involved_companies.developer, involved_companies.company.name;
    where id = ${id};
  `;

  let games: IGDBGame[] = [];
  try {
    games = await fetchIGDB("games", query);
  } catch (e) {
    console.error(e);
    return <div className="container py-8 text-destructive">Erreur de chargement.</div>;
  }

  if (!games || games.length === 0) notFound();
  
  const game = games[0];
  const coverUrl = game.cover?.url ? `https:${game.cover.url.replace("t_thumb", "t_1080p")}` : "/placeholder-cover.jpg";
  const developer = game.involved_companies?.find(company => company.developer)?.company.name;

  // 2. NOUVEAU : Récupérer les bibliothèques de l'utilisateur connecté
  const session = await auth();
  let userLibraries: { id: string; name: string }[] = [];
  
  if (session?.user?.id) {
    userLibraries = await prisma.library.findMany({
      where: { userId: session.user.id },
      select: { id: true, name: true },
      orderBy: { createdAt: "desc" }
    });
  }

  return (
    <div className="container mx-auto py-8 px-4 md:px-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Colonne de gauche : Jaquette */}
        <div className="w-full md:w-1/3 lg:w-1/4 shrink-0">
          <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden border shadow-lg">
            {game.cover?.url ? (
              <Image src={coverUrl} alt={game.name} fill className="object-cover" priority sizes="(max-width: 768px) 100vw, 33vw" />
            ) : (
              <div className="flex items-center justify-center h-full bg-muted text-muted-foreground">Aucune image</div>
            )}
          </div>
          
          <div className="mt-6">
            {/* Si l'utilisateur est connecté, on affiche notre vrai bouton interactif */}
            {session ? (
              <AddGameButton game={game} coverUrl={coverUrl} libraries={userLibraries} />
            ) : (
              <div className="text-sm text-center text-muted-foreground p-4 bg-muted rounded-md border">
                Connectez-vous pour ajouter ce jeu à votre bibliothèque.
              </div>
            )}
          </div>
        </div>

        {/* Colonne de droite : Informations (inchangée) */}
        <div className="w-full md:w-2/3 lg:w-3/4 flex flex-col gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">{game.name}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {developer && <span>Développeur : <strong className="text-foreground">{developer}</strong></span>}
              {game.first_release_date && <span>Sortie : <strong className="text-foreground">{new Date(game.first_release_date * 1000).toLocaleDateString('fr-FR')}</strong></span>}
            </div>
          </div>
          {game.genres && (
            <div className="flex flex-wrap gap-2">
              {game.genres.map(genre => <span key={genre.id} className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-medium">{genre.name}</span>)}
            </div>
          )}
          <div>
            <h2 className="text-xl font-semibold mb-2">À propos</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{game.summary || "Aucune description disponible."}</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2">Plateformes</h2>
            <div className="flex flex-wrap gap-2">
              {game.platforms?.map(platform => <span key={platform.id} className="border border-muted-foreground/30 px-3 py-1 rounded-md text-sm">{platform.name}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}