#!/usr/bin/env python3
"""Baut orte.js aus pruefung/orte_quelle.py und den Orten in daten.js.
ORTE["LAND|ort"] = [[breite, länge, region], ...]  (mehrere Orte bei "A / B").
Unbekannte Orte werden ausgegeben -> in orte_quelle.py ergänzen."""
import json, os, re, subprocess, sys
hier = os.path.dirname(os.path.abspath(__file__)); wurzel = os.path.dirname(hier)
sys.path.insert(0, hier)
from orte_quelle import O

js = r"""global.window={};const fs=require('fs');const src=fs.readFileSync(process.argv[1],'utf8');
const d=new Function(src+';return {a:typeof DATA!="undefined"?DATA:[],b:typeof LAUFEND!="undefined"?LAUFEND:[],c:typeof OHNE!="undefined"?OHNE:[]}')();
const s=new Set();for(const k of ['a','b','c'])for(const e of d[k])if(e.ort)s.add(e.land+'|'+e.ort);console.log(JSON.stringify([...s]));"""
orte = json.loads(subprocess.check_output(["node", "-e", js, os.path.join(wurzel, "daten.js")]))

def basis(t):
    t = re.sub(r'^vermutlich\s+', '', t.strip(), flags=re.I)
    return re.split(r'\s*[\(,;–]| bzw\. ', t)[0].strip()

aus, fehlt = {}, set()
for k in sorted(orte):
    land, ort = k.split('|', 1)
    tab = dict(O.get(land.split('/')[0], {}))
    for l2 in ('DE', 'AT', 'CH', 'CZ'):
        for n, v in O[l2].items(): tab.setdefault(n, v)
    teile = [basis(t) for t in re.split(r'\s+/\s+', re.sub(r'\s*\([^)]*\)', '', ort))]
    liste = []
    for t in teile:
        if t in tab:
            v = list(tab[t])
            if v[2] is None and v[0] is None: continue
            if v not in liste: liste.append(v)
        elif t and not re.search(r'nicht angegeben|diverse|verschiedene|wechselnd|^Tschechien$|^ganz CZ$|^Region ', t, re.I):
            fehlt.add(land + '|' + t)
    if liste: aus[k] = liste

with open(os.path.join(wurzel, 'orte.js'), 'w', encoding='utf-8') as f:
    f.write('/* Ortstabelle für Umkreis- und Bundeslandfilter, erzeugt von pruefung/orte.py – nicht von Hand ändern */\n')
    f.write('const ORTE=' + json.dumps(aus, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(aus), 'Orte mit Daten,', len(orte) - len(aus), 'ohne')
if fehlt: print('FEHLT in orte_quelle.py:', '; '.join(sorted(fehlt)))
