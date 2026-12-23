/* QUADLUD — Soleil-Lune pedagogical pattern registry (R4, A1).
 * Copyright © 2026 Serge Benoliel. All rights reserved.
 * Generated data from exact private research registry blob 3cee2b8badf584c8cddc836867935fe20cdfcf18.
 * Read-only metadata; not a recognizer, solver, or proof validator.
 */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.QuadludTangoPatternRegistry=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const SOURCE_BLOB='3cee2b8badf584c8cddc836867935fe20cdfcf18';
  const VERSION=1;
  function deepFreeze(value){
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){
      for(const child of Object.values(value))deepFreeze(child);
      Object.freeze(value);
    }
    return value;
  }
  const registry=deepFreeze({
  "schema": 2,
  "game": "tango",
  "boardSize": 6,
  "status": "human-validated-r3-research-registry",
  "validatedAt": "2026-09-08",
  "sourceArtifacts": [
    "tango-pattern-library.v1.json",
    "tango-pattern-r2-promotions.v1.json",
    "PATTERN_R3.md"
  ],
  "contract": {
    "hiddenSolutionAllowed": false,
    "engineRemainsSourceOfTruth": true,
    "patternMayProposeOnlyFromVisibleState": true,
    "patternConclusionMustBeExactlyRevalidatable": true,
    "patternMatchIsPedagogicalMacro": true
  },
  "symmetries": [
    "reverse-line",
    "transpose-row-column",
    "invert-sun-moon"
  ],
  "presentationContract": {
    "progressive": [
      "where",
      "rule",
      "why",
      "move"
    ],
    "visualRoles": [
      "context",
      "substep-focus",
      "conclusion"
    ],
    "showPatternNameBeforePrimitiveProof": true,
    "expandPrimitiveProofOnDemand": true
  },
  "patterns": [
    {
      "id": "TANGO-P001",
      "slug": "equality-echo",
      "nameFr": "Écho d’égalité",
      "nameEn": "Equality Echo",
      "expertiseTier": 1,
      "recognitionClass": "local-value-relation",
      "engineRules": [
        "RELATION_PROPAGATION"
      ],
      "mnemonicFr": "Avec une valeur et un =, recopier la valeur."
    },
    {
      "id": "TANGO-P002",
      "slug": "opposition-flip",
      "nameFr": "Bascule d’opposition",
      "nameEn": "Opposition Flip",
      "expertiseTier": 1,
      "recognitionClass": "local-value-relation",
      "engineRules": [
        "RELATION_PROPAGATION"
      ],
      "mnemonicFr": "Avec une valeur et un ×, inverser la valeur."
    },
    {
      "id": "TANGO-P003",
      "slug": "double-lock",
      "nameFr": "Double verrou",
      "nameEn": "Double Lock",
      "expertiseTier": 1,
      "recognitionClass": "local-triple",
      "engineRules": [
        "TRIPLE_CONSTRAINT"
      ],
      "mnemonicFr": "Deux identiques côte à côte repoussent le troisième."
    },
    {
      "id": "TANGO-P004",
      "slug": "sandwich",
      "nameFr": "Sandwich",
      "nameEn": "Sandwich",
      "expertiseTier": 1,
      "recognitionClass": "local-triple",
      "engineRules": [
        "TRIPLE_CONSTRAINT"
      ],
      "mnemonicFr": "Deux identiques encadrent forcément l’opposé."
    },
    {
      "id": "TANGO-P005",
      "slug": "full-quota",
      "nameFr": "Quota plein",
      "nameEn": "Full Quota",
      "expertiseTier": 1,
      "recognitionClass": "whole-line-quota",
      "engineRules": [
        "BALANCE_QUOTA"
      ],
      "mnemonicFr": "Trois exemplaires remplissent le quota : tout le reste est opposé."
    },
    {
      "id": "TANGO-P006",
      "slug": "repelled-equal-pair",
      "nameFr": "Paire égale repoussée",
      "nameEn": "Repelled Equal Pair",
      "expertiseTier": 2,
      "recognitionClass": "local-relation-composition",
      "engineRules": [
        "TRIPLE_CONSTRAINT",
        "RELATION_PROPAGATION"
      ],
      "mnemonicFr": "Une paire = près d’un A doit prendre l’autre symbole."
    },
    {
      "id": "TANGO-P007",
      "slug": "edge-double",
      "nameFr": "Double au bord",
      "nameEn": "Edge Double",
      "expertiseTier": 3,
      "recognitionClass": "whole-line-geometry",
      "engineRules": [
        "COMMON_CONSEQUENCE"
      ],
      "mnemonicFr": "Un double au bord contraint l’autre extrémité."
    },
    {
      "id": "TANGO-P008",
      "slug": "twin-edges",
      "nameFr": "Bords jumeaux",
      "nameEn": "Twin Edges",
      "expertiseTier": 3,
      "recognitionClass": "whole-line-geometry",
      "engineRules": [
        "COMMON_CONSEQUENCE"
      ],
      "mnemonicFr": "Deux bords identiques repoussent leurs voisins intérieurs."
    },
    {
      "id": "TANGO-P009",
      "slug": "penultimate-mirror",
      "nameFr": "Miroir avant-bord",
      "nameEn": "Penultimate Mirror",
      "expertiseTier": 3,
      "recognitionClass": "whole-line-geometry-relation",
      "engineRules": [
        "LINE_DOMAIN_SUPPORT"
      ],
      "mnemonicFr": "Le miroir avant-bord fixe l’extrémité ; R3 inclut aussi sa forme relationnelle."
    },
    {
      "id": "TANGO-P010",
      "slug": "central-toggle",
      "nameFr": "Bascule centrale",
      "nameEn": "Central Toggle",
      "expertiseTier": 3,
      "recognitionClass": "whole-line-relation-geometry",
      "engineRules": [
        "LINE_DOMAIN_SUPPORT"
      ],
      "mnemonicFr": "Une paire = centrale détermine le bord opposé."
    },
    {
      "id": "TANGO-P011",
      "slug": "inverted-edge-pair",
      "nameFr": "Paire de bord inversée",
      "nameEn": "Inverted Edge Pair",
      "expertiseTier": 3,
      "recognitionClass": "whole-line-relation-geometry",
      "engineRules": [
        "RELATION_BALANCE"
      ],
      "mnemonicFr": "Une paire = de bord prend l’opposé du symbole imposé à l’autre bord."
    },
    {
      "id": "TANGO-P012",
      "slug": "reserved-opposite-pair",
      "nameFr": "Paire × réservée",
      "nameEn": "Reserved Opposite Pair",
      "expertiseTier": 2,
      "recognitionClass": "whole-line-set-relation",
      "engineRules": [
        "RELATION_BALANCE"
      ],
      "mnemonicFr": "Une paire × réserve déjà un Soleil et une Lune."
    },
    {
      "id": "TANGO-P013",
      "slug": "saturated-equal-pair",
      "nameFr": "Paire = saturée",
      "nameEn": "Saturated Equal Pair",
      "expertiseTier": 2,
      "recognitionClass": "whole-line-set-relation",
      "engineRules": [
        "RELATION_BALANCE"
      ],
      "mnemonicFr": "Une paire = ne peut pas dépasser le quota déjà presque rempli."
    },
    {
      "id": "TANGO-P014",
      "slug": "parity-chain",
      "nameFr": "Chaîne de parité",
      "nameEn": "Parity Chain",
      "expertiseTier": 2,
      "recognitionClass": "relation-chain-with-anchor",
      "engineRules": [
        "RELATION_CLOSURE",
        "RELATION_PROPAGATION"
      ],
      "mnemonicFr": "Depuis une valeur d’ancrage, suivre la parité des × le long de la chaîne."
    },
    {
      "id": "TANGO-P015",
      "slug": "inverse-equality-echo",
      "nameFr": "Écho inversé",
      "nameEn": "Inverse Equality Echo",
      "expertiseTier": 2,
      "recognitionClass": "whole-line-relation-macro",
      "engineRules": [
        "LINE_DOMAIN_SUPPORT"
      ],
      "mnemonicFr": "Un = révèle la trame opposée de relations ×."
    },
    {
      "id": "TANGO-P016",
      "slug": "double-opposite-reserve",
      "nameFr": "Double opposition",
      "nameEn": "Double Opposition",
      "expertiseTier": 2,
      "recognitionClass": "whole-line-set-relation",
      "engineRules": [
        "RELATION_BALANCE"
      ],
      "mnemonicFr": "Deux paires × réservent 2 Soleils et 2 Lunes ; les deux restantes sont opposées."
    },
    {
      "id": "TANGO-P017",
      "slug": "relation-chain",
      "nameFr": "Chaîne relationnelle",
      "nameEn": "Relation Chain",
      "expertiseTier": 2,
      "recognitionClass": "relation-chain-no-anchor",
      "engineRules": [
        "RELATION_CLOSURE"
      ],
      "mnemonicFr": "Sans ancrage : parité paire des × donne =, impaire donne × entre extrémités."
    },
    {
      "id": "TANGO-P018",
      "slug": "final-balanced-duo",
      "nameFr": "Duo final",
      "nameEn": "Final Duo",
      "expertiseTier": 2,
      "recognitionClass": "whole-line-quota-relation",
      "engineRules": [
        "BALANCE_QUOTA",
        "LINE_DOMAIN_SUPPORT"
      ],
      "mnemonicFr": "Avec 2 Soleils + 2 Lunes connus et deux trous, les deux trous sont opposés."
    }
  ]
});
  const byId=new Map(registry.patterns.map(pattern=>[pattern.id,pattern]));
  function get(id){return typeof id==='string'?byId.get(id)||null:null;}
  function list(){return registry.patterns;}
  return Object.freeze({VERSION,SOURCE_BLOB,registry,get,list});
});
