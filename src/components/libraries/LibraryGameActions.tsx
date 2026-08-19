"use client";

import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Trash, FolderInput } from "lucide-react";
import { removeGameFromLibrary, moveGameToLibrary } from "@/server/actions/libraryGame";

interface LibraryGameActionsProps {
  currentLibraryId: string;
  gameId: string;
  platformId: string;
  otherLibraries: { id: string; name: string }[];
}

export function LibraryGameActions({ currentLibraryId, gameId, platformId, otherLibraries }: LibraryGameActionsProps) {
  return (
    <DropdownMenu>
      {/* CORRECTION : On retire asChild et <Button>, on applique les styles directement */}
      <DropdownMenuTrigger 
        className={buttonVariants({ 
          variant: "secondary", 
          size: "icon", 
          className: "h-8 w-8 rounded-full shadow-sm bg-background/90 hover:bg-background" 
        })}
      >
        <MoreVertical className="h-4 w-4" />
        <span className="sr-only">Ouvrir le menu</span>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-48">
        {/* Option : Déplacer */}
        {otherLibraries.length > 0 && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <FolderInput className="mr-2 h-4 w-4" />
              <span>Déplacer vers...</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                {otherLibraries.map((lib) => (
                  <form action={moveGameToLibrary} key={lib.id}>
                    <input type="hidden" name="currentLibraryId" value={currentLibraryId} />
                    <input type="hidden" name="newLibraryId" value={lib.id} />
                    <input type="hidden" name="gameId" value={gameId} />
                    <input type="hidden" name="platformId" value={platformId} />
                    <button type="submit" className="w-full">
                      <DropdownMenuItem className="cursor-pointer">
                        {lib.name}
                      </DropdownMenuItem>
                    </button>
                  </form>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        )}

        {/* Option : Supprimer */}
        <form action={removeGameFromLibrary}>
          <input type="hidden" name="libraryId" value={currentLibraryId} />
          <input type="hidden" name="gameId" value={gameId} />
          <input type="hidden" name="platformId" value={platformId} />
          <button type="submit" className="w-full">
            <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer">
              <Trash className="mr-2 h-4 w-4" />
              <span>Retirer du dossier</span>
            </DropdownMenuItem>
          </button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}