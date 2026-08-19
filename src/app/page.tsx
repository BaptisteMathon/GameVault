import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 text-center py-24">
      <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
        Ta vie de gamer, <br className="hidden md:block" />
        <span className="text-primary">parfaitement organisée.</span>
      </h1>
      <p className="text-lg md:text-xl text-muted-foreground max-w-[600px] mb-8">
        Recherche parmi des milliers de jeux, crée tes bibliothèques sur mesure, note tes jeux et gère ta collection comme un pro, peu importe la plateforme.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Link 
          href="/register" 
          className={cn(buttonVariants({ size: "lg" }))}
        >
          Commencer gratuitement
        </Link>
        <Link 
          href="/games" 
          className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
        >
          Explorer le catalogue
        </Link>
      </div>
    </div>
  );
}