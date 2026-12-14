// Serveur de partage des dossiers clients (Cloudflare Worker + base D1).
// Toutes les requêtes doivent porter le code d'équipe : en-tête « Authorization: Bearer <code> ».
// Le code est un secret Cloudflare (CODE_EQUIPE), jamais écrit dans le dépôt.
//
//   GET    /dossiers        liste résumée (id, client, chantier, date, nb, maj)
//   GET    /dossiers/:id    dossier complet
//   PUT    /dossiers/:id    crée ou remplace le dossier → { maj }
//   DELETE /dossiers/:id    supprime le dossier pour toute l'équipe

const ORIGINES = ['https://cyrilhlz.github.io', 'http://localhost:5173', 'http://localhost:4173'];
const TAILLE_MAX = 512 * 1024; // un dossier fait quelques Ko ; au-delà, c'est une erreur

const cors = req => {
  const o = req.headers.get('Origin');
  return {
    'Access-Control-Allow-Origin': ORIGINES.includes(o) ? o : ORIGINES[0],
    'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
};
const json = (req, corps, status = 200) =>
  new Response(JSON.stringify(corps), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(req) } });

// Comparaison à temps constant, pour ne pas laisser deviner le code caractère par caractère
async function codeValide(req, env) {
  const recu = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim().toUpperCase();
  const attendu = String(env.CODE_EQUIPE || '').trim().toUpperCase();
  if (!attendu || !recu) return false;
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([h(recu), h(attendu)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

const texte = (v, max = 200) => String(v ?? '').slice(0, max);

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/dossiers(?:\/([\w-]{1,64}))?\/?$/);
    if (!m) return json(req, { erreur: 'Adresse inconnue' }, 404);
    if (!(await codeValide(req, env))) return json(req, { erreur: 'Code d\'équipe incorrect' }, 401);
    const id = m[1];

    try {
      if (!id && req.method === 'GET') {
        const { results } = await env.DB.prepare('SELECT id, client, chantier, date, nb, maj FROM dossiers ORDER BY maj DESC LIMIT 500').all();
        return json(req, results);
      }
      if (!id) return json(req, { erreur: 'Méthode non prise en charge' }, 405);

      if (req.method === 'GET') {
        const r = await env.DB.prepare('SELECT data, maj FROM dossiers WHERE id = ?').bind(id).first();
        if (!r) return json(req, { erreur: 'Dossier introuvable' }, 404);
        return json(req, { ...JSON.parse(r.data), id, maj: r.maj });
      }
      if (req.method === 'PUT') {
        const brut = await req.text();
        if (brut.length > TAILLE_MAX) return json(req, { erreur: 'Dossier trop volumineux' }, 413);
        let d;
        try { d = JSON.parse(brut); } catch { return json(req, { erreur: 'JSON invalide' }, 400); }
        if (!d || typeof d !== 'object' || !Array.isArray(d.blocs)) return json(req, { erreur: 'Dossier invalide' }, 400);
        const dossier = { client: texte(d.client), chantier: texte(d.chantier), date: texte(d.date, 40), blocs: d.blocs };
        const maj = Date.now();
        await env.DB.prepare(
          `INSERT INTO dossiers (id, client, chantier, date, nb, data, maj) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
           ON CONFLICT(id) DO UPDATE SET client = ?2, chantier = ?3, date = ?4, nb = ?5, data = ?6, maj = ?7`
        ).bind(id, dossier.client, dossier.chantier, dossier.date, dossier.blocs.length, JSON.stringify(dossier), maj).run();
        return json(req, { id, maj });
      }
      if (req.method === 'DELETE') {
        await env.DB.prepare('DELETE FROM dossiers WHERE id = ?').bind(id).run();
        return json(req, { id, supprime: true });
      }
      return json(req, { erreur: 'Méthode non prise en charge' }, 405);
    } catch (e) {
      return json(req, { erreur: 'Erreur du serveur' }, 500);
    }
  }
};
