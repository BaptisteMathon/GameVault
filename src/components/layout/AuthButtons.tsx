"use client";

import { signIn, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function LoginButton() {
  return (
    <Button 
      size="sm" 
      onClick={() => signIn("github", { callbackUrl: "/" })}
    >
      Connexion (GitHub)
    </Button>
  );
}

export function LogoutButton() {
  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      Déconnexion
    </Button>
  );
}