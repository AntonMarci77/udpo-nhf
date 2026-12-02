// POST /api/odovzdat - prijme riešenie študenta z aplikácie IUP 2 NHF a uloží ho do Vercel Blob.
// Jedno odovzdanie = jeden JSON súbor: odovzdane/<zadanie>/<čas>_<meno>_<kód>.json (obsahuje XLSX v base64 aj XML priznania).
// Premenné prostredia: BLOB_READ_WRITE_TOKEN (doplní Vercel po pripojení Blob store), BLOB_ACCESS (private | public, predvolene private),
// KOD_ODOVZDANIA (nepovinné - ak je nastavený, študent ho musí zadať), ODOVZDAVANIE (nastavte na 0 = odovzdávanie zatvorené).
import { put } from "@vercel/blob";
import { createHash } from "node:crypto";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...CORS } });
const KRUZKY = ["štvrtok 15:15", "štvrtok 17:00", "individuálny študijný plán"];
const MAX_XML = 400_000; // znakov
const MAX_XLSX_B64 = 1_500_000; // znakov base64 (asi 1,1 MB)
const MAX_BODY = 3_000_000;

function slug(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

// čas v Bratislave ako RRRR-MM-DD HH:MM:SS
function casBratislava(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Bratislava", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour === "24" ? "00" : p.hour}:${p.minute}:${p.second}`;
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export function GET() {
  return json(200, { ok: true, sluzba: "odovzdavanie UDPO II NHF", otvorene: process.env.ODOVZDAVANIE !== "0", kod: !!process.env.KOD_ODOVZDANIA });
}

export async function POST(request) {
  try {
    if (process.env.ODOVZDAVANIE === "0") return json(403, { ok: false, chyba: "odovzdávanie je zatvorené" });
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json(413, { ok: false, chyba: "odovzdanie je príliš veľké" });
    let b;
    try {
      b = JSON.parse(raw);
    } catch {
      return json(400, { ok: false, chyba: "neplatné údaje" });
    }
    const meno = String(b.meno || "").trim().replace(/\s+/g, " ");
    const kruzok = String(b.kruzok || "").trim();
    const zadanie = slug(b.zadanie);
    const xml = typeof b.xml === "string" ? b.xml : "";
    const xlsxBase64 = typeof b.xlsxBase64 === "string" ? b.xlsxBase64 : "";
    if (meno.length < 5 || meno.length > 80 || !meno.includes(" ")) return json(400, { ok: false, chyba: "chýba meno a priezvisko" });
    if (!KRUZKY.includes(kruzok)) return json(400, { ok: false, chyba: "chýba cvičenie" });
    if (!zadanie) return json(400, { ok: false, chyba: "chýba označenie zadania" });
    if (xml.length < 200 || xml.length > MAX_XML || !/<dokument[\s>]/.test(xml) || !/<r400[\s>/]/.test(xml)) return json(400, { ok: false, chyba: "priložený súbor nie je XML priznania DPPO" });
    if (xlsxBase64.length < 1000 || xlsxBase64.length > MAX_XLSX_B64 || !/^[A-Za-z0-9+/]+=*$/.test(xlsxBase64) || !xlsxBase64.startsWith("UEsD")) return json(400, { ok: false, chyba: "chýba súbor XLSX z aplikácie" });
    if (!Array.isArray(b.dennik) || b.dennik.length === 0 || b.dennik.length > 500) return json(400, { ok: false, chyba: "denník je prázdny" });
    const kodServer = (process.env.KOD_ODOVZDANIA || "").trim();
    if (kodServer && String(b.kod || "").trim().toLowerCase() !== kodServer.toLowerCase()) return json(403, { ok: false, chyba: "nesprávny kód z cvičenia" });

    const now = new Date();
    const cas = casBratislava(now);
    const kod = createHash("sha256").update(meno).update("\n").update(JSON.stringify(b.dennik)).update("\n").update(xml).digest("hex").slice(0, 8).toUpperCase();
    const zaznam = {
      verzia: 1,
      zadanie,
      meno,
      kruzok,
      cas,
      casUTC: now.toISOString(),
      kod,
      casKlient: String(b.casKlient || "").slice(0, 40),
      aplikacia: String(b.aplikacia || "").slice(0, 60),
      prehliadac: String(request.headers.get("user-agent") || "").slice(0, 200),
      dan: b.dan && typeof b.dan === "object" ? b.dan : {},
      dennik: b.dennik,
      xml,
      xlsxBase64,
    };
    const pathname = `odovzdane/${zadanie}/${cas.replace(/[-:]/g, "").replace(" ", "-")}_${slug(meno)}_${kod}.json`;
    await put(pathname, JSON.stringify(zaznam), {
      access: process.env.BLOB_ACCESS === "public" ? "public" : "private",
      contentType: "application/json; charset=utf-8",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return json(200, { ok: true, cas, kod, zadanie });
  } catch (e) {
    console.error("odovzdat", e);
    return json(500, { ok: false, chyba: "server riešenie neuložil (" + String(e?.message || e).slice(0, 120) + ")" });
  }
}
