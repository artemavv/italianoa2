// Training data for the Riflessivi trainer (A2): reflexive verbs (mi lavo le
// mani) and verbs like piacere (mi piace la pizza, mi serve una penna) in the
// present tense. The user sees an English phrase and types it in Italian.
//
// verbs:    the verbs, by infinitive.
//           A reflexive verb (-rsi): forms = the six present-tense forms
//           without the pronoun (io, tu, lui, noi, voi, loro); alt = other
//           correct forms by person; irregular: true when the forms do not
//           follow the regular endings (the tests check the others).
//           A verb like piacere: sg / pl = its third person singular and
//           plural (piace / piacciono), the only forms it takes here.
// phrases:  kind  "refl" (reflexive) or "ind" (like piacere: indirect pronoun)
//           v     the verb (a key of verbs); its button in the prompt shows it
//           en    the English phrase, with placeholders filled per person:
//                   {S} subject (I, you, he / she, we, y'all, they)
//                   {V} the English verb ev, conjugated for {S}
//                   {P} possessive (my, your, his / her, our, your, their;
//                       "y'all's" when the phrase has no {S})
//                   {O} object pronoun (me, you, him / her, us, y'all, them)
//                   [..] words shown as the verb's button (no {S}: "[hurts]")
//           enPl  optional English for plural subjects ("{P} heads [hurt]")
//           ev    the English verb: [base, third person], plus the first
//                 person when it differs (["are", "is", "am"])
//           it    the Italian words after the verb (may be empty)
//           itAlt other correct Italian for `it` (accepted, not shown)
//           n     like piacere only: "sg" or "pl", the number of the thing
//                 (the grammatical subject), which the verb agrees with
//           tags  extra tags for the notes
//           id    optional stable id (default: verb|it)
// notes:    usage notes shown after the answer. "text" uses **bold** and
//           *italic*. "for" lists tags; a note applies when the item has one
//           of them. Item tags: its kind ("refl", "ind"), kind and person
//           ("ind:lui", "refl:loro"), its person ("p:noi"), its verb
//           ("v:lavarsi"), its number ("sg", "pl", like piacere only), and the
//           phrase's own tags.

