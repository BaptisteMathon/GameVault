import { fetchIGDB } from "@/lib/igdb";
import { IGDBGame } from "@/types/igdb";
import { GameCard } from "@/components/games/GameCard";
import { redirect } from "next/navigation";

interface SearchPageProps {
  // Dans Next.js, searchParams permet de lire les paramètres d'URL (ex: ?q=...)
  searchParams: Promise<{ q?: string }>;
}

export const metadata = {
  title: "Recherche | GameVault",
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;

  // Si on arrive sur la page sans avoir rien cherché, on redirige vers le catalogue
  if (!q || q.trim() === "") {
    redirect("/games");
  }

  // Requête IGDB spécifique pour la recherche textuelle
  const query = `
    search "${q}";
    fields name, cover.url, first_release_date, platforms.name, genres.name, rating;
    where cover != null;
    limit 24;
  `;

  let games: IGDBGame[] = [];
  let error: string | null = null;

  try {
    games = await fetchIGDB("games", query);
  } catch (e) {
    console.error(e);
    error = "Une erreur est survenue pendant la recherche.";
  }

  return (
    <div className="container py-8 px-4 md:px-8 mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Résultats de recherche</h1>
        <p className="text-muted-foreground mt-2">
          {games.length} résultat{games.length !== 1 ? 's' : ''} pour &quot;<strong>{q}</strong>&quot;
        </p>
      </div>

      {error ? (
        <div className="bg-destructive/15 text-destructive p-4 rounded-md">
          {error}
        </div>
      ) : games.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-xl border-muted">
          <h3 className="text-lg font-semibold">Aucun jeu trouvé</h3>
          <p className="text-muted-foreground mt-1 mb-4">
            Essayez avec des mots-clés différents ou vérifiez l'orthographe.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}