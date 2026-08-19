import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createLibrary } from "@/server/actions/library";

export const metadata = {
  title: "Mes Bibliothèques | GameVault",
};

export default async function LibrariesPage() {
  // Rediriger vers l'accueil si l'utilisateur n'est pas connecté
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  // Récupérer les bibliothèques de l'utilisateur avec le nombre de jeux qu'elles contiennent
  const libraries = await prisma.library.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { games: true },
      },
    },
  });

  return (
    <div className="container py-8 px-4 md:px-8 mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Mes Bibliothèques</h1>
          <p className="text-muted-foreground mt-2">
            Organisez vos jeux vidéo comme vous le souhaitez.
          </p>
        </div>

        {/* Modale de création */}
        <Dialog>
        <DialogTrigger className={buttonVariants()}>
            Créer une bibliothèque
        </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouvelle bibliothèque</DialogTitle>
              <DialogDescription>
                Donnez un nom à votre collection (ex: "Jeux terminés", "RPG à faire", etc.)
              </DialogDescription>
            </DialogHeader>
            <form action={createLibrary} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de la bibliothèque *</Label>
                <Input id="name" name="name" required placeholder="Mes jeux favoris" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (optionnel)</Label>
                <Textarea 
                  id="description" 
                  name="description" 
                  placeholder="Les jeux que je veux absolument faire cette année..." 
                />
              </div>
              <Button type="submit" className="w-full">Enregistrer</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Grille des bibliothèques */}
      {libraries.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-xl border-muted">
          <h3 className="text-lg font-semibold">Aucune bibliothèque</h3>
          <p className="text-muted-foreground mt-1 mb-4">
            Vous n'avez pas encore créé de bibliothèque pour classer vos jeux.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {libraries.map((library) => (
            <Link key={library.id} href={`/libraries/${library.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardHeader>
                  <CardTitle>{library.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {library.description || "Aucune description"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-medium text-muted-foreground bg-secondary/50 inline-block px-3 py-1 rounded-full">
                    {library._count.games} jeu{library._count.games !== 1 ? 'x' : ''}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}