globalThis.RIFLESSIVI_DATA = {
  verbs: {
    // Reflexive verbs
    lavarsi:       { forms: ["lavo", "lavi", "lava", "laviamo", "lavate", "lavano"] },
    alzarsi:       { forms: ["alzo", "alzi", "alza", "alziamo", "alzate", "alzano"] },
    svegliarsi:    { forms: ["sveglio", "svegli", "sveglia", "svegliamo", "svegliate", "svegliano"] },
    vestirsi:      { forms: ["vesto", "vesti", "veste", "vestiamo", "vestite", "vestono"] },
    chiamarsi:     { forms: ["chiamo", "chiami", "chiama", "chiamiamo", "chiamate", "chiamano"] },
    divertirsi:    { forms: ["diverto", "diverti", "diverte", "divertiamo", "divertite", "divertono"] },
    sentirsi:      { forms: ["sento", "senti", "sente", "sentiamo", "sentite", "sentono"] },
    sedersi:       { forms: ["siedo", "siedi", "siede", "sediamo", "sedete", "siedono"], alt: { io: ["seggo"], loro: ["seggono"] }, irregular: true },
    riposarsi:     { forms: ["riposo", "riposi", "riposa", "riposiamo", "riposate", "riposano"] },
    prepararsi:    { forms: ["preparo", "prepari", "prepara", "prepariamo", "preparate", "preparano"] },
    annoiarsi:     { forms: ["annoio", "annoi", "annoia", "annoiamo", "annoiate", "annoiano"] },
    arrabbiarsi:   { forms: ["arrabbio", "arrabbi", "arrabbia", "arrabbiamo", "arrabbiate", "arrabbiano"] },
    sposarsi:      { forms: ["sposo", "sposi", "sposa", "sposiamo", "sposate", "sposano"] },
    fermarsi:      { forms: ["fermo", "fermi", "ferma", "fermiamo", "fermate", "fermano"] },
    addormentarsi: { forms: ["addormento", "addormenti", "addormenta", "addormentiamo", "addormentate", "addormentano"] },
    mettersi:      { forms: ["metto", "metti", "mette", "mettiamo", "mettete", "mettono"] },
    farsi:         { forms: ["faccio", "fai", "fa", "facciamo", "fate", "fanno"], irregular: true },
    pettinarsi:    { forms: ["pettino", "pettini", "pettina", "pettiniamo", "pettinate", "pettinano"] },
    truccarsi:     { forms: ["trucco", "trucchi", "trucca", "trucchiamo", "truccate", "truccano"] },
    iscriversi:    { forms: ["iscrivo", "iscrivi", "iscrive", "iscriviamo", "iscrivete", "iscrivono"] },
    trasferirsi:   { forms: ["trasferisco", "trasferisci", "trasferisce", "trasferiamo", "trasferite", "trasferiscono"], isc: true },
    laurearsi:     { forms: ["laureo", "laurei", "laurea", "laureiamo", "laureate", "laureano"] },
    abituarsi:     { forms: ["abituo", "abitui", "abitua", "abituiamo", "abituate", "abituano"] },
    occuparsi:     { forms: ["occupo", "occupi", "occupa", "occupiamo", "occupate", "occupano"] },
    lamentarsi:    { forms: ["lamento", "lamenti", "lamenta", "lamentiamo", "lamentate", "lamentano"] },
    vergognarsi:   { forms: ["vergogno", "vergogni", "vergogna", "vergogniamo", "vergognate", "vergognano"] },
    perdersi:      { forms: ["perdo", "perdi", "perde", "perdiamo", "perdete", "perdono"] },
    rilassarsi:    { forms: ["rilasso", "rilassi", "rilassa", "rilassiamo", "rilassate", "rilassano"] },
    sbagliarsi:    { forms: ["sbaglio", "sbagli", "sbaglia", "sbagliamo", "sbagliate", "sbagliano"] },
    chiedersi:     { forms: ["chiedo", "chiedi", "chiede", "chiediamo", "chiedete", "chiedono"] },

    // Verbs like piacere
    piacere:       { sg: "piace", pl: "piacciono" },
    servire:       { sg: "serve", pl: "servono" },
    mancare:       { sg: "manca", pl: "mancano" },
    interessare:   { sg: "interessa", pl: "interessano" },
    bastare:       { sg: "basta", pl: "bastano" },
    "fare male":   { sg: "fa male", pl: "fanno male" },
    dispiacere:    { sg: "dispiace", pl: "dispiacciono" },
    sembrare:      { sg: "sembra", pl: "sembrano" },
    andare:        { sg: "va", pl: "vanno" }
  },

  phrases: [
    // Reflexive verbs
    { kind: "refl", v: "lavarsi",       en: "{S} {V} {P} hands",        ev: ["wash", "washes"],                     it: "le mani", tags: ["body"] },
    { kind: "refl", v: "lavarsi",       en: "{S} {V} {P} teeth",        ev: ["brush", "brushes"],                   it: "i denti", tags: ["body"] },
    { kind: "refl", v: "alzarsi",       en: "{S} {V} early",            ev: ["get up", "gets up"],                  it: "presto" },
    { kind: "refl", v: "svegliarsi",    en: "{S} {V} at seven",         ev: ["wake up", "wakes up"],                it: "alle sette" },
    { kind: "refl", v: "vestirsi",      en: "{S} {V}",                  ev: ["get dressed", "gets dressed"],        it: "" },
    { kind: "refl", v: "chiamarsi",     en: "{S} {V} Rossi",            ev: ["are called", "is called", "am called"], it: "Rossi" },
    { kind: "refl", v: "divertirsi",    en: "{S} {V} at the party",     ev: ["have fun", "has fun"],                it: "alla festa" },
    { kind: "refl", v: "sentirsi",      en: "{S} {V} well",             ev: ["feel", "feels"],                      it: "bene" },
    { kind: "refl", v: "sedersi",       en: "{S} {V} here",             ev: ["sit down", "sits down"],              it: "qui", itAlt: ["qua"] },
    { kind: "refl", v: "riposarsi",     en: "{S} {V} on Sundays",       ev: ["rest", "rests"],                      it: "la domenica", itAlt: ["di domenica"] },
    { kind: "refl", v: "prepararsi",    en: "{S} {V} for the exam",     ev: ["get ready", "gets ready"],            it: "per l'esame" },
    { kind: "refl", v: "annoiarsi",     en: "{S} {V}",                  ev: ["get bored", "gets bored"],            it: "" },
    { kind: "refl", v: "arrabbiarsi",   en: "{S} {V}",                  ev: ["get angry", "gets angry"],            it: "" },
    { kind: "refl", v: "sposarsi",      en: "{S} {V} in June",          ev: ["get married", "gets married"],        it: "a giugno", itAlt: ["in giugno"], tags: ["month"] },
    { kind: "refl", v: "fermarsi",      en: "{S} {V} at the bar",       ev: ["stop", "stops"],                      it: "al bar" },
    { kind: "refl", v: "addormentarsi", en: "{S} {V} late",             ev: ["fall asleep", "falls asleep"],        it: "tardi" },
    { kind: "refl", v: "mettersi",      en: "{S} {V} {P} jacket",       ev: ["put on", "puts on"],                  it: "la giacca", tags: ["body"] },
    { kind: "refl", v: "farsi",         en: "{S} {V} a shower",         ev: ["take", "takes"],                      it: "la doccia" },
    { kind: "refl", v: "pettinarsi",    en: "{S} {V} {P} hair",         ev: ["comb", "combs"],                      it: "", itAlt: ["i capelli"], tags: ["body"] },
    { kind: "refl", v: "truccarsi",     en: "{S} {V}",                  ev: ["put on make-up", "puts on make-up"],  it: "" },
    { kind: "refl", v: "iscriversi",    en: "{S} {V} at the gym",       ev: ["sign up", "signs up"],                it: "in palestra" },
    { kind: "refl", v: "trasferirsi",   en: "{S} {V} to Milan",         ev: ["move", "moves"],                      it: "a Milano" },
    { kind: "refl", v: "laurearsi",     en: "{S} {V} in July",          ev: ["graduate", "graduates"],              it: "a luglio", itAlt: ["in luglio"], tags: ["month"] },
    { kind: "refl", v: "abituarsi",     en: "{S} {V} the cold",         ev: ["get used to", "gets used to"],        it: "al freddo", tags: ["prep"] },
    { kind: "refl", v: "occuparsi",     en: "{S} {V} the garden",       ev: ["take care of", "takes care of"],      it: "del giardino", tags: ["prep"] },
    { kind: "refl", v: "lamentarsi",    en: "{S} {V} about the noise",  ev: ["complain", "complains"],              it: "del rumore", itAlt: ["per il rumore"], tags: ["prep"] },
    { kind: "refl", v: "vergognarsi",   en: "{S} {V}",                  ev: ["are ashamed", "is ashamed", "am ashamed"], it: "" },
    { kind: "refl", v: "perdersi",      en: "{S} {V} in the city",      ev: ["get lost", "gets lost"],              it: "in città" },
    { kind: "refl", v: "rilassarsi",    en: "{S} {V} at the seaside",   ev: ["relax", "relaxes"],                   it: "al mare" },
    { kind: "refl", v: "sbagliarsi",    en: "{S} {V}",                  ev: ["are wrong", "is wrong", "am wrong"],  it: "" },
    { kind: "refl", v: "chiedersi",     en: "{S} {V} why",              ev: ["wonder", "wonders"],                  it: "perché" },

    // Verbs like piacere: the thing is the subject, the person an indirect object
    { kind: "ind", v: "piacere",     en: "{S} {V} pizza",                 ev: ["like", "likes"],      it: "la pizza", n: "sg" },
    { kind: "ind", v: "piacere",     en: "{S} {V} films",                 ev: ["like", "likes"],      it: "i film", n: "pl", tags: ["general"] },
    { kind: "ind", v: "piacere",     en: "{S} {V} dancing",               ev: ["like", "likes"],      it: "ballare", n: "sg", tags: ["inf"] },
    { kind: "ind", v: "servire",     en: "{S} {V} a pen",                 ev: ["need", "needs"],      it: "una penna", n: "sg" },
    { kind: "ind", v: "servire",     en: "{S} {V} two tickets",           ev: ["need", "needs"],      it: "due biglietti", n: "pl" },
    { kind: "ind", v: "mancare",     en: "{S} {V} Italy",                 ev: ["miss", "misses"],     it: "l'Italia", n: "sg" },
    { kind: "ind", v: "mancare",     en: "{S} {V} the mountains",         ev: ["miss", "misses"],     it: "le montagne", n: "pl" },
    { kind: "ind", v: "interessare", en: "{S} {V} art",                   ev: ["are interested in", "is interested in", "am interested in"], it: "l'arte", n: "sg", tags: ["general"] },
    { kind: "ind", v: "interessare", en: "{S} {V} languages",             ev: ["are interested in", "is interested in", "am interested in"], it: "le lingue", n: "pl", tags: ["general"] },
    { kind: "ind", v: "bastare",     en: "One coffee [is enough] for {O}", ev: ["is enough", "is enough"], it: "un caffè", n: "sg" },
    { kind: "ind", v: "bastare",     en: "Ten euros [are enough] for {O}", ev: ["are enough", "are enough"], it: "dieci euro", n: "pl" },
    { kind: "ind", v: "fare male",   en: "{P} head [hurts]", enPl: "{P} heads [hurt]", ev: ["hurts", "hurts"],     it: "la testa", n: "sg", tags: ["body"] },
    { kind: "ind", v: "fare male",   en: "{P} feet [hurt]",               ev: ["hurt", "hurt"],       it: "i piedi", n: "pl", tags: ["body"] },
    { kind: "ind", v: "dispiacere",  en: "{S} {V}",                       ev: ["are sorry", "is sorry", "am sorry"], it: "", n: "sg" },
    { kind: "ind", v: "sembrare",    en: "It [seems] strange to {O}",     ev: ["seems", "seems"],     it: "strano", n: "sg" },
    { kind: "ind", v: "andare",      en: "{S} {V} a coffee",              ev: ["feel like", "feels like"], it: "un caffè", n: "sg" }
  ],

  notes: [
    // The two constructions
    { text: "**Reflexive verbs** (infinitive in **-rsi**: *lavarsi, alzarsi*) take a reflexive pronoun that matches the subject: **mi, ti, si, ci, vi, si**. The pronoun goes before the conjugated verb: *mi lavo, ti alzi, si veste, ci sediamo*.",
      for: ["refl"] },
    { text: "Verbs like **piacere** work the other way round from English: the thing is the grammatical subject and the person is an indirect object, so the pronouns are **mi, ti, gli / le, ci, vi, gli**: *mi piace la pizza* (literally 'pizza is pleasing to me'). For emphasis, the stressed form goes before the verb, without *mi*: *a me piace la pizza*.",
      for: ["ind"] },
    { text: "The verb agrees with the thing, not with the person: one thing takes the third person singular (*mi piace il film*, *mi serve una penna*), several things the third person plural (*mi piacciono i film*, *mi servono due biglietti*).",
      for: ["ind"] },
    { text: "When the subject is an action (an infinitive), the verb is singular: *mi piace ballare*, *ci piace viaggiare*.",
      for: ["inf"] },
    { text: "**si** is both the third person singular (*si alza*: he / she gets up) and plural (*si alzano*: they get up); the verb form shows which.",
      for: ["refl:lui", "refl:loro"] },
    { text: "*gli* means 'to him' and *le* 'to her': *gli piace*, *le piace*. The stressed forms are *a lui* and *a lei*: *a lui piace*.",
      for: ["ind:lui"] },
    { text: "For 'to them', everyday Italian uses **gli**: *gli piace il mare*. *A loro piace* is also common, and the formal *loro* goes after the verb: *piace loro*. All three are accepted.",
      for: ["ind:loro"] },
    { text: "With parts of the body and clothes, Italian uses the **definite article**, not a possessive: the pronoun already shows whose they are. *Mi lavo le mani* ('I wash my hands'), *si mette la giacca* ('he puts on his jacket'), *mi fa male la testa* ('my head hurts'). With several people the thing stays singular, one each: *ci laviamo la faccia*, *ci fa male la testa* ('our heads hurt').",
      for: ["body"] },
    { text: "Italian uses the definite article for things in general: *mi piacciono i film* ('I like films'), *ci interessa l'arte* ('we are interested in art').",
      for: ["general"] },
    { text: "Some reflexive verbs are followed by a preposition, often joined to the article: *occuparsi* **di** (*mi occupo del giardino*: di + il), *abituarsi* **a** (*mi abituo al freddo*: a + il), *lamentarsi* **di** (*mi lamento del rumore*).",
      for: ["prep"] },
    { text: "Months take **a** (or *in*), without an article: *a giugno*, *in luglio*.",
      for: ["month"] },

    // Single verbs
    { text: "**chiamarsi** is how Italians give their name: *Mi chiamo Rossi* ('My name is Rossi', literally 'I call myself Rossi'); *Come ti chiami?* ('What is your name?').",
      for: ["v:chiamarsi"] },
    { text: "**sentirsi** + adverb or adjective says how someone feels: *mi sento bene / male / stanco*. Without the pronoun, *sentire* means 'to hear' or 'to feel (something)'.",
      for: ["v:sentirsi"] },
    { text: "**sedersi** ('to sit down') is irregular: *mi siedo, ti siedi, si siede, ci sediamo, vi sedete, si siedono*. *Mi seggo* and *si seggono* are also correct.",
      for: ["v:sedersi"] },
    { text: "**farsi la doccia** ('to take a shower') is built on *fare*, which is irregular: *mi faccio, ti fai, si fa, ci facciamo, vi fate, si fanno*.",
      for: ["v:farsi"] },
    { text: "Verbs in **-iarsi** (*svegliarsi, annoiarsi, arrabbiarsi, sbagliarsi*) write only one *i* before an ending that starts with *i*: *ti svegli*, *ci annoiamo*, *ti arrabbi*, *ci sbagliamo*.",
      for: ["v:svegliarsi", "v:annoiarsi", "v:arrabbiarsi", "v:sbagliarsi"] },
    { text: "**truccarsi**: an **h** keeps the *c* hard before *i*: *ti trucchi*, *ci trucchiamo*.",
      for: ["v:truccarsi"] },
    { text: "**trasferirsi** adds **-isc-** except in *noi* and *voi*: *mi trasferisco, ti trasferisci, si trasferisce, ci trasferiamo, vi trasferite, si trasferiscono*.",
      for: ["v:trasferirsi"] },
    { text: "**pettinarsi** already means 'to comb one's hair': *mi pettino*. *Mi pettino i capelli* is also correct.",
      for: ["v:pettinarsi"] },
    { text: "**servire** in the sense 'to be needed': *mi serve una penna* ('I need a pen'). *Avere bisogno di* says the same with the person as subject: *ho bisogno di una penna*.",
      for: ["v:servire"] },
    { text: "**mancare** means 'to be missing': *mi manca l'Italia* ('I miss Italy', literally 'Italy is missing to me'). So 'I miss you' is *mi manchi*.",
      for: ["v:mancare"] },
    { text: "**interessare** ('to interest'): *mi interessa l'arte* ('I am interested in art'), *ci interessano le lingue*.",
      for: ["v:interessare"] },
    { text: "**bastare** ('to be enough'): *mi basta un caffè*, *ci bastano dieci euro*.",
      for: ["v:bastare"] },
    { text: "**fare male** ('to hurt'): the aching part is the subject: *mi fa male la testa* ('my head hurts'), *gli fanno male i piedi* ('his feet hurt').",
      for: ["v:fare male"] },
    { text: "**dispiacere**: *mi dispiace* means 'I am sorry' (literally 'it displeases me'). For someone else: *gli dispiace* ('he is sorry'), *ci dispiace* ('we are sorry').",
      for: ["v:dispiacere"] },
    { text: "**sembrare** ('to seem'): *mi sembra strano* ('it seems strange to me'); with a plural subject *mi sembrano strani*.",
      for: ["v:sembrare"] },
    { text: "*Mi va* means 'I feel like (it)', with *andare*: *Ti va un caffè?* ('Do you feel like a coffee?'), *Non mi va di uscire*.",
      for: ["v:andare"] },
    { text: "*Piacere* is irregular: the plural is **piacciono** (*mi piacciono i film*). The same holds for *dispiacere*: *dispiacciono*.",
      for: ["v:piacere"] }
  ]
};
