# Vermox — projet de démarrage

Application de suivi déclaratif d'épargne progressive.

## Prérequis
- Node.js 20.9 ou supérieur
- Un projet Supabase avec le schéma initial Vermox déjà créé

## Configuration locale
1. Installer Node.js depuis https://nodejs.org/
2. Copier `.env.example` vers `.env.local`.
3. Remplacer les deux valeurs par le Project URL et la Publishable key de Supabase.
4. Dans un terminal, à la racine du projet, exécuter `npm install`, puis `npm run dev`.
5. Ouvrir http://localhost:3000.

Ne jamais ajouter de clé `service_role` ou de clé secrète dans une variable `NEXT_PUBLIC_`.

## Pages présentes
- `/` : accueil
- `/inscription` : inscription Supabase Auth
- `/connexion` : connexion
- `/tableau-de-bord` : espace protégé de démarrage

Le projet est une première fondation technique. La création des challenges, le calcul des échéances, les allocations atomiques et les fonctions financières sécurisées restent à développer et tester avant toute utilisation réelle.
