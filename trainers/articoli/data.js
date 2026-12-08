// Training data for the Articoli trainer (A2): the definite and indefinite
// articles of Italian nouns, singular and plural.
//
// nouns: the singular and the plural, each written with its definite article
//        ("la vespa", "le vespe"; "l'amico" with no space after l'), and the
//        English [singular, plural]. "tags" marks nouns a note explains:
//          ma       masculine noun in -a (il problema)
//          fo       feminine noun in -o (la mano)
//          short    shortened word, same in the plural (la foto, le foto)
//          foreign  foreign word, same in the plural (il film, i film)
//          accent   ends in a stressed vowel, same in the plural (la città)
//          irr      irregular plural (l'uomo, gli uomini)
//        Nouns whose plural is the same as the singular need short, foreign
//        or accent. The tests check every article against the rules in
//        pack.js (gender from the article, first letters of the noun). The
//        indefinite articles are not listed: pack.js gives them by the rules.
// notes: usage notes shown after the answer. "text" uses **bold** and
//        *italic*. "for" lists tags; a note applies when the item has one of
//        them. Item tags: "<gender>:<start>" for the definite article
//        ("m:cons", "m:lo", "m:vowel", "f:cons", "f:lo", "f:vowel"; "lo" =
//        s + consonant, z, gn, ps, pn, x, y), "ind:<gender>:<start>" for the
//        indefinite one ("ind:m:vowel"), the number ("sg", "pl"), kind and
//        number ("def:pl", "ind:pl"), "h" (silent h), "alcuni" (a plural shown
//        as "(alcuni) film") and the noun's own tags.

