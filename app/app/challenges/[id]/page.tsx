import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function money(value: number, currency: string) {
  return (
    new Intl.NumberFormat("fr-FR", {
      maximumFractionDigits: 0,
    }).format(value) +
    " " +
    currency
  );
}

export default async function ChallengeDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion");

  const { data: challenge, error } = await supabase
    .from("challenges")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !challenge) notFound();

  const { data: schedules } = await supabase
    .from("schedules")
    .select("id, installment_number, due_date, expected_amount")
    .eq("challenge_id", id)
    .order("installment_number", { ascending: true });

  const total = Number(challenge.total_installments) *
    (2 * Number(challenge.initial_amount) +
      (Number(challenge.total_installments) - 1) *
        Number(challenge.increment_amount)) / 2;

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <Link className="brand" href="/">
          VERMOX<span>.</span>
        </Link>

        <Link className="text-button" href="/tableau-de-bord">
          Retour au tableau de bord
        </Link>
      </header>

      <section className="dashboard-intro">
        <div className="eyebrow">DÉTAIL DU CHALLENGE</div>
        <h1>{challenge.name}</h1>
        <p>
          {challenge.frequency === "weekly"
            ? "Hebdomadaire"
            : challenge.frequency === "daily"
              ? "Quotidien"
              : challenge.frequency === "monthly"
                ? "Mensuel"
                : "Personnalisé"}
        </p>
      </section>

      {error && (
        <p className="form-error">
          Impossible de charger le challenge.
        </p>
      )}

      <section className="challenge-list">
        <div className="challenge-grid">
          <article className="challenge-card">
            <span className="muted">Montant de départ</span>
            <h2>{money(Number(challenge.initial_amount), challenge.currency)}</h2>
          </article>

          <article className="challenge-card">
            <span className="muted">Augmentation</span>
            <h2>{money(Number(challenge.increment_amount), challenge.currency)}</h2>
          </article>

          <article className="challenge-card">
            <span className="muted">Objectif total</span>
            <h2>{money(total, challenge.currency)}</h2>
          </article>
        </div>
      </section>

      <section className="challenge-list">
        <div className="section-heading">
          <h2>Mes échéances</h2>
          <span>{schedules?.length ?? 0} échéance(s)</span>
        </div>

        <div className="form-panel">
          {schedules && schedules.length > 0 ? (
            <div>
              {schedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="challenge-metrics"
                  style={{
                    padding: "16px 0",
                    borderBottom: "1px solid #e5e7eb",
                  }}
                >
                  <div>
                    <span>Échéance {schedule.installment_number}</span>
                    <strong>
                      {money(Number(schedule.expected_amount), challenge.currency)}
                    </strong>
                  </div>

                  <div>
                    <span>Date prévue</span>
                    <strong>
                      {new Date(schedule.due_date + "T00:00:00").toLocaleDateString("fr-FR")}
                    </strong>
                  </div>

                  <div>
                    <span>État</span>
                    <strong>À suivre</strong>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>Aucune échéance trouvée pour ce challenge.</p>
          )}
        </div>
      </section>
    </main>
  );
}
