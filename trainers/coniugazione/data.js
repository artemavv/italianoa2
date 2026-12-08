// Training data for the Coniugazione trainer (A2): regular verbs, present
// tense (modo indicativo, tempo presente).
//
// subjects: the English subjects shown in the prompts and the Italian person
//           they map to. "pronouns" are the Italian subject pronouns that may
//           optionally prefix the answer. He / she share a person and take
//           turns between verbs.
// verbs:    the Italian infinitive and its English [base, third-person-singular]
//           forms. The present tense is built by pack.js from the ending of the
//           infinitive (-are, -ere, -ire); "isc: true" marks -ire verbs that add
//           -isc- (finisco). Spelling changes (-care / -gare: cerchi; -iare:
//           studi) follow from the infinitive. The English verb must differ
//           between verbs, so every prompt is unique.
// notes:    usage notes shown after the answer. "text" uses **bold** and
//           *italic*. "for" lists tags; a note applies when the item has one
//           of them. Item tags: its group ("are", "ere", "ire", "isc"), its
//           person ("p:io", "p:tu", "p:lui", "p:noi", "p:voi", "p:loro"), its
//           verb ("v:cercare") and its spelling change, if any ("hard" for
//           -care / -gare, "iare" for -iare). A phrase can match several notes.

globalThis.CONIUGAZIONE_DATA = {
  subjects: [
    { en: "I",     person: "io",   pronouns: ["io"] },
    { en: "you",   person: "tu",   pronouns: ["tu"] },
    { en: "he",    person: "lui",  pronouns: ["lui"] },
    { en: "she",   person: "lui",  pronouns: ["lei"] },
    { en: "we",    person: "noi",  pronouns: ["noi"] },
    { en: "y'all", person: "voi",  pronouns: ["voi"] },
    { en: "they",  person: "loro", pronouns: ["loro"] }
  ],

  verbs: [
    // -are (first conjugation)
    { v: "parlare",    en: ["speak", "speaks"] },
    { v: "abitare",    en: ["live", "lives"] },
    { v: "lavorare",   en: ["work", "works"] },
    { v: "studiare",   en: ["study", "studies"] },
    { v: "mangiare",   en: ["eat", "eats"] },
    { v: "cominciare", en: ["start", "starts"] },
    { v: "guardare",   en: ["watch", "watches"] },
    { v: "ascoltare",  en: ["listen", "listens"] },
    { v: "aspettare",  en: ["wait", "waits"] },
    { v: "comprare",   en: ["buy", "buys"] },
    { v: "arrivare",   en: ["arrive", "arrives"] },
    { v: "cercare",    en: ["look for", "looks for"] },
    { v: "giocare",    en: ["play", "plays"] },
    { v: "pagare",     en: ["pay", "pays"] },

    // -ere (second conjugation)
    { v: "scrivere",   en: ["write", "writes"] },
    { v: "leggere",    en: ["read", "reads"] },
    { v: "prendere",   en: ["take", "takes"] },
    { v: "vedere",     en: ["see", "sees"] },
    { v: "vendere",    en: ["sell", "sells"] },
    { v: "chiudere",   en: ["close", "closes"] },
    { v: "mettere",    en: ["put", "puts"] },
    { v: "rispondere", en: ["answer", "answers"] },

    // -ire (third conjugation)
    { v: "dormire",    en: ["sleep", "sleeps"] },
    { v: "partire",    en: ["leave", "leaves"] },
    { v: "aprire",     en: ["open", "opens"] },
    { v: "sentire",    en: ["hear", "hears"] },

    // -ire with -isc-
    { v: "finire",     en: ["finish", "finishes"], isc: true },
    { v: "capire",     en: ["understand", "understands"], isc: true },
    { v: "preferire",  en: ["prefer", "prefers"], isc: true },
    { v: "pulire",     en: ["clean", "cleans"], isc: true }
  ],

  notes: [
    { text: "Verbs in **-are** (first conjugation): remove *-are* and add **-o, -i, -a, -iamo, -ate, -ano**: *parlo, parli, parla, parliamo, parlate, parlano*.",
      for: ["are"] },
    { text: "Verbs in **-ere** (second conjugation): remove *-ere* and add **-o, -i, -e, -iamo, -ete, -ono**: *scrivo, scrivi, scrive, scriviamo, scrivete, scrivono*.",
      for: ["ere"] },
    { text: "Verbs in **-ire** (third conjugation): remove *-ire* and add **-o, -i, -e, -iamo, -ite, -ono**: *dormo, dormi, dorme, dormiamo, dormite, dormono*. Only the *voi* ending differs from the *-ere* verbs (*dormite*, but *scrivete*).",
      for: ["ire"] },
    { text: "Some **-ire** verbs (*finire, capire, preferire, pulire*) add **-isc-** between the stem and the ending in every person except *noi* and *voi*: *finisco, finisci, finisce, finiamo, finite, finiscono*. The infinitive does not show it, so learn these verbs as a group.",
      for: ["isc"] },
    { text: "Verbs in **-care** and **-gare** add an **h** before an ending that starts with *i*, to keep the hard sound of *c* and *g*: *cerco → cerchi, cerchiamo*; *pago → paghi, paghiamo*.",
      for: ["hard"] },
    { text: "Verbs in **-iare** keep only one *i* when the ending starts with *i*: *studi* (not *studii*), *mangiamo* (not *mangiiamo*), *cominci*.",
      for: ["iare"] },
    { text: "The **noi** ending is **-iamo** in all three conjugations: *parliamo, scriviamo, dormiamo*.",
      for: ["p:noi"] },
    { text: "The **loro** form is stressed on the same syllable as the *io* form, never on the ending (stressed syllable in bold): **a**bito → **a**bitano, **scri**vo → **scri**vono.",
      for: ["p:loro"] },
    { text: "*Lui* (he), *lei* (she) and the formal *Lei* (you, polite) all use the same verb form: *lui scrive, lei scrive, Lei scrive*.",
      for: ["p:lui"] },
    { text: "*Leggere*: the spelling is regular, but the sound of *g* changes: hard in **leggo, leggono**, soft in **leggi, legge, leggiamo, leggete**.",
      for: ["v:leggere"] },
    { text: "*Ascoltare* (listen **to**), *aspettare* (wait **for**) and *guardare* (look **at**) take a direct object in Italian, with no preposition: *ascolto la radio*, *aspetto l'autobus*, *guardo la TV*.",
      for: ["v:ascoltare", "v:aspettare", "v:guardare"] },
    { text: "*Cercare* means *to look for*: no preposition in Italian (*cerco le chiavi*, I'm looking for the keys).",
      for: ["v:cercare"] }
  ]
};
