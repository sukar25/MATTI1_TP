/**
 * TP Techniques multimédia (MATI 1) : collecte des réponses dans Google Sheets.
 *
 * Script GÉNÉRIQUE : les colonnes des questions sont créées à partir de ce que la page envoie.
 * Si une nouvelle question apparaît plus tard, sa colonne est ajoutée automatiquement
 * (avant « Activités explorées »), sans toucher aux colonnes existantes.
 *
 * Installation : voir README.md. Marche attaché à un Google Sheet OU en script autonome
 * (script.google.com : exécutez une fois afficherLienFeuille). Puis Déployer → Nouveau
 * déploiement → Application Web, Exécuter en tant que : moi, Accès : Tout le monde.
 *
 * La page envoie un POST dont le corps est du JSON en text/plain (pas de requête préalable CORS) :
 *   { nom, prenom, groupe, envoyeLe,
 *     questions: [{ id, label, reponse }, …],
 *     activites: { explorees, total, detail: { a1: true, … } } }
 * Une ligne par étudiant : clé = nom + prénom + groupe normalisés. Un nouvel envoi met à jour
 * la même ligne et incrémente « Envois ». « Note /20 » et « Commentaire » ne sont jamais écrasées.
 */

var TITRE_CLASSEUR = 'TP Techniques multimédia MATI 1 — Réponses';
var NOM_FEUILLE = 'Réponses';
var COL_DEBUT = ['Horodatage', 'Nom', 'Prénom', 'Groupe', 'Envois'];
var COL_ACTIVITES = 'Activités explorées (/7)';
var COL_PROF = ['Note /20', 'Commentaire'];       // colonnes de l'enseignant : jamais écrites par le script
var ID_CLASSEUR = '';                               // facultatif : identifiant d'un classeur précis

/* ───────── Outils ───────── */

