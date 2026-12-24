import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ChallengeForm from "@/components/challenge-form";

export default async function NewChallengePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <a className="brand" href="/">VERMOX<span>.</span></a>
        <a className="text-button" href="/tableau-de-bord">Retour au tableau de bord</a>
      </header>
      <section className="dashboard-intro">
        <div className="eyebrow">NOUVEAU PROJET D'ÉPARGNE</div>
        <h1>Créer un challenge</h1>
        <p>Définissez votre montant de départ, votre progression et vos échéances.</p>
      </section>
      <ChallengeForm />
    </main>
  );
}
