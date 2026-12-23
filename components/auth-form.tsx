"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
        setMessage("Inscription envoyée. Vérifiez votre boîte e-mail pour confirmer votre compte.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "/tableau-de-bord";
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link className="brand auth-brand" href="/">VERMOX<span>.</span></Link>
      <section className="auth-card">
        <div className="eyebrow">BIENVENUE SUR VERMOX</div>
        <h1>{mode === "register" ? "Créer votre compte" : "Heureux de vous revoir"}</h1>
        <p>{mode === "register" ? "Votre prochain objectif commence ici." : "Connectez-vous pour retrouver votre épargne."}</p>
        <form onSubmit={submit}>
          {mode === "register" && <label>Nom complet<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" required /></label>}
          <label>Adresse e-mail<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required /></label>
          <label>Mot de passe<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={8} required /></label>
          <button className="primary full" disabled={busy}>{busy ? "Veuillez patienter…" : mode === "register" ? "Créer mon compte" : "Se connecter"}</button>
        </form>
        {message && <div className="notice" role="status">{message}</div>}
        <div className="auth-switch">{mode === "register" ? <>Déjà inscrit ? <Link href="/connexion">Se connecter</Link></> : <>Pas encore de compte ? <Link href="/inscription">Créer un compte</Link></>}</div>
        <Link className="back-link" href="/">← Retour à l'accueil</Link>
      </section>
    </main>
  );
}
