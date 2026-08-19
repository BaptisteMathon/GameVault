"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { addGameToLibrary } from "@/server/actions/libraryGame";
import { IGDBGame } from "@/types/igdb";

interface AddGameButtonProps {
  game: IGDBGame;
  coverUrl: string;
  libraries: { id: string; name: string }[];
}

const POPULAR_PLATFORMS = [
  "PC", "Steam", "Epic Games", "PlayStation 5", "PlayStation 4", 
  "Xbox Series X/S", "Xbox One", "Nintendo Switch"
];

export function AddGameButton({ game, coverUrl, libraries }: AddGameButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // NOUVEAU : On gère manuellement ce qui est sélectionné
  const [selectedLibraryId, setSelectedLibraryId] = useState<string>("");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("");

  // NOUVEAU : On récupère le nom de la bibliothèque sélectionnée pour forcer l'affichage
  const selectedLibraryName = libraries.find(lib => lib.id === selectedLibraryId)?.name || "";

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);
    try {
      await addGameToLibrary(formData);
      setIsOpen(false);
      // On réinitialise les champs après un succès
      setSelectedLibraryId("");
      setSelectedPlatform("");
    } catch (e: any) {
      setError(e.message || "Une erreur est survenue");
    } finally {
      setIsLoading(false);
    }
  }

  if (libraries.length === 0) {
    return (
      <Button disabled className="w-full" title="Créez d'abord une bibliothèque !">
        Aucune bibliothèque disponible
      </Button>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className={buttonVariants({ size: "lg", className: "w-full font-semibold" })}>
        Ajouter à une bibliothèque
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajouter {game.name}</DialogTitle>
          <DialogDescription>
            Choisissez la bibliothèque et la plateforme sur laquelle vous possédez ce jeu.
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-6 mt-4">
          {/* 
            NOUVEAU : Les champs cachés assurent que la Server Action 
            reçoit les bonnes données même si on a supprimé l'attribut "name" des Select 
          */}
          <input type="hidden" name="gameExternalId" value={game.id} />
          <input type="hidden" name="gameTitle" value={game.name} />
          <input type="hidden" name="gameCoverUrl" value={coverUrl} />
          <input type="hidden" name="libraryId" value={selectedLibraryId} required />
          <input type="hidden" name="platformName" value={selectedPlatform} required />

          <div className="space-y-2">
            <Label>Bibliothèque *</Label>
            <Select 
              value={selectedLibraryId} 
              onValueChange={setSelectedLibraryId} 
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Choisir une bibliothèque...">
                  {/* On force l'affichage du nom ici pour contrer le bug ! */}
                  {selectedLibraryName || "Choisir une bibliothèque..."}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {libraries.map((lib) => (
                  <SelectItem key={lib.id} value={lib.id}>
                    {lib.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Plateforme / Store *</Label>
            <Select 
              value={selectedPlatform} 
              onValueChange={setSelectedPlatform} 
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Ex: PC, PlayStation 5, Steam...">
                  {selectedPlatform || "Ex: PC, PlayStation 5, Steam..."}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {POPULAR_PLATFORMS.map((platform) => (
                  <SelectItem key={platform} value={platform}>
                    {platform}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && <p className="text-sm text-destructive font-medium">{error}</p>}

          <Button type="submit" className="w-full" disabled={isLoading || !selectedLibraryId || !selectedPlatform}>
            {isLoading ? "Ajout en cours..." : "Confirmer l'ajout"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}