import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: challenges } = await supabase
    .from("challenges")
    .select("id,name,status,currency,initial_amount,increment_amount,total_installments")
    .order("created_at", { ascending: false });

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <Link className="brand" href="/">VERMOX<span>.</span></Link>
        <form action="/auth/signout" method="post"><button className="text-button">Déconnexion</button></form>
      </header>
      <section className="dashboard-intro">
        <div className="eyebrow">ESPACE PERSONNEL</div>
        <h1>Votre progression commence ici.</h1>
        <p>Connecté en tant que {user.email}</p>
      </section>
      <section className="empty-state">
        <div className="feature-icon large">＋</div>
        <h2>Votre espace est prêt</h2>
        <p>La création et le suivi des challenges seront ajoutés dans la prochaine étape de développement.</p>
        <p className="muted">Challenges enregistrés : {challenges?.length ?? 0}</p>
      </section>
    </main>
  );
}
