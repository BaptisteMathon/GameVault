import { fetchIGDB } from "@/lib/igdb";
import { IGDBGame } from "@/types/igdb";
import { GameCard } from "@/components/games/GameCard";

export const metadata = {
  title: "Catalogue des jeux | GameVault",
};

export default async function GamesPage() {
  // Requête "Apicalypse" pour IGDB
  // On demande les champs : id, name, cover, date de sortie, plateformes
  // On filtre pour n'avoir que des jeux avec une jaquette, sortis après 2010, classés par popularité
  const query = `
    fields name, cover.url, first_release_date, platforms.name, genres.name, rating;
    where cover != null & first_release_date > 1262304000;
    sort total_rating_count desc;
    limit 50;
  `;

  let games: IGDBGame[] = [];
  let error: string | null = null;

  try {
    games = await fetchIGDB("games", query);
  } catch (e) {
    console.error(e);
    error = "Impossible de charger le catalogue. Veuillez vérifier vos clés API IGDB.";
  }

  return (
    <div className="container py-8 px-4 md:px-8 mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Catalogue de Jeux</h1>
        <p className="text-muted-foreground mt-2">
          Découvrez les jeux les plus populaires et ajoutez-les à vos bibliothèques.
        </p>
      </div>

      {error ? (
        <div className="bg-destructive/15 text-destructive p-4 rounded-md">
          {error}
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