/* Sprachauswahl DE | CZ | EN. Übersetzt nur die Bedienung; Termininhalte bleiben im Original (häufige Angaben werden per Wortliste übersetzt).
   Impressum und Datenschutz bleiben immer Deutsch. Nichts wird von außen geladen. */
(function(){
var LANGS=["de","cs","en"];
function pick(){var q=(location.search.match(/[?&]lang=(de|cs|en)\b/)||[])[1];if(q){try{localStorage.setItem("hk-lang",q);}catch(_){}return q;}
  try{var s=localStorage.getItem("hk-lang");if(LANGS.indexOf(s)>=0)return s;}catch(_){}
  var n=(navigator.languages&&navigator.languages[0]||navigator.language||"de").toLowerCase();
  if(/^(cs|sk)/.test(n))return "cs";if(/^de/.test(n))return "de";return "en";}
var L=pick();window.HKLANG=L;

/* Auswahl im Kopf */
function selector(){var h=document.querySelector("header.top");if(!h||document.getElementById("langSel"))return;
  var d=document.createElement("div");d.id="langSel";d.className="langsel";d.setAttribute("role","group");d.setAttribute("aria-label","Sprache / Jazyk / Language");
  d.innerHTML=[["de","DE"],["cs","CZ"],["en","EN"]].map(function(x){return '<button type="button" data-lang="'+x[0]+'" aria-pressed="'+(x[0]===L)+'" lang="'+x[0]+'">'+x[1]+"</button>";}).join("");
  h.appendChild(d);
  d.addEventListener("click",function(ev){var b=ev.target.closest("[data-lang]");if(!b||b.dataset.lang===L)return;try{localStorage.setItem("hk-lang",b.dataset.lang);}catch(_){}
    if(window.umami)try{umami.track("Sprache "+b.dataset.lang);}catch(_){}
    var u=location.href.replace(/([?&])lang=(de|cs|en)&?/,"$1").replace(/[?&]$/,"");location.href=u;});}
selector();
if(L==="de")return;
document.documentElement.lang=L;
var I=L==="cs"?0:1;

/* Feste Texte: Deutsch -> [Tschechisch, Englisch] */
var EX={
"Alle":["Vše","All"],"Altersklasse":["Věková kategorie","Age group"],"Land":["Země","Country"],"Angebot":["Nabídka","Type"],"Position":["Pozice","Position"],
"Umkreis":["Okolí","Radius"],"Zeitraum":["Období","Period"],"Anbieter":["Pořadatel","Provider"],"Suche":["Hledat","Search"],"Suche …":["Hledat …","Search …"],
"Ort, Titel, Anbieter, Goalie …":["Místo, název, pořadatel, brankář …","Place, title, provider, goalie …"],
"Deutschland":["Německo","Germany"],"Österreich":["Rakousko","Austria"],"Schweiz":["Švýcarsko","Switzerland"],"Tschechien":["Česko","Czechia"],
"Camps":["Kempy","Camps"],"Tryouts":["Tryouty","Tryouts"],"Freies Training":["Volné tréninky","Open training"],"Laufschule":["Škola bruslení","Skating school"],"Turniere":["Turnaje","Tournaments"],
"Feldspieler":["Hráči v poli","Skaters"],"Goalies":["Brankáři","Goalies"],"Feldspieler & Goalie":["Hráči v poli i brankáři","Skaters & goalies"],
"Mein Standort":["Moje poloha","My location"],"oder Ort eingeben …":["nebo zadejte místo …","or enter a place …"],"Ort für Umkreissuche":["Místo pro hledání v okolí","Place for radius search"],
"Bundesland / Kanton / Region":["Spolková země / kanton / kraj","State / canton / region"],
"Ausgebuchte ausblenden":["Skrýt obsazené","Hide fully booked"],"Einträge ohne Altersangabe zeigen":["Zobrazit i nabídky bez věku","Show entries without age info"],
"Nur beobachtete":["Jen sledované","Watched only"],"Filter zurücksetzen":["Zrušit filtry","Reset filters"],"keine Filter aktiv":["žádné filtry","no filters"],"Filter aufklappen":["Rozbalit filtry","Open filters"],
"ohne Ausgebuchte":["bez obsazených","without fully booked"],
"Termine":["Termíny","Dates"],"Liste":["Seznam","List"],"Monat":["Měsíc","Month"],"Woche":["Týden","Week"],"Ansicht":["Zobrazení","View"],
"Voriger Monat":["Předchozí měsíc","Previous month"],"Nächster Monat":["Další měsíc","Next month"],"Vorige Woche":["Předchozí týden","Previous week"],"Nächste Woche":["Další týden","Next week"],
"keine Termine":["žádné termíny","no dates"],"vorbei":["proběhlo","past"],
"Nach Datum sortiert. Vergangene Termine verschwinden automatisch. „nicht angegeben“ heißt, dass der Anbieter dazu nichts veröffentlicht hat.":["Seřazeno podle data. Proběhlé termíny automaticky mizí. „neuvedeno“ znamená, že to pořadatel nezveřejnil.","Sorted by date. Past dates disappear automatically. “not stated” means the provider has not published this."],
"Kurse über mehrere Wochen stehen nur an ihrem Starttag. Laufende Angebote ohne festes Datum findest du weiter unten.":["Kurzy na několik týdnů jsou uvedeny jen v den začátku. Průběžné nabídky bez pevného data najdete níže.","Courses lasting several weeks are shown on their start day only. Ongoing offers without a fixed date are further down."],
"Keine Termine für diese Auswahl. Filter lockern oder zurücksetzen.":["Pro tento výběr nejsou žádné termíny. Uvolněte nebo zrušte filtry.","No dates for this selection. Loosen or reset the filters."],
"Keine Termine in diesem Monat für diese Auswahl.":["V tomto měsíci nejsou pro tento výběr žádné termíny.","No dates this month for this selection."],
"Keine Einträge für diese Auswahl.":["Pro tento výběr nejsou žádné záznamy.","No entries for this selection."],
"Laufend buchbare Angebote":["Průběžně rezervovatelné nabídky","Bookable any time"],
"Regelmäßige Trainings, Hockeyschulen, Privatstunden und Tryouts ohne festen Einzeltermin.":["Pravidelné tréninky, hokejové školy, soukromé lekce a tryouty bez pevného termínu.","Regular training, hockey schools, private lessons and tryouts without a fixed date."],
"Regelmäßige Trainings, Hockeyschulen und Privatstunden ohne festen Einzeltermin.":["Pravidelné tréninky, hokejové školy a soukromé lekce bez pevného termínu.","Regular training, hockey schools and private lessons without a fixed date."],
"Keine laufend buchbaren Angebote für diese Auswahl.":["Pro tento výběr nejsou žádné průběžné nabídky.","No ongoing offers for this selection."],
"Laufend buchbare Camps":["Průběžně rezervovatelné kempy","Camps bookable any time"],"Camps ohne festen Einzeltermin.":["Kempy bez pevného termínu.","Camps without a fixed date."],
"Keine laufend buchbaren Camps für diese Auswahl.":["Pro tento výběr nejsou žádné průběžné kempy.","No ongoing camps for this selection."],
"Tryouts – Bewerbung jederzeit":["Tryouty – přihláška kdykoli","Tryouts – apply any time"],
"Diese Vereine nehmen das ganze Jahr Bewerbungen an. Den Termin für das Tryout vereinbarst du direkt mit dem Verein.":["Tyto kluby přijímají přihlášky celý rok. Termín tryoutu si domluvíte přímo s klubem.","These clubs accept applications all year. You arrange the tryout date directly with the club."],
"Keine Tryouts mit Bewerbung jederzeit für diese Auswahl.":["Pro tento výběr nejsou žádné tryouty s průběžnou přihláškou.","No open-application tryouts for this selection."],
"Laufend buchbare Trainings":["Průběžné tréninky","Ongoing training"],"Keine laufenden Trainings für diese Auswahl.":["Pro tento výběr nejsou žádné průběžné tréninky.","No ongoing training for this selection."],
"Laufend buchbare Laufschulen":["Průběžné školy bruslení","Ongoing skating schools"],"Laufschulen ohne festen Einzeltermin – Einstieg meist jederzeit möglich.":["Školy bruslení bez pevného termínu – nastoupit lze většinou kdykoli.","Skating schools without a fixed date – you can usually join any time."],
"Keine laufend buchbaren Laufschulen für diese Auswahl.":["Pro tento výběr nejsou žádné průběžné školy bruslení.","No ongoing skating schools for this selection."],
"Weitere Turniere":["Další turnaje","More tournaments"],"Turniere ohne festen Einzeltermin.":["Turnaje bez pevného termínu.","Tournaments without a fixed date."],"Keine weiteren Turniere für diese Auswahl.":["Pro tento výběr nejsou žádné další turnaje.","No further tournaments for this selection."],
"Ohne festen Einzeltermin.":["Bez pevného termínu.","Without a fixed date."],
"Nächster Termin noch nicht veröffentlicht":["Další termín zatím nezveřejněn","Next date not yet published"],
"Anbieter mit Camps oder Kursen, deren nächste Termine noch nicht online stehen.":["Pořadatelé kempů nebo kurzů, jejichž další termíny ještě nejsou online.","Providers of camps or courses whose next dates are not online yet."],
"Alle Camp-Anbieter":["Všichni pořadatelé kempů","All camp providers"],
"Alle erfassten Anbieter mit Camps, nach Land sortiert. Ein Klick auf den Namen zeigt oben nur die Camps dieses Anbieters. Anbieter ohne aktuellen Termin stehen mit „Termine folgen“ in der Liste.":["Všichni evidovaní pořadatelé kempů podle země. Kliknutím na název se nahoře zobrazí jen kempy tohoto pořadatele. Pořadatelé bez aktuálního termínu mají v seznamu „termíny budou“.","All listed camp providers, sorted by country. Tap a name to show only that provider’s camps above. Providers without a current date are marked “dates to follow”."],
"Erfasste Anbieter":["Evidovaní pořadatelé","Listed providers"],"Landesverbände ohne Angebote":["Svazy bez nabídek","Associations without offers"],
"Termine folgen":["termíny budou","dates to follow"],
"Ort":["Místo","Place"],"Jahrgänge":["Ročníky","Birth years"],"Preis":["Cena","Price"],"Plätze":["Místa","Places"],"Anmeldeschluss":["Uzávěrka přihlášek","Registration deadline"],
"Eis pro Tag":["Led za den","Ice per day"],"Trocken pro Tag":["Suchá příprava za den","Off-ice per day"],"Auswahl für":["Výběr pro","Selection for"],"Bewerbung":["Přihláška","Application"],
"nicht angegeben":["neuvedeno","not stated"],"Details und Anmeldung ↗":["Podrobnosti a přihláška ↗","Details and registration ↗"],"Website ↗":["Web ↗","Website ↗"],"Zur Seite des Anbieters ↗":["Na stránku pořadatele ↗","To the provider’s page ↗"],
"In Kalender speichern:":["Uložit do kalendáře:","Save to calendar:"],"Teilen":["Sdílet","Share"],"Route":["Trasa","Route"],
"Beobachten":["Sledovat","Watch"],"Beobachtet":["Sledováno","Watching"],"Beobachtung beenden":["Přestat sledovat","Stop watching"],"Bei Änderungen benachrichtigen":["Upozornit na změny","Notify me of changes"],
"Vom Hockeykalender geprüft: heute":["Ověřeno Hockeykalenderem: dnes","Checked by Hockeykalender: today"],
"Ausgebucht":["Obsazeno","Fully booked"],"Vermutlich ausgebucht":["Pravděpodobně obsazeno","Probably fully booked"],"Warteliste":["Pořadník","Waiting list"],
"Anmeldung noch nicht offen":["Přihlášky ještě nejsou otevřené","Registration not open yet"],"Einzelanmeldung möglich":["Možná individuální přihláška","Individual registration possible"],
"Camp":["Kemp","Camp"],"Training":["Trénink","Training"],"Turnier":["Turnaj","Tournament"],"Lektion":["Lekce","Lesson"],"Goalie":["Brankář","Goalie"],"Privatstunde":["Soukromá lekce","Private lesson"],"Tryout":["Tryout","Tryout"],"Powerskating":["Powerskating","Power skating"],
"Nach oben":["Nahoru","Back to top"],"Termin melden":["Nahlásit termín","Report a date"],"✉ Termin melden":["✉ Nahlásit termín","✉ Report a date"],
"✉ Termin fehlt oder hat sich geändert?":["✉ Chybí termín nebo se změnil?","✉ Date missing or changed?"],
"Du bietest Camps oder Trainings an?":["Pořádáte kempy nebo tréninky?","Do you run camps or training?"],
"Schick uns deine Termine – kostenlos eingetragen, meist innerhalb von 1–2 Tagen.":["Pošlete nám své termíny – zapíšeme je zdarma, většinou do 1–2 dnů.","Send us your dates – listed for free, usually within 1–2 days."],
"Schreib uns":["Napište nám","Write to us"],
"Camps, Tryouts, Trainings und Turniere für den Nachwuchs in DE · AT · CH · CZ":["Kempy, tryouty, tréninky a turnaje pro hokejovou mládež v DE · AT · CH · CZ","Camps, tryouts, training and tournaments for youth hockey in DE · AT · CH · CZ"],
"Alle Camps.":["Všechny kempy.","All camps."],"Alle Tryouts.":["Všechny tryouty.","All tryouts."],"Ein Kalender.":["Jeden kalendář.","One calendar."],
"Impressum · Datenschutz":["Impressum · ochrana údajů (německy)","Legal notice · privacy (German)"],
"Altersklassen Saison 2026/27:":["Věkové kategorie sezóna 2026/27:","Age groups season 2026/27:"],
"Stand der Recherche:":["Stav průzkumu:","Research as of:"],
"Position: Ein Angebot gilt als Goalie-Angebot, wenn es sich laut Titel oder Art nur an Torhüter richtet, und als „Feldspieler & Goalie“, wenn der Anbieter Goalies ausdrücklich mit aufnimmt. Alle anderen Angebote erscheinen unter Feldspieler, auch wenn der Anbieter die Position nicht nennt.":["Pozice: Nabídka platí jako brankářská, pokud je podle názvu nebo druhu jen pro brankáře, a jako „hráči v poli i brankáři“, pokud pořadatel brankáře výslovně přijímá. Všechny ostatní nabídky jsou u hráčů v poli, i když pořadatel pozici neuvádí.","Position: an offer counts as a goalie offer if its title or type is for goalies only, and as “skaters & goalies” if the provider explicitly accepts goalies. All other offers appear under skaters, even if the provider does not name a position."],
"Bitte zuerst „Mein Standort“ antippen oder einen Ort eingeben.":["Nejdřív klepněte na „Moje poloha“ nebo zadejte místo.","Please tap “My location” or enter a place first."],
"Dein Browser kann den Standort nicht bestimmen. Bitte einen Ort eingeben.":["Prohlížeč nedokáže určit polohu. Zadejte prosím místo.","Your browser cannot determine your location. Please enter a place."],
"Ort nicht in der Liste – bitte einen Ort aus der Vorschlagsliste wählen oder „Mein Standort“ nutzen.":["Místo není v seznamu – vyberte místo z nabídky nebo použijte „Moje poloha“.","Place not in the list – pick a place from the suggestions or use “My location”."],
"Standort nicht freigegeben. Du kannst stattdessen einen Ort eingeben.":["Poloha nebyla povolena. Můžete místo toho zadat místo.","Location not allowed. You can enter a place instead."],
"Standort wird bestimmt …":["Zjišťuji polohu …","Getting your location …"],"Entfernungen ab deinem Standort (Luftlinie)":["Vzdálenosti od vaší polohy (vzdušnou čarou)","Distances from your location (straight line)"],
"Merkliste kann in diesem Browser nicht dauerhaft gespeichert werden.":["Seznam sledovaných nelze v tomto prohlížeči trvale uložit.","The watch list cannot be saved permanently in this browser."],
"Speichern hat nicht geklappt, bitte erneut versuchen.":["Uložení se nepovedlo, zkuste to prosím znovu.","Saving failed, please try again."],
"Mo":["Po","Mon"],"Di":["Út","Tue"],"Mi":["St","Wed"],"Do":["Čt","Thu"],"Fr":["Pá","Fri"],"Sa":["So","Sat"],"So":["Ne","Sun"],
"Wo?":["Kde?","Where?"],"Suchen: Ort, Titel, Anbieter …":["Hledat: místo, název, pořadatel …","Search: place, title, provider …"],"Überall":["Všude","Anywhere"],
"✉ E-Mail":["✉ E-mail","✉ Email"],"Per E-Mail bei Änderungen informieren":["Informovat e-mailem o změnách","Get notified of changes by email"],"E-Mail bei Änderungen":["E-mail při změnách","Email on changes"],"Deine E-Mail-Adresse":["Vaše e-mailová adresa","Your email address"],"Ich möchte per E-Mail über Änderungen an diesem Termin informiert werden. Meine Adresse wird nur dafür gespeichert und kann jederzeit über den Link in jeder Mail gelöscht werden.":["Souhlasím s tím, že mě budete e-mailem informovat o změnách tohoto termínu. Moje adresa bude uložena jen k tomuto účelu a lze ji kdykoli smazat odkazem v každém e-mailu.","I would like to be informed by email about changes to this event. My address is stored only for this purpose and can be deleted at any time via the link in every email."],"Schließen":["Zavřít","Close"],"Anmelden":["Přihlásit","Subscribe"],"Einen Moment …":["Okamžik …","One moment …"],"Fast geschafft: Bitte bestätige die Anmeldung über den Link in der Mail, die wir dir geschickt haben.":["Skoro hotovo: potvrďte prosím přihlášení odkazem v e-mailu, který jsme vám poslali.","Almost done: please confirm via the link in the email we just sent you."],"Das hat nicht geklappt, bitte später erneut versuchen.":["Nepodařilo se, zkuste to prosím později znovu.","That did not work, please try again later."],"Keine Verbindung, bitte später erneut versuchen.":["Žádné připojení, zkuste to prosím později znovu.","No connection, please try again later."],"Bitte eine gültige E-Mail-Adresse eingeben.":["Zadejte prosím platnou e-mailovou adresu.","Please enter a valid email address."],"Zu viele Versuche. Bitte später nochmal.":["Příliš mnoho pokusů. Zkuste to prosím později.","Too many attempts. Please try again later."],"Die Mail konnte gerade nicht verschickt werden. Bitte später nochmal.":["E-mail se nyní nepodařilo odeslat. Zkuste to prosím později.","The email could not be sent right now. Please try again later."]
};
var REG={
"Bayern":["Bavorsko","Bavaria"],"Baden-Württemberg":["Bádensko-Württembersko","Baden-Württemberg"],"Niedersachsen":["Dolní Sasko","Lower Saxony"],"Nordrhein-Westfalen":["Severní Porýní-Vestfálsko","North Rhine-Westphalia"],
"Hessen":["Hesensko","Hesse"],"Sachsen":["Sasko","Saxony"],"Sachsen-Anhalt":["Sasko-Anhaltsko","Saxony-Anhalt"],"Thüringen":["Durynsko","Thuringia"],"Rheinland-Pfalz":["Porýní-Falc","Rhineland-Palatinate"],
"Mecklenburg-Vorpommern":["Meklenbursko-Přední Pomořansko","Mecklenburg-Western Pomerania"],"Schleswig-Holstein":["Šlesvicko-Holštýnsko","Schleswig-Holstein"],"Berlin":["Berlín","Berlin"],"Hamburg":["Hamburk","Hamburg"],"Bremen":["Brémy","Bremen"],
"Niederösterreich":["Dolní Rakousy","Lower Austria"],"Oberösterreich":["Horní Rakousy","Upper Austria"],"Steiermark":["Štýrsko","Styria"],"Kärnten":["Korutany","Carinthia"],"Tirol":["Tyrolsko","Tyrol"],
"Salzburg":["Salcbursko","Salzburg"],"Vorarlberg":["Vorarlbersko","Vorarlberg"],"Burgenland":["Burgenlandsko","Burgenland"],"Wien":["Vídeň","Vienna"],
"Zürich":["Curych","Zurich"],"Bern":["Bern","Bern"],"Luzern":["Lucern","Lucerne"],"Genf":["Ženeva","Geneva"],"Waadt":["Vaud","Vaud"],"Wallis":["Valais","Valais"],"Tessin":["Ticino","Ticino"],
"Graubünden":["Graubünden","Grisons"],"Freiburg":["Fribourg","Fribourg"],"Neuenburg":["Neuchâtel","Neuchâtel"],"Basel-Stadt":["Basilej-město","Basel-Stadt"],"St. Gallen":["Sankt Gallen","St. Gallen"],
"Praha":["Praha","Prague"]};
window.HKREG=function(k){return REG.hasOwnProperty(k)?REG[k][I]:k;};window.HKT=function(k){return EX.hasOwnProperty(k)?EX[k][I]:k;};
var MO=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"],
MOK=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"],
MOcs=["leden","únor","březen","duben","květen","červen","červenec","srpen","září","říjen","listopad","prosinec"],
MOcs2=["ledna","února","března","dubna","května","června","července","srpna","září","října","listopadu","prosince"],
MOen=["January","February","March","April","May","June","July","August","September","October","November","December"],
WTd=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],
WTcs=["Pondělí","Úterý","Středa","Čtvrtek","Pátek","Sobota","Neděle"],WTen=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
function mi(n){var i=MO.indexOf(n);return i<0?MOK.indexOf(n):i;}
function mon(n,gen){var i=mi(n);if(i<0)return n;return I?MOen[i]:(gen?MOcs2[i]:MOcs[i].charAt(0).toUpperCase()+MOcs[i].slice(1));}
function monK(n){var i=mi(n);if(i<0)return n;return I?MOen[i].slice(0,3):["led","úno","bře","dub","kvě","čvn","čvc","srp","zář","říj","lis","pro"][i];}
function wt(n){var i=WTd.indexOf(n);return i<0?n:(I?WTen:WTcs)[i];}
function pl(n,one,few,many){n=+n;return n===1?one:(n>=2&&n<=4?few:many);}
function nT(n){return I?(n+" "+(+n===1?"date":"dates")):(n+" "+pl(n,"termín","termíny","termínů"));}
var MOre="(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)",MOKre="(Jan|Feb|Mär|Apr|Mai|Jun|Jul|Aug|Sep|Okt|Nov|Dez)";
/* Muster für zusammengesetzte Texte */
var RX=[
[/^(\d+) Termine · (\d+) laufend$/,function(m){return nT(m[1])+" · "+m[2]+(I?" ongoing":" průběžně");}],
[/^(\d+) von (\d+) Terminen$/,function(m){return I?m[1]+" of "+m[2]+" dates":m[1]+" z "+m[2]+" termínů";}],
[/^Alle (\d+) anzeigen$/,function(m){return I?"Show all "+m[1]:"Zobrazit všech "+m[1];}],
[/^Weitere (\d+) anzeigen$/,function(m){return I?"Show "+m[1]+" more":"Zobrazit dalších "+m[1];}],
[/^Filter( \(\d+\))? ▾$/,function(m){return (I?"Filters":"Filtry")+(m[1]||"")+" ▾";}],
[/^(Deutschland|Österreich|Schweiz|Tschechien) · (\d+)$/,function(m){return EX[m[1]][I]+" · "+m[2];}],
[/^(\d+) Camps?( · .*)?$/,function(m){return (I?m[1]+(+m[1]===1?" camp":" camps"):m[1]+" "+pl(m[1],"kemp","kempy","kempů"))+(m[2]?tr0(m[2]):"");}],
[/^Termine folgen( · .*)$/,function(m){return EX["Termine folgen"][I]+m[1];}],
[/^Vom Hockeykalender geprüft: (\d\d?\.\d\d?\.\d{4})$/,function(m){return (I?"Checked by Hockeykalender: ":"Ověřeno Hockeykalenderem: ")+m[1];}],
[/^Entfernungen ab (.+) \(Luftlinie\)$/,function(m){return (I?"Distances from ":"Vzdálenosti od: ")+m[1]+(I?" (straight line)":" (vzdušnou čarou)");}],
[/^ca\. (< 10|\d+) km$/,function(m){return (I?"approx. ":"cca ")+m[1]+" km";}],
[/^(\d+) km$/,function(m){return m[1]+" km";}],
[/^Stand: (.+)$/,function(m){return (I?"As of: ":"Stav: ")+m[1];}],
[/^bis (\d\d\.\d\d\.)$/,function(m){return (I?"to ":"do ")+m[1];}],
[new RegExp("^"+MOre+" (\\d{4})$"),function(m){return mon(m[1])+" "+m[2];}],
[new RegExp("^"+MOKre+" (\\d{4})$"),function(m){return monK(m[1])+" "+m[2];}],
[new RegExp("^"+MOKre+" (\\d\\d)$"),function(m){return monK(m[1])+" "+m[2];}],
[new RegExp("^"+MOKre+"$"),function(m){return monK(m[1]);}],
[new RegExp("^(\\d+)\\. "+MOre+": (\\d+) Termine$"),function(m){return m[1]+". "+mon(m[2],1)+": "+nT(m[3]);}],
[/^(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag), (\d+\.\d+\.)( – (\d+) Termine?)?$/,function(m){return wt(m[1])+", "+m[2]+(m[3]?" – "+nT(m[4]):"");}],
[/^(\d+) Termine?$/,function(m){return nT(m[1]);}],
[/^(\d\d\.\d\d\.\d{4})\. Alle Angaben ohne Gewähr, maßgeblich sind die Seiten der Anbieter\. .*$/,function(m){return m[1]+(I?". All information without guarantee; the providers’ pages are authoritative. Entries marked “vermutlich” (probably), “ca.” (approx.) or “Einschätzung” (estimate) are not stated word for word by the provider but inferred from their information.":". Všechny údaje bez záruky, rozhodující jsou stránky pořadatelů. Údaje s „vermutlich“ (pravděpodobně), „ca.“ (cca) nebo „Einschätzung“ (odhad) nejsou doslova na stránce pořadatele, ale jsou z jeho údajů odvozené.");}],
[/^U9 2018–19 · .*Ab Saison 2027\/28 verschieben sich alle Klassen um ein Jahr\.$/,function(m){return m[0].replace(/\. Ab Saison 2027\/28 verschieben sich alle Klassen um ein Jahr\.$/,I?". From season 2027/28 all groups shift by one year.":". Od sezóny 2027/28 se všechny kategorie posunou o jeden rok.");}]
];
/* Häufige Angaben in den Termindaten (nur in Feldern wie Preis, Plätze, Jahrgänge) */
var PH=[
[/\bnicht angegeben\b/g,["neuvedeno","not stated"]],[/– Stand (\d\d?\.\d\d?\.\d{4})/g,["– stav k $1","– as of $1"]],[/\bStand (\d\d?\.\d\d?\.\d{4})/g,["stav k $1","as of $1"]],
[/\b(\d+) Plätze frei\b/g,["$1 volných míst","$1 places free"]],[/\b(\d+) frei\b/g,["$1 volných","$1 free"]],[/\b(\d+) belegt\b/g,["$1 obsazeno","$1 taken"]],
[/\bausgebucht\b/gi,["obsazeno","fully booked"]],[/\bWARTELISTE\b|\bWarteliste\b/g,["pořadník","waiting list"]],
[/\bab (\d+) Jahren\b/g,["od $1 let","from age $1"]],[/\b(\d+)\s?[–-]\s?(\d+) Jahre\b/g,["$1–$2 let","ages $1–$2"]],[/\b(\d+) Jahre\b/g,["$1 let","$1 years"]],
[/\bJahrgänge?\b/g,["ročníky","birth years"]],[/\bJg\./g,["roč.","born"]],[/\bund jünger\b/g,["a mladší","and younger"]],[/\bund älter\b/g,["a starší","and older"]],
[/\bpro Tag\b/g,["za den","per day"]],[/\bpro Einheit\b/g,["za jednotku","per session"]],[/\bpro Woche\b/g,["za týden","per week"]],[/\binkl\./g,["vč.","incl."]],
[/\bTorhüter\b/g,["brankáři","goalies"]],[/\bFeldspieler\b/g,["hráči v poli","skaters"]],[/\bkeine Jahrgänge\b/g,["bez ročníků","no birth years"]],[/\bkostenlos\b/g,["zdarma","free of charge"]],
[/\bbegrenzt\b/g,["omezeně","limited"]],[/\bnach Absprache\b/g,["po dohodě","by arrangement"]]
];
function tr0(t){return t;}
function tr(t,dataNode){var a=t.match(/^\s*/)[0],z=t.match(/\s*$/)[0],k=t.trim();if(!k)return null;
  if(EX.hasOwnProperty(k))return a+EX[k][I]+z;
  for(var i=0;i<RX.length;i++){var m=k.match(RX[i][0]);if(m)return a+RX[i][1](m)+z;}
  if(dataNode){var r=k;PH.forEach(function(p){r=r.replace(p[0],p[1][I]);});if(r!==k)return a+r+z;}
  return null;}
var SKIP=/^(SCRIPT|STYLE|TEXTAREA)$/;
function isData(el){return !!(el&&el.closest&&el.closest("dd,.chip"));}
function noTr(el){return !el||!!el.closest("#impressum,.card h3,.who,.notiz,.ctitle,details.wk>summary,[data-notr],#orteListe,.cn,.prov a,#fAnb,#woSum,#anbSum");}
function doText(n){var p=n.parentElement;if(!p||noTr(p)||p.__hkDone===n.nodeValue)return;var r=tr(n.nodeValue,isData(p));if(r!==null&&r!==n.nodeValue){n.nodeValue=r;}p.__hkDone=n.nodeValue;}
var ATTR=["placeholder","aria-label","title","label"];
function doEl(el){if(el.nodeType!==1||el.closest("#impressum"))return;ATTR.forEach(function(a){if(el.hasAttribute(a)){var v=el.getAttribute(a),r=tr(v,false);if(r!==null&&r!==v)el.setAttribute(a,r);}});
  if(el.tagName==="OPTION"&&el.closest("#fAnb")&&el.value===""&&el.textContent==="Alle")el.textContent=EX["Alle"][I];
  if(el.tagName==="OPTION"&&!el.closest("#orteListe,#fAnb")){var k=el.textContent.trim(),r=REG.hasOwnProperty(k)?REG[k][I]:tr(el.textContent,false);if(r!==null&&r!==el.textContent)el.textContent=r;}}
function walk(root){if(root.nodeType===3){doText(root);return;}if(root.nodeType!==1||root.id==="impressum")return;doEl(root);
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:function(n){if(n.nodeType===1&&(n.id==="impressum"||SKIP.test(n.tagName)))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});
  var n,ts=[];while(n=w.nextNode())ts.push(n);ts.forEach(function(n){n.nodeType===3?doText(n):doEl(n);});}
var busy=false;
var mo=new MutationObserver(function(list){if(busy)return;busy=true;try{list.forEach(function(m){if(m.type==="characterData")doText(m.target);else if(m.type==="attributes")doEl(m.target);else m.addedNodes.forEach(walk);});}finally{busy=false;}});
function start(){busy=true;walk(document.body);busy=false;if(typeof window.woSum==="function")try{woSum();anbSum();}catch(_){}
  mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["aria-label","placeholder","title"]});
  document.title=I?"Hockeykalender – youth hockey camps, tryouts & training":"Hockeykalender – kempy, tryouty a tréninky pro mládež";}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
