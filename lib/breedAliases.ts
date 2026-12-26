/* צורות כתיב ושמות נוספים של גזעים, כפי שאנשים כותבים אותם בחיפוש (נתוני החיפוש של האתר, דצמבר 2026).
   מופיעים בעמוד הגזע, בחיפוש באתר ובסימון המובנה. הראשון ברשימה הוא הנפוץ ביותר.
   רק כתיב או שם אחר לאותו גזע. לא מוסיפים כאן גזע דומה: "רועה פירנאי", למשל, הוא גם שם של גזע אחר. */
export const BREED_ALIASES: Record<string, string[]> = {
  'chow-chow': ['צאו צאו'],
  pomeranian: ['פומרניין'],
  rottweiler: ['רוטווילר', 'רוטוילר'],
  amstaff: ['אמסטף', 'אמריקן סטאפורדשייר טרייר'],
  staffy: ['סטפורדשייר בול טרייר', 'סטאפי'],
  malinois: ['רועה בלגי מלינואה'],
  chihuahua: ['ציוואווה'],
  husky: ['הסקי'],
  goldendoodle: ['גולדנדול'],
  dachshund: ['כלב נקניק'],
  pyrenees: ['כלב הרים פירנאי'],
  malamute: ['מלמוט', 'אלסקן מלמוט'],
  akita: ['אקיטה אינו'],
  shiba: ['שיבא אינו'],
  vizsla: ['ויזלה'],
  'bull-terrier': ['בולטרייר'],
  'shar-pei': ['שארפיי'],
  yorkshire: ['יורקי'],
  cavalier: ['קבליר'],
  'shih-tzu': ['שי טסו', 'שיטסו'],
  'old-english-sheepdog': ['בובטייל'],
  westie: ['ווסטי', 'ווסט היילנד וייט טרייר'],
  sheltie: ['רועה שטלנד'],
  'schnauzer-mini': ['מיני שנאוצר'],
}

export const breedAliases = (slug: string): string[] => BREED_ALIASES[slug] ?? []