globalThis.ARTICOLI_DATA = {
  nouns: [
    // Masculine, before a consonant: il / i
    { sg: "il libro",      pl: "i libri",       en: ["book", "books"] },
    { sg: "il gatto",      pl: "i gatti",       en: ["cat", "cats"] },
    { sg: "il ragazzo",    pl: "i ragazzi",     en: ["boy", "boys"] },
    { sg: "il tavolo",     pl: "i tavoli",      en: ["table", "tables"] },
    { sg: "il treno",      pl: "i treni",       en: ["train", "trains"] },
    { sg: "il giorno",     pl: "i giorni",      en: ["day", "days"] },
    { sg: "il fiore",      pl: "i fiori",       en: ["flower", "flowers"] },
    { sg: "il cane",       pl: "i cani",        en: ["dog", "dogs"] },
    { sg: "il mese",       pl: "i mesi",        en: ["month", "months"] },
    { sg: "il problema",   pl: "i problemi",    en: ["problem", "problems"], tags: ["ma"] },
    { sg: "il programma",  pl: "i programmi",   en: ["programme", "programmes"], tags: ["ma"] },
    { sg: "il cinema",     pl: "i cinema",      en: ["cinema", "cinemas"], tags: ["short"] },
    { sg: "il film",       pl: "i film",        en: ["film", "films"], tags: ["foreign"] },
    { sg: "il bar",        pl: "i bar",         en: ["café", "cafés"], tags: ["foreign"] },
    { sg: "il computer",   pl: "i computer",    en: ["computer", "computers"], tags: ["foreign"] },
    { sg: "il caffè",      pl: "i caffè",       en: ["coffee", "coffees"], tags: ["accent"] },

    // Feminine, before a consonant: la / le
    { sg: "la vespa",      pl: "le vespe",      en: ["wasp", "wasps"] },
    { sg: "la casa",       pl: "le case",       en: ["house", "houses"] },
    { sg: "la ragazza",    pl: "le ragazze",    en: ["girl", "girls"] },
    { sg: "la chiave",     pl: "le chiavi",     en: ["key", "keys"] },
    { sg: "la notte",      pl: "le notti",      en: ["night", "nights"] },
    { sg: "la lezione",    pl: "le lezioni",    en: ["lesson", "lessons"] },
    { sg: "la borsa",      pl: "le borse",      en: ["bag", "bags"] },
    { sg: "la settimana",  pl: "le settimane",  en: ["week", "weeks"] },
    { sg: "la scuola",     pl: "le scuole",     en: ["school", "schools"] },
    { sg: "la studentessa", pl: "le studentesse", en: ["student (female)", "students (female)"] },
    { sg: "la zia",        pl: "le zie",        en: ["aunt", "aunts"] },
    { sg: "la mano",       pl: "le mani",       en: ["hand", "hands"], tags: ["fo"] },
    { sg: "la radio",      pl: "le radio",      en: ["radio", "radios"], tags: ["short"] },
    { sg: "la foto",       pl: "le foto",       en: ["photo", "photos"], tags: ["short"] },
    { sg: "la moto",       pl: "le moto",       en: ["motorbike", "motorbikes"], tags: ["short"] },
    { sg: "la città",      pl: "le città",      en: ["city", "cities"], tags: ["accent"] },

    // Masculine, before s + consonant, z, gn, ps, y: lo / gli
    { sg: "lo studente",   pl: "gli studenti",  en: ["student (male)", "students (male)"] },
    { sg: "lo zaino",      pl: "gli zaini",     en: ["backpack", "backpacks"] },
    { sg: "lo zio",        pl: "gli zii",       en: ["uncle", "uncles"] },
    { sg: "lo specchio",   pl: "gli specchi",   en: ["mirror", "mirrors"] },
    { sg: "lo scontrino",  pl: "gli scontrini", en: ["receipt", "receipts"] },
    { sg: "lo stipendio",  pl: "gli stipendi",  en: ["salary", "salaries"] },
    { sg: "lo sciopero",   pl: "gli scioperi",  en: ["strike", "strikes"] },
    { sg: "lo sport",      pl: "gli sport",     en: ["sport", "sports"], tags: ["foreign"] },
    { sg: "lo gnocco",     pl: "gli gnocchi",   en: ["gnocco (dumpling)", "gnocchi (dumplings)"] },
    { sg: "lo psicologo",  pl: "gli psicologi", en: ["psychologist", "psychologists"] },
    { sg: "lo yogurt",     pl: "gli yogurt",    en: ["yogurt", "yogurts"], tags: ["foreign"] },

    // Masculine, before a vowel: l' / gli
    { sg: "l'amico",       pl: "gli amici",     en: ["friend (male)", "friends (male)"] },
    { sg: "l'albero",      pl: "gli alberi",    en: ["tree", "trees"] },
    { sg: "l'ufficio",     pl: "gli uffici",    en: ["office", "offices"] },
    { sg: "l'orologio",    pl: "gli orologi",   en: ["watch", "watches"] },
    { sg: "l'esame",       pl: "gli esami",     en: ["exam", "exams"] },
    { sg: "l'anno",        pl: "gli anni",      en: ["year", "years"] },
    { sg: "l'uomo",        pl: "gli uomini",    en: ["man", "men"], tags: ["irr"] },
    { sg: "l'hotel",       pl: "gli hotel",     en: ["hotel", "hotels"], tags: ["foreign"] },
    { sg: "l'autobus",     pl: "gli autobus",   en: ["bus", "buses"], tags: ["foreign"] },

    // Feminine, before a vowel: l' / le
    { sg: "l'amica",       pl: "le amiche",     en: ["friend (female)", "friends (female)"] },
    { sg: "l'isola",       pl: "le isole",      en: ["island", "islands"] },
    { sg: "l'arancia",     pl: "le arance",     en: ["orange", "oranges"] },
    { sg: "l'estate",      pl: "le estati",     en: ["summer", "summers"] },
    { sg: "l'idea",        pl: "le idee",       en: ["idea", "ideas"] },
    { sg: "l'ora",         pl: "le ore",        en: ["hour", "hours"] },
    { sg: "l'università",  pl: "le università", en: ["university", "universities"], tags: ["accent"] },
    { sg: "l'auto",        pl: "le auto",       en: ["car", "cars"], tags: ["short"] }
  ],

  notes: [
    { text: "**il** (plural **i**) is the masculine article before a consonant: *il libro → i libri*.",
      for: ["m:cons"] },
    { text: "**lo** (plural **gli**) is the masculine article before **s + consonant**, **z**, **gn**, **ps** and **y**: *lo studente → gli studenti*, *lo zaino → gli zaini*, *lo gnocco*, *lo psicologo*, *lo yogurt*.",
      for: ["m:lo"] },
    { text: "Before a vowel, the masculine singular is **l'** (*lo* with an apostrophe and no space) and the plural is **gli**: *l'amico → gli amici*.",
      for: ["m:vowel"] },
    { text: "**la** (plural **le**) is the feminine article before any consonant, including s + consonant and z: *la casa → le case*, *la scuola → le scuole*, *la zia → le zie*.",
      for: ["f:cons", "f:lo"] },
    { text: "Before a vowel, the feminine singular is **l'** (*la* with an apostrophe and no space), but the plural is **le**, with no apostrophe: *l'isola → le isole*.",
      for: ["f:vowel"] },
    { text: "**un** (plural **dei**) is the masculine indefinite article before a consonant: *un libro → dei libri*.",
      for: ["ind:m:cons"] },
    { text: "**uno** (plural **degli**) is the masculine indefinite article before **s + consonant**, **z**, **gn**, **ps** and **y**: *uno studente → degli studenti*, *uno zaino*, *uno yogurt*.",
      for: ["ind:m:lo"] },
    { text: "Before a vowel, the masculine indefinite article is **un** with **no apostrophe** (*un amico*, not *un'amico*); the plural is **degli**: *degli amici*.",
      for: ["ind:m:vowel"] },
    { text: "**una** (plural **delle**) is the feminine indefinite article before any consonant, including s + consonant and z: *una casa → delle case*, *una scuola*, *una zia*.",
      for: ["ind:f:cons", "ind:f:lo"] },
    { text: "Before a vowel, the feminine **una** becomes **un'**, with an apostrophe and no space: *un'isola*, *un'amica*. The plural is **delle**: *delle isole*.",
      for: ["ind:f:vowel"] },
    { text: "The plural of *un, uno, una* is **dei, degli, delle** (*di* + *i, gli, le*), meaning *some*: *dei libri* = some books (= *alcuni libri*).",
      for: ["ind:pl"] },
    { text: "**h** is silent in Italian, so a noun starting with *h* takes the articles used before a vowel: *l'hotel → gli hotel*; *un hotel → degli hotel*.",
      for: ["h"] },
    { text: "Some nouns in **-a** are masculine (many come from Greek and end in *-ma*): *il problema → i problemi*, *il programma → i programmi*.",
      for: ["ma"] },
    { text: "*Mano* is feminine although it ends in **-o**: *la mano → le mani*.",
      for: ["fo"] },
    { text: "Shortened words keep the gender of the full word and do not change in the plural: *la foto(grafia) → le foto*, *la moto(cicletta)*, *la radio*, *l'auto(mobile)*, *il cinema(tografo) → i cinema*. Only the article shows the number.",
      for: ["short"] },
    { text: "Foreign words ending in a consonant are usually masculine and do not change in the plural: *il film → i film*, *lo sport → gli sport*, *l'hotel → gli hotel*. Only the article shows the number.",
      for: ["foreign"] },
    { text: "Nouns ending in a stressed vowel do not change in the plural: *la città → le città*, *il caffè → i caffè*. Only the article shows the number.",
      for: ["accent"] },
    { text: "*Uomo* has an irregular plural: *l'uomo → gli uomini*.",
      for: ["irr"] }
  ]
};
