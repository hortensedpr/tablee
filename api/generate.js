// Génère de nouvelles cartes Tablée à partir des cartes aimées / rejetées.
// Appelle Vercel AI Gateway avec le jeton OIDC fourni automatiquement aux déploiements Vercel.
const MODEL = process.env.AI_GATEWAY_MODEL || "mistral/mistral-large-3";
const CATS = {
  dix: "« C'est un N mais… » : donne n (note de 1 à 10, surtout 10) et text = la suite seulement, sans « C'est un 10 mais » (ex. : « il dit « ma reine » à sa mère »)",
  tp: "« Tu préfères… » : text = « option A | option B »",
  qui: "« Qui pourrait le plus… » : text = la suite seulement (ex. : « rater son propre mariage »)",
  flag: "Red, green ou beige flag : text commence par « Il/elle »",
  deb: "Débat absurde : une affirmation courte à défendre ou attaquer",
  imp: "Opinion impopulaire : une affirmation courte et clivante",
  jam: "« Je n'ai jamais… » : text = la suite seulement (ex. : « liké une photo de 2015 par erreur »)",
  hot: "Sur la sellette : une question ou un ordre gênant adressé à une personne",
  aov: "Action hot : une action osée à faire tout de suite dans la soirée",
  deep: "Question deep pour la fin de soirée"
};

const clean = (a, max) => (Array.isArray(a) ? a : []).slice(-max)
  .filter(x => x && CATS[x.cat] && typeof x.text === "string")
  .map(x => ({ cat: x.cat, n: x.n, text: x.text.slice(0, 200) }));

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST uniquement" });
  if (req.headers["x-tablee"] !== "1") return res.status(403).json({ error: "Interdit" });
  const token = req.headers["x-vercel-oidc-token"] || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
  if (!token) return res.status(500).json({ error: "IA non configurée" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  const adult = body.adult !== false;
  const likes = clean(body.likes, 30), dislikes = clean(body.dislikes, 20);
  const wanted = (Array.isArray(body.cats) ? body.cats : []).filter(c => CATS[c]).slice(0, 6);
  const cats = (wanted.length ? wanted : Object.keys(CATS)).filter(c => adult || (c !== "aov"));

  const system = `Tu écris des cartes pour Tablée, un jeu de soirée entre amis de 20-30 ans en France : une personne lit la carte à voix haute et le groupe réagit.
Style : une seule ligne, courte, punchy, très drôle, spécifique et reconnaissable (apps de rencontre, Vinted, Lydia, vocaux, stories, ex, colocs, boulot, Paris...). Mélange court et sec, gênant et piquant, absurde total, et dilemmes cash.
${adult ? "Mode 18+ : ose. Sexe, drague, body count, ex, fantasmes, gênance de couple sont bienvenus, avec des allusions directes et assumées, mais sans description pornographique détaillée." : "Mode soft : aucun contenu sexuel."}
Interdits absolus : tout ce qui concerne des mineurs, le non-consentement ou la contrainte, la drogue, la violence, la haine envers un groupe, les vraies personnes privées. Les actions physiques proposent toujours de demander l'accord de l'autre.
Imite le style et l'humour des cartes AIMÉES, évite tout ce qui ressemble aux cartes REJETÉES, et ne répète jamais une carte existante.
Formats par catégorie :
${cats.map(c => `- ${c} : ${CATS[c]}`).join("\n")}
Réponds uniquement en JSON : {"cards":[{"cat":"...","n":10,"text":"..."}]} avec 14 cartes réparties sur les catégories demandées, en privilégiant celles des cartes aimées.`;

  const user = `Cartes AIMÉES :\n${likes.map(l => `- [${l.cat}] ${l.cat === "dix" ? `C'est un ${l.n || 10} mais ` : ""}${l.text}`).join("\n") || "(aucune pour l'instant)"}\n\nCartes REJETÉES :\n${dislikes.map(l => `- [${l.cat}] ${l.text}`).join("\n") || "(aucune)"}`;

  try {
    const r = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        response_format: { type: "json_object" },
        temperature: 1,
        max_tokens: 9000
      })
    });
    if (!r.ok) {
      const t = await r.text();
      return res.status(502).json({ error: "IA indisponible", status: r.status, detail: t.slice(0, 300) });
    }
    const data = await r.json();
    const msg = (data.choices && data.choices[0] && data.choices[0].message) || {};
    const raw = Array.isArray(msg.content) ? msg.content.map(p => (p && (p.text || p.content)) || "").join("") : String(msg.content || "");
    let out = {};
    const txt = raw.replace(/```(?:json)?/g, "");
    const a = txt.indexOf("{"), b = txt.lastIndexOf("}"), c = txt.indexOf("["), d = txt.lastIndexOf("]");
    try { out = JSON.parse(txt.slice(a, b + 1)); } catch { try { out = { cards: JSON.parse(txt.slice(c, d + 1)) }; } catch { out = {}; } }
    const list = Array.isArray(out) ? out : (out.cards || out.cartes || Object.values(out).find(Array.isArray) || []);
    const cards = list
      .filter(c => c && CATS[c.cat] && cats.includes(c.cat) && typeof c.text === "string" && c.text.trim().length > 3)
      .slice(0, 16)
      .map(c => ({ cat: c.cat, n: c.cat === "dix" ? Math.min(10, Math.max(1, +c.n || 10)) : undefined, text: c.text.trim().replace(/^c'est un \d+ mais\s*/i, "").slice(0, 200) }));
    return res.status(200).json(cards.length ? { cards } : { cards, finish: data.choices && data.choices[0] && data.choices[0].finish_reason });
  } catch (e) {
    return res.status(502).json({ error: "IA indisponible" });
  }
};
