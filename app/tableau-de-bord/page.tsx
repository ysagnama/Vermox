```tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function money(value: number, currency: string) {
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(value);

  return formatted + " " + currency;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion");

  const params = await searchParams;

  const { data: challenges, error } = await supabase
    .from("challenges")
    .select(
      "id,name,status,currency,initial_amount,increment_amount,total_installments,frequency,start_date"
    )
    .order("created_at", { ascending: false });

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <Link className="brand" href="/">
          VERMOX<span>.</span>
        </Link>

        <form action="/auth/signout" method="post">
          <button className="text-button">Déconnexion</button>
        </form>
      </header>

      <section className="dashboard-intro dashboard-heading-row">
        <div>
          <div className="eyebrow">ESPACE PERSONNEL</div>
          <h1>Votre progression commence ici.</h1>
          <p>Connecté en tant que {user.email}</p>
        </div>

        <Link className="primary create-link" href="/challenges/nouveau">
          ＋ Nouveau challenge
        </Link>
      </section>

      {params.created === "1" && (
        <p className="success-notice">
          Votre challenge a été créé avec succès.
        </p>
      )}

      {error && (
        <p className="form-error">
          Impossible de charger les challenges : {error.message}
        </p>
      )}

      {challenges && challenges.length > 0 ? (
        <section className="challenge-list">
          <div className="section-heading">
            <h2>Mes challenges</h2>
            <span>{challenges.length} enregistré(s)</span>
          </div>

          <div className="challenge-grid">
            {challenges.map((challenge) => {
              const count = Number(challenge.total_installments);
              const initial = Number(challenge.initial_amount);
              const increment = Number(challenge.increment_amount);

              const total =
                (count * (2 * initial + (count - 1) * increment)) / 2;

              const last = initial + (count - 1) * increment;

              return (
                <Link
                  href={"/challenges/" + challenge.id}
                  className="challenge-card"
                  key={challenge.id}
                >
                  <div className="challenge-card-top">
                    <span className="status-pill">
                      {challenge.status === "active"
                        ? "En cours"
                        : challenge.status}
                    </span>

                    <span className="muted">
                      {challenge.frequency === "daily"
                        ? "Quotidien"
                        : challenge.frequency === "weekly"
                          ? "Hebdomadaire"
                          : challenge.frequency === "monthly"
                            ? "Mensuel"
                            : "Personnalisé"}
                    </span>
                  </div>

                  <h2>{challenge.name}</h2>

                  <div className="challenge-metrics">
                    <div>
                      <span>Échéances</span>
                      <strong>{count}</strong>
                    </div>

                    <div>
                      <span>Dernière échéance</span>
                      <strong>{money(last, challenge.currency)}</strong>
                    </div>
                  </div>

                  <div className="challenge-total">
                    <span>Objectif total théorique</span>
                    <strong>{money(total, challenge.currency)}</strong>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="empty-state">
          <div className="feature-icon large">＋</div>
          <h2>Aucun challenge pour le moment</h2>
          <p>
            Créez votre premier challenge et Vermox calculera automatiquement
            toutes vos échéances.
          </p>

          <Link className="primary" href="/challenges/nouveau">
            Créer mon premier challenge
          </Link>
        </section>
      )}
    </main>
  );
}
```
