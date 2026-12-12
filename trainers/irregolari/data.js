// Training data for the Coniugazione trainer, irregular verbs (A2): the
// present tense (modo indicativo, tempo presente) of the verbs that are
// irregular in it.
//
// The subjects (I, you, he / she, ...) are shared with the other conjugation
// trainers: see core/subjects.js.
// verbs:    v       the Italian infinitive
//           en      the English verb: [base, third person singular], plus the
//                   first person when it differs ("am"): ["are", "is", "am"].
//                   The base (or `inf`) must differ between verbs, so every
//                   prompt is unique.
//           inf     the English infinitive when en[0] is not it ("be")
//           family  the group of the start-screen filter and the tag:
//                   "essential", "modal", "go", "contracted", "vowel", "other"
//           forms   the six present-tense forms (io, tu, lui, noi, voi, loro)
//           alt     other correct forms, by person: { io: ["debbo"] }
//           like    a compound: the verb it is built on ("ottenere": like
//                   "tenere"). Its forms (and alt, family, tags) are the base
//                   verb's with the prefix changed (tengo -> ottengo), so
//                   `forms` is not written.
//           tags    pattern tags for the notes: "gliere", "urre", "orre", "arre"
// notes:    usage notes shown after the answer. "text" uses **bold** and
//           *italic*. "for" lists tags; a note applies when the item has one
//           of them. Item tags: its family, its person ("p:io", ...), its verb
//           ("v:venire"), the verb it is built on ("like:venire" for
//           divenire), the pattern tags. A phrase can match several notes.

