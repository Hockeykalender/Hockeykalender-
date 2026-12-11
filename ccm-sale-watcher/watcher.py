#!/usr/bin/env python3
"""CCM Sale-Wächter.

Lädt die komplette Ausverkaufsseite von ccmhockey.com (klickt "Mehr laden",
bis alles da ist), lässt Torwart-Artikel weg, vergleicht mit dem letzten
Stand (state.json) und schickt neue Artikel und Preissenkungen per ntfy
aufs Handy.

Umgebungsvariablen:
  NTFY_TOPIC     überschreibt den Kanal aus config.json (optional)
  NTFY_DRY_RUN=1 nichts senden, nur ausgeben (zum Testen)
  CCM_URL        andere Seite laden (zum Testen)
"""
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import TimeoutError as PwTimeout
from playwright.sync_api import sync_playwright

HIER = Path(__file__).resolve().parent
CONFIG = json.loads((HIER / "config.json").read_text(encoding="utf-8"))
STATE_FILE = HIER / "state.json"
DEBUG_DIR = HIER / "debug"

URL = os.environ.get("CCM_URL", CONFIG["url"])
TOPIC = os.environ.get("NTFY_TOPIC") or CONFIG["ntfy_topic"]
DRY_RUN = os.environ.get("NTFY_DRY_RUN") == "1"

# Liest alle Produktkacheln der Seite aus. Bevorzugt die übliche
# Shop-Struktur (product-tile / price / strike-through), fällt sonst auf
# eine allgemeine Suche zurück: Produktlink + nächster Block mit €-Preisen.
EXTRACT_JS = r"""
() => {
  const euro = /(\d{1,3}(?:\.\d{3})*,\d{2})\s*€/g;
  const parse = s => parseFloat(s.replace(/\./g, '').replace(',', '.'));
  const prodPath = /\/[^\/]+\.html$/;
  const seen = new Set();
  const out = [];

  const links = Array.from(document.querySelectorAll('a[href*=".html"]'));
  for (const a of links) {
    let u;
    try { u = new URL(a.href, location.href); } catch (e) { continue; }
    if (!prodPath.test(u.pathname)) continue;
    // Block suchen, der genau diesen einen Artikel mit Preis enthält
    let box = a, found = null;
    for (let i = 0; i < 8 && box; i++) {
      box = box.parentElement;
      if (!box) break;
      const text = box.innerText || '';
      if (text.includes('€')) {
        const paths = new Set(Array.from(box.querySelectorAll('a[href*=".html"]'))
          .map(x => { try { return new URL(x.href, location.href).pathname; } catch (e) { return ''; } })
          .filter(p => prodPath.test(p)));
        if (paths.size === 1) { found = box; }
        else { break; }
      }
    }
    if (!found) continue;
    const key = u.pathname + '|' + (Array.from(u.searchParams.entries())
      .filter(([k]) => /color/i.test(k)).map(([, v]) => v)[0] || '');
    if (seen.has(key)) continue;
    seen.add(key);

    // Name: längster Linktext im Block
    let name = '';
    for (const x of found.querySelectorAll('a[href*=".html"]')) {
      const t = (x.innerText || x.getAttribute('title') || '').trim();
      if (t.length > name.length && !t.includes('€')) name = t;
    }
    if (!name) {
      const h = found.querySelector('.pdp-link, .product-name, h2, h3');
      name = h ? h.innerText.trim() : '';
    }

    // Preise: zuerst strukturiert, dann per Textsuche
    let orig = null, sale = null;
    const v = el => {
      if (!el) return null;
      const c = el.getAttribute('content');
      if (c && !isNaN(parseFloat(c))) return parseFloat(c);
      const m = (el.innerText || '').match(/(\d{1,3}(?:\.\d{3})*,\d{2})/);
      return m ? parse(m[1]) : null;
    };
    orig = v(found.querySelector('.strike-through .value, .strike-through, del, s'));
    sale = v(found.querySelector('.sales .value, .sales'));
    const all = Array.from((found.innerText || '').matchAll(euro)).map(m => parse(m[1]));
    if (sale === null && all.length) sale = Math.min(...all);
    if (orig === null && all.length > 1) {
      const mx = Math.max(...all);
      if (mx > sale) orig = mx;
    }

    out.push({
      path: u.pathname,
      code: u.pathname.split('/').pop().replace(/\.html$/, ''),
      color: key.split('|')[1],
      url: u.origin + u.pathname + u.search,
      name: name.replace(/\s+/g, ' '),
      orig, sale,
    });
  }

  const m = (document.body.innerText || '').match(/Mehr laden\s*\((\d+)\s*\/\s*(\d+)\)/i);
  const r = (document.body.innerText || '').match(/(\d+)\s+Ergebnisse/);
  return {
    items: out,
    shown: m ? parseInt(m[1]) : null,
    total: m ? parseInt(m[2]) : (r ? parseInt(r[1]) : null),
  };
}
"""


