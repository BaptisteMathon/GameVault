import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { IGDBGame } from "@/types/igdb";

interface GameCardProps {
  game: IGDBGame;
}

export function GameCard({ game }: GameCardProps) {
  // IGDB renvoie une URL du type "//images.igdb.com/..." avec une taille "t_thumb"
  // Nous transformons cela en HTTPS et en format "t_cover_big" (plus joli)
  const coverUrl = game.cover?.url 
    ? `https:${game.cover.url.replace("t_thumb", "t_cover_big")}`
    : "/placeholder-cover.jpg"; // On prévoira une image par défaut plus tard si besoin

  return (
    <Link href={`/games/${game.id}`}>
      <Card className="overflow-hidden transition-all hover:scale-105 hover:border-primary/50 cursor-pointer h-full border-muted">
        <div className="relative aspect-[3/4] w-full bg-muted">
          {game.cover?.url ? (
            <Image
              src={coverUrl}
              alt={`Jaquette de ${game.name}`}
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
          <h3 className="font-semibold text-lg line-clamp-1" title={game.name}>
            {game.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {game.first_release_date 
              ? new Date(game.first_release_date * 1000).getFullYear() 
              : "Date inconnue"}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}