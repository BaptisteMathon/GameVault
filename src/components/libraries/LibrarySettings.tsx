"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button"; // Ajout de buttonVariants
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Settings, Trash } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { updateLibrary, deleteLibrary } from "@/server/actions/library";

interface LibrarySettingsProps {
  library: {
    id: string;
    name: string;
    description: string | null;
  };
}

export function LibrarySettings({ library }: LibrarySettingsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpdate(formData: FormData) {
    setIsUpdating(true);
    setError(null);
    try {
      await updateLibrary(formData);
      setIsOpen(false);
    } catch (e: any) {
      setError(e.message || "Erreur lors de la mise à jour");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDelete(formData: FormData) {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette bibliothèque ? Cette action est irréversible.")) {
      return;
    }
    setIsDeleting(true);
    setError(null);
    try {
      await deleteLibrary(formData);
      // La redirection est gérée par le serveur, pas besoin de fermer la modale
    } catch (e: any) {
      setError(e.message || "Erreur lors de la suppression");
      setIsDeleting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {/* CORRECTION : On retire asChild et on applique buttonVariants directement */}
      <DialogTrigger className={buttonVariants({ variant: "outline", size: "sm" })}>
        <Settings className="h-4 w-4 mr-2" />
        Paramètres
      </DialogTrigger>
      
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Paramètres de la bibliothèque</DialogTitle>
          <DialogDescription>
            Modifiez les informations de votre collection ou supprimez-la.
          </DialogDescription>
        </DialogHeader>

        {error && <p className="text-sm text-destructive font-medium">{error}</p>}

        <form action={handleUpdate} className="space-y-4 mt-4">
          <input type="hidden" name="libraryId" value={library.id} />
          
          <div className="space-y-2">
            <Label htmlFor="name">Nom</Label>
            <Input id="name" name="name" defaultValue={library.name} required />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description (optionnelle)</Label>
            <Textarea 
              id="description" 
              name="description" 
              defaultValue={library.description || ""} 
            />
          </div>

          <Button type="submit" className="w-full" disabled={isUpdating || isDeleting}>
            {isUpdating ? "Enregistrement..." : "Enregistrer les modifications"}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t">
          <form action={handleDelete}>
            <input type="hidden" name="libraryId" value={library.id} />
            <Button 
              type="submit" 
              variant="destructive" 
              className="w-full" 
              disabled={isUpdating || isDeleting}
            >
              <Trash className="h-4 w-4 mr-2" />
              {isDeleting ? "Suppression en cours..." : "Supprimer la bibliothèque"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}