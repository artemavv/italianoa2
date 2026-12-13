// Training data for the "Dare del Lei" trainer (A2): addressing one person
// formally. The user sees an English phrase and types the formal Italian:
// "Where do you live?" -> "Dove abita?".
//
// entries:  cat   "verb" (present tense, Lei form), "refl" (reflexive: si),
//                 "pron" (La / Le), "poss" (Suo / Sua / Suoi / Sue),
//                 "imp" (formal imperative and courtesy phrases)
//           en    the English phrase; [word|italiano] is a button that
//                 reveals the Italian word (usually the infinitive)
//           a     the answer, a sentence as written ("Dove abita?")
//           alt   other correct answers (accepted and shown)
//           k     the formal word of the answer: the verb form, si, La, Le,
//                 Suo ... It is marked red as a whole when wrong, explained
//                 in the breakdown line and picks the notes ("k:le").
//           inf   the infinitive of k (verbs and imperatives)
//           tags  extra tags for the notes
//           id    optional stable id (default: the English prompt)
// Accepted as well (pack.js): every answer without commas; for verbs and
// reflexive verbs, with "Lei" in front or, for questions, at the end
// ("Lei parla inglese?", "Dove abita Lei?"). Capitals never count.
// notes:    usage notes shown after the answer. "text" uses **bold** and
//           *italic*. "for" lists tags; a note applies when the entry has one
//           of them. Entry tags: its cat, "k:<k in lower case>" ("k:suo"),
//           "v:<inf>" and its own tags.

