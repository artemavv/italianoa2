// Training data for the Riflessivi trainer in the past (A2): reflexive verbs
// (mi sono lavato le mani) and verbs like piacere (mi è piaciuta la pizza) in
// the passato prossimo. The user sees an English phrase and types it in
// Italian. Both take essere; the participle agrees with the subject
// (reflexive verbs) or with the thing (verbs like piacere).
//
// verbs:    the verbs, by infinitive. The past participle follows the rule
//           (-are -> -ato, -ere -> -uto, -ire -> -ito) unless pp gives it
//           (mettersi: messo); ppAlt = other correct participles (perduto).
//           A verb ending in -rsi is reflexive, any other is like piacere.
// phrases:  kind  "refl" (reflexive) or "ind" (like piacere: indirect pronoun)
//           v     the verb (a key of verbs); its button in the prompt shows it
//           en    the English phrase, with placeholders filled per person:
//                   {S} subject (I, you, he / she, we, y'all, they); for a
//                       reflexive verb, followed by who it is, which the
//                       participle agrees with: "I (woman)", "we (men)"
//                   {V} the English verb ev, for {S}
//                   {P} possessive (my, your, his / her, our, your, their)
//                   {O} object pronoun (me, you, him / her, us, y'all, them)
//                   [..] words shown as the verb's button ("[was enough]")
//           enPl  optional English for plural subjects ("{P} jackets")
//           ev    the English verb in the past: one form for every person
//                 ("washed"), or [you / we / they, he / she, I] when they
//                 differ (["were wrong", "was wrong", "was wrong"])
//           it    the Italian words after the verb (may be empty)
//           itAlt other correct Italian for `it` (accepted, not shown)
//           obj   reflexive only: gender and number of a plural direct
//                 object in `it` ("fpl": le mani); the participle may also
//                 agree with it (mi sono lavate le mani: accepted, not shown)
//           g, n  like piacere only: gender ("m", "f") and number ("sg",
//                 "pl") of the thing, which the participle agrees with
//           agreesWith  like piacere only: what the participle agrees with,
//                 for the breakdown line, when it is not `it` ("an infinitive")
//           tags  extra tags for the notes
//           id    optional stable id (default: verb|it)
// notes:    usage notes shown after the answer. "text" uses **bold** and
//           *italic*. "for" lists tags; a note applies when the item has one
//           of them. Item tags: its kind ("refl", "ind"), kind and person
//           ("ind:lui", "refl:loro"), its person ("p:noi"), its verb
//           ("v:lavarsi"), kind and agreement ("refl:fpl", "ind:msg"),
//           "obj" (a direct object the participle may agree with), and the
//           phrase's own tags.

