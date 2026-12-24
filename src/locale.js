'use strict';
// Only interface strings pass through this catalogue. Run IDs and CSV keys are unchanged.
let de=false;
const german={
'Engineering toolkit':'Ingenieurwerkzeuge','Deposition workbench':'Laserauftrag','Beam profile':'Strahlprofil','Analyze runs':'Auswertung','Methods':'Methoden','Dark mode':'Dunkelmodus',
'Synthetic example':'Simulationsdaten','My experiments':'Meine Versuche','Edited example':'Bearbeitetes Beispiel','Imported data':'Importierte Daten','New dataset':'Neuer Datensatz','Import CSV':'CSV laden','Export':'Exportieren','Run parameters':'Versuchsparameter','Reset':'Zurücksetzen','Cancel edit':'Abbrechen','Add run':'Versuch hinzufügen','Update run':'Änderungen speichern',
'Run ID':'Versuchs-ID','Laser power':'Laserleistung','Scan speed':'Scangeschwindigkeit','Spot diameter':'Spotdurchmesser','Track length':'Spurlänge','Powder feed':'Pulverstrom','Resistance':'Widerstand','Optional':'Optional','Power (W)':'Leistung (W)','Speed (mm/s)':'Tempo (mm/s)','Diameter (mm)':'Durchmesser (mm)','Unknown':'Unbekannt',
'Standard uncertainties':'Standardunsicherheiten','Enter independent standard uncertainties in the indicated units. Leave unknowns blank.':'Unabhängige Standardunsicherheiten in den angegebenen Einheiten eingeben. Unbekannte Werte leer lassen.',
'Live preview':'Vorschau','Editing':'Bearbeiten','Line energy':'Streckenenergie','Area energy':'Flächenenergie','Scan time':'Scandauer','Track energy':'Spurenergie','Powder per length':'Pulver je Länge','Powder supplied':'Pulverzufuhr','Run comparison':'Versuchsvergleich',
'Resistance vs. line energy':'Widerstand und Streckenenergie','Power vs. scan speed':'Leistung und Scangeschwindigkeit','Powder vs. line energy':'Pulver und Streckenenergie','Chart variables':'Diagrammvariablen',
'Line energy (J/mm)':'Streckenenergie (J/mm)','Resistance (Ω)':'Widerstand (Ω)','Scan speed (mm/s)':'Scangeschwindigkeit (mm/s)','Powder (mg/mm)':'Pulver (mg/mm)',
'Compare two runs':'Zwei Versuche vergleichen','Swap':'Tauschen','Baseline':'Referenz','Comparison':'Vergleich','Power × speed':'Leistung × Tempo','Heatmap metric':'Farbskala','Mean resistance':'Mittlerer Widerstand','Resistance SD':'Standardabweichung R',
'Select a cell for run IDs and statistics. Blank cells have no value for the selected metric. Check geometry, feed and measurement conditions before comparing.':'Zelle auswählen, um Versuchs-IDs und Statistik anzuzeigen. Leere Felder enthalten keinen Wert. Vor dem Vergleich Geometrie, Pulverstrom und Messbedingungen prüfen.',
'Experiment log':'Versuchsprotokoll','Load example':'Beispiel laden','Power':'Leistung','Speed':'Tempo','Spot Ø':'Spot-Ø','Track':'Spur','Feed':'Pulverstrom','Actions':'Aktionen','Edit':'Ändern','Remove':'Löschen','Close':'Schließen',
'OpenLaser v0.3.0 · Single-pass analysis only.':'OpenLaser v0.3.0 · Nur für Einzelspuren.','Runs stay in this tab. Export before closing or reloading.':'Versuche bleiben in diesem Tab. Vor dem Schließen oder Neuladen exportieren.',
'Gaussian beam profile':'Gaußsches Strahlprofil','Ideal TEM₀₀':'Ideales TEM₀₀-Profil','Uses the live power and spot diameter. The diameter must be the full 1/e² width at the sample plane.':'Das Profil nutzt die aktuelle Leistung und den Spotdurchmesser. Der Durchmesser muss der vollen 1/e²-Breite an der Probe entsprechen.',
'Peak irradiance':'Spitzenbestrahlungsstärke','At cursor':'Am Messpunkt','Distance from center':'Abstand zur Mitte','Enter valid run parameters to see the profile.':'Für das Profil gültige Werte eingeben.',
'Normalized beam cross-section and radial power circle':'Normiertes Strahlprofil und Kreis mit gewähltem Radius',
'Schematic of a laser spot on a substrate with powder feed':'Laserfleck auf einem Substrat mit Pulverzufuhr',
'Save at least two runs to compare them.':'Mindestens zwei Versuche für den Vergleich speichern.','Choose two different runs.':'Zwei unterschiedliche Versuche auswählen.',
'Spot Ø (mm)':'Spot-Ø (mm)','Track (mm)':'Spur (mm)','Feed (g/min)':'Pulver (g/min)','Line (J/mm)':'Strecke (J/mm)','Area (J/mm²)':'Fläche (J/mm²)','Supplied (mg)':'Zufuhr (mg)','u(line) (J/mm)':'u(Strecke) (J/mm)','u(area) (J/mm²)':'u(Fläche) (J/mm²)',
'Power (W) down the rows · Scan speed (mm/s) across':'Zeilen: Leistung (W) · Spalten: Scangeschwindigkeit (mm/s)',
'Save a run to see its power and speed.':'Einen Versuch speichern, um Leistung und Geschwindigkeit zu sehen.',
'SD needs at least two readings at the same power and speed.':'Die Standardabweichung erfordert zwei Messungen bei gleicher Leistung und Geschwindigkeit.',
'No resistance readings supplied.':'Keine Widerstandswerte eingegeben.','Sparse dataset · showing recorded pairs only':'Dünn besetzter Datensatz · nur erfasste Kombinationen',
'Mixed feed, track length or diameter. Interpret the spread with care.':'Pulverstrom, Spurlänge oder Durchmesser variieren. Streuung vorsichtig interpretieren.',
'No measured resistance values yet.':'Noch keine Widerstandswerte erfasst.',
'Discard draft?':'Entwurf verwerfen?','Opening this run will replace the current input values.':'Beim Öffnen werden die aktuellen Eingaben ersetzt.','Edit run':'Versuch bearbeiten','Cancel':'Abbrechen',
'This removes the run from the current log.':'Dieser Versuch wird aus dem Protokoll entfernt.','Remove run':'Versuch löschen',
'Replace current dataset?':'Aktuellen Datensatz ersetzen?','Replace dataset':'Datensatz ersetzen','This will replace all saved runs and the current draft. Export first if you need to keep them.':'Alle gespeicherten Versuche und der Entwurf werden ersetzt. Zum Aufbewahren zuerst exportieren.',
'That ID is in use. Choose another or edit the existing run.':'Diese ID ist vergeben. Andere ID wählen oder Versuch bearbeiten.',
'Dataset full. Export before starting a new one.':'Datensatz voll. Vor einem neuen Datensatz exportieren.',
'Export results':'Ergebnisse exportieren','Calculation methods':'Berechnungsmethoden',
'File exceeds 2 MB.':'Die Datei ist größer als 2 MB.','Check column names. Start with the CSV template.':'Spaltennamen anhand der CSV-Vorlage prüfen.',
'Add at least one data row.':'Mindestens eine Datenzeile ergänzen.','Unexpected column count.':'Unerwartete Spaltenanzahl.',
'Limit is 1000 runs per dataset.':'Höchstens 1000 Versuche pro Datensatz.',
'Run ID must start with a letter or digit. Use up to 40 letters, digits, spaces or . _ ( ) -':'ID mit Buchstabe oder Ziffer beginnen. Maximal 40 Buchstaben, Ziffern, Leerzeichen oder . _ ( ) -',
'Result outside numeric range. Check units.':'Ergebnis außerhalb des Zahlenbereichs. Einheiten prüfen.','Uncertainty outside numeric range.':'Unsicherheit außerhalb des Zahlenbereichs.'
};
function tr(text){return de && Object.hasOwn(german,text)?german[text]:text}
function validationText(message){
  if(!de) return message;
  const line=message.match(/^Line (\d+): (.*)$/);
  if(line) return 'Zeile '+line[1]+': '+validationText(line[2]);
  if(message.startsWith('Duplicate run ID ')) return 'Doppelte Versuchs-ID '+message.slice(17);
  return tr(message).replace(' must be positive.',' muss positiv sein.').replace(' must be zero or positive, or left blank.',' muss mindestens null oder leer sein.');
}
const methodDE=`<p>Modell einer Einzelspur bei konstanter Geschwindigkeit. P bezeichnet die mittlere einfallende Leistung (W), v die Geschwindigkeit (mm/s), d den Spotdurchmesser an der Probe (mm), L die Spurlänge (mm) und F den Pulverstrom (g/min).</p>
<ul><li>Streckenenergie = P / v</li><li>Nominelle Flächenenergie = P / (v × d)</li><li>Scandauer = L / v</li><li>Spurenergie = P × L / v</li><li>Pulver je Länge = 1000 × F / (60 × v)</li><li>Zugeführtes Pulver = Pulver je Länge × L</li></ul>
<p>Absorption, Vorlauf und Einfangwirkungsgrad bleiben unberücksichtigt. Den gemessenen Widerstand nur bei vergleichbarer Geometrie und identischen Messbedingungen vergleichen.</p>
<p>Für die Stichprobenstandardabweichung wird durch n − 1 geteilt. Das Protokoll fasst alle Einstellungen zusammen. Die Farbkarte gruppiert identische Leistungs- und Geschwindigkeitswerte ohne Interpolation. Für die Streuung sind mindestens zwei Messungen erforderlich.</p>
<p>Unabhängige Standardunsicherheiten werden linearisiert fortgepflanzt. Die relative Unsicherheit der Streckenenergie ist die Wurzel der Summe der Quadrate von u(P)/P und u(v)/v. Für die Flächenenergie kommt das Quadrat von u(d)/d hinzu. Unbekannte Werte leer lassen. Korrelationen und weitere systematische Effekte werden nicht erfasst.</p>
<p>Ideales Gaußprofil mit w = d/2 und I(r) = 2P/(πw²) × exp(−2r²/w²). Es gilt nur für einen kreisförmigen Strahl in der Probenebene.</p>
<p>Alle Beispieldaten sind synthetisch. Vor der Eingabe eigener Daten einen neuen Datensatz anlegen. Die Ergebnisse sind keine Betriebsgrenzwerte.</p><p><a href="https://doi.org/10.3791/56966" rel="noopener noreferrer" target="_blank">Quelle zu Energie- und Pulverdichte</a></p>`;
