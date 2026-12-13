# Tablée

Jeux et débats entre amis : une personne lit la carte à voix haute, tout le monde réagit à l'oral.

**Démo :** https://tablee-hortensedpr.vercel.app · contenu destiné aux adultes (18+ par défaut, mode soft disponible)

## Ce que fait l'appli
- Plus de 800 cartes réparties en 12 catégories : « C'est un 10 mais… », Tu préfères, Qui pourrait le plus…, red/green flags, débats absurdes, opinions impopulaires, Je n'ai jamais, questions deep, défis.
- Idées de jeux à boire avec leurs règles.
- **Génération par IA** (`api/generate.js`) : l'appli apprend des cartes aimées ou rejetées et en écrit de nouvelles dans le même style, via Vercel AI Gateway. Les règles du prompt excluent les mineurs, le non-consentement, la drogue, la violence et la haine.
- Appli web installable (PWA, fonctionne hors ligne grâce au service worker).

## Technique
HTML/CSS/JavaScript sans framework (`index.html`, `data.js`) et une fonction serveur Node sur Vercel.
Variables d'environnement facultatives : `AI_GATEWAY_MODEL`, `AI_GATEWAY_API_KEY` (sur Vercel, le jeton OIDC suffit).

---
*Party card game (one reader, the group debates out loud) with AI-generated cards that learn from likes and dislikes. Vanilla JS PWA + one Vercel serverless function.*
