// Training data for the Italian pronouns trainer (A2, present tense).
//
// entries: one Italian sentence each, to be answered with pronouns.
//   cat   "direct" | "indirect" | "combined": the kind of pronoun practised
//   it    the Italian prompt; words in [brackets] are underlined: they are
//         the words to replace with a pronoun, or a pronoun that changes
//         in the answer ("[Mi] dai [il libro]?" -> "te lo do")
//   en    English translation, revealed on request and after the answer
//   a     the main answer. Write the pronoun BEFORE the verb here
//         ("lo voglio comprare"); other word orders go into `alt`.
//         Words in (parentheses) are optional: "la vedo (oggi)". Convention:
//         objects that are not replaced stay (required); time and place
//         words that are not needed in the answer are optional.
//   p     the pronoun of the main answer as written there: "lo", "gli",
//         "te lo", "gliela"... (it gives the tags, breakdown and notes)
//   alt   optional other correct answers ("voglio comprarlo")
//   s     optional subject(s) that may start the answer: "io", ["lui", "Paolo"]
//   tags  optional extra tags for notes (see the notes below)
//   id    optional stable id; defaults to the prompt without brackets.
//         Changing the prompt text otherwise loses its saved progress.
//
// Answers to questions may also start with "sì" / "sì,".
//
// notes: usage notes shown after the answer. "text" uses **bold** and
//   *italic*; "for" lists tags. Every entry has the tags "<cat>" and
//   "<cat>:<p>" (e.g. "combined:gliela") plus its own `tags`. A tag ending
//   in "*" matches every tag starting with the text before it.
//   Extra tags in use: swap (the person changes between question and
//   answer), piacere, modal, loro, group (mixed group -> masculine),
//   article (l' article vs lo/la pronoun), direct-verb, a-verb.

