// GET /api/odovzdane - len pre vyučujúceho (hlavička x-heslo = premenná prostredia UCITEL_HESLO).
//   bez parametrov            -> zoznam odovzdaní (pathname, veľkosť, čas nahratia), voliteľne ?zadanie=PR-09-NHF
//   ?subor=<pathname>         -> obsah jedného odovzdania (JSON s denníkom, XML a XLSX v base64)
// DELETE /api/odovzdane?subor=<pathname> -> zmaže jedno odovzdanie.
import { list, get, del } from "@vercel/blob";
import { timingSafeEqual, createHash } from "node:crypto";

const HEAD = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: HEAD });
const ACCESS = () => (process.env.BLOB_ACCESS === "public" ? "public" : "private");

function auth(request) {
  const heslo = process.env.UCITEL_HESLO || "";
  if (heslo.length < 8) return json(503, { ok: false, chyba: "na serveri nie je nastavené UCITEL_HESLO (aspoň 8 znakov)" });
  const given = request.headers.get("x-heslo") || "";
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(heslo).digest();
  if (!timingSafeEqual(a, b)) return json(401, { ok: false, chyba: "nesprávne heslo" });
  return null;
}

function validPath(p) {
  return typeof p === "string" && /^odovzdane\/[A-Za-z0-9-]+\/[A-Za-z0-9_-]+\.json$/.test(p);
}

export async function GET(request) {
  const denied = auth(request);
  if (denied) return denied;
  try {
    const { searchParams } = new URL(request.url);
    const subor = searchParams.get("subor");
    if (subor) {
      if (!validPath(subor)) return json(400, { ok: false, chyba: "neplatná cesta" });
      const r = await get(subor, { access: ACCESS(), useCache: false });
      if (!r || r.statusCode !== 200) return json(404, { ok: false, chyba: "súbor sa nenašiel" });
      return new Response(r.stream, { status: 200, headers: HEAD });
    }
    const zadanie = (searchParams.get("zadanie") || "").replace(/[^A-Za-z0-9-]/g, "");
    const prefix = zadanie ? `odovzdane/${zadanie}/` : "odovzdane/";
    const out = [];
    let cursor;
    do {
      const page = await list({ prefix, cursor, limit: 1000 });
      for (const b of page.blobs) out.push({ pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt });
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor && out.length < 5000);
    out.sort((x, y) => x.pathname.localeCompare(y.pathname));
    return json(200, { ok: true, pocet: out.length, subory: out });
  } catch (e) {
    console.error("odovzdane", e);
    return json(500, { ok: false, chyba: String(e?.message || e).slice(0, 200) });
  }
}

export async function DELETE(request) {
  const denied = auth(request);
  if (denied) return denied;
  try {
    const subor = new URL(request.url).searchParams.get("subor");
    if (!validPath(subor)) return json(400, { ok: false, chyba: "neplatná cesta" });
    await del(subor);
    return json(200, { ok: true });
  } catch (e) {
    console.error("odovzdane delete", e);
    return json(500, { ok: false, chyba: String(e?.message || e).slice(0, 200) });
  }
}
