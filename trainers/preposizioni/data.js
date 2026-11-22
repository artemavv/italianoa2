// Training data for the Preposizioni trainer (A2), ported from the first project.
//
// verbs:    Italian infinitive -> English [base, third-person-singular] and the
//           Italian present tense (io, tu, lui/lei, noi, voi, loro).
// phrases:  a verb + the exact Italian phrase that follows it (preposition,
//           article and noun together, e.g. "al cinema"), plus its English
//           counterpart. "ev" optionally overrides the English verb
//           ([base, third-person-singular]) when the Italian verb maps onto
//           different English verbs (e.g. fare -> have / take / do).
// notes:    usage notes about a preposition, shown after the answer to every
//           phrase they apply to. "text" uses **bold** and *italic*. "for"
//           lists the verbs the note applies to; "it" optionally restricts it
//           to those Italian phrases of the verb (omit it for all of them).
//           A phrase can match several notes.
// subjects: the English subjects shown in conjugated phrases and the Italian
//           person they map to. "pronouns" are the Italian subject pronouns
//           that may optionally prefix the answer.

globalThis.PREPOSIZIONI_DATA = {
  subjects: [
    { en: "I",     person: "io",   pronouns: ["io"] },
    { en: "you",   person: "tu",   pronouns: ["tu"] },
    { en: "he",     person: "lui",  pronouns: ["lui"] },
    { en: "she",    person: "lui",  pronouns: ["lei"] },
    { en: "y'all", person: "voi",  pronouns: ["voi"] },
    { en: "we",    person: "noi",  pronouns: ["noi"] },
    { en: "they",  person: "loro", pronouns: ["loro"] }
  ],

  // Nouns inside each English phrase (keyed by the phrase's "en" text) and
  // their Italian translation, as [english, italian]. Listed in the order they
  // appear in the phrase. The Italian noun is shown bare (no article), so the
  // article stays part of the exercise. Phrases without a translatable noun
  // (names, pronouns, adverbs, numbers) have an empty list.
  nouns: {
    "to the cinema": [["cinema", "cinema"]],
    "to school": [["school", "scuola"]],
    "to the bank": [["bank", "banca"]],
    "to the doctor": [["doctor", "medico"]],
    "to Rome": [["Rome", "Roma"]],
    "to Italy": [["Italy", "Italia"]],
    "to the seaside": [["seaside", "mare"]],
    "on foot": [["foot", "piedi"]],
    "from Naples": [["Naples", "Napoli"]],
    "with us": [],
    "to the party": [["party", "festa"]],
    "to my house": [["house", "casa"]],
    "in Milan": [["Milan", "Milano"]],
    "in Italy": [["Italy", "Italia"]],
    "in the city centre": [["city centre", "centro"]],
    "in the countryside": [["countryside", "campagna"]],
    "with my parents": [["parents", "genitori"]],
    "in the city": [["city", "città"]],
    "in Spain": [["Spain", "Spagna"]],
    "with a friend": [["friend", "amico"]],
    "to a friend": [["friend", "amico"]],
    "about work": [["work", "lavoro"]],
    "on the phone": [["phone", "telefono"]],
    "about the problems": [["problems", "problemi"]],
    "to the teacher": [["teacher", "professore"]],
    "of the house": [["house", "casa"]],
    "with friends": [["friends", "amici"]],
    "of the cinema": [["cinema", "cinema"]],
    "of the office": [["office", "ufficio"]],
    "for Rome": [["Rome", "Roma"]],
    "from Milan": [["Milan", "Milano"]],
    "by train": [["train", "treno"]],
    "at eight": [],
    "home": [["home", "casa"]],
    "from school": [["school", "scuola"]],
    "from work": [["work", "lavoro"]],
    "in Naples": [["Naples", "Napoli"]],
    "late": [],
    "from the station": [["station", "stazione"]],
    "by plane": [["plane", "aereo"]],
    "breakfast at the bar": [["breakfast", "colazione"], ["bar", "bar"]],
    "a walk in the park": [["walk", "passeggiata"], ["park", "parco"]],
    "the shopping at the supermarket": [["shopping", "spesa"], ["supermarket", "supermercato"]],
    "a trip to the lake": [["trip", "gita"], ["lake", "lago"]],
    "a book to Luca": [["book", "libro"]],
    "a kiss to mum": [["kiss", "bacio"], ["mum", "mamma"]],
    "at home": [["home", "casa"]],
    "with the family": [["family", "famiglia"]],
    "in a hotel": [["hotel", "albergo"]],
    "a coffee at the bar": [["coffee", "caffè"], ["bar", "bar"]],
    "tea with milk": [["tea", "tè"], ["milk", "latte"]],
    "at the restaurant": [["restaurant", "ristorante"]],
    "in the kitchen": [["kitchen", "cucina"]],
    "bread from the baker": [["bread", "pane"], ["baker", "panettiere"]],
    "milk at the supermarket": [["milk", "latte"], ["supermarket", "supermercato"]],
    "a gift for Anna": [["gift", "regalo"]],
    "the books to school": [["books", "libri"], ["school", "scuola"]],
    "the dog to the vet": [["dog", "cane"], ["vet", "veterinario"]],
    "a cake to the party": [["cake", "dolce"], ["party", "festa"]],
    "about Marco": [],
    "about the future": [["future", "futuro"]],
    "about the holidays": [["holidays", "vacanze"]],
    "football": [["football", "calcio"]],
    "cards": [["cards", "carte"]],
    "in the park": [["park", "parco"]],
    "in an office": [["office", "ufficio"]],
    "at a bank": [["bank", "banca"]],
    "for a company": [["company", "azienda"]],
    "from home": [["home", "casa"]],
    "for a friend at the station": [["friend", "amico"], ["station", "stazione"]],
    "for the bus at the stop": [["bus", "autobus"], ["stop", "fermata"]],
    "on the train": [["train", "treno"]],
    "on the bus": [["bus", "autobus"]],
    "into the car": [["car", "macchina"]],
    "onto the roof": [["roof", "tetto"]],
    "with a pen": [["pen", "penna"]],
    "in the notebook": [["notebook", "quaderno"]],
    "Maria": [],
    "the doctor": [["doctor", "dottore"]],
    "mum": [["mum", "mamma"]],
    "at university": [["university", "università"]],
    "in the library": [["library", "biblioteca"]],
    "for the exam": [["exam", "esame"]],
    "for work": [["work", "lavoro"]],

    "to the stadium": [["stadium", "stadio"]],
    "the grandparents": [["grandparents", "nonni"]],
    "to the friends": [["friends", "amici"]],
    "about the job": [["job", "lavoro"]],
    "about sport": [["sport", "sport"]],
    "about the exam": [["exam", "esame"]],
    "about the family": [["family", "famiglia"]],
    "about the friends": [["friends", "amici"]],
    "of the stadium": [["stadium", "stadio"]],
    "to the grandparents": [["grandparents", "nonni"]],
    "from the holidays": [["holidays", "vacanze"]],
    "in the stadium": [["stadium", "stadio"]],
    "in the hospital": [["hospital", "ospedale"]],
    "in the room": [["room", "camera"]],
    "in the restaurants": [["restaurants", "ristoranti"]],
    "in the offices": [["offices", "uffici"]],
    "in the schools": [["schools", "scuole"]],
    "on the scooter": [["scooter", "scooter"]],
    "on the blackboard": [["blackboard", "lavagna"]],
    "on the walls": [["walls", "muri"]],
    "on the buses": [["buses", "autobus"]],
    "on the pages": [["pages", "pagine"]]
  },

  verbs: {
    andare:    { en: ["go", "goes"],                 pres: { io: "vado",    tu: "vai",     lui: "va",       noi: "andiamo",    voi: "andate",    loro: "vanno" } },
    venire:     { en: ["come", "comes"],              pres: { io: "vengo",   tu: "vieni",   lui: "viene",    noi: "veniamo",    voi: "venite",    loro: "vengono" } },
    abitare:    { en: ["live", "lives"],              pres: { io: "abito",   tu: "abiti",   lui: "abita",    noi: "abitiamo",   voi: "abitate",   loro: "abitano" } },
    vivere:     { en: ["live", "lives"],              pres: { io: "vivo",    tu: "vivi",    lui: "vive",     noi: "viviamo",    voi: "vivete",    loro: "vivono" } },
    parlare:    { en: ["talk", "talks"],              pres: { io: "parlo",   tu: "parli",   lui: "parla",    noi: "parliamo",   voi: "parlate",   loro: "parlano" } },
    uscire:     { en: ["go out", "goes out"],         pres: { io: "esco",    tu: "esci",    lui: "esce",     noi: "usciamo",    voi: "uscite",    loro: "escono" } },
    partire:    { en: ["leave", "leaves"],            pres: { io: "parto",   tu: "parti",   lui: "parte",    noi: "partiamo",   voi: "partite",   loro: "partono" } },
    tornare:    { en: ["return", "returns"],          pres: { io: "torno",   tu: "torni",   lui: "torna",    noi: "torniamo",   voi: "tornate",   loro: "tornano" } },
    arrivare:   { en: ["arrive", "arrives"],          pres: { io: "arrivo",  tu: "arrivi",  lui: "arriva",   noi: "arriviamo",  voi: "arrivate",  loro: "arrivano" } },
    fare:       { en: ["do", "does"],                 pres: { io: "faccio",  tu: "fai",     lui: "fa",       noi: "facciamo",   voi: "fate",      loro: "fanno" } },
    dare:       { en: ["give", "gives"],              pres: { io: "do",      tu: "dai",     lui: "dà",       noi: "diamo",      voi: "date",      loro: "danno" } },
    stare:      { en: ["stay", "stays"],              pres: { io: "sto",     tu: "stai",    lui: "sta",      noi: "stiamo",     voi: "state",     loro: "stanno" } },
    bere:       { en: ["drink", "drinks"],            pres: { io: "bevo",    tu: "bevi",    lui: "beve",     noi: "beviamo",    voi: "bevete",    loro: "bevono" } },
    mangiare:   { en: ["eat", "eats"],                pres: { io: "mangio",  tu: "mangi",   lui: "mangia",   noi: "mangiamo",   voi: "mangiate",  loro: "mangiano" } },
    comprare:   { en: ["buy", "buys"],                pres: { io: "compro",  tu: "compri",  lui: "compra",   noi: "compriamo",  voi: "comprate",  loro: "comprano" } },
    portare:    { en: ["bring", "brings"],            pres: { io: "porto",   tu: "porti",   lui: "porta",    noi: "portiamo",   voi: "portate",   loro: "portano" } },
    pensare:    { en: ["think", "thinks"],            pres: { io: "penso",   tu: "pensi",   lui: "pensa",    noi: "pensiamo",   voi: "pensate",   loro: "pensano" } },
    giocare:    { en: ["play", "plays"],              pres: { io: "gioco",   tu: "giochi",  lui: "gioca",    noi: "giochiamo",  voi: "giocate",   loro: "giocano" } },
    lavorare:   { en: ["work", "works"],              pres: { io: "lavoro",  tu: "lavori",  lui: "lavora",   noi: "lavoriamo",  voi: "lavorate",  loro: "lavorano" } },
    aspettare:  { en: ["wait", "waits"],              pres: { io: "aspetto", tu: "aspetti", lui: "aspetta",  noi: "aspettiamo", voi: "aspettate", loro: "aspettano" } },
    salire:     { en: ["get", "gets"],                pres: { io: "salgo",   tu: "sali",    lui: "sale",     noi: "saliamo",    voi: "salite",    loro: "salgono" } },
    scrivere:   { en: ["write", "writes"],            pres: { io: "scrivo",  tu: "scrivi",  lui: "scrive",   noi: "scriviamo",  voi: "scrivete",  loro: "scrivono" } },
    telefonare: { en: ["call(📞)", "calls(📞)"], pres: { io: "telefono",tu: "telefoni",lui: "telefona", noi: "telefoniamo",voi: "telefonate",loro: "telefonano" } },
    studiare:   { en: ["study", "studies"],           pres: { io: "studio",  tu: "studi",   lui: "studia",   noi: "studiamo",   voi: "studiate",  loro: "studiano" } },
    viaggiare:  { en: ["travel", "travels"],          pres: { io: "viaggio", tu: "viaggi",  lui: "viaggia",  noi: "viaggiamo",  voi: "viaggiate", loro: "viaggiano" } },
    cenare:     { en: ["have dinner", "has dinner"],  pres: { io: "ceno",    tu: "ceni",    lui: "cena",     noi: "ceniamo",    voi: "cenate",    loro: "cenano" } }
  },

  phrases: [
    // andare
    { v: "andare", it: "al cinema",        en: "to the cinema" },
    { v: "andare", it: "a scuola",         en: "to school" },
    { v: "andare", it: "in banca",         en: "to the bank" },
    { v: "andare", it: "dal medico",       en: "to the doctor" },
    { v: "andare", it: "a Roma",           en: "to Rome" },
    { v: "andare", it: "in Italia",        en: "to Italy" },
    { v: "andare", it: "al mare",          en: "to the seaside" },
    { v: "andare", it: "a piedi",          en: "on foot" },
    // venire
    { v: "venire", it: "da Napoli",        en: "from Naples" },
    { v: "venire", it: "con noi",          en: "with us" },
    { v: "venire", it: "alla festa",       en: "to the party" },
    { v: "venire", it: "a casa mia",       en: "to my house" },
    // abitare
    { v: "abitare", it: "a Milano",        en: "in Milan", alt: [{ v: "vivere" }] },
    { v: "abitare", it: "in Italia",       en: "in Italy", alt: [{ v: "vivere" }] },
    { v: "abitare", it: "in centro",       en: "in the city centre", alt: [{ v: "vivere" }] },
    { v: "abitare", it: "in campagna",     en: "in the countryside", alt: [{ v: "vivere" }] },
    { v: "abitare", it: "con i miei genitori", en: "with my parents", alt: [{ v: "vivere" }] },
    // vivere
    { v: "vivere", it: "in città",         en: "in the city", alt: [{ v: "abitare" }] },
    { v: "vivere", it: "in Spagna",        en: "in Spain", alt: [{ v: "abitare" }] },
    { v: "vivere", it: "con un amico",     en: "with a friend", alt: [{ v: "abitare" }] },
    // parlare
    { v: "parlare", it: "con un amico",    en: "to a friend" },
    { v: "parlare", it: "di lavoro",       en: "about work" },
    { v: "parlare", it: "al telefono",     en: "on the phone" },
    { v: "parlare", it: "dei problemi",    en: "about the problems" },
    { v: "parlare", it: "con il professore", en: "to the teacher" },
    // uscire
    { v: "uscire", it: "di casa",          en: "of the house" },
    { v: "uscire", it: "con gli amici",    en: "with friends" },
    { v: "uscire", it: "dal cinema",       en: "of the cinema" },
    { v: "uscire", it: "dall'ufficio",     en: "of the office" },
    // partire
    { v: "partire", it: "per Roma",        en: "for Rome" },
    { v: "partire", it: "da Milano",       en: "from Milan" },
    { v: "partire", it: "in treno",        en: "by train" },
    { v: "partire", it: "alle otto",       en: "at eight" },
    // tornare
    { v: "tornare", it: "a casa",          en: "home" },
    { v: "tornare", it: "dalla scuola",    en: "from school" },
    { v: "tornare", it: "in Italia",       en: "to Italy" },
    { v: "tornare", it: "dal lavoro",      en: "from work" },
    // arrivare
    { v: "arrivare", it: "a Napoli",       en: "in Naples" },
    { v: "arrivare", it: "in ritardo",     en: "late" },
    { v: "arrivare", it: "dalla stazione", en: "from the station" },
    { v: "arrivare", it: "in aereo",       en: "by plane" },
    // fare
    { v: "fare", it: "colazione al bar",        en: "breakfast at the bar",     ev: ["have", "has"] },
    { v: "fare", it: "una passeggiata nel parco", en: "a walk in the park",     ev: ["take", "takes"] },
    { v: "fare", it: "la spesa al supermercato", en: "the shopping at the supermarket" },
    { v: "fare", it: "una gita al lago",        en: "a trip to the lake",       ev: ["take", "takes"] },
    // dare
    { v: "dare", it: "un libro a Luca",  en: "a book to Luca" },
    { v: "dare", it: "un bacio alla mamma", en: "a kiss to mum" },
    // stare
    { v: "stare", it: "a casa",          en: "at home" },
    { v: "stare", it: "con la famiglia", en: "with the family" },
    { v: "stare", it: "in albergo",      en: "in a hotel" },
    // bere
    { v: "bere", it: "un caffè al bar",  en: "a coffee at the bar" },
    { v: "bere", it: "il tè con il latte", en: "tea with milk" },
    // mangiare
    { v: "mangiare", it: "a casa",       en: "at home", alt: [{ v: "cenare" }] },
    { v: "mangiare", it: "al ristorante", en: "at the restaurant", alt: [{ v: "cenare" }] },
    { v: "mangiare", it: "in cucina",    en: "in the kitchen", alt: [{ v: "cenare" }] },
    { v: "mangiare", it: "con la famiglia", en: "with the family", alt: [{ v: "cenare" }] },
    // comprare
    { v: "comprare", it: "il pane dal panettiere", en: "bread from the baker" },
    { v: "comprare", it: "il latte al supermercato", en: "milk at the supermarket" },
    { v: "comprare", it: "un regalo per Anna", en: "a gift for Anna" },
    // portare
    { v: "portare", it: "i libri a scuola", en: "the books to school" },
    { v: "portare", it: "il cane dal veterinario", en: "the dog to the vet" },
    { v: "portare", it: "un dolce alla festa", en: "a cake to the party" },
    // pensare
    { v: "pensare", it: "a Marco",       en: "about Marco" },
    { v: "pensare", it: "al futuro",     en: "about the future" },
    { v: "pensare", it: "alle vacanze",  en: "about the holidays" },
    // giocare
    { v: "giocare", it: "a calcio",      en: "football" },
    { v: "giocare", it: "a carte",       en: "cards" },
    { v: "giocare", it: "con gli amici", en: "with friends" },
    { v: "giocare", it: "nel parco",     en: "in the park" },
    // lavorare
    { v: "lavorare", it: "in ufficio",   en: "in an office" },
    { v: "lavorare", it: "in banca",     en: "at a bank" },
    { v: "lavorare", it: "per un'azienda", en: "for a company" },
    { v: "lavorare", it: "da casa",      en: "from home" },
    // aspettare
    { v: "aspettare", it: "un amico alla stazione", en: "for a friend at the station" },
    { v: "aspettare", it: "l'autobus alla fermata", en: "for the bus at the stop" },
    // salire
    { v: "salire", it: "sul treno",      en: "on the train" },
    { v: "salire", it: "sull'autobus",   en: "on the bus" },
    { v: "salire", it: "in macchina",    en: "into the car" },
    { v: "salire", it: "sul tetto",      en: "onto the roof" },
    // scrivere
    { v: "scrivere", it: "a un amico",   en: "to a friend" },
    { v: "scrivere", it: "con la penna", en: "with a pen" },
    { v: "scrivere", it: "sul quaderno", en: "in the notebook" },
    // telefonare
    { v: "telefonare", it: "a Maria",    en: "Maria" },
    { v: "telefonare", it: "al dottore", en: "the doctor" },
    { v: "telefonare", it: "alla mamma", en: "mum" },
    // studiare
    { v: "studiare", it: "all'università", en: "at university" },
    { v: "studiare", it: "in biblioteca", en: "in the library" },
    { v: "studiare", it: "con un amico", en: "with a friend" },
    { v: "studiare", it: "per l'esame",  en: "for the exam" },
    // viaggiare
    { v: "viaggiare", it: "in aereo",    en: "by plane" },
    { v: "viaggiare", it: "in treno",    en: "by train" },
    { v: "viaggiare", it: "con gli amici", en: "with friends" },
    { v: "viaggiare", it: "per lavoro",  en: "for work" },
    // cenare
    { v: "cenare", it: "al ristorante",  en: "at the restaurant", alt: [{ v: "mangiare" }] },
    { v: "cenare", it: "con gli amici",  en: "with friends", alt: [{ v: "mangiare" }] },
    { v: "cenare", it: "a casa",         en: "at home", alt: [{ v: "mangiare" }] },
    { v: "cenare", it: "alle otto",      en: "at eight", alt: [{ v: "mangiare" }] },

    // Articulated prepositions that the phrases above do not cover, so that
    // every a/di/da/in/su + article form appears at least once.
    // a
    { v: "andare", it: "allo stadio",      en: "to the stadium" },
    { v: "telefonare", it: "ai nonni",     en: "the grandparents" },
    { v: "scrivere", it: "agli amici",     en: "to the friends" },
    // di
    { v: "parlare", it: "del lavoro",      en: "about the job" },
    { v: "parlare", it: "dello sport",     en: "about sport" },
    { v: "parlare", it: "dell'esame",      en: "about the exam" },
    { v: "parlare", it: "della famiglia",  en: "about the family" },
    { v: "parlare", it: "degli amici",     en: "about the friends" },
    { v: "parlare", it: "delle vacanze",   en: "about the holidays" },
    // da
    { v: "uscire", it: "dallo stadio",     en: "of the stadium" },
    { v: "andare", it: "dai nonni",        en: "to the grandparents" },
    { v: "andare", it: "dagli amici",      en: "to the friends" },
    { v: "tornare", it: "dalle vacanze",   en: "from the holidays" },
    // in
    { v: "giocare", it: "nello stadio",    en: "in the stadium" },
    { v: "lavorare", it: "nell'ospedale",  en: "in the hospital" },
    { v: "stare", it: "nella camera",      en: "in the room" },
    { v: "mangiare", it: "nei ristoranti", en: "in the restaurants", alt: [{ v: "cenare" }] },
    { v: "lavorare", it: "negli uffici",   en: "in the offices" },
    { v: "lavorare", it: "nelle scuole",   en: "in the schools" },
    // su
    { v: "salire", it: "sullo scooter",    en: "on the scooter" },
    { v: "scrivere", it: "sulla lavagna",  en: "on the blackboard" },
    { v: "scrivere", it: "sui muri",       en: "on the walls" },
    { v: "salire", it: "sugli autobus",    en: "on the buses" },
    { v: "scrivere", it: "sulle pagine",   en: "on the pages" }
  ],

  notes: [
    {
      text: "The verb **giocare** uses the simple preposition **a** (without an article) before sports and games (e.g., *giocare a calcio*, *a carte*, *a tennis*). To indicate companionship, use the simple preposition **con** (e.g., *giocare con gli amici*).",
      for: [{ v: "giocare", it: ["a calcio", "a carte", "con gli amici"] }]
    },
    {
      text: "To express motion toward or location at a person's home, office, or shop, Italian uses the articulated preposition **da** + definite article (e.g., *andare dal medico*, *dai nonni*, *comprare il pane dal panettiere*). For places or institutions as locations, use **a** or **in** (e.g., *andare al cinema*, *in banca*).",
      for: [
        { v: "andare",   it: ["dal medico", "dai nonni", "dagli amici"] },
        { v: "comprare", it: ["il pane dal panettiere"] },
        { v: "portare",  it: ["il cane dal veterinario"] }
      ]
    },
    {
      text: "With verbs of state or residence (such as *abitare* or *vivere*), names of cities and towns use the simple preposition **a** (e.g., *abitare a Milano*), while countries, regions, and large geographical areas use the simple preposition **in** without an article (e.g., *vivere in Spagna*, *in Italia*). General, undefined areas also use **in** (e.g., *in centro*, *in campagna*, *in città*).",
      for: [
        { v: "abitare", it: ["a Milano", "in Italia", "in centro", "in campagna"] },
        { v: "vivere",  it: ["in città", "in Spagna"] }
      ]
    },
    {
      text: "Means of transport generally use the simple preposition **in** without an article (e.g., *in treno*, *in aereo*). However, with the verb **salire** (to get on/board), public or large vehicles use **su** + definite article (e.g., *sul treno*, *sull'autobus*), whereas cars use **in** (e.g., *salire in macchina*).",
      for: [
        { v: "viaggiare", it: ["in treno", "in aereo"] },
        { v: "partire",   it: ["in treno"] },
        { v: "arrivare",  it: ["in aereo"] },
        { v: "salire",    it: ["sul treno", "sull'autobus", "sugli autobus", "in macchina"] }
      ]
    },
    {
      text: "The verb **partire** uses the simple preposition **per** to indicate destination (e.g., *partire per Roma*) and the preposition **da** to indicate point of origin or departure (e.g., *partire da Milano*).",
      for: [{ v: "partire", it: ["per Roma", "da Milano"] }]
    },
    {
      text: "The verb **pensare** is followed by the preposition **a** (simple or articulated) to mean 'to think about' (e.g., *pensare a Marco*, *pensare al futuro*). Do not confuse it with **parlare di** ('to talk about', e.g., *parlare di lavoro*).",
      for: [{ v: "pensare" }]
    },
    {
      text: "The noun *casa* uses the simple preposition **a** without an article to express location at or motion toward home, even when modified by a possessive adjective (e.g., *a casa*, *a casa mia*). *In casa* means 'inside the house', while motion toward someone else's home uses **da** (e.g., *da Marco*).",
      for: [
        { v: "venire",   it: ["a casa mia"] },
        { v: "tornare",  it: ["a casa"] },
        { v: "stare",    it: ["a casa"] },
        { v: "mangiare", it: ["a casa"] },
        { v: "cenare",   it: ["a casa"] }
      ]
    },

    // ---- Places: a / in / da ----
    {
      text: "With verbs of motion (such as *andare* or *arrivare*), cities use the simple preposition **a** (e.g., *andare a Roma*, *arrivare a Napoli*), whereas countries and regions use the simple preposition **in** without an article (e.g., *andare in Italia*).",
      for: [
        { v: "andare",   it: ["a Roma", "in Italia"] },
        { v: "arrivare", it: ["a Napoli"] }
      ]
    },
    {
      text: "Common places visited for their habitual function often use the simple prepositions **in** or **a** without an article (e.g., *in banca*, *in ufficio*, *in biblioteca*, *in cucina*, *a scuola*). Other public venues require an articulated preposition (e.g., *al cinema*, *al ristorante*).",
      for: [
        { v: "andare",   it: ["in banca", "a scuola"] },
        { v: "lavorare", it: ["in ufficio", "in banca"] },
        { v: "studiare", it: ["in biblioteca"] },
        { v: "stare",    it: ["in albergo"] },
        { v: "mangiare", it: ["in cucina"] },
        { v: "portare",  it: ["i libri a scuola"] }
      ]
    },
    {
      text: "Specific public venues, commercial establishments, and events generally use the articulated preposition **a** + definite article to express location or direction (e.g., *al cinema*, *al bar*, *al ristorante*, *alla stazione*, *alla festa*, *all'università*).",
      for: [
        { v: "andare",   it: ["al cinema", "allo stadio"] },
        { v: "venire",   it: ["alla festa"] },
        { v: "fare",     it: ["colazione al bar", "la spesa al supermercato"] },
        { v: "bere",     it: ["un caffè al bar"] },
        { v: "mangiare", it: ["al ristorante"] },
        { v: "cenare",   it: ["al ristorante"] },
        { v: "comprare", it: ["il latte al supermercato"] },
        { v: "portare",  it: ["un dolce alla festa"] },
        { v: "aspettare", it: ["un amico alla stazione", "l'autobus alla fermata"] },
        { v: "studiare", it: ["all'università"] }
      ]
    },
    {
      text: "Plural nouns denoting places require the definite article, so the preposition **in** combines with it to form an articulated preposition (e.g., *negli uffici*, *nelle scuole*, *nei ristoranti*). The same rule applies when referring to specific, delimited places (e.g., *nel parco*, *nell'ospedale*, *nello stadio*, *nella camera*).",
      for: [
        { v: "lavorare", it: ["negli uffici", "nelle scuole", "nell'ospedale"] },
        { v: "mangiare", it: ["nei ristoranti"] },
        { v: "giocare",  it: ["nel parco", "nello stadio"] },
        { v: "fare",     it: ["una passeggiata nel parco"] },
        { v: "stare",    it: ["nella camera"] }
      ]
    },
    {
      text: "In standard Italian usage, the sea and lakes use the articulated preposition **a** + definite article (e.g., *al mare*, *al lago*), whereas mountains and the countryside use the simple preposition **in** without an article (e.g., *in montagna*, *in campagna*).",
      for: [
        { v: "andare", it: ["al mare"] },
        { v: "fare",   it: ["una gita al lago"] }
      ]
    },
    {
      text: "Origin, provenance, or movement out of a place is expressed with the preposition **da**, simple before cities (e.g., *venire da Napoli*) and articulated before common nouns (e.g., *uscire dal cinema*, *arrivare dalla stazione*).",
      for: [
        { v: "venire",   it: ["da Napoli"] },
        { v: "uscire",   it: ["dal cinema", "dall'ufficio", "dallo stadio"] },
        { v: "arrivare", it: ["dalla stazione"] }
      ]
    },
    {
      text: "*Uscire di casa* ('to leave the house') is an idiomatic fixed expression using the simple preposition **di** without an article. With other places, **uscire** uses **da** + definite article (e.g., *uscire dal cinema*).",
      for: [{ v: "uscire", it: ["di casa"] }]
    },
    {
      text: "The verb **tornare** uses **a** or **in** to indicate returning to a destination (e.g., *tornare a casa*, *tornare in Italia*) and **da** (simple or articulated) to indicate returning from a place (e.g., *tornare dalla scuola*, *dal lavoro*, *dalle vacanze*).",
      for: [{ v: "tornare" }]
    },
    {
      text: "To indicate working remotely from home, Italian uses the simple preposition **da** without an article (e.g., *lavorare da casa*), contrasting with *a casa* ('at home').",
      for: [{ v: "lavorare", it: ["da casa"] }]
    },
    {
      text: "The phrase *a piedi* ('on foot') is an idiomatic expression using the simple preposition **a** (whereas *in piedi* means 'standing'). Other means of transport use the simple preposition **in** (e.g., *in treno*, *in macchina*).",
      for: [{ v: "andare", it: ["a piedi"] }]
    },

    // ---- Apostrophes (elision before a vowel) ----
    {
      text: "Before a singular noun beginning with a vowel, the definite articles *lo* and *la* elide to **l'**, and simple prepositions merge with **l'** using an apostrophe with no space (e.g., *a* + *l'* = *all'università*, *da* + *l'* = *dall'ufficio*, *di* + *l'* = *dell'esame*, *in* + *l'* = *nell'ospedale*, *su* + *l'* = *sull'autobus*). Plural articulated prepositions do not elide (e.g., *negli uffici*, *degli esami*).",
      for: [
        { v: "uscire",   it: ["dall'ufficio"] },
        { v: "studiare", it: ["all'università"] },
        { v: "parlare",  it: ["dell'esame"] },
        { v: "lavorare", it: ["nell'ospedale"] },
        { v: "salire",   it: ["sull'autobus"] }
      ]
    },
    {
      text: "Before a singular noun starting with a vowel, the definite articles *lo* and *la* elide to **l'** (e.g., *l'autobus*, *l'esame*). Unlike *a*, *di*, *da*, *in*, and *su*, the preposition **per** never contracts with the definite article and remains separate (e.g., *per l'esame*).",
      for: [
        { v: "aspettare", it: ["l'autobus alla fermata"] },
        { v: "studiare",  it: ["per l'esame"] }
      ]
    },
    {
      text: "Before a feminine singular noun beginning with a vowel, the indefinite article *una* elides to **un'** with an apostrophe (e.g., *un'azienda*). The masculine indefinite article *un* never takes an apostrophe (e.g., *un amico*).",
      for: [{ v: "lavorare", it: ["per un'azienda"] }]
    },

    // ---- People: a / con / per / di ----
    {
      text: "The indirect object—indicating the person who receives an action—is introduced by the preposition **a**, simple before proper names or indefinite articles (e.g., *telefonare a Maria*, *scrivere a un amico*, *dare un libro a Luca*) and articulated before definite nouns (e.g., *dare un bacio alla mamma*). Note that **telefonare** is intransitive in Italian and requires **a**.",
      for: [
        { v: "telefonare", it: ["a Maria", "al dottore", "alla mamma", "ai nonni"] },
        { v: "scrivere",   it: ["a un amico", "agli amici"] },
        { v: "dare",       it: ["un libro a Luca", "un bacio alla mamma"] }
      ]
    },
    {
      text: "The preposition **con** ('with') does not form articulated prepositions in modern standard Italian; it remains separate before definite and indefinite articles (e.g., *con il professore*, *con la famiglia*, *con gli amici*, *con un amico*).",
      for: [
        { v: "parlare",  it: ["con un amico", "con il professore"] },
        { v: "vivere",   it: ["con un amico"] },
        { v: "studiare", it: ["con un amico"] },
        { v: "venire",   it: ["con noi"] },
        { v: "uscire",   it: ["con gli amici"] },
        { v: "cenare",   it: ["con gli amici"] },
        { v: "viaggiare", it: ["con gli amici"] },
        { v: "stare",    it: ["con la famiglia"] },
        { v: "mangiare", it: ["con la famiglia"] },
        { v: "bere",     it: ["il tè con il latte"] }
      ]
    },
    {
      text: "Possessive adjectives generally require the definite article (e.g., *con i miei genitori*), except before singular, unmodified kinship nouns, where the article is omitted (e.g., *con mia madre*).",
      for: [{ v: "abitare", it: ["con i miei genitori"] }]
    },
    {
      text: "The simple preposition **per** ('for') introduces a recipient or beneficiary (e.g., *un regalo per Anna*), a goal or purpose (e.g., *studiare per l'esame*), an employer (e.g., *lavorare per un'azienda*), or a cause/reason (e.g., *viaggiare per lavoro*).",
      for: [
        { v: "comprare",  it: ["un regalo per Anna"] },
        { v: "studiare",  it: ["per l'esame"] },
        { v: "lavorare",  it: ["per un'azienda"] },
        { v: "viaggiare", it: ["per lavoro"] }
      ]
    },

    // ---- Verbs and their specific prepositions ----
    {
      text: "The topic of conversation or thought is introduced by the preposition **di**: simple when speaking in general terms (e.g., *parlare di lavoro*) and articulated when referring to a specific topic (e.g., *del lavoro*, *dello sport*, *dell'esame*, *della famiglia*, *degli amici*, *delle vacanze*).",
      for: [
        { v: "parlare", it: ["di lavoro", "dei problemi", "del lavoro", "dello sport", "dell'esame", "della famiglia", "degli amici", "delle vacanze"] }
      ]
    },
    {
      text: "Means of telecommunication use the articulated preposition **a** + definite article (e.g., *parlare al telefono*).",
      for: [{ v: "parlare", it: ["al telefono"] }]
    },
    {
      text: "The verb **aspettare** ('to wait for') is transitive in Italian and takes a direct object without a preposition (e.g., *aspettare un amico*, *aspettare l'autobus*). Prepositions are used only for adverbial complements, such as location (e.g., *alla stazione*).",
      for: [{ v: "aspettare" }]
    },
    {
      text: "To indicate writing on a surface, Italian uses **su** + definite article (e.g., *scrivere sul quaderno*, *sulla lavagna*, *sui muri*, *sulle pagine*; note that 'in a notebook' translates idiomatically as *sul quaderno*). The instrument used is introduced by **con** (e.g., *con la penna*).",
      for: [{ v: "scrivere", it: ["sul quaderno", "sulla lavagna", "sui muri", "sulle pagine", "con la penna"] }]
    },
    {
      text: "The preposition **su** ('on', 'onto') combines with the definite article to form articulated prepositions indicating position on top of or movement onto a surface (e.g., *salire sul tetto*, *sullo scooter*).",
      for: [{ v: "salire", it: ["sul tetto", "sullo scooter"] }]
    },

    // ---- Time and fixed expressions ----
    {
      text: "Clock times are introduced by the articulated preposition **a** + plural definite article *le* (referring to *le ore*, e.g., *alle otto*). Exceptions are one o'clock, which uses the singular elided form *all'una* (*a* + *l'*), and midday/midnight, which use the simple preposition **a** (e.g., *a mezzogiorno*, *a mezzanotte*).",
      for: [
        { v: "partire", it: ["alle otto"] },
        { v: "cenare",  it: ["alle otto"] }
      ]
    },
    {
      text: "*In ritardo* ('late') and *in anticipo* ('early') are idiomatic adverbial expressions formed with the simple preposition **in** and no article.",
      for: [{ v: "arrivare", it: ["in ritardo"] }]
    }
  ]
};