def euro(x):
    return "?" if x is None else f"{x:,.2f} €".replace(",", "X").replace(".", ",").replace("X", ".")


def is_goalie(item):
    text = (item["name"] + " " + item["path"]).lower()
    if any(p in item["path"].lower() for p in CONFIG["ausschluss_pfade"]):
        return True
    return any(w in text for w in CONFIG["ausschluss_woerter"])


def item_key(item):
    # Name + Farbe: Größen-/Variantennummern wechseln, der Artikel bleibt derselbe
    name = re.sub(r"[^a-z0-9äöüß]+", " ", item["name"].lower()).strip()
    return f"{name}|{item['color'].lower()}"


def dismiss_cookies(page):
    for sel in [
        "#onetrust-reject-all-handler",
        "button:has-text('Alle ablehnen')",
        "button:has-text('Ablehnen')",
        "button:has-text('Nur notwendige')",
        "button:has-text('Nur erforderliche')",
    ]:
        try:
            btn = page.locator(sel).first
            if btn.is_visible(timeout=1500):
                btn.click(timeout=3000)
                page.wait_for_timeout(800)
                return
        except Exception:
            pass


def load_all(page):
    """Klickt 'Mehr laden', bis keine neuen Artikel mehr dazukommen."""
    count_js = "() => document.querySelectorAll('a[href*=\".html\"]').length"
    for _ in range(40):
        btn = page.locator("button:has-text('Mehr laden'), a:has-text('Mehr laden')").first
        try:
            if not btn.is_visible(timeout=3000):
                return
        except Exception:
            return
        before = page.evaluate(count_js)
        try:
            btn.scroll_into_view_if_needed(timeout=5000)
            btn.click(timeout=10000)
            page.wait_for_function(f"() => ({count_js})() > {before}", timeout=20000)
        except PwTimeout:
            return
        page.wait_for_timeout(1200)


