import { redirect } from "next/navigation";

// Le proxy redirige déjà « / » selon la session ; ce repli mène à la connexion.
export default function Racine() {
  redirect("/connexion");
}
