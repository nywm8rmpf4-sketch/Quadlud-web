/* QUADLUD · Copyright © 2026 Serge Benoliel. All rights reserved. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.QuadludInitialReturn=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const entries={
  "en": {
    "destination": "the initial grid",
    "action": "Return to {destination} (undo {distance} move)"
  },
  "zh": {
    "destination": "初始棋盘",
    "action": "返回{destination}（撤销 {distance} 步）"
  },
  "hi": {
    "destination": "शुरुआती ग्रिड",
    "action": "{destination} पर लौटें ({distance} चाल पूर्ववत करें)"
  },
  "es": {
    "destination": "la cuadrícula inicial",
    "action": "Volver a {destination} (deshacer {distance} jugada)"
  },
  "ar": {
    "destination": "الشبكة الأصلية",
    "action": "العودة إلى {destination} (عدد النقلات المراد التراجع عنها: {distance})"
  },
  "fr": {
    "destination": "la grille initiale",
    "action": "Revenir à {destination} (annuler {distance} coup)"
  },
  "bn": {
    "destination": "প্রাথমিক অবস্থার ছকে",
    "action": "{destination} ফিরে যান ({distance}টি চাল পূর্বাবস্থায় নিন)"
  },
  "pt": {
    "destination": "grelha inicial",
    "action": "Voltar à {destination} (desfazer {distance} jogada)"
  },
  "id": {
    "destination": "kisi awal",
    "action": "Kembali ke {destination} (urungkan {distance} langkah)"
  },
  "ur": {
    "destination": "ابتدائی گرڈ",
    "action": "{destination} پر واپس جائیں ({distance} چال واپس لیں)"
  },
  "bg": {
    "destination": "началната решетка",
    "action": "Връщане към {destination} (отмяна на {distance} ход)"
  },
  "hr": {
    "destination": "početnu mrežu",
    "action": "Povratak na {destination} (poništi {distance} potez)"
  },
  "cs": {
    "destination": "počáteční mřížku",
    "action": "Vrátit se na {destination} (vrátit {distance} tah)"
  },
  "da": {
    "destination": "det oprindelige gitter",
    "action": "Gå tilbage til {destination} (fortryd {distance} træk)"
  },
  "nl": {
    "destination": "het oorspronkelijke raster",
    "action": "Terug naar {destination} ({distance} zet ongedaan maken)"
  },
  "et": {
    "destination": "algse ruudustiku juurde",
    "action": "Tagasi {destination} (võta {distance} käik tagasi)"
  },
  "fi": {
    "destination": "alkuperäiseen ruudukkoon",
    "action": "Palaa {destination} (kumoa {distance} siirto)"
  },
  "de": {
    "destination": "ursprünglichen Raster",
    "action": "Zurück zum {destination} ({distance} Zug rückgängig machen)"
  },
  "el": {
    "destination": "αρχικό πλέγμα",
    "action": "Επιστροφή στο {destination} (αναίρεση {distance} κίνησης)"
  },
  "hu": {
    "destination": "a kezdeti rácshoz",
    "action": "Vissza {destination} ({distance} lépés visszavonása)"
  },
  "ga": {
    "destination": "an ngreille tosaigh",
    "action": "Fill ar {destination} (cealaigh {distance} bhogadh)"
  },
  "it": {
    "destination": "griglia iniziale",
    "action": "Torna alla {destination} (annulla {distance} mossa)"
  },
  "lv": {
    "destination": "sākotnējā režģa",
    "action": "Atgriezties pie {destination} (atsaukt {distance} gājienu)"
  },
  "lt": {
    "destination": "pradinį tinklelį",
    "action": "Grįžti į {destination} (atšaukti {distance} ėjimą)"
  },
  "mt": {
    "destination": "gradilja inizjali",
    "action": "Mur lura għall-{destination} (għadd ta’ mossi li se jiġu annullati: {distance})"
  },
  "pl": {
    "destination": "początkowej planszy",
    "action": "Wróć do {destination} (cofnij {distance} ruch)"
  },
  "ro": {
    "destination": "grila inițială",
    "action": "Revino la {destination} (anulează {distance} mutare)"
  },
  "sk": {
    "destination": "počiatočnú mriežku",
    "action": "Vrátiť sa na {destination} (vrátiť {distance} ťah)"
  },
  "sl": {
    "destination": "začetno mrežo",
    "action": "Vrni se na {destination} (razveljavi {distance} potezo)"
  },
  "sv": {
    "destination": "det ursprungliga rutnätet",
    "action": "Tillbaka till {destination} (ångra {distance} drag)"
  }
};
  function valid(text,names){
    if(typeof text!=='string'||!text.trim()||/[<>&{}\u202a-\u202e\u2066-\u2069]/.test(text.replace(/\{[a-z]+\}/g,'')))return false;
    return Array.from(text.matchAll(/\{([a-z]+)\}/g),m=>m[1]).sort().join(',')===names;
  }
  // Singular action, valid only for the immediate initial position.
  function button(catalog,language,distance){
    if(distance!==1||typeof language!=='string'||!Object.hasOwn(entries,language)||
       !catalog?.SUPPORTED_LANGS?.includes(language)||!catalog.RTL_LANGS?.has)return null;
    const pair=entries[language];
    if(!pair||!Object.hasOwn(pair,'destination')||!Object.hasOwn(pair,'action'))return null;
    const {destination,action}=pair;
    if(destination==='ngInitialDestination'||action==='ngReturnInitial'||!valid(destination,'')||!valid(action,'destination,distance'))return null;
    const count=catalog.RTL_LANGS.has(language)?'\u2066'+distance+'\u2069':String(distance);
    return action.replace(/\{(destination|distance)\}/g,(_,k)=>k==='destination'?destination:count);
  }
  return Object.freeze({button});
});