def scrape():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(
            locale="de-DE",
            viewport={"width": 1366, "height": 900},
            user_agent=("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                        "(KHTML, like Gecko) Chrome/131.0 Safari/537.36"),
        )
        page = ctx.new_page()
        page.goto(URL, wait_until="domcontentloaded", timeout=60000)
        try:
            page.wait_for_load_state("networkidle", timeout=20000)
        except PwTimeout:
            pass
        dismiss_cookies(page)
        load_all(page)
        result = page.evaluate(EXTRACT_JS)
        if not result["items"]:
            DEBUG_DIR.mkdir(exist_ok=True)
            (DEBUG_DIR / "seite.html").write_text(page.content(), encoding="utf-8")
            page.screenshot(path=str(DEBUG_DIR / "seite.png"), full_page=True)
        browser.close()
        return result


def notify(title, lines, priority=3, tags=("ice_hockey",)):
    """Schickt eine Push-Nachricht über ntfy (JSON, damit Umlaute sicher ankommen)."""
    chunks, cur = [], ""
    for line in lines:  # ntfy erlaubt ca. 4000 Zeichen pro Nachricht
        if cur and len(cur) + len(line) + 1 > 3500:
            chunks.append(cur)
            cur = ""
        cur += line + "\n"
    chunks.append(cur)
    for i, chunk in enumerate(chunks):
        t = title if len(chunks) == 1 else f"{title} ({i + 1}/{len(chunks)})"
        if DRY_RUN:
            print(f"--- PUSH: {t}\n{chunk}")
            continue
        payload = {"topic": TOPIC, "title": t, "message": chunk.strip(),
                   "tags": list(tags), "priority": priority, "click": URL}
        req = urllib.request.Request(
            CONFIG["ntfy_server"], data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"}, method="POST")
        urllib.request.urlopen(req, timeout=30)


def main():
    now = datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M")
    state = json.loads(STATE_FILE.read_text(encoding="utf-8")) if STATE_FILE.exists() else {}
    first_run = not state.get("items")

    try:
        result = scrape()
    except Exception as e:  # Seite nicht erreichbar o. ä.
        print("Fehler:", e, file=sys.stderr)
        notify("CCM-Wächter: Prüfung fehlgeschlagen",
               [f"Die Ausverkaufsseite konnte nicht geladen werden ({type(e).__name__})."],
               priority=2, tags=("warning",))
        return 1

    items = [i for i in result["items"] if i["sale"] is not None and not is_goalie(i)]
    shown, total = result["shown"], result["total"]
    print(f"{len(result['items'])} Kacheln gelesen, {len(items)} ohne Torwart; Zähler {shown}/{total}")

    if not items:
        notify("CCM-Wächter: Seite nicht lesbar",
               ["Auf der Ausverkaufsseite wurden keine Artikel gefunden.",
                "Vermutlich hat CCM die Seite umgebaut, das Skript muss angepasst werden."],
               priority=4, tags=("warning",))
        return 1

    old = state.get("items", {})
    current = {}
    new, cheaper = [], []
    for it in items:
        k = item_key(it)
        if k in current and (current[k]["sale"] or 1e9) <= it["sale"]:
            continue
        rec = {"name": it["name"], "url": it["url"], "orig": it["orig"], "sale": it["sale"],
               "first_seen": old.get(k, {}).get("first_seen", now)}
        current[k] = rec
    for k, rec in current.items():
        if k not in old:
            new.append(rec)
        elif old[k].get("sale") and rec["sale"] < old[k]["sale"] - 0.005:
            cheaper.append((rec, old[k]["sale"]))

    def pct(rec):
        if rec["orig"] and rec["orig"] > rec["sale"]:
            return f" (−{round((1 - rec['sale'] / rec['orig']) * 100)} %)"
        return ""

    incomplete = shown is not None and total is not None and shown < total
    hinweis = [f"Achtung: nur {shown} von {total} Artikeln geladen."] if incomplete else []

    if first_run:
        notify("CCM-Wächter läuft",
               [f"Erster Durchlauf: {len(current)} Sale-Artikel erfasst (ohne Torwart), "
                f"Shop-Zähler: {total if total is not None else '?'}.",
                "Ab jetzt kommen nur neue Artikel und Preissenkungen."] + hinweis)
    elif new or cheaper:
        lines = []
        if new:
            lines.append(f"NEU ({len(new)}):")
            for r in sorted(new, key=lambda r: r["name"]):
                lines.append(f"• {r['name']}: {euro(r['orig'])} → {euro(r['sale'])}{pct(r)}")
        if cheaper:
            lines.append(f"GÜNSTIGER ({len(cheaper)}):")
            for r, was in sorted(cheaper, key=lambda x: x[0]["name"]):
                lines.append(f"• {r['name']}: jetzt {euro(r['sale'])}{pct(r)}, bisher {euro(was)}")
        title_parts = []
        if new:
            title_parts.append(f"{len(new)} neu")
        if cheaper:
            title_parts.append(f"{len(cheaper)} günstiger")
        notify("CCM Sale: " + ", ".join(title_parts), lines + hinweis)
    else:
        print("Nichts Neues.")

    # Artikel, die verschwunden sind, bleiben im Stand, damit sie bei
    # Wiederauftauchen nicht erneut als neu gemeldet werden.
    merged = dict(old)
    merged.update(current)
    state = {"stand": now, "zaehler": total, "geladen": shown, "items": merged}
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=1, sort_keys=True) + "\n",
                          encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
