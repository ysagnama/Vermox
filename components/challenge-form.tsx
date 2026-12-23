"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const currencies = ["XOF", "XAF", "EUR", "USD", "GBP", "CAD", "CHF", "GHS", "NGN", "MAD"];

export default function ChallengeForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [initialAmount, setInitialAmount] = useState("100");
  const [incrementAmount, setIncrementAmount] = useState("50");
  const [frequency, setFrequency] = useState("daily");
  const [customInterval, setCustomInterval] = useState("1");
  const [customUnit, setCustomUnit] = useState("day");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [totalInstallments, setTotalInstallments] = useState("30");
  const [currency, setCurrency] = useState("XOF");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const amount = Number(initialAmount);
  const increment = Number(incrementAmount);
  const count = Number(totalInstallments);
  const total = count > 0 && amount > 0 && increment >= 0
    ? (count * (2 * amount + (count - 1) * increment)) / 2
    : 0;
  const formatAmount = (value: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!name.trim()) return setError("Donnez un nom à votre challenge.");
    if (!Number.isSafeInteger(amount) || amount <= 0) return setError("Le montant initial doit être un entier supérieur à zéro.");
    if (!Number.isSafeInteger(increment) || increment < 0) return setError("L'augmentation doit être un entier positif ou nul.");
    if (!Number.isInteger(count) || count < 1 || count > 10000) return setError("Choisissez entre 1 et 10 000 échéances.");
    if (frequency === "custom" && (!Number.isInteger(Number(customInterval)) || Number(customInterval) < 1 || Number(customInterval) > 365)) return setError("L'intervalle personnalisé doit être compris entre 1 et 365.");

    setBusy(true);
    const supabase = createClient();
    const { error: rpcError } = await supabase.rpc("create_savings_challenge", {
      p_name: name.trim(),
      p_initial_amount: amount,
      p_increment_amount: increment,
      p_frequency: frequency,
      p_custom_interval: frequency === "custom" ? Number(customInterval) : null,
      p_custom_unit: frequency === "custom" ? customUnit : null,
      p_start_date: startDate,
      p_total_installments: count,
      p_currency: currency,
    });
    setBusy(false);
    if (rpcError) {
      setError(rpcError.message.includes("create_savings_challenge")
        ? "La fonction de création n'est pas encore installée dans Supabase. Suivez d'abord l'étape SQL du guide."
        : `Impossible de créer le challenge : ${rpcError.message}`);
      return;
    }
    router.push("/tableau-de-bord?created=1");
    router.refresh();
  }

  return (
    <section className="form-panel">
      <form className="challenge-form" onSubmit={handleSubmit}>
        <label>Nom du challenge<input value={name} onChange={e => setName(e.target.value)} placeholder="Ex. Mon épargne 2027" maxLength={80} required /></label>
        <div className="form-grid">
          <label>Montant de départ<input type="number" min="1" step="1" value={initialAmount} onChange={e => setInitialAmount(e.target.value)} required /></label>
          <label>Augmentation à chaque échéance<input type="number" min="0" step="1" value={incrementAmount} onChange={e => setIncrementAmount(e.target.value)} required /></label>
        </div>
        <div className="form-grid">
          <label>Fréquence<select value={frequency} onChange={e => setFrequency(e.target.value)}><option value="daily">Quotidienne</option><option value="weekly">Hebdomadaire</option><option value="monthly">Mensuelle</option><option value="custom">Personnalisée</option></select></label>
          <label>Nombre d'échéances<input type="number" min="1" max="10000" step="1" value={totalInstallments} onChange={e => setTotalInstallments(e.target.value)} required /></label>
        </div>
        {frequency === "custom" && <div className="form-grid custom-fields">
          <label>Répéter tous les<input type="number" min="1" max="365" value={customInterval} onChange={e => setCustomInterval(e.target.value)} required /></label>
          <label>Unité<select value={customUnit} onChange={e => setCustomUnit(e.target.value)}><option value="day">Jour(s)</option><option value="week">Semaine(s)</option><option value="month">Mois</option></select></label>
        </div>}
        <div className="form-grid">
          <label>Date de début<input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required /></label>
          <label>Devise<select value={currency} onChange={e => setCurrency(e.target.value)}>{currencies.map(code => <option key={code} value={code}>{code}</option>)}</select></label>
        </div>
        <div className="calculation-preview">
          <div><span>Première échéance</span><strong>{formatAmount(amount)} {currency}</strong></div>
          <div><span>Dernière échéance</span><strong>{formatAmount(amount + Math.max(0, count - 1) * increment)} {currency}</strong></div>
          <div className="total-preview"><span>Objectif total théorique</span><strong>{formatAmount(total)} {currency}</strong></div>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary full" type="submit" disabled={busy}>{busy ? "Création en cours…" : "Créer mon challenge"}</button>
        <p className="form-footnote">Vermox est un outil de suivi déclaratif : il ne détient ni ne transfère votre argent.</p>
      </form>
    </section>
  );
}