globalThis.LEI_DATA = {
  entries: [
    // The verb in the third person singular
    { cat: "verb", en: "Where do you [live|abitare]?",               a: "Dove abita?", alt: ["Dove vive?"], k: "abita", inf: "abitare" },
    { cat: "verb", en: "Do you [speak|parlare] English?",            a: "Parla inglese?", k: "parla", inf: "parlare" },
    { cat: "verb", en: "Do you [work|lavorare] here?",               a: "Lavora qui?", alt: ["Lavora qua?"], k: "lavora", inf: "lavorare" },
    { cat: "verb", en: "Do you [read|leggere] the newspaper every day?", a: "Legge il giornale ogni giorno?", k: "legge", inf: "leggere" },
    { cat: "verb", en: "Do you [take|prendere] sugar?",              a: "Prende lo zucchero?", alt: ["Prende zucchero?"], k: "prende", inf: "prendere" },
    { cat: "verb", en: "When do you [leave|partire]?",               a: "Quando parte?", k: "parte", inf: "partire" },
    { cat: "verb", en: "Do you [understand|capire]?",                a: "Capisce?", k: "capisce", inf: "capire", tags: ["isc"] },
    { cat: "verb", en: "What time do you [finish|finire]?",          a: "A che ora finisce?", k: "finisce", inf: "finire", tags: ["isc"] },
    { cat: "verb", en: "[Are|essere] you Italian?",                  a: "È italiano?", alt: ["È italiana?"], k: "è", inf: "essere", tags: ["irr", "adj"] },
    { cat: "verb", en: "You [are|essere] very kind.",                a: "È molto gentile.", k: "è", inf: "essere", tags: ["irr"] },
    { cat: "verb", en: "Where [are|essere] you from?",               a: "Di dov'è?", alt: ["Di dove è?"], k: "è", inf: "essere", tags: ["irr"] },
    { cat: "verb", en: "Do you [have|avere] a moment?",              a: "Ha un momento?", alt: ["Ha un minuto?", "Ha un attimo?"], k: "ha", inf: "avere", tags: ["irr"] },
    { cat: "verb", en: "How old [are|avere] you?",                   a: "Quanti anni ha?", k: "ha", inf: "avere", tags: ["irr", "age"] },
    { cat: "verb", en: "What do you [do|fare] for a living?",        a: "Che lavoro fa?", alt: ["Cosa fa nella vita?", "Che cosa fa nella vita?"], k: "fa", inf: "fare", tags: ["irr"] },
    { cat: "verb", en: "How [are|stare] you?",                       a: "Come sta?", k: "sta", inf: "stare", tags: ["irr", "sta"] },
    { cat: "verb", en: "Where [are|andare] you going?",              a: "Dove va?", k: "va", inf: "andare", tags: ["irr"] },
    { cat: "verb", en: "[Are|venire] you coming with us?",           a: "Viene con noi?", k: "viene", inf: "venire", tags: ["irr"] },
    { cat: "verb", en: "What are you [drinking|bere]?",              a: "Cosa beve?", alt: ["Che cosa beve?", "Che beve?"], k: "beve", inf: "bere", tags: ["irr"] },
    { cat: "verb", en: "Do you [know|sapere] where the station is?", a: "Sa dov'è la stazione?", alt: ["Sa dove è la stazione?"], k: "sa", inf: "sapere", tags: ["irr"] },
    { cat: "verb", en: "[Can|potere] you help me?",                  a: "Può aiutarmi?", alt: ["Mi può aiutare?"], k: "può", inf: "potere", tags: ["irr", "modal"] },
    { cat: "verb", en: "[Can|potere] you repeat, please?",           a: "Può ripetere, per favore?", alt: ["Può ripetere, per piacere?", "Può ripetere, per cortesia?"], k: "può", inf: "potere", tags: ["irr", "modal"] },
    { cat: "verb", en: "Do you [want|volere] a coffee?",             a: "Vuole un caffè?", k: "vuole", inf: "volere", tags: ["irr"] },

    // Reflexive verbs: si
    { cat: "refl", en: "What [is your name|chiamarsi]?",             a: "Come si chiama?", k: "si", inf: "chiamarsi" },
    { cat: "refl", en: "How do you [feel|sentirsi]?",                a: "Come si sente?", k: "si", inf: "sentirsi" },
    { cat: "refl", en: "Do you [remember|ricordarsi]?",              a: "Si ricorda?", k: "si", inf: "ricordarsi" },
    { cat: "refl", en: "Are you [having fun|divertirsi]?",           a: "Si diverte?", k: "si", inf: "divertirsi" },
    { cat: "refl", en: "What time do you [get up|alzarsi]?",         a: "A che ora si alza?", k: "si", inf: "alzarsi" },
    { cat: "refl", en: "Are you [moving|trasferirsi] to Milan?",     a: "Si trasferisce a Milano?", k: "si", inf: "trasferirsi" },

    // Pronouns: La (you), Le (to you)
    { cat: "pron", en: "I [thank|ringraziare] you.",                 a: "La ringrazio.", k: "La", inf: "ringraziare" },
    { cat: "pron", en: "I'll [call|chiamare] you tomorrow.",         a: "La chiamo domani.", k: "La", inf: "chiamare" },
    { cat: "pron", en: "I'm [waiting|aspettare] for you.",           a: "La aspetto.", alt: ["L'aspetto."], k: "La", inf: "aspettare", tags: ["elision"] },
    { cat: "pron", en: "I'll [see|vedere] you on Monday.",           a: "La vedo lunedì.", k: "La", inf: "vedere" },
    { cat: "pron", en: "[Can|potere] I help you?",                   a: "La posso aiutare?", alt: ["Posso aiutarLa?"], k: "La", inf: "aiutare", tags: ["modal"] },
    { cat: "pron", en: "I'll [write|scrivere] to you.",              a: "Le scrivo.", k: "Le", inf: "scrivere" },
    { cat: "pron", en: "I'll [give|dare] you my number.",            a: "Le do il mio numero.", k: "Le", inf: "dare" },
    { cat: "pron", en: "I'll [send|mandare] you the email.",         a: "Le mando l'email.", alt: ["Le mando la mail.", "Le mando l'e-mail."], k: "Le", inf: "mandare" },
    { cat: "pron", en: "I [recommend|consigliare] the fish to you.", a: "Le consiglio il pesce.", k: "Le", inf: "consigliare" },
    { cat: "pron", en: "[May|potere] I ask you a question?",         a: "Le posso fare una domanda?", alt: ["Posso farLe una domanda?"], k: "Le", inf: "fare", tags: ["modal"] },
    { cat: "pron", en: "Do you [like|piacere] Italian food?",        a: "Le piace la cucina italiana?", k: "Le", inf: "piacere", tags: ["piacere"] },
    { cat: "pron", en: "Do you [need|servire] anything?",            a: "Le serve qualcosa?", k: "Le", inf: "servire", tags: ["piacere"] },
    { cat: "pron", en: "I'll [explain|spiegare] it to you.",         a: "Glielo spiego.", k: "Glielo", inf: "spiegare" },

    // Possessives: Suo, Sua, Suoi, Sue
    { cat: "poss", en: "What is your [address|indirizzo]?",          a: "Qual è il Suo indirizzo?", k: "Suo" },
    { cat: "poss", en: "What is your [surname|cognome]?",            a: "Qual è il Suo cognome?", k: "Suo" },
    { cat: "poss", en: "What is your phone [number|numero]?",        a: "Qual è il Suo numero di telefono?", alt: ["Qual è il Suo numero?"], k: "Suo" },
    { cat: "poss", en: "Your [passport|passaporto], please.",        a: "Il Suo passaporto, per favore.", alt: ["Il Suo passaporto, per piacere.", "Il Suo passaporto, per cortesia."], k: "Suo" },
    { cat: "poss", en: "Is this your [bag|borsa]?",                  a: "È la Sua borsa?", alt: ["Questa è la Sua borsa?"], k: "Sua" },
    { cat: "poss", en: "Is that your [car|macchina]?",               a: "È la Sua macchina?", alt: ["È la Sua auto?", "Quella è la Sua macchina?"], k: "Sua" },
    { cat: "poss", en: "Are these your [keys|chiavi]?",              a: "Sono le Sue chiavi?", alt: ["Queste sono le Sue chiavi?"], k: "Sue" },
    { cat: "poss", en: "Where are your [children|figli]?",           a: "Dove sono i Suoi figli?", k: "Suoi" },
    { cat: "poss", en: "How is your [wife|moglie]?",                 a: "Come sta Sua moglie?", k: "Sua", tags: ["family"] },
    { cat: "poss", en: "How is your [husband|marito]?",              a: "Come sta Suo marito?", k: "Suo", tags: ["family"] },

    // The formal imperative and courtesy phrases
    { cat: "imp", en: "[Excuse|scusare] me!",                        a: "Scusi!", alt: ["Mi scusi!"], k: "Scusi", inf: "scusare" },
    { cat: "imp", en: "[Listen|sentire], please!",                   a: "Senta, per favore!", alt: ["Senta, per piacere!", "Senta, per cortesia!"], k: "Senta", inf: "sentire" },
    { cat: "imp", en: "[Wait|aspettare] a moment!",                  a: "Aspetti un momento!", alt: ["Aspetti un attimo!", "Aspetti un minuto!"], k: "Aspetti", inf: "aspettare" },
    { cat: "imp", en: "[Turn|girare] left.",                         a: "Giri a sinistra.", k: "Giri", inf: "girare" },
    { cat: "imp", en: "[Sign|firmare] here, please.",                a: "Firmi qui, per favore.", alt: ["Firmi qua, per favore.", "Firmi qui, per piacere.", "Firmi qua, per piacere."], k: "Firmi", inf: "firmare" },
    { cat: "imp", en: "[Come in|entrare]!",                          a: "Entri!", alt: ["Entri pure!"], k: "Entri", inf: "entrare" },
    { cat: "imp", en: "[Take|prendere] the second street on the right.", a: "Prenda la seconda strada a destra.", alt: ["Prenda la seconda a destra."], k: "Prenda", inf: "prendere" },
    { cat: "imp", en: "[Go|andare] straight on.",                    a: "Vada dritto.", alt: ["Vada diritto.", "Vada sempre dritto.", "Vada sempre diritto."], k: "Vada", inf: "andare", tags: ["imp-irr"] },
    { cat: "imp", en: "[Come|venire] with me.",                      a: "Venga con me.", k: "Venga", inf: "venire", tags: ["imp-irr"] },
    { cat: "imp", en: "[Tell|dire] me.",                             a: "Mi dica.", alt: ["Dica."], k: "dica", inf: "dire", tags: ["imp-irr", "imp-pron"] },
    { cat: "imp", en: "Please, [sit down|accomodarsi].",             a: "Si accomodi, prego.", alt: ["Prego, si accomodi.", "Si accomodi."], k: "accomodi", inf: "accomodarsi", tags: ["imp-pron"] },
    { cat: "imp", en: "Don't [worry|preoccuparsi]!",                 a: "Non si preoccupi!", k: "preoccupi", inf: "preoccuparsi", tags: ["imp-pron"] },
    { cat: "imp", en: "Goodbye!",                                    a: "ArrivederLa!", alt: ["Arrivederci!"], k: "ArrivederLa" }
  ],

  notes: [
    // Lei and the verb
    { text: "To address one person formally, Italian uses **Lei** (literally 'she') with the verb in the **third person singular**, for a man or a woman: *Lei parla inglese?* The pronoun is usually left out, because the verb already shows it: *Parla inglese?*",
      for: ["verb", "refl"] },
    { text: "The third person singular of regular verbs: **-are → -a** (*abita, parla*), **-ere → -e** (*legge, prende*), **-ire → -e** (*parte*).",
      for: ["v:abitare", "v:parlare", "v:lavorare", "v:leggere", "v:prendere", "v:partire"] },
    { text: "Verbs like *capire* and *finire* add **-isc-**: *capisce, finisce*.",
      for: ["isc"] },
    { text: "Irregular verbs keep their own third person singular: *è* (essere), *ha* (avere), *fa* (fare), *sta* (stare), *va* (andare), *viene* (venire), *beve* (bere), *sa* (sapere), *può* (potere), *vuole* (volere).",
      for: ["irr"] },
    { text: "An adjective agrees with the person you speak to, even with *Lei*: *È italiano?* to a man, *È italiana?* to a woman. Both are accepted here.",
      for: ["adj"] },
    { text: "*Come sta?* is the formal 'How are you?' (informal: *Come stai?*). The answer: *Bene, grazie. E Lei?*",
      for: ["sta"] },
    { text: "Age takes **avere**: *Quanti anni ha?* ('How old are you?'), literally 'How many years do you have?'",
      for: ["age"] },
    { text: "With *potere* and *volere* + infinitive, the pronoun goes before *potere* or joins the infinitive: *Mi può aiutare?* = *Può aiutarmi?*, *La posso aiutare?* = *Posso aiutarLa?*",
      for: ["modal"] },
    { text: "The reflexive pronoun for *Lei* is **si**, as for 'he / she': *Come si chiama?* ('What is your name?'), *Si ricorda?*",
      for: ["refl"] },

    // La, Le, Suo
    { text: "The formal 'you' as a direct object is **La** (the same word as *la*, 'her'), for a man or a woman: *La ringrazio*, *La chiamo domani*.",
      for: ["k:la"] },
    { text: "Before a vowel, *La* may drop its vowel: *L'aspetto* = *La aspetto*.",
      for: ["elision"] },
    { text: "The formal 'to you' is **Le** (the same word as *le*, 'to her'): *Le scrivo*, *Le do il mio numero*. Informal: *ti scrivo*.",
      for: ["k:le"] },
    { text: "With verbs like *piacere* and *servire*, the person is an indirect object, so the formal form is **Le**: *Le piace?* ('Do you like it?'), *Le serve qualcosa?* ('Do you need anything?').",
      for: ["piacere"] },
    { text: "**Le** + *lo* → **glielo**, as for 'to her': *Glielo spiego* ('I'll explain it to you').",
      for: ["k:glielo"] },
    { text: "In writing, the formal pronouns are often capitalised (*Lei, La, Le, Suo*) to tell them apart from 'she / her'. Both spellings are correct, and capitals never count here.",
      for: ["pron", "poss"] },
    { text: "The formal 'your' is **Suo / Sua / Suoi / Sue** (like 'his / her'). It agrees with the thing owned, not with the person: *il Suo indirizzo*, *la Sua borsa*, *i Suoi figli*, *le Sue chiavi*.",
      for: ["poss"] },
    { text: "With one family member, the possessive takes no article: *Suo marito*, *Sua moglie*; in the plural it does: *i Suoi figli*.",
      for: ["family"] },

    // The formal imperative
    { text: "The formal imperative (for *Lei*) swaps the vowels of the informal one: **-are → -i** (*scusi, aspetti, giri, firmi, entri*), **-ere / -ire → -a** (*prenda, senta*). Informal: *scusa, aspetta, prendi, senti*.",
      for: ["imp"] },
    { text: "Some formal imperatives come from the *io* form of the present: *vada* (vado), *venga* (vengo), *dica* (dico).",
      for: ["imp-irr"] },
    { text: "With the formal imperative, pronouns go **before** the verb: *Mi dica*, *Si accomodi*, *Non si preoccupi* (informal: *dimmi, accomodati, non preoccuparti*).",
      for: ["imp-pron"] },
    { text: "*ArrivederLa* is the formal goodbye (*arrivederci* with *La* in place of *ci*). *Arrivederci* is also used with everyone, so it is accepted.",
      for: ["k:arrivederla"] }
  ]
};