globalThis.IRREGOLARI_DATA = {
  verbs: [
    // The most common verbs
    { v: "essere",  en: ["are", "is", "am"], inf: "be", family: "essential",
      forms: ["sono", "sei", "è", "siamo", "siete", "sono"] },
    { v: "avere",   en: ["have", "has"], family: "essential",
      forms: ["ho", "hai", "ha", "abbiamo", "avete", "hanno"] },
    { v: "andare",  en: ["go", "goes"], family: "essential",
      forms: ["vado", "vai", "va", "andiamo", "andate", "vanno"] },
    { v: "fare",    en: ["do", "does"], family: "essential",
      forms: ["faccio", "fai", "fa", "facciamo", "fate", "fanno"] },
    { v: "rifare",  en: ["redo", "redoes"], family: "essential",
      forms: ["rifaccio", "rifai", "rifà", "rifacciamo", "rifate", "rifanno"] },
    { v: "dare",    en: ["give", "gives"], family: "essential",
      forms: ["do", "dai", "dà", "diamo", "date", "danno"] },
    { v: "stare",   en: ["stay", "stays"], family: "essential",
      forms: ["sto", "stai", "sta", "stiamo", "state", "stanno"] },
    { v: "sapere",  en: ["know", "knows"], family: "essential",
      forms: ["so", "sai", "sa", "sappiamo", "sapete", "sanno"] },

    // Modal verbs
    { v: "potere",  en: ["can", "can"], family: "modal",
      forms: ["posso", "puoi", "può", "possiamo", "potete", "possono"] },
    { v: "volere",  en: ["want", "wants"], family: "modal",
      forms: ["voglio", "vuoi", "vuole", "vogliamo", "volete", "vogliono"] },
    { v: "dovere",  en: ["must", "must"], family: "modal",
      forms: ["devo", "devi", "deve", "dobbiamo", "dovete", "devono"], alt: { io: ["debbo"], loro: ["debbono"] } },

    // -g- in io and loro
    { v: "venire",      en: ["come", "comes"], family: "go",
      forms: ["vengo", "vieni", "viene", "veniamo", "venite", "vengono"] },
    { v: "divenire",    en: ["become", "becomes"], like: "venire" },
    { v: "intervenire", en: ["intervene", "intervenes"], like: "venire" },
    { v: "prevenire",   en: ["prevent", "prevents"], like: "venire" },
    { v: "provenire",   en: ["come from", "comes from"], like: "venire" },
    { v: "svenire",     en: ["faint", "faints"], like: "venire" },
    { v: "tenere",      en: ["hold", "holds"], family: "go",
      forms: ["tengo", "tieni", "tiene", "teniamo", "tenete", "tengono"] },
    { v: "ottenere",    en: ["obtain", "obtains"], like: "tenere" },
    { v: "mantenere",   en: ["maintain", "maintains"], like: "tenere" },
    { v: "contenere",   en: ["contain", "contains"], like: "tenere" },
    { v: "appartenere", en: ["belong", "belongs"], like: "tenere" },
    { v: "sostenere",   en: ["support", "supports"], like: "tenere" },
    { v: "trattenere",  en: ["hold back", "holds back"], like: "tenere" },
    { v: "ritenere",    en: ["consider", "considers"], like: "tenere" },
    { v: "rimanere",    en: ["remain", "remains"], family: "go",
      forms: ["rimango", "rimani", "rimane", "rimaniamo", "rimanete", "rimangono"] },
    { v: "salire",      en: ["go up", "goes up"], family: "go",
      forms: ["salgo", "sali", "sale", "saliamo", "salite", "salgono"] },
    { v: "risalire",    en: ["go back up", "goes back up"], like: "salire" },
    { v: "valere",      en: ["are worth", "is worth", "am worth"], inf: "be worth", family: "go",
      forms: ["valgo", "vali", "vale", "valiamo", "valete", "valgono"] },
    { v: "scegliere",   en: ["choose", "chooses"], family: "go", tags: ["gliere"],
      forms: ["scelgo", "scegli", "sceglie", "scegliamo", "scegliete", "scelgono"] },
    { v: "togliere",    en: ["take off", "takes off"], family: "go", tags: ["gliere"],
      forms: ["tolgo", "togli", "toglie", "togliamo", "togliete", "tolgono"] },
    { v: "cogliere",    en: ["pick", "picks"], family: "go", tags: ["gliere"],
      forms: ["colgo", "cogli", "coglie", "cogliamo", "cogliete", "colgono"] },
    { v: "raccogliere", en: ["collect", "collects"], like: "cogliere" },
    { v: "accogliere",  en: ["welcome", "welcomes"], like: "cogliere" },
    { v: "sciogliere",  en: ["melt", "melts"], family: "go", tags: ["gliere"],
      forms: ["sciolgo", "sciogli", "scioglie", "sciogliamo", "sciogliete", "sciolgono"] },
    { v: "spegnere",    en: ["switch off", "switches off"], family: "go",
      forms: ["spengo", "spegni", "spegne", "spegniamo", "spegnete", "spengono"] },

    // Contracted infinitives: the present comes from a longer (Latin) stem
    { v: "dire",        en: ["say", "says"], family: "contracted",
      forms: ["dico", "dici", "dice", "diciamo", "dite", "dicono"] },
    { v: "contraddire", en: ["contradict", "contradicts"], like: "dire" },
    { v: "benedire",    en: ["bless", "blesses"], like: "dire" },
    { v: "bere",        en: ["drink", "drinks"], family: "contracted",
      forms: ["bevo", "bevi", "beve", "beviamo", "bevete", "bevono"] },
    { v: "tradurre",    en: ["translate", "translates"], family: "contracted", tags: ["urre"],
      forms: ["traduco", "traduci", "traduce", "traduciamo", "traducete", "traducono"] },
    { v: "produrre",    en: ["produce", "produces"], like: "tradurre" },
    { v: "condurre",    en: ["lead", "leads"], like: "tradurre" },
    { v: "ridurre",     en: ["reduce", "reduces"], like: "tradurre" },
    { v: "introdurre",  en: ["introduce", "introduces"], like: "tradurre" },
    { v: "porre",       en: ["place", "places"], family: "contracted", tags: ["orre"],
      forms: ["pongo", "poni", "pone", "poniamo", "ponete", "pongono"] },
    { v: "proporre",    en: ["propose", "proposes"], like: "porre" },
    { v: "comporre",    en: ["compose", "composes"], like: "porre" },
    { v: "supporre",    en: ["suppose", "supposes"], like: "porre" },
    { v: "esporre",     en: ["exhibit", "exhibits"], like: "porre" },
    { v: "imporre",     en: ["impose", "imposes"], like: "porre" },
    { v: "trarre",      en: ["draw", "draws"], family: "contracted", tags: ["arre"],
      forms: ["traggo", "trai", "trae", "traiamo", "traete", "traggono"] },
    { v: "attrarre",    en: ["attract", "attracts"], like: "trarre" },
    { v: "distrarre",   en: ["distract", "distracts"], like: "trarre" },
    { v: "sottrarre",   en: ["subtract", "subtracts"], like: "trarre" },

    // The stem vowel changes when stressed
    { v: "uscire",      en: ["go out", "goes out"], family: "vowel",
      forms: ["esco", "esci", "esce", "usciamo", "uscite", "escono"] },
    { v: "riuscire",    en: ["manage", "manages"], like: "uscire" },
    { v: "morire",      en: ["die", "dies"], family: "vowel",
      forms: ["muoio", "muori", "muore", "moriamo", "morite", "muoiono"] },
    { v: "sedere",      en: ["sit", "sits"], family: "vowel",
      forms: ["siedo", "siedi", "siede", "sediamo", "sedete", "siedono"], alt: { io: ["seggo"], loro: ["seggono"] } },
    { v: "possedere",   en: ["own", "owns"], like: "sedere" },
    { v: "udire",       en: ["hear", "hears"], family: "vowel",
      forms: ["odo", "odi", "ode", "udiamo", "udite", "odono"] },
    { v: "cuocere",     en: ["cook", "cooks"], family: "vowel",
      forms: ["cuocio", "cuoci", "cuoce", "cuociamo", "cuocete", "cuociono"], alt: { noi: ["cociamo"], voi: ["cocete"] } },

    // Other patterns
    { v: "piacere",     en: ["please", "pleases"], family: "other",
      forms: ["piaccio", "piaci", "piace", "piacciamo", "piacete", "piacciono"] },
    { v: "dispiacere",  en: ["displease", "displeases"], like: "piacere" },
    { v: "tacere",      en: ["are quiet", "is quiet", "am quiet"], inf: "be quiet", family: "other",
      forms: ["taccio", "taci", "tace", "tacciamo", "tacete", "tacciono"] },
    { v: "apparire",    en: ["appear", "appears"], family: "other",
      forms: ["appaio", "appari", "appare", "appariamo", "apparite", "appaiono"],
      alt: { io: ["apparisco"], tu: ["apparisci"], lui: ["apparisce"], loro: ["appariscono"] } },
    { v: "scomparire",  en: ["disappear", "disappears"], like: "apparire" },
    { v: "parere",      en: ["seem", "seems"], family: "other",
      forms: ["paio", "pari", "pare", "paiamo", "parete", "paiono"] },
    { v: "cucire",      en: ["sew", "sews"], family: "other",
      forms: ["cucio", "cuci", "cuce", "cuciamo", "cucite", "cuciono"] },
    { v: "riempire",    en: ["fill", "fills"], family: "other",
      forms: ["riempio", "riempi", "riempie", "riempiamo", "riempite", "riempiono"] },
    { v: "compiere",    en: ["complete", "completes"], family: "other",
      forms: ["compio", "compi", "compie", "compiamo", "compite", "compiono"] }
  ],

  notes: [
    // Families
    { text: "The most frequent Italian verbs are irregular and have to be learned by heart. Several of them are very short in the singular (*ho, hai, ha*; *do, dai, dà*; *sto, stai, sta*; *so, sai, sa*), but the *noi* form always ends in **-iamo**, as in every Italian verb: *abbiamo, diamo, stiamo, sappiamo, andiamo, facciamo, siamo*.",
      for: ["essential"] },
    { text: "**potere, volere, dovere** are modal verbs: they are usually followed by an infinitive (*posso venire*, *voglio mangiare*, *devo partire*). All three are irregular in the singular and in the *loro* form, while *voi* is regular: *potete, volete, dovete*.",
      for: ["modal"] },
    { text: "Many verbs add a **-g-** in the *io* and *loro* forms: *vengo / vengono*, *salgo / salgono*, *scelgo / scelgono*, *rimango / rimangono*. The other persons keep the stem of the infinitive: *vieni, sali, scegli, rimani*.",
      for: ["go", "orre", "arre"] },
    { text: "Some verbs have a **contracted infinitive**: their present tense is formed from a longer, older stem. *fare* < *facere* (*faccio*), *dire* < *dicere* (*dico*), *bere* < *bevere* (*bevo*), *porre* < *ponere* (*pongo*), *trarre* < *traere* (*traggo*), *tradurre* < *traducere* (*traduco*).",
      for: ["contracted", "v:fare"] },
    { text: "Some verbs change the vowel of the stem when it is stressed (*io, tu, lui, loro*) and keep the vowel of the infinitive in *noi* and *voi*: *esco* but *usciamo*; *muoio* but *moriamo*; *siedo* but *sediamo*; *odo* but *udiamo*.",
      for: ["vowel"] },

    // The most common verbs
    { text: "**essere**: *sono, sei, è, siamo, siete, sono*. *Sono* is both 'I am' and 'they are': the subject or the context tells them apart. The third person **è** always has an accent, which distinguishes it from the conjunction *e* ('and').",
      for: ["v:essere"] },
    { text: "**avere**: *ho, hai, ha, abbiamo, avete, hanno*. The **h** is silent; it is written only to distinguish *ho, hai, ha, hanno* from *o* ('or'), *ai* ('to the'), *a* ('to') and *anno* ('year').",
      for: ["v:avere"] },
    { text: "**andare** uses the stem **va-** in the singular and in *loro* (*vado, vai, va, vanno*), but the regular stem **and-** in *noi* and *voi*: *andiamo, andate*.",
      for: ["v:andare"] },
    { text: "**fare**: *faccio, fai, fa, facciamo, fate, fanno*. Its compound **rifare** ('to redo') follows it, but its third person singular takes an accent: *fa* but **rifà** (*rifaccio, rifai, rifà, rifacciamo, rifate, rifanno*).",
      for: ["v:fare", "v:rifare"] },
    { text: "**dare**: *do, dai, dà, diamo, date, danno*. The third person **dà** has an accent to distinguish it from the preposition *da* ('from'); *do* has none.",
      for: ["v:dare"] },
    { text: "**stare** is conjugated like *dare*: *sto, stai, sta, stiamo, state, stanno*. Besides 'to stay', it says how someone is (*Come stai? – Sto bene*) and, with the gerund, what is happening now (*sto leggendo*, 'I am reading').",
      for: ["v:stare"] },
    { text: "**sapere**: *so, sai, sa, sappiamo, sapete, sanno*. It means to know a fact or to know how to do something (*so nuotare*); to know a person or a place is *conoscere* (*conosco Marco*).",
      for: ["v:sapere"] },

    // Modal verbs
    { text: "**potere**: *posso, puoi, può, possiamo, potete, possono*. The stem **poss-** appears in *io, noi, loro*; *tu* and *lui* have *puoi* and **può** (with an accent).",
      for: ["v:potere"] },
    { text: "**volere**: *voglio, vuoi, vuole, vogliamo, volete, vogliono*. The stem **vogl-** appears in *io, noi, loro*; *tu* and *lui* have **vuo-**: *vuoi, vuole*.",
      for: ["v:volere"] },
    { text: "**dovere**: *devo, devi, deve, dobbiamo, dovete, devono*. The forms *debbo* and *debbono* also exist and are accepted, but *devo* and *devono* are far more common.",
      for: ["v:dovere"] },

    // -g- verbs
    { text: "**venire** and **tenere** add **-g-** in *io* and *loro* (*vengo, vengono*; *tengo, tengono*) and change **e** to **ie** in *tu* and *lui* (*vieni, viene*; *tieni, tiene*). Their compounds follow the same pattern: *divengo, divieni* (divenire); *ottengo, ottieni* (ottenere); *appartengo, appartieni* (appartenere).",
      for: ["v:venire", "like:venire", "v:tenere", "like:tenere"] },
    { text: "**rimanere** ('to remain') adds **-g-** in *io* and *loro* (*rimango, rimangono*); the other persons are regular: *rimani, rimane, rimaniamo, rimanete*.",
      for: ["v:rimanere"] },
    { text: "**salire** and **valere** add **-g-** after the *l* in *io* and *loro*: *salgo, salgono*; *valgo, valgono*. *valere* ('to be worth') is used mostly in the third person: *Quanto vale?* ('How much is it worth?').",
      for: ["v:salire", "like:salire", "v:valere"] },
    { text: "Verbs in **-gliere** (*scegliere, togliere, cogliere, raccogliere, accogliere, sciogliere*) turn **gl** into **lg** in *io* and *loro*: *scelgo, scelgono*; *tolgo, tolgono*. The other persons keep **gli**: *scegli, sceglie, scegliamo, scegliete*.",
      for: ["gliere"] },
    { text: "**spegnere** ('to switch off') turns **gn** into **ng** in *io* and *loro*: *spengo, spengono*. The other persons keep **gn**: *spegni, spegne, spegniamo, spegnete*.",
      for: ["v:spegnere"] },

    // Contracted infinitives
    { text: "**dire** ('to say') uses the stem **dic-**: *dico, dici, dice, diciamo, dicono*, but the *voi* form is **dite**. Its compounds follow it: *contraddico, contraddite*; *benedico, benedite*.",
      for: ["v:dire", "like:dire"] },
    { text: "**bere** ('to drink') takes the regular *-ere* endings on the stem **bev-**: *bevo, bevi, beve, beviamo, bevete, bevono*.",
      for: ["v:bere"] },
    { text: "Verbs in **-urre** (*tradurre, produrre, condurre, ridurre, introdurre*) use the stem **-duc-** with the regular *-ere* endings: *traduco, traduci, traduce, traduciamo, traducete, traducono*.",
      for: ["urre"] },
    { text: "Verbs in **-orre** (*porre, proporre, comporre, supporre, esporre, imporre*) use the stem **pon-** and add **-g-** in *io* and *loro*: *propongo, proponi, propone, proponiamo, proponete, propongono*.",
      for: ["orre"] },
    { text: "Verbs in **-arre** (*trarre, attrarre, distrarre, sottrarre*) have **-gg-** in *io* and *loro* and the stem **tra-** elsewhere: *traggo, trai, trae, traiamo, traete, traggono*.",
      for: ["arre"] },

    // Stem vowel changes
    { text: "**uscire** ('to go out') changes **u** to **e** in *io, tu, lui, loro*: *esco, esci, esce, escono*; *noi* and *voi* keep the **u**: *usciamo, uscite*. *riuscire* ('to manage') follows it: *riesco, riusciamo*.",
      for: ["v:uscire", "like:uscire"] },
    { text: "**morire** ('to die'): *muoio, muori, muore, moriamo, morite, muoiono*. Note the **i** in *muoio* and *muoiono*.",
      for: ["v:morire"] },
    { text: "**sedere** ('to sit') changes **e** to **ie** when stressed: *siedo, siedi, siede, siedono*, but *sediamo, sedete*. *Seggo* and *seggono* are also correct, though less common. *possedere* ('to own') follows it: *possiedo, possediamo*. 'To sit down' is the reflexive *sedersi* (*mi siedo*).",
      for: ["v:sedere", "like:sedere"] },
    { text: "**udire** ('to hear') changes **u** to **o** when stressed: *odo, odi, ode, odono*, but *udiamo, udite*. It is a literary verb: everyday Italian says *sentire*.",
      for: ["v:udire"] },
    { text: "**cuocere** ('to cook'): *cuocio, cuoci, cuoce, cuociamo, cuocete, cuociono*. The **i** in *cuocio* and *cuociono* keeps the *c* soft. In *noi* and *voi*, the older forms *cociamo* and *cocete* are also correct.",
      for: ["v:cuocere"] },

    // Other patterns
    { text: "**piacere** and **tacere** double the **c** and add an **i** in *io, noi, loro*: *piaccio, piacciamo, piacciono*; *taccio, tacciamo, tacciono*. The other persons are regular: *piaci, piace, piacete*; *taci, tace, tacete*.",
      for: ["v:piacere", "like:piacere", "v:tacere"] },
    { text: "**piacere** means 'to be pleasing (to)': the thing liked is the subject. *Mi piace la pizza* ('I like pizza'), *Ti piacciono i film?* ('Do you like films?'), *Tu piaci a Marco* ('Marco likes you'). *Mi dispiace* means 'I am sorry'.",
      for: ["v:piacere", "like:piacere"] },
    { text: "**apparire** ('to appear') and **scomparire** ('to disappear'): *appaio, appari, appare, appariamo, apparite, appaiono*. The forms with **-isc-** (*apparisco, apparisci, apparisce, appariscono*) are also correct and are accepted.",
      for: ["v:apparire", "like:apparire"] },
    { text: "**parere** ('to seem'): *paio, pari, pare, paiamo, parete, paiono*. It is used mostly in the third person, with an indirect pronoun: *Mi pare giusto* ('It seems right to me').",
      for: ["v:parere"] },
    { text: "**cucire** ('to sew') keeps an **i** before *o*, so that the *c* stays soft: *cucio, cuciono*. The other persons are regular: *cuci, cuce, cuciamo, cucite*.",
      for: ["v:cucire"] },
    { text: "**riempire** ('to fill') and **compiere** ('to complete'; *compiere gli anni* = to have one's birthday) are conjugated as if their infinitives were *riempiere* and *compire*: *riempio, riempi, riempie, riempiamo, riempite, riempiono*; *compio, compi, compie, compiamo, compite, compiono*.",
      for: ["v:riempire", "v:compiere"] }
  ]
};