globalThis.RIFLESSIVI_PASSATO_DATA = {
  verbs: {
    // Reflexive verbs
    lavarsi: {}, alzarsi: {}, svegliarsi: {}, vestirsi: {}, divertirsi: {},
    sentirsi: {}, sedersi: {}, riposarsi: {}, prepararsi: {}, annoiarsi: {},
    arrabbiarsi: {}, sposarsi: {}, fermarsi: {}, addormentarsi: {},
    mettersi:    { pp: "messo" },
    farsi:       { pp: "fatto" },
    pettinarsi: {}, truccarsi: {},
    iscriversi:  { pp: "iscritto" },
    trasferirsi: {}, laurearsi: {}, abituarsi: {}, occuparsi: {}, lamentarsi: {},
    perdersi:    { pp: "perso", ppAlt: ["perduto"] },
    rilassarsi: {}, sbagliarsi: {},
    chiedersi:   { pp: "chiesto" },
    dimenticarsi: {}, ricordarsi: {},
    accorgersi:  { pp: "accorto" },
    innamorarsi: {}, vergognarsi: {},

    // Verbs like piacere
    piacere:     { pp: "piaciuto" },
    servire: {}, mancare: {}, bastare: {},
    dispiacere:  { pp: "dispiaciuto" },
    sembrare: {}
  },

  phrases: [
    // Reflexive verbs: the participle agrees with the subject
    { kind: "refl", v: "lavarsi",       en: "{S} {V} {P} hands",            ev: "washed",         it: "le mani", obj: "fpl", tags: ["body"] },
    { kind: "refl", v: "lavarsi",       en: "{S} {V} {P} teeth",            ev: "brushed",        it: "i denti", obj: "mpl", tags: ["body"] },
    { kind: "refl", v: "alzarsi",       en: "{S} {V} early",                ev: "got up",         it: "presto" },
    { kind: "refl", v: "svegliarsi",    en: "{S} {V} at seven",             ev: "woke up",        it: "alle sette" },
    { kind: "refl", v: "vestirsi",      en: "{S} {V} in a hurry",           ev: "got dressed",    it: "in fretta", itAlt: ["di fretta"] },
    { kind: "refl", v: "divertirsi",    en: "{S} {V} at the party",         ev: "had fun",        it: "alla festa" },
    { kind: "refl", v: "sentirsi",      en: "{S} {V} unwell",               ev: "felt",           it: "male" },
    { kind: "refl", v: "sedersi",       en: "{S} {V} here",                 ev: "sat down",       it: "qui", itAlt: ["qua"] },
    { kind: "refl", v: "riposarsi",     en: "{S} {V} on Sunday",            ev: "rested",         it: "domenica" },
    { kind: "refl", v: "prepararsi",    en: "{S} {V} for the exam",         ev: "got ready",      it: "per l'esame" },
    { kind: "refl", v: "annoiarsi",     en: "{S} {V} at the museum",        ev: "got bored",      it: "al museo" },
    { kind: "refl", v: "arrabbiarsi",   en: "{S} {V} with Marco",           ev: "got angry",      it: "con Marco" },
    { kind: "refl", v: "sposarsi",      en: "{S} {V} in June",              ev: "got married",    it: "a giugno", itAlt: ["in giugno"], tags: ["month"] },
    { kind: "refl", v: "fermarsi",      en: "{S} {V} at the bar",           ev: "stopped",        it: "al bar" },
    { kind: "refl", v: "addormentarsi", en: "{S} {V} late",                 ev: "fell asleep",    it: "tardi" },
    { kind: "refl", v: "mettersi",      en: "{S} {V} {P} jacket", enPl: "{S} {V} {P} jackets", ev: "put on", it: "la giacca", tags: ["body"] },
    { kind: "refl", v: "farsi",         en: "{S} {V} a shower",             ev: "took",           it: "la doccia" },
    { kind: "refl", v: "pettinarsi",    en: "{S} {V} {P} hair",             ev: "combed",         it: "", itAlt: ["i capelli"], tags: ["body"] },
    { kind: "refl", v: "truccarsi",     en: "{S} {V}",                      ev: "put on make-up", it: "" },
    { kind: "refl", v: "iscriversi",    en: "{S} {V} at the gym",           ev: "signed up",      it: "in palestra" },
    { kind: "refl", v: "trasferirsi",   en: "{S} {V} to Milan",             ev: "moved",          it: "a Milano" },
    { kind: "refl", v: "laurearsi",     en: "{S} {V} in July",              ev: "graduated",      it: "a luglio", itAlt: ["in luglio"], tags: ["month"] },
    { kind: "refl", v: "abituarsi",     en: "{S} {V} the cold",             ev: "got used to",    it: "al freddo", tags: ["prep"] },
    { kind: "refl", v: "occuparsi",     en: "{S} {V} the garden",           ev: "took care of",   it: "del giardino", tags: ["prep"] },
    { kind: "refl", v: "lamentarsi",    en: "{S} {V} about the noise",      ev: "complained",     it: "del rumore", itAlt: ["per il rumore"], tags: ["prep"] },
    { kind: "refl", v: "perdersi",      en: "{S} {V} in the city",          ev: "got lost",       it: "in città" },
    { kind: "refl", v: "rilassarsi",    en: "{S} {V} at the seaside",       ev: "relaxed",        it: "al mare" },
    { kind: "refl", v: "sbagliarsi",    en: "{S} {V}",                      ev: ["were wrong", "was wrong", "was wrong"], it: "" },
    { kind: "refl", v: "chiedersi",     en: "{S} {V} why",                  ev: "wondered",       it: "perché" },
    { kind: "refl", v: "dimenticarsi",  en: "{S} {V} the keys",             ev: "forgot",         it: "le chiavi", itAlt: ["delle chiavi"], obj: "fpl" },
    { kind: "refl", v: "ricordarsi",    en: "{S} {V} the appointment",      ev: "remembered",     it: "dell'appuntamento", tags: ["prep"] },
    { kind: "refl", v: "accorgersi",    en: "{S} {V} the mistake",          ev: "noticed",        it: "dell'errore", tags: ["prep"] },
    { kind: "refl", v: "innamorarsi",   en: "{S} {V} in Rome",              ev: "fell in love",   it: "a Roma" },
    { kind: "refl", v: "vergognarsi",   en: "{S} {V}",                      ev: ["were ashamed", "was ashamed", "was ashamed"], it: "" },

    // Verbs like piacere: the participle agrees with the thing
    { kind: "ind", v: "piacere",    en: "{S} {V} the pizza",                    ev: "liked",     it: "la pizza", g: "f", n: "sg" },
    { kind: "ind", v: "piacere",    en: "{S} {V} the film",                     ev: "liked",     it: "il film", g: "m", n: "sg" },
    { kind: "ind", v: "piacere",    en: "{S} {V} the museums",                  ev: "liked",     it: "i musei", g: "m", n: "pl" },
    { kind: "ind", v: "piacere",    en: "{S} {V} the songs",                    ev: "liked",     it: "le canzoni", g: "f", n: "pl" },
    { kind: "ind", v: "piacere",    en: "{S} {V} dancing",                      ev: "enjoyed",   it: "ballare", g: "m", n: "sg", agreesWith: "an infinitive", tags: ["inf"] },
    { kind: "ind", v: "servire",    en: "{S} {V} a pen",                        ev: "needed",    it: "una penna", g: "f", n: "sg" },
    { kind: "ind", v: "servire",    en: "{S} {V} two tickets",                  ev: "needed",    it: "due biglietti", g: "m", n: "pl" },
    { kind: "ind", v: "mancare",    en: "{S} {V} Italy",                        ev: "missed",    it: "l'Italia", g: "f", n: "sg" },
    { kind: "ind", v: "mancare",    en: "{S} {V} the mountains",                ev: "missed",    it: "le montagne", g: "f", n: "pl" },
    { kind: "ind", v: "bastare",    en: "One coffee [was enough] for {O}",      ev: "was enough",  it: "un caffè", g: "m", n: "sg" },
    { kind: "ind", v: "bastare",    en: "Ten euros [were enough] for {O}",      ev: "were enough", it: "dieci euro", g: "m", n: "pl" },
    { kind: "ind", v: "dispiacere", en: "{S} {V}",                              ev: ["were sorry", "was sorry", "was sorry"], it: "", g: "m", n: "sg" },
    { kind: "ind", v: "sembrare",   en: "It [seemed] strange to {O}",           ev: "seemed",    it: "strano", g: "m", n: "sg", agreesWith: "'it', something unnamed" }
  ],

  notes: [
    // The two constructions
    { text: "Reflexive verbs form the **passato prossimo** with **essere**: reflexive pronoun + *essere* in the present + past participle: *mi sono lavato, ti sei alzata, si è vestito, ci siamo divertiti*.",
      for: ["refl"] },
    { text: "With *essere*, the participle **agrees with the subject**, like an adjective: **-o** a man, **-a** a woman, **-i** men or a mixed group, **-e** women: *mi sono alzato / alzata*, *ci siamo alzati / alzate*. The word in brackets after the subject says who it is: *I (woman)* → *mi sono alzata*.",
      for: ["refl"] },
    { text: "A group of men, or a mixed group, takes the masculine plural **-i** (*ci siamo divertiti*); only a group of women takes **-e** (*ci siamo divertite*).",
      for: ["refl:mpl", "refl:fpl"] },
    { text: "**si è** + participle is the third person singular: *si è alzato* (he), *si è alzata* (she); **si sono** is the plural: *si sono alzati / alzate* (they).",
      for: ["refl:lui", "refl:loro"] },
    { text: "When a reflexive verb has a direct object (*le mani, i denti*), the participle usually agrees with the subject: *mi sono lavato le mani*. Agreeing with the object is also correct (*mi sono lavate le mani*) and accepted.",
      for: ["obj"] },
    { text: "Verbs like **piacere** also take **essere** in the passato prossimo, and the person stays an indirect object (**mi, ti, gli / le, ci, vi, gli**): *mi è piaciuto*, *ti è servita*. For emphasis: *a me è piaciuto*.",
      for: ["ind"] },
    { text: "The participle **agrees with the thing**, not with the person: one thing takes *è* + **-o / -a** (*mi è piaciuto il film*, *mi è piaciuta la pizza*), several things *sono* + **-i / -e** (*mi sono piaciuti i musei*, *mi sono piaciute le canzoni*).",
      for: ["ind"] },
    { text: "When the subject is an action (an infinitive), the participle is masculine singular: *mi è piaciuto ballare*.",
      for: ["inf"] },
    { text: "*gli* means 'to him' and *le* 'to her': *gli è piaciuta*, *le è piaciuta*. The stressed forms are *a lui* and *a lei*: *a lui è piaciuta*.",
      for: ["ind:lui"] },
    { text: "For 'to them', everyday Italian uses **gli**: *gli è piaciuta la pizza*. *A loro è piaciuta* is also common, and the formal *loro* goes after the verb: *è piaciuta loro*. All three are accepted.",
      for: ["ind:loro"] },
    { text: "With parts of the body and clothes, Italian uses the **definite article**, not a possessive: the pronoun already shows whose they are. *Mi sono lavato le mani* ('I washed my hands'), *si è messa la giacca* ('she put on her jacket'). With several people the thing stays singular, one each: *ci siamo messi la giacca* ('we put on our jackets').",
      for: ["body"] },
    { text: "Some reflexive verbs are followed by **di** or **a**, often joined to the article: *occuparsi* **di** (*mi sono occupato del giardino*: di + il), *abituarsi* **a** (*al freddo*: a + il), *lamentarsi di*, *ricordarsi di*, *accorgersi di* (*dell'errore*: di + l').",
      for: ["prep"] },
    { text: "Months take **a** (or *in*), without an article: *a giugno*, *in luglio*.",
      for: ["month"] },

    // Single verbs
    { text: "**mettersi** has an irregular participle, like *mettere*: **messo** → *mi sono messo / messa la giacca*.",
      for: ["v:mettersi"] },
    { text: "**farsi** has the participle of *fare*: **fatto** → *mi sono fatto / fatta la doccia*.",
      for: ["v:farsi"] },
    { text: "**iscriversi** has the participle of *scrivere*: **iscritto** → *mi sono iscritto in palestra*.",
      for: ["v:iscriversi"] },
    { text: "**perdersi**: the participle is usually **perso** (*mi sono perso*); *perduto* is also correct.",
      for: ["v:perdersi"] },
    { text: "**chiedersi** has the participle of *chiedere*: **chiesto** → *mi sono chiesto perché*.",
      for: ["v:chiedersi"] },
    { text: "**accorgersi** ('to notice') has an irregular participle: **accorto** → *mi sono accorto dell'errore*.",
      for: ["v:accorgersi"] },
    { text: "**sedersi** is irregular in the present (*mi siedo*), but its participle is regular: **seduto** → *mi sono seduto / seduta*.",
      for: ["v:sedersi"] },
    { text: "**trasferirsi** takes *-isc-* only in the present (*mi trasferisco*); the participle is regular: **trasferito**.",
      for: ["v:trasferirsi"] },
    { text: "**sentirsi** + adverb says how someone felt: *mi sono sentito male* ('I felt unwell'), *ci siamo sentiti bene*.",
      for: ["v:sentirsi"] },
    { text: "**pettinarsi** already means 'to comb one's hair': *mi sono pettinato*. *Mi sono pettinato i capelli* is also correct.",
      for: ["v:pettinarsi"] },
    { text: "**dimenticarsi** ('to forget'): *mi sono dimenticato le chiavi*; also correct with **di**: *mi sono dimenticato delle chiavi*.",
      for: ["v:dimenticarsi"] },
    { text: "**ricordarsi** ('to remember') takes **di**: *mi sono ricordato dell'appuntamento* (di + l').",
      for: ["v:ricordarsi"] },
    { text: "**innamorarsi** ('to fall in love'): *si sono innamorati a Roma*; in love with someone: *innamorarsi di* (*si è innamorata di Marco*).",
      for: ["v:innamorarsi"] },
    { text: "**sbagliarsi** ('to be wrong', 'to make a mistake'): *mi sono sbagliato / sbagliata*.",
      for: ["v:sbagliarsi"] },
    { text: "**vergognarsi** ('to be ashamed'): *mi sono vergognato / vergognata*.",
      for: ["v:vergognarsi"] },
    { text: "**piacere** has an irregular participle: **piaciuto** (*mi è piaciuto il film*, *mi è piaciuta la pizza*).",
      for: ["v:piacere"] },
    { text: "**dispiacere**: *mi è dispiaciuto* means 'I was sorry'. The participle is irregular, like *piaciuto*: **dispiaciuto**.",
      for: ["v:dispiacere"] },
    { text: "**servire** ('to be needed'): *mi è servita una penna* ('I needed a pen'), *mi sono serviti due biglietti*.",
      for: ["v:servire"] },
    { text: "**mancare** ('to be missing'): *mi è mancata l'Italia* ('I missed Italy', literally 'Italy was missing to me').",
      for: ["v:mancare"] },
    { text: "**bastare** ('to be enough'): *mi è bastato un caffè*, *ci sono bastati dieci euro*.",
      for: ["v:bastare"] },
    { text: "**sembrare** ('to seem'): *mi è sembrato strano*; about a feminine thing, *mi è sembrata strana*.",
      for: ["v:sembrare"] }
  ]
};
