import Link from "next/link";
import { Input } from "@/components/ui/input";
import { auth } from "@/auth";
import { LoginButton, LogoutButton } from "./AuthButtons";

export default async function Navbar() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8 mx-auto">
        <div className="flex items-center gap-6">
          <Link className="flex items-center space-x-2" href="/">
            <span className="font-bold text-xl tracking-tight">GameVault</span>
          </Link>
          <nav className="hidden md:flex gap-6">
            <Link 
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary" 
              href="/games"
            >
              Catalogue
            </Link>
            {session && (
              <Link 
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary" 
                href="/libraries"
              >
                Mes Bibliothèques
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* NOUVEAU : Un vrai formulaire qui redirige vers /search avec le paramètre 'q' */}
          <form action="/search" className="hidden md:flex relative w-64">
            <Input 
              name="q" 
              className="h-9 w-full" 
              placeholder="Rechercher un jeu..." 
              type="search"
              required
            />
          </form>
          
          {session ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden md:inline-block">
                {session.user?.name}
              </span>
              <LogoutButton />
            </div>
          ) : (
            <LoginButton />
          )}
        </div>
      </div>
    </header>
  );
}