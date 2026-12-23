import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  let signedIn = false;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  } catch {
    // La page d'accueil reste consultable avant la configuration des variables.
  }

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="brand" href="/">VERMOX<span>.</span></Link>
        <nav><Link href="/connexion">Connexion</Link><Link className="nav-cta" href="/inscription">Créer un compte</Link></nav>
      </header>
      <section className="hero">
        <div className="eyebrow">VOTRE ÉPARGNE, À VOTRE RYTHME</div>
        <h1>Chaque petit pas<br /><em>construit votre objectif.</em></h1>
        <p>Créez un challenge d'épargne progressive, suivez vos versements et visualisez vos progrès en toute simplicité.</p>
        <div className="actions">
          <Link className="primary" href={signedIn ? "/tableau-de-bord" : "/inscription"}>{signedIn ? "Ouvrir mon tableau de bord" : "Commencer gratuitement"}</Link>
          <Link className="secondary" href="/connexion">J'ai déjà un compte</Link>
        </div>
        <div className="hero-note"><span className="dot" /> Gratuit · Suivi déclaratif · Aucune gestion de votre argent</div>
      </section>
      <section className="features">
        <article><div className="feature-icon">↗</div><h2>Progressez étape par étape</h2><p>Définissez un montant de départ et une progression adaptée à votre rythme.</p></article>
        <article><div className="feature-icon">▦</div><h2>Gardez le contrôle</h2><p>Consultez vos échéances, vos versements et les montants restant à épargner.</p></article>
        <article><div className="feature-icon">◷</div><h2>Restez régulier</h2><p>Visualisez vos avances et vos retards pour garder le cap vers votre objectif.</p></article>
      </section>
      <footer>© {new Date().getFullYear()} Vermox. Un outil de suivi, pas un portefeuille.</footer>
    </main>
  );
}