globalThis.PRONOMI_DATA = {
  entries: [
    // ---------------- Direct pronouns ----------------
    // tu -> io
    { cat: "direct", it: "Compri [il pane]?",                  en: "Are you buying the bread?",               a: "lo compro",               p: "lo", s: "io" },
    { cat: "direct", it: "Vedi [Maria] oggi?",                 en: "Are you seeing Maria today?",             a: "la vedo (oggi)",          p: "la", s: "io" },
    { cat: "direct", it: "Leggi [il giornale] ogni mattina?",  en: "Do you read the newspaper every morning?", a: "lo leggo (ogni mattina)", p: "lo", s: "io" },
    { cat: "direct", it: "Bevi [il caffè] senza zucchero?",    en: "Do you drink your coffee without sugar?", a: "lo bevo (senza zucchero)", p: "lo", s: "io" },
    { cat: "direct", it: "Conosci [Marco]?",                   en: "Do you know Marco?",                      a: "lo conosco",              p: "lo", s: "io" },
    { cat: "direct", it: "Conosci [la professoressa]?",        en: "Do you know the teacher?",                a: "la conosco",              p: "la", s: "io" },
    { cat: "direct", it: "Mangi [la pasta] stasera?",          en: "Are you eating pasta tonight?",           a: "la mangio (stasera)",     p: "la", s: "io" },
    { cat: "direct", it: "Prendi [l'autobus]?",                en: "Are you taking the bus?",                 a: "lo prendo",               p: "lo", s: "io", tags: ["article"] },
    { cat: "direct", it: "Aspetti [l'autobus]?",               en: "Are you waiting for the bus?",            a: "l'aspetto",               p: "l'", s: "io", tags: ["direct-verb"] },
    { cat: "direct", it: "Ascolti [la radio]?",                en: "Do you listen to the radio?",             a: "l'ascolto",               p: "l'", s: "io", tags: ["direct-verb"] },
    { cat: "direct", it: "Inviti [Giulia] alla festa?",        en: "Are you inviting Giulia to the party?",   a: "l'invito (alla festa)",   p: "l'", s: "io" },
    { cat: "direct", it: "Apri [la finestra]?",                en: "Will you open the window?",               a: "l'apro",                  p: "l'", s: "io" },
    { cat: "direct", it: "Cerchi [le chiavi]?",                en: "Are you looking for the keys?",           a: "le cerco",                p: "le", s: "io", tags: ["direct-verb"] },
    { cat: "direct", it: "Compri [i biglietti]?",              en: "Are you buying the tickets?",             a: "li compro",               p: "li", s: "io" },
    { cat: "direct", it: "Porti [i bambini] a scuola?",        en: "Are you taking the children to school?",  a: "li porto (a scuola)",     p: "li", s: "io" },
    { cat: "direct", it: "Guardi [i film italiani]?",          en: "Do you watch Italian films?",             a: "li guardo",               p: "li", s: "io" },
    { cat: "direct", it: "Lavi [i piatti]?",                   en: "Are you washing the dishes?",             a: "li lavo",                 p: "li", s: "io" },
    { cat: "direct", it: "Chiami [i tuoi genitori] stasera?",  en: "Are you calling your parents tonight?",   a: "li chiamo (stasera)",     p: "li", s: "io" },
    { cat: "direct", it: "Compri [le mele]?",                  en: "Are you buying the apples?",              a: "le compro",               p: "le", s: "io" },
    { cat: "direct", it: "Inviti [le tue amiche]?",            en: "Are you inviting your friends?",          a: "le invito",               p: "le", s: "io" },
    { cat: "direct", it: "Prepari [le valigie] stasera?",      en: "Are you packing the suitcases tonight?",  a: "le preparo (stasera)",    p: "le", s: "io" },
    { cat: "direct", it: "Metti [le scarpe nuove] oggi?",      en: "Are you wearing the new shoes today?",    a: "le metto (oggi)",         p: "le", s: "io" },
    { cat: "direct", it: "Scrivi [la mail] adesso?",           en: "Are you writing the email now?",          a: "la scrivo (adesso)",      p: "la", s: "io" },
    // voi -> noi
    { cat: "direct", it: "Comprate [il vino]?",                en: "Are you (all) buying the wine?",          a: "lo compriamo",            p: "lo", s: "noi" },
    { cat: "direct", it: "Vedete [Anna] domani?",              en: "Are you (all) seeing Anna tomorrow?",     a: "la vediamo (domani)",     p: "la", s: "noi" },
    { cat: "direct", it: "Aspettate [i vostri amici]?",        en: "Are you (all) waiting for your friends?", a: "li aspettiamo",           p: "li", s: "noi", tags: ["direct-verb"] },
    { cat: "direct", it: "Fate [la spesa] oggi?",              en: "Are you (all) doing the shopping today?", a: "la facciamo (oggi)",      p: "la", s: "noi" },
    { cat: "direct", it: "Prendete [le chiavi]?",              en: "Are you (all) taking the keys?",          a: "le prendiamo",            p: "le", s: "noi" },
    // statements: the person stays
    { cat: "direct", it: "Marco legge [il libro].",                  en: "Marco reads the book.",                  a: "lo legge",                     p: "lo", s: ["lui", "Marco"] },
    { cat: "direct", it: "Anna chiama [sua madre] ogni sera.",       en: "Anna calls her mother every evening.",   a: "la chiama (ogni sera)",        p: "la", s: ["lei", "Anna"] },
    { cat: "direct", it: "I ragazzi guardano [la partita].",         en: "The boys are watching the match.",       a: "la guardano",                  p: "la", s: ["loro", "i ragazzi"] },
    { cat: "direct", it: "Luca aspetta [Sara] davanti al cinema.",   en: "Luca waits for Sara in front of the cinema.", a: "l'aspetta (davanti al cinema)", p: "l'", s: ["lui", "Luca"], tags: ["direct-verb"] },
    { cat: "direct", it: "Gli studenti ascoltano [il professore].",  en: "The students listen to the teacher.",    a: "l'ascoltano",                  p: "l'", s: ["loro", "gli studenti"], tags: ["direct-verb"] },
    { cat: "direct", it: "La mamma prepara [la cena].",              en: "Mum makes dinner.",                      a: "la prepara",                   p: "la", s: ["lei", "la mamma"] },
    { cat: "direct", it: "Mio padre lava [la macchina] ogni sabato.", en: "My father washes the car every Saturday.", a: "la lava (ogni sabato)",      p: "la", s: ["lui", "mio padre"] },
    { cat: "direct", it: "Il professore corregge [gli esercizi].",   en: "The teacher corrects the exercises.",    a: "li corregge",                  p: "li", s: ["lui", "il professore"] },
    { cat: "direct", it: "Mia sorella compra [le riviste].",         en: "My sister buys the magazines.",          a: "le compra",                    p: "le", s: ["lei", "mia sorella"] },
    { cat: "direct", it: "Paolo invita [Marta e Giulia] a cena.",    en: "Paolo invites Marta and Giulia to dinner.", a: "le invita (a cena)",        p: "le", s: ["lui", "Paolo"] },
    { cat: "direct", it: "Sara saluta [Marco e Giulia].",            en: "Sara says hello to Marco and Giulia.",   a: "li saluta",                    p: "li", s: ["lei", "Sara"], tags: ["group"] },
    // mi / ti / ci / vi
    { cat: "direct", it: "[Mi] chiami stasera?",               en: "Will you call me tonight?",               a: "ti chiamo (stasera)",     p: "ti", s: "io", tags: ["swap"] },
    { cat: "direct", it: "[Mi] aiuti?",                        en: "Will you help me?",                       a: "ti aiuto",                p: "ti", s: "io", tags: ["swap"] },
    { cat: "direct", it: "[Mi] accompagni alla stazione?",     en: "Will you take me to the station?",        a: "ti accompagno (alla stazione)", p: "ti", s: "io", tags: ["swap"] },
    { cat: "direct", it: "[Mi] senti?",                        en: "Can you hear me?",                        a: "ti sento",                p: "ti", s: "io", tags: ["swap"] },
    { cat: "direct", it: "Marco [ti] chiama spesso?",          en: "Does Marco call you often?",              a: "mi chiama (spesso)",      p: "mi", s: ["lui", "Marco"], tags: ["swap"] },
    { cat: "direct", it: "Sara [ti] invita alla festa?",       en: "Is Sara inviting you to the party?",      a: "mi invita (alla festa)",  p: "mi", s: ["lei", "Sara"], tags: ["swap"] },
    { cat: "direct", it: "I nonni [vi] chiamano stasera?",     en: "Are your grandparents calling you (all) tonight?", a: "ci chiamano (stasera)", p: "ci", s: ["loro", "i nonni"], tags: ["swap"] },
    { cat: "direct", it: "[Ci] aspettate?",                    en: "Will you (all) wait for us?",             a: "vi aspettiamo",           p: "vi", s: "noi", tags: ["swap", "direct-verb"] },
    { cat: "direct", it: "[Ci] invitate alla festa?",          en: "Are you (all) inviting us to the party?", a: "vi invitiamo (alla festa)", p: "vi", s: "noi", tags: ["swap"] },
    { cat: "direct", it: "Luca [vi] aspetta al bar?",          en: "Is Luca waiting for you (all) at the bar?", a: "ci aspetta (al bar)",   p: "ci", s: ["lui", "Luca"], tags: ["swap", "direct-verb"] },
    // with a modal verb
    { cat: "direct", it: "Vuoi comprare [la torta]?",          en: "Do you want to buy the cake?",            a: "la voglio comprare",      p: "la", s: "io", alt: ["voglio comprarla"], tags: ["modal"] },
    { cat: "direct", it: "Puoi chiamare [Marco]?",             en: "Can you call Marco?",                     a: "lo posso chiamare",       p: "lo", s: "io", alt: ["posso chiamarlo"], tags: ["modal"] },
    { cat: "direct", it: "Devi fare [i compiti]?",             en: "Do you have to do your homework?",        a: "li devo fare",            p: "li", s: "io", alt: ["devo farli"], tags: ["modal"] },
    { cat: "direct", it: "Volete vedere [il film]?",           en: "Do you (all) want to see the film?",      a: "lo vogliamo vedere",      p: "lo", s: "noi", alt: ["vogliamo vederlo"], tags: ["modal"] },

    // ---------------- Indirect pronouns ----------------
    // mi / ti / ci / vi: the person changes
    { cat: "indirect", it: "[Ti] piace la pizza?",             en: "Do you like pizza?",                      a: "mi piace la pizza",       p: "mi", tags: ["piacere", "swap"] },
    { cat: "indirect", it: "[Ti] piacciono i gatti?",          en: "Do you like cats?",                       a: "mi piacciono i gatti",    p: "mi", tags: ["piacere", "swap"] },
    { cat: "indirect", it: "[Ti] serve aiuto?",                en: "Do you need help?",                       a: "mi serve aiuto",          p: "mi", tags: ["piacere", "swap"] },
    { cat: "indirect", it: "[Ti] manca l'Italia?",             en: "Do you miss Italy?",                      a: "mi manca l'Italia",       p: "mi", tags: ["piacere", "swap"] },
    { cat: "indirect", it: "[Vi] piace il mare?",              en: "Do you (all) like the seaside?",          a: "ci piace il mare",        p: "ci", tags: ["piacere", "swap"] },
    { cat: "indirect", it: "[Mi] porti un caffè?",             en: "Will you bring me a coffee?",             a: "ti porto un caffè",       p: "ti", s: "io", tags: ["swap"] },
    { cat: "indirect", it: "[Mi] scrivi una mail?",            en: "Will you write me an email?",             a: "ti scrivo una mail",      p: "ti", s: "io", tags: ["swap"] },
    { cat: "indirect", it: "[Mi] presti una penna?",           en: "Will you lend me a pen?",                 a: "ti presto una penna",     p: "ti", s: "io", tags: ["swap"] },
    { cat: "indirect", it: "[Mi] telefoni domani?",            en: "Will you phone me tomorrow?",             a: "ti telefono (domani)",    p: "ti", s: "io", tags: ["swap", "a-verb"] },
    { cat: "indirect", it: "[Mi] rispondi subito?",            en: "Will you answer me straight away?",       a: "ti rispondo (subito)",    p: "ti", s: "io", tags: ["swap", "a-verb"] },
    { cat: "indirect", it: "Sara [ti] scrive spesso?",         en: "Does Sara write to you often?",           a: "mi scrive (spesso)",      p: "mi", s: ["lei", "Sara"], tags: ["swap"] },
    { cat: "indirect", it: "[Ci] scrivete una cartolina?",     en: "Will you (all) write us a postcard?",     a: "vi scriviamo una cartolina", p: "vi", s: "noi", tags: ["swap"] },
    { cat: "indirect", it: "[Ci] offrite un caffè?",           en: "Will you (all) buy us a coffee?",         a: "vi offriamo un caffè",    p: "vi", s: "noi", tags: ["swap"] },
    { cat: "indirect", it: "Il nonno [vi] racconta una storia?", en: "Is grandad telling you (all) a story?", a: "ci racconta una storia",  p: "ci", s: ["lui", "il nonno"], tags: ["swap"] },
    // a + person -> gli / le
    { cat: "indirect", it: "Telefoni [a Marco]?",              en: "Are you phoning Marco?",                  a: "gli telefono",            p: "gli", s: "io", tags: ["a-verb"] },
    { cat: "indirect", it: "Telefoni [a tua madre]?",          en: "Are you phoning your mother?",            a: "le telefono",             p: "le",  s: "io", tags: ["a-verb"] },
    { cat: "indirect", it: "Scrivi [a Laura]?",                en: "Are you writing to Laura?",               a: "le scrivo",               p: "le",  s: "io" },
    { cat: "indirect", it: "Rispondi [al professore]?",        en: "Are you answering the teacher?",          a: "gli rispondo",            p: "gli", s: "io", tags: ["a-verb"] },
    { cat: "indirect", it: "Dai un regalo [a tua sorella]?",   en: "Are you giving your sister a present?",   a: "le do un regalo",         p: "le",  s: "io" },
    { cat: "indirect", it: "Offri un caffè [a Luca]?",         en: "Are you buying Luca a coffee?",           a: "gli offro un caffè",      p: "gli", s: "io" },
    { cat: "indirect", it: "Parli [a Giorgio] domani?",        en: "Are you talking to Giorgio tomorrow?",    a: "gli parlo (domani)",      p: "gli", s: "io" },
    { cat: "indirect", it: "Chiedi un consiglio [a tuo zio]?", en: "Are you asking your uncle for advice?",   a: "gli chiedo un consiglio", p: "gli", s: "io", tags: ["a-verb"] },
    { cat: "indirect", it: "Porti dei fiori [alla nonna]?",    en: "Are you taking some flowers to grandma?", a: "le porto dei fiori",      p: "le",  s: "io" },
    { cat: "indirect", it: "Mandi un messaggio [ai tuoi amici]?", en: "Are you sending your friends a message?", a: "gli mando un messaggio", p: "gli", s: "io", alt: ["mando loro un messaggio"], tags: ["loro"] },
    { cat: "indirect", it: "Spieghi la regola [agli studenti]?", en: "Are you explaining the rule to the students?", a: "gli spiego la regola", p: "gli", s: "io", alt: ["spiego loro la regola"], tags: ["loro"] },
    { cat: "indirect", it: "Scrivete [ai nonni]?",             en: "Are you (all) writing to your grandparents?", a: "gli scriviamo",       p: "gli", s: "noi", alt: ["scriviamo loro"], tags: ["loro"] },
    { cat: "indirect", it: "Telefonate [a Chiara]?",           en: "Are you (all) phoning Chiara?",           a: "le telefoniamo",          p: "le",  s: "noi", tags: ["a-verb"] },
    // statements
    { cat: "indirect", it: "La nonna dà un regalo [ai bambini].", en: "Grandma gives the children a present.", a: "gli dà un regalo",        p: "gli", s: ["lei", "la nonna"], alt: ["dà loro un regalo"], tags: ["loro"] },
    { cat: "indirect", it: "Paolo scrive [a Giulia].",         en: "Paolo writes to Giulia.",                 a: "le scrive",               p: "le",  s: ["lui", "Paolo"] },
    { cat: "indirect", it: "Marco telefona [a sua madre] ogni giorno.", en: "Marco phones his mother every day.", a: "le telefona (ogni giorno)", p: "le", s: ["lui", "Marco"], tags: ["a-verb"] },
    { cat: "indirect", it: "Anna regala un libro [a Paolo].",  en: "Anna gives Paolo a book as a present.",   a: "gli regala un libro",     p: "gli", s: ["lei", "Anna"] },
    { cat: "indirect", it: "Il cameriere porta il menù [ai clienti].", en: "The waiter brings the customers the menu.", a: "gli porta il menù", p: "gli", s: ["lui", "il cameriere"], alt: ["porta loro il menù"], tags: ["loro"] },
    { cat: "indirect", it: "Sara presta la macchina [a suo fratello].", en: "Sara lends her brother the car.",  a: "gli presta la macchina",  p: "gli", s: ["lei", "Sara"] },
    { cat: "indirect", it: "Il medico dà una medicina [alla signora].", en: "The doctor gives the lady a medicine.", a: "le dà una medicina", p: "le", s: ["lui", "il medico"] },
    // piacere & co.: a + person -> indirect pronoun
    { cat: "indirect", it: "[A Marco] piace il calcio.",       en: "Marco likes football.",                   a: "gli piace il calcio",     p: "gli", tags: ["piacere"] },
    { cat: "indirect", it: "[A Giulia] piacciono i fiori.",    en: "Giulia likes flowers.",                   a: "le piacciono i fiori",    p: "le",  tags: ["piacere"] },
    { cat: "indirect", it: "[Ai ragazzi] piace la musica.",    en: "The boys like music.",                    a: "gli piace la musica",     p: "gli", alt: ["piace loro la musica"], tags: ["piacere", "loro"] },
    { cat: "indirect", it: "[A me] piace il caffè.",           en: "I like coffee.",                          a: "mi piace il caffè",       p: "mi",  tags: ["piacere"] },
    { cat: "indirect", it: "[A noi] serve una macchina.",      en: "We need a car.",                          a: "ci serve una macchina",   p: "ci",  tags: ["piacere"] },
    // with a modal verb
    { cat: "indirect", it: "Vuoi scrivere [a Luca]?",          en: "Do you want to write to Luca?",           a: "gli voglio scrivere",     p: "gli", s: "io", alt: ["voglio scrivergli"], tags: ["modal"] },
    { cat: "indirect", it: "Devi telefonare [alla dottoressa]?", en: "Do you have to phone the doctor?",      a: "le devo telefonare",      p: "le",  s: "io", alt: ["devo telefonarle"], tags: ["modal", "a-verb"] },
    { cat: "indirect", it: "Puoi rispondere [a Sara]?",        en: "Can you answer Sara?",                    a: "le posso rispondere",     p: "le",  s: "io", alt: ["posso risponderle"], tags: ["modal", "a-verb"] },

    // ---------------- Combined pronouns ----------------
    // glie- (gli / le + lo, la, li, le)
    { cat: "combined", it: "Dai [la penna] [a Luca]?",         en: "Are you giving the pen to Luca?",         a: "gliela do",               p: "gliela", s: "io" },
    { cat: "combined", it: "Presti [il libro] [a Marco]?",     en: "Are you lending the book to Marco?",      a: "glielo presto",           p: "glielo", s: "io" },
    { cat: "combined", it: "Porti [i fiori] [alla nonna]?",    en: "Are you taking the flowers to grandma?",  a: "glieli porto",            p: "glieli", s: "io" },
    { cat: "combined", it: "Mandi [le foto] [a Giulia]?",      en: "Are you sending the photos to Giulia?",   a: "gliele mando",            p: "gliele", s: "io" },
    { cat: "combined", it: "Regali [la borsa] [a tua madre]?", en: "Are you giving the bag to your mother?",  a: "gliela regalo",           p: "gliela", s: "io" },
    { cat: "combined", it: "Spieghi [l'esercizio] [a Paolo]?", en: "Are you explaining the exercise to Paolo?", a: "glielo spiego",        p: "glielo", s: "io" },
    { cat: "combined", it: "Dici [la verità] [a tuo padre]?",  en: "Are you telling your father the truth?",  a: "gliela dico",             p: "gliela", s: "io" },
    { cat: "combined", it: "Compri [le caramelle] [ai bambini]?", en: "Are you buying the sweets for the children?", a: "gliele compro",   p: "gliele", s: "io" },
    { cat: "combined", it: "Offri [il caffè] [ai colleghi]?",  en: "Are you buying the coffee for your colleagues?", a: "glielo offro",   p: "glielo", s: "io" },
    { cat: "combined", it: "Restituisci [i soldi] [a Sara]?",  en: "Are you giving the money back to Sara?",  a: "glieli restituisco",      p: "glieli", s: "io" },
    { cat: "combined", it: "Chiedi [il conto] [al cameriere]?", en: "Are you asking the waiter for the bill?", a: "glielo chiedo",          p: "glielo", s: "io" },
    { cat: "combined", it: "Insegni [l'italiano] [a Tom]?",    en: "Are you teaching Italian to Tom?",        a: "glielo insegno",          p: "glielo", s: "io" },
    { cat: "combined", it: "Date [le chiavi] [al portiere]?",  en: "Are you (all) giving the keys to the porter?", a: "gliele diamo",      p: "gliele", s: "noi" },
    { cat: "combined", it: "Portate [il dolce] [a Chiara]?",   en: "Are you (all) taking the dessert to Chiara?", a: "glielo portiamo",  p: "glielo", s: "noi" },
    { cat: "combined", it: "Mandate [la cartolina] [ai nonni]?", en: "Are you (all) sending the postcard to your grandparents?", a: "gliela mandiamo", p: "gliela", s: "noi" },
    // statements
    { cat: "combined", it: "Lei manda [la lettera] [a Maria].", en: "She sends the letter to Maria.",         a: "gliela manda",            p: "gliela", s: "lei" },
    { cat: "combined", it: "Marco presta [la macchina] [a suo fratello].", en: "Marco lends the car to his brother.", a: "gliela presta", p: "gliela", s: ["lui", "Marco"] },
    { cat: "combined", it: "La maestra legge [la storia] [ai bambini].", en: "The teacher reads the story to the children.", a: "gliela legge", p: "gliela", s: ["lei", "la maestra"] },
    { cat: "combined", it: "Il cameriere porta [il conto] [ai clienti].", en: "The waiter brings the bill to the customers.", a: "glielo porta", p: "glielo", s: ["lui", "il cameriere"] },
    { cat: "combined", it: "Anna regala [i biglietti] [a Paolo].", en: "Anna gives the tickets to Paolo.",     a: "glieli regala",           p: "glieli", s: ["lei", "Anna"] },
    { cat: "combined", it: "Il postino consegna [le lettere] [alla signora Rossi].", en: "The postman delivers the letters to Mrs Rossi.", a: "gliele consegna", p: "gliele", s: ["lui", "il postino"] },
    // me / te / ce / ve: questions (the person changes)
    { cat: "combined", it: "[Mi] dai [il libro]?",             en: "Will you give me the book?",              a: "te lo do",                p: "te lo",  s: "io", tags: ["swap"] },
    { cat: "combined", it: "[Mi] presti [la penna]?",          en: "Will you lend me the pen?",               a: "te la presto",            p: "te la",  s: "io", tags: ["swap"] },
    { cat: "combined", it: "[Mi] porti [i documenti]?",        en: "Will you bring me the documents?",        a: "te li porto",             p: "te li",  s: "io", tags: ["swap"] },
    { cat: "combined", it: "[Mi] mandi [le foto]?",            en: "Will you send me the photos?",            a: "te le mando",             p: "te le",  s: "io", tags: ["swap"] },
    { cat: "combined", it: "[Mi] spieghi [la regola]?",        en: "Will you explain the rule to me?",        a: "te la spiego",            p: "te la",  s: "io", tags: ["swap"] },
    { cat: "combined", it: "[Mi] compri [il giornale]?",       en: "Will you buy me the newspaper?",          a: "te lo compro",            p: "te lo",  s: "io", tags: ["swap"] },
    { cat: "combined", it: "[Mi] dici [il tuo numero]?",       en: "Will you tell me your number?",           a: "te lo dico",              p: "te lo",  s: "io", tags: ["swap"] },
    { cat: "combined", it: "[Ci] portate [il menù]?",          en: "Will you (all) bring us the menu?",       a: "ve lo portiamo",          p: "ve lo",  s: "noi", tags: ["swap"] },
    { cat: "combined", it: "[Ci] date [le chiavi]?",           en: "Will you (all) give us the keys?",        a: "ve le diamo",             p: "ve le",  s: "noi", tags: ["swap"] },
    { cat: "combined", it: "[Ci] mandate [le informazioni]?",  en: "Will you (all) send us the information?", a: "ve le mandiamo",          p: "ve le",  s: "noi", tags: ["swap"] },
    // me / te / ce / ve: statements (the person stays)
    { cat: "combined", it: "Marco [mi] presta [la sua bici].", en: "Marco lends me his bike.",                a: "me la presta",            p: "me la",  s: ["lui", "Marco"] },
    { cat: "combined", it: "Mia madre [mi] compra [le scarpe].", en: "My mother buys me the shoes.",          a: "me le compra",            p: "me le",  s: ["lei", "mia madre"] },
    { cat: "combined", it: "Anna [ti] porta [i fiori].",       en: "Anna brings you the flowers.",            a: "te li porta",             p: "te li",  s: ["lei", "Anna"] },
    { cat: "combined", it: "Il professore [ci] spiega [la lezione].", en: "The teacher explains the lesson to us.", a: "ce la spiega",     p: "ce la",  s: ["lui", "il professore"] },
    { cat: "combined", it: "Luca [ci] presta [i suoi libri].", en: "Luca lends us his books.",                a: "ce li presta",            p: "ce li",  s: ["lui", "Luca"] },
    { cat: "combined", it: "La nonna [vi] prepara [la torta].", en: "Grandma makes you (all) the cake.",      a: "ve la prepara",           p: "ve la",  s: ["lei", "la nonna"] },
    // with a modal verb
    { cat: "combined", it: "Vuoi dare [il regalo] [a Marco]?", en: "Do you want to give the present to Marco?", a: "glielo voglio dare",   p: "glielo", s: "io", alt: ["voglio darglielo"], tags: ["modal"] },
    { cat: "combined", it: "Puoi prestare [la macchina] [a Sara]?", en: "Can you lend the car to Sara?",      a: "gliela posso prestare",   p: "gliela", s: "io", alt: ["posso prestargliela"], tags: ["modal"] },
    { cat: "combined", it: "Devi restituire [i libri] [al professore]?", en: "Do you have to give the books back to the teacher?", a: "glieli devo restituire", p: "glieli", s: "io", alt: ["devo restituirglieli"], tags: ["modal"] },
    { cat: "combined", it: "[Mi] puoi dare [il sale]?",        en: "Can you give me the salt?",               a: "te lo posso dare",        p: "te lo",  s: "io", alt: ["posso dartelo"], tags: ["modal", "swap"] },
    { cat: "combined", it: "[Ci] potete mandare [il programma]?", en: "Can you (all) send us the programme?", a: "ve lo possiamo mandare",  p: "ve lo",  s: "noi", alt: ["possiamo mandarvelo"], tags: ["modal", "swap"] }
  ],

  notes: [
    // Direct pronouns
    {
      text: "The direct object pronoun **lo** replaces a masculine singular noun (*il pane* → *lo*), while **la** replaces a feminine singular noun (*la pasta* → *la*). Their plural forms are **li** for masculine nouns and **le** for feminine nouns.",
      for: ["direct:lo", "direct:la", "direct:li", "direct:le"]
    },
    {
      text: "Before a verb starting with a vowel (or silent *h*), the singular direct object pronouns **lo** and **la** elide to **l'** (*l'aspetto*, *l'apro*). The plural pronouns **li** and **le** never elide (*li aspetto*, *le invito*).",
      for: ["direct:l'"]
    },
    {
      text: "Elision of a direct object pronoun depends on the initial letter of the verb that follows it, not the noun it replaces. Although *l'autobus* uses the elided article *l'*, the verb *prendo* begins with a consonant, so the pronoun remains unelided (**lo prendo**).",
      for: ["article"]
    },
    {
      text: "In Italian, a mixed-gender group is grammatically masculine and is replaced by the masculine plural pronoun **li** (*Marco e Giulia* → **li**). The feminine plural pronoun **le** is used exclusively for all-female groups.",
      for: ["group"]
    },
    {
      text: "The verbs **aspettare** ('to wait for'), **ascoltare** ('to listen to'), and **cercare** ('to look for') are transitive in Italian and take a direct object without a preposition; therefore, they require the direct object pronouns *lo, la, li, le*.",
      for: ["direct-verb"]
    },
    // Indirect pronouns
    {
      text: "The indirect object pronoun **gli** means 'to him'. In contemporary standard and spoken Italian, **gli** is also commonly used in place of *loro* to mean 'to them' (*gli dà un regalo* can mean 'she gives a present to him' or 'to them').",
      for: ["indirect:gli"]
    },
    {
      text: "As an indirect object pronoun, **le** means 'to her' (*le telefono* = 'I phone her'). Do not confuse it with the feminine plural direct object pronoun **le**, which means 'them' (*le vedo* = 'I see them').",
      for: ["indirect:le"]
    },
    {
      text: "To express 'to them', formal Italian uses the stressed indirect pronoun **loro** placed after the verb without a preposition (*mando loro un messaggio*). In everyday usage, **gli** placed before the verb is more common (*gli mando un messaggio*). Both forms are accepted.",
      for: ["loro"]
    },
    {
      text: "The verbs **telefonare** ('to phone'), **rispondere** ('to answer'), and **chiedere** ('to ask') are followed by the preposition **a** + person in Italian (*telefono a Marco*). Consequently, they require indirect object pronouns (*gli telefono*), even where English uses a direct object.",
      for: ["a-verb"]
    },
    {
      text: "With the verb **piacere** ('to be pleasing to'), the thing liked is the grammatical subject, and the person experiencing the feeling is expressed by an indirect object pronoun (*mi piace la pizza* = 'pizza is pleasing to me'; *a Marco* → *gli*, *a me* → *mi*, *a noi* → *ci*). Verbs like **servire** ('to be needed') and **mancare** ('to be missed') follow the same construction.",
      for: ["piacere"]
    },
    // Both
    {
      text: "In conversational exchanges, first- and second-person pronouns shift perspective between question and answer: **mi** ('me' / 'to me') becomes **ti** ('you' / 'to you') and vice versa, while **ci** ('us' / 'to us') becomes **vi** ('you all' / 'to you all') and vice versa.",
      for: ["swap"]
    },
    {
      text: "With modal verbs (**volere**, **potere**, **dovere**) followed by an infinitive, an unstressed pronoun can either precede the conjugated modal verb (*lo voglio comprare*) or attach directly to the end of the infinitive as an enclitic pronoun, dropping the final *-e* (*voglio comprarlo*). Both positions are accepted.",
      for: ["modal"]
    },
    // Combined pronouns
    {
      text: "When combined with the direct object pronouns **lo, la, li, le** or the partitive pronoun **ne**, the indirect object pronouns *mi, ti, ci, vi* change their final *-i* to *-e*, becoming **me, te, ce, ve** (*mi* + *lo* → *me lo*, *ti* + *lo* → *te lo*). The indirect object pronoun always precedes the direct object pronoun.",
      for: ["combined:me *", "combined:te *", "combined:ce *", "combined:ve *"]
    },
    {
      text: "In combined pronoun constructions, both **gli** ('to him' / 'to them') and **le** ('to her') become **glie-** and merge with the direct object pronoun into a single word (*glielo, gliela, glieli, gliele*). Therefore, *gliela do* can mean 'I give it to him', 'to her', or 'to them'.",
      for: ["combined:glie*"]
    }
  ]
};
