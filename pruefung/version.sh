#!/bin/sh
# Neue Versionsnummer für daten.js und orte.js in index.html, damit Browser neue Daten sofort laden.
cd "$(dirname "$0")/.." && v=$(TZ=Europe/Berlin date +%Y%m%d%H%M) && sed -i -E "s#(daten|orte|i18n)\.js(\?v=[0-9]+)?\"#\1.js?v=$v\"#g" index.html && grep -o '\(daten\|orte\|i18n\).js?v=[0-9]*' index.html