/** Clé d'un étudiant : minuscules, sans accents, espaces/tirets normalisés. */
function normaliser_(t) {
  return String(t == null ? '' : t)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[\s\-_'’.]+/g, ' ').trim();
}
function cle_(nom, prenom, groupe) {
  return normaliser_(nom) + '|' + normaliser_(prenom) + '|' + normaliser_(groupe);
}

/** Évite qu'un texte commençant par = + - @ soit lu comme une formule ; limite la taille d'une cellule. */
function texte_(v) {
  var s = String(v == null ? '' : v);
  if (s.length > 45000) s = s.slice(0, 45000) + '\n[… tronqué]';
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

/** Libellé de colonne d'une question (label envoyé par la page, sinon son id). */
function libelle_(q) {
  var l = String((q && (q.label || q.id)) || '').replace(/\s+/g, ' ').trim();
  return l.slice(0, 200);
}

/* ───────── Classeur et feuille ───────── */

/**
 * Classeur de destination :
 *  - script attaché à un Google Sheet (Extensions → Apps Script) : ce classeur ;
 *  - script autonome (script.google.com) : on crée UNE fois le classeur TITRE_CLASSEUR
 *    dans votre Google Drive et on mémorise son identifiant.
 */
function classeur_() {
  if (ID_CLASSEUR) return SpreadsheetApp.openById(ID_CLASSEUR);
  var actif = SpreadsheetApp.getActiveSpreadsheet();
  if (actif) return actif;
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('ID_CLASSEUR');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (err) { /* classeur supprimé : on en recrée un */ }
  }
  var ss = SpreadsheetApp.create(TITRE_CLASSEUR);
  props.setProperty('ID_CLASSEUR', ss.getId());
  return ss;
}

/**
 * À exécuter UNE fois depuis l'éditeur (menu des fonctions → afficherLienFeuille → Exécuter) :
 * donne les autorisations, crée le classeur si besoin et affiche son lien dans le journal d'exécution.
 */
function afficherLienFeuille() {
  var ss = classeur_();
  feuille_();
  Logger.log('Les réponses arriveront ici : ' + ss.getUrl());
  return ss.getUrl();
}

function feuille_() {
  var ss = classeur_();
  var sh = ss.getSheetByName(NOM_FEUILLE);
  if (!sh) {
    var premiere = ss.getSheets()[0];
    if (premiere && premiere.getLastRow() === 0) { sh = premiere; sh.setName(NOM_FEUILLE); }
    else sh = ss.insertSheet(NOM_FEUILLE);
  }
  if (sh.getLastRow() === 0) {
    var h = COL_DEBUT.concat([COL_ACTIVITES], COL_PROF);
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setFrozenColumns(4);
  }
  return sh;
}

/** Lit l'en-tête (ligne 1) : tableau de libellés. */
function entete_(sh) {
  var n = sh.getLastColumn();
  return n ? sh.getRange(1, 1, 1, n).getValues()[0].map(function (v) { return String(v); }) : [];
}

/**
 * Garantit que l'en-tête contient toutes les colonnes nécessaires.
 * Les questions inconnues sont insérées juste avant « Activités explorées » (ou à la fin).
 * Renvoie l'en-tête à jour.
 */
function preparerColonnes_(sh, libelles) {
  var h = entete_(sh);
  COL_DEBUT.forEach(function (c, i) {            // en-tête abîmé ou feuille réutilisée : on complète
    if (h.indexOf(c) < 0) { sh.insertColumnBefore(i + 1); sh.getRange(1, i + 1).setValue(c).setFontWeight('bold'); h = entete_(sh); }
  });
  [COL_ACTIVITES].concat(COL_PROF).forEach(function (c) {
    if (h.indexOf(c) < 0) { sh.getRange(1, h.length + 1).setValue(c).setFontWeight('bold'); h = entete_(sh); }
  });
  libelles.forEach(function (l) {
    if (!l || h.indexOf(l) >= 0) return;
    var pos = h.indexOf(COL_ACTIVITES) + 1;      // 1-based ; on insère avant cette colonne
    sh.insertColumnBefore(pos);
    sh.getRange(1, pos).setValue(l).setFontWeight('bold');
    h = entete_(sh);
  });
  return h;
}

/** Cherche la ligne (1-based) d'un étudiant ; 0 si absent. */
function trouverLigne_(sh, h, cle) {
  var der = sh.getLastRow();
  if (der < 2) return 0;
  var iN = h.indexOf('Nom'), iP = h.indexOf('Prénom'), iG = h.indexOf('Groupe');
  var v = sh.getRange(2, 1, der - 1, h.length).getValues();
  for (var i = 0; i < v.length; i++) {
    if (cle_(v[i][iN], v[i][iP], v[i][iG]) === cle) return i + 2;
  }
  return 0;
}

/** Enregistre (ajoute ou met à jour) la ligne de l'étudiant. Renvoie {ligne, envois}. */
function enregistrer_(sh, data, maintenant) {
  var qs = Array.isArray(data.questions) ? data.questions : [];
  if (!qs.length && data.reponses && typeof data.reponses === 'object') {      // ancien format {libellé: réponse}
    qs = Object.keys(data.reponses).map(function (k) { return { label: k, reponse: data.reponses[k] }; });
  }
  var h = preparerColonnes_(sh, qs.map(libelle_));
  var num = trouverLigne_(sh, h, cle_(data.nom, data.prenom, data.groupe));
  var iE = h.indexOf('Envois');
  var envois = num ? (Number(sh.getRange(num, iE + 1).getValue()) || 0) + 1 : 1;
  if (!num) num = Math.max(sh.getLastRow(), 1) + 1;

  var valeurs = {};                               // libellé de colonne → valeur
  valeurs['Horodatage'] = maintenant;
  valeurs['Nom'] = texte_(String(data.nom).trim());
  valeurs['Prénom'] = texte_(String(data.prenom).trim());
  valeurs['Groupe'] = texte_(String(data.groupe).trim());
  valeurs['Envois'] = envois;
  qs.forEach(function (q) { var l = libelle_(q); if (l) valeurs[l] = texte_(q.reponse); });
  var a = data.activites || {};
  if (a.explorees != null) valeurs[COL_ACTIVITES] = Number(a.explorees) || 0;

  /* On n'écrit que les colonnes connues, jamais celles de l'enseignant. Si elles forment un bloc
     continu à partir de la colonne A, une seule écriture ; sinon, cellule par cellule. */
  var cols = [];
  h.forEach(function (lib, i) {
    if (COL_PROF.indexOf(lib) >= 0) return;
    if (Object.prototype.hasOwnProperty.call(valeurs, lib)) cols.push(i);
  });
  var continu = cols.length && cols.every(function (c, k) { return c === k; });
  if (continu) {
    sh.getRange(num, 1, 1, cols.length).setValues([cols.map(function (i) { return valeurs[h[i]]; })]);
  } else {
    cols.forEach(function (i) { sh.getRange(num, i + 1).setValue(valeurs[h[i]]); });
  }
  return { ligne: num, envois: envois };
}

/* ───────── Points d'entrée Web ───────── */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data;
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || '');
  } catch (err) {
    return json_({ ok: false, error: 'JSON invalide' });
  }
  if (!data || !String(data.nom || '').trim() || !String(data.prenom || '').trim() || !String(data.groupe || '').trim()) {
    return json_({ ok: false, error: 'nom, prénom et groupe obligatoires' });
  }
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);                         // toute la classe envoie en même temps : une écriture à la fois
  } catch (err) {
    return json_({ ok: false, error: 'serveur occupé, réessayez' });
  }
  try {
    var res = enregistrer_(feuille_(), data, new Date());
    SpreadsheetApp.flush();
    return json_({ ok: true, ligne: res.ligne, envois: res.envois });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, service: 'TP Techniques multimédia MATI 1 – collecte des réponses' });
}
