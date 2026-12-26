/* ════════════════════════════════════════════════════════════
   "מותר לכלב לאכול...?" - מאגר מאכלים אחד, עם תשובה ומקור לכל שורה.
   כלל: אין שורה בלי מקור שנקרא בפועל. כשהמקורות חלוקים, התשובה
   המחמירה נכנסת לטבלה והמחלוקת נכתבת במשפט. נבדק ב-14.12.2026.
   המאגר משמש את המדריך /guides/what-dogs-can-eat.
   ════════════════════════════════════════════════════════════ */

export type Verdict = 'ok' | 'care' | 'no' | 'danger'

export const VERDICTS: Record<Verdict, { label: string }> = {
  ok: { label: `מותר` },
  care: { label: `מותר בתנאי` },
  no: { label: `עדיף לא` },
  danger: { label: `מסוכן` },
}

export type Food = {
  slug: string
  name: string
  /** שמות נוספים לחיפוש בטבלה. */
  aka?: string[]
  verdict: Verdict
  text: string
  source: { label: string; url: string }
}

const petmd = (p: string) => ({ label: `PetMD`, url: `https://www.petmd.com/dog/nutrition/${p}` })
const AKC_HUMAN = { label: `AKC`, url: `https://www.akc.org/expert-advice/nutrition/human-foods-dogs-can-and-cant-eat/` }
const akc = (p: string) => ({ label: `AKC`, url: `https://www.akc.org/expert-advice/nutrition/${p}/` })
const merck = (p: string) => ({ label: `Merck`, url: `https://www.merckvetmanual.com/toxicology/${p}` })
const ASPCA = { label: `ASPCA`, url: `https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets` }
const LSU = { label: `LSU`, url: `https://www.lsu.edu/vetmed/news/2026/holiday_hazards.php` }

export const FOODS: Food[] = [
  // ── פירות ──
  { slug: 'grapes', name: `ענבים וצימוקים`, aka: [`ענב`, `צימוק`, `סולטנה`, `חלת צימוקים`, `גרנולה`], verdict: 'danger', text: `רעילים לכליות, ואין כמות ידועה שבטוחה. מתקשרים לווטרינר גם אחרי ענב אחד וגם אם הכלב נראה מצוין.`, source: { label: `Cornell`, url: `https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-information/grape-and-raisin-toxicity` } },
  { slug: 'persimmon', name: `אפרסמון`, aka: [`שרון`], verdict: 'care', text: `רק חתיכה קטנה מפרי בשל ורך, בלי קליפה, עלים וגרעינים. הגרעינים עלולים לחסום את המעי, בעיקר אצל כלב קטן.`, source: { label: `Preventive Vet`, url: `https://www.preventivevet.com/pets/safe-fruits-for-dogs-and-cats` } },
  { slug: 'avocado', name: `אבוקדו`, aka: [`גוואקמולי`], verdict: 'no', text: `פחות רעיל לכלבים ממה שנהוג לחשוב, אבל שומני, והגלעין עלול לחסום את המעי. ליקוק אחד הוא לא הרעלה. גלעין שנבלע הוא סיבה להתקשר לווטרינר.`, source: petmd('can-dogs-eat-avocado') },
  { slug: 'pomegranate', name: `רימון`, verdict: 'no', text: `לא רעיל, אבל הרבה גרגירים עלולים לגרום להקאות ולשלשול. גרגיר או שניים שנפלו על הרצפה לא צריכים להדאיג.`, source: petmd('can-dogs-eat-pomegranate') },
  { slug: 'apple', name: `תפוח עץ`, aka: [`תפוחים`], verdict: 'care', text: `כן, חתוך, בלי ליבה, גרעינים וגבעול.`, source: petmd('can-dogs-eat-apples') },
  { slug: 'pear', name: `אגס`, aka: [`אגסים`], verdict: 'care', text: `כן, חתוך לקוביות, בלי ליבה, גרעינים וגבעול.`, source: petmd('can-dogs-eat-pears') },
  { slug: 'banana', name: `בננה`, aka: [`בננות`], verdict: 'ok', text: `כמה פרוסות, בלי הקליפה. יש בה הרבה סוכר, אז זה פינוק ולא ארוחה.`, source: petmd('can-dogs-eat-bananas') },
  { slug: 'watermelon', name: `אבטיח`, verdict: 'ok', text: `כן, בלי הקליפה ובלי הגרעינים.`, source: petmd('can-dogs-eat-watermelon') },
  { slug: 'melon', name: `מלון`, verdict: 'ok', text: `כן, בלי קליפה וגרעינים ובכמות קטנה. יש בו הרבה סוכר.`, source: petmd('can-dogs-eat-cantaloupe') },
  { slug: 'orange', name: `תפוז, קלמנטינה, מנדרינה`, aka: [`תפוזים`, `קלמנטינות`], verdict: 'ok', text: `פלח או שניים ביום, בלי קליפה וגרעינים ולא כמיץ. לכלב קטן מאוד מספיק חצי פלח.`, source: akc('can-dogs-eat-oranges') },
  { slug: 'mango', name: `מנגו`, verdict: 'care', text: `קוביות קטנות, בלי קליפה ובלי הגלעין. כלב שבלע גלעין צריך להגיע לווטרינר.`, source: petmd('can-dogs-eat-mango') },
  { slug: 'kiwi', name: `קיווי`, verdict: 'care', text: `קלוף וחתוך, בערך כפית לכלב עד 9 ק"ג. לא שלם, כי אפשר להיחנק ממנו.`, source: petmd('can-dogs-eat-kiwi') },
  { slug: 'blueberries', name: `אוכמניות`, verdict: 'ok', text: `כמה גרגירים. לכלב קטן חוצים אותם.`, source: petmd('can-dogs-eat-blueberries') },
  { slug: 'strawberries', name: `תותים`, aka: [`תות`], verdict: 'ok', text: `כן, חתוכים ובלי העלים.`, source: petmd('can-dogs-eat-strawberries') },
  { slug: 'dates', name: `תמרים`, aka: [`תמר`], verdict: 'care', text: `חצי תמר לכלב קטן ועד שניים לכלב גדול, פעם או פעמיים בשבוע ובלי הגלעין. הרבה סוכר.`, source: akc('can-dogs-eat-dates') },
  { slug: 'figs', name: `תאנים`, aka: [`תאנה`], verdict: 'care', text: `רק מעט מהפרי הטרי, לא תאנה מיובשת. העלים והגבעולים רעילים.`, source: petmd('can-dogs-eat-figs') },
  { slug: 'pineapple', name: `אננס`, verdict: 'ok', text: `רק החלק הרך, בלי קליפה, ליבה ועלים. מתוק, אז מעט.`, source: petmd('can-dogs-eat-pineapple') },
  { slug: 'peach', name: `אפרסק`, aka: [`אפרסקים`], verdict: 'care', text: `בלי הגלעין, הגבעול והעלים. הגלעין עלול לחנוק או לחסום.`, source: petmd('can-dogs-eat-peaches') },
  { slug: 'cherries', name: `דובדבנים`, aka: [`דובדבן`], verdict: 'care', text: `רק בשר הפרי, מעט. בגרעין, בגבעול ובעלים יש חומר שמתפרק לציאניד.`, source: petmd('can-dogs-eat-cherries') },
  { slug: 'lemon', name: `לימון`, aka: [`לימונדה`], verdict: 'no', text: `חומצי ועלול לגרום להקאות. הקליפה רעילה לכלבים.`, source: petmd('can-dogs-eat-lemons') },
  { slug: 'plum', name: `שזיף`, aka: [`שזיפים`], verdict: 'care', text: `רק בשר הפרי, מעט. הגלעין והגבעול רעילים, והגלעין עלול לחסום.`, source: petmd('can-dogs-eat-plums') },
  { slug: 'coconut', name: `קוקוס`, aka: [`שמן קוקוס`, `חלב קוקוס`], verdict: 'care', text: `מעט מאוד מהבשר הלבן. לא חלב קוקוס ולא קליפה.`, source: petmd('can-dogs-eat-coconut') },
  // ── ירקות ──
  { slug: 'cucumber', name: `מלפפון`, aka: [`מלפפונים`, `חמוצים`], verdict: 'ok', text: `פרוסות של מלפפון טרי. לא מלפפון חמוץ.`, source: petmd('can-dogs-eat-cucumbers') },
  { slug: 'carrot', name: `גזר`, verdict: 'ok', text: `כן, חתוך לפי גודל הכלב כדי שלא ייחנק.`, source: petmd('can-dogs-eat-carrots') },
  { slug: 'spinach', name: `תרד`, verdict: 'care', text: `מעט, מאודה וקצוץ. לא לכלב עם מחלת כליות בלי לשאול וטרינר.`, source: petmd('can-dogs-eat-spinach') },
  { slug: 'chickpeas', name: `גרגירי חומוס`, aka: [`חומוס מבושל`], verdict: 'care', text: `מבושלים, רכים ובלי מלח. לא ממרח חומוס ולא פלאפל.`, source: petmd('can-dogs-eat-chickpeas') },
  { slug: 'zucchini', name: `קישוא`, aka: [`קישואים`, `זוקיני`], verdict: 'ok', text: `חי או מבושל, חתוך, בלי שמן, מלח ותבלינים.`, source: akc('can-dogs-eat-zucchini') },
  { slug: 'tomato', name: `עגבנייה`, aka: [`עגבניות`, `רוטב עגבניות`], verdict: 'care', text: `מעט מהחלק האדום והבשל. לא עגבנייה ירוקה, לא עלים וגבעולים ולא רוטב, שיש בו לרוב שום ובצל.`, source: petmd('can-dogs-eat-tomatoes') },
  { slug: 'sweet-potato', name: `בטטה`, verdict: 'care', text: `מבושלת, קלופה ובלי תיבול. כף לכלב קטן, שתיים או שלוש לכלב בינוני. לא חיה.`, source: petmd('can-dogs-eat-sweet-potatoes') },
  { slug: 'potato', name: `תפוח אדמה`, aka: [`תפוחי אדמה`, `פירה`], verdict: 'care', text: `מבושל או אפוי ובלי תיבול. לא חי, לא ירוק ולא צ'יפס.`, source: petmd('can-dogs-eat-potatoes') },
  { slug: 'broccoli', name: `ברוקולי`, verdict: 'care', text: `מעט, קצוץ ובלי הגבעול הקשה. כמות גדולה מגרה את הבטן.`, source: petmd('can-dogs-eat-broccoli') },
  { slug: 'corn', name: `גרגירי תירס`, aka: [`תירס`], verdict: 'ok', text: `גרגירים מבושלים בלי מלח וחמאה. אף פעם לא על הקלח.`, source: akc('can-dogs-eat-corn') },
  { slug: 'corn-cob', name: `קלח תירס`, aka: [`קלח`, `שיפוד תירס`], verdict: 'danger', text: `חתיכת קלח עלולה לחסום את המעי. כלב שבלע ממנו: מתקשרים לווטרינר גם אם הוא מרגיש טוב.`, source: petmd('can-dogs-eat-corn') },
  { slug: 'onion', name: `בצל`, aka: [`בצל ירוק`, `כרישה`, `עירית`], verdict: 'danger', text: `חי, מבושל, מטוגן או באבקה. פוגע בכדוריות הדם האדומות, והפגיעה מופיעה לרוב אחרי 3 עד 5 ימים. מתקשרים לווטרינר.`, source: merck('food-hazards/garlic-and-onion-allium-spp-toxicosis-in-animals') },
  { slug: 'garlic', name: `שום`, aka: [`אבקת שום`], verdict: 'danger', text: `רעיל פי 3 עד 5 מבצל. גם אבקת שום נחשבת. מתקשרים לווטרינר.`, source: merck('food-hazards/garlic-and-onion-allium-spp-toxicosis-in-animals') },
  { slug: 'mushrooms', name: `פטריות מהסופר`, aka: [`פטרייה`, `שמפיניון`], verdict: 'care', text: `מעט ובלי תיבול, שמן או שום.`, source: petmd('can-dogs-eat-mushrooms') },
  { slug: 'wild-mushrooms', name: `פטריות בר`, aka: [`פטרייה`, `פטריות יער`, `פטריות מהגינה`], verdict: 'danger', text: `חלקן קטלניות, וקשה להבדיל. מתקשרים מיד לווטרינר ומביאים דגימה או צילום של הפטרייה.`, source: akc('can-dogs-eat-mushrooms') },
  { slug: 'pumpkin', name: `דלעת`, aka: [`דלורית`, `גרעיני דלעת`], verdict: 'ok', text: `מבושלת ובלי תיבול. לא חיה ולא מילוי של פאי.`, source: petmd('can-dogs-eat-pumpkin') },
  { slug: 'cabbage', name: `כרוב`, aka: [`כרוב סגול`, `כרוב ממולא`], verdict: 'care', text: `מעט, עדיף מבושל ובלי תיבול. עושה גזים.`, source: petmd('can-dogs-eat-cabbage') },
  { slug: 'lettuce', name: `חסה`, aka: [`סלט ירוק`, `סלט`], verdict: 'ok', text: `שטופה וקצוצה. לא סלט עם בצל, שום או רוטב.`, source: petmd('can-dogs-eat-lettuce') },
  { slug: 'bell-pepper', name: `פלפל מתוק`, aka: [`גמבה`, `פלפל`, `פלפל חריף`], verdict: 'ok', text: `בלי גרעינים וגבעול, חתוך קטן. פלפל חריף אסור.`, source: petmd('can-dogs-eat-bell-peppers') },
  { slug: 'olives', name: `זיתים`, aka: [`זית`], verdict: 'no', text: `מלוחים ושומניים. הגלעין עלול לחנוק, וזית ממולא בשום מסוכן.`, source: petmd('can-dogs-eat-olives') },
  { slug: 'green-beans', name: `שעועית ירוקה`, aka: [`שעועית`], verdict: 'ok', text: `מבושלת וחתוכה, בלי תיבול. דלת קלוריות.`, source: petmd('can-dogs-eat-green-beans') },
  { slug: 'peas', name: `אפונה`, verdict: 'ok', text: `מבושלת או קפואה, בלי תוספות. לא מקופסה, בגלל המלח.`, source: petmd('can-dogs-eat-peas') },
  { slug: 'cauliflower', name: `כרובית`, verdict: 'ok', text: `חיה או מבושלת, חתוכה קטן ובלי תיבול. עושה גזים.`, source: petmd('can-dogs-eat-cauliflower') },
  { slug: 'beets', name: `סלק`, aka: [`סלק כבוש`], verdict: 'care', text: `מעט, מבושל ובלי תיבול. צובע את השתן. לא לכלב עם אבני אוקסלט.`, source: petmd('can-dogs-eat-beets') },
  // ── אגוזים, ממרחים וחטיפים ──
  { slug: 'popcorn', name: `פופקורן`, verdict: 'care', text: `רק בלי שמן, מלח וסוכר, ובלי גרעינים שלא נפתחו.`, source: petmd('can-dogs-eat-popcorn') },
  { slug: 'peanut-butter', name: `חמאת בוטנים`, verdict: 'care', text: `עד חצי כפית לכלב קטן וכפית לגדול, רק אחרי שבדקתם ברשימת הרכיבים שאין קסיליטול.`, source: petmd('can-dogs-eat-peanut-butter') },
  { slug: 'peanuts', name: `בוטנים`, verdict: 'care', text: `רק קלופים, בלי מלח ובלי ציפוי. שומניים, אז כמה בודדים.`, source: petmd('can-dogs-eat-peanuts') },
  { slug: 'almonds', name: `שקדים`, aka: [`שקד`], verdict: 'no', text: `לא רעילים, אבל קשים לעיכול, שומניים ועלולים להיתקע בוושט או במעי.`, source: akc('can-dogs-eat-almonds') },
  { slug: 'walnuts', name: `אגוזי מלך`, aka: [`אגוז`, `אגוזים`], verdict: 'no', text: `עדיף לוותר. אגוז עם עובש מסוכן, ואז מתקשרים לווטרינר.`, source: { label: `AKC`, url: `https://www.akc.org/expert-advice/advice/can-dogs-eat-walnuts/` } },
  { slug: 'macadamia', name: `אגוזי מקדמיה`, aka: [`מקדמיה`], verdict: 'danger', text: `גורמים לחולשה, לרעד ולהקאות תוך 12 שעות. לרוב זה חולף תוך יומיים, ועדיין מתקשרים לווטרינר.`, source: merck('food-hazards/macadamia-nut-toxicosis-in-dogs') },
  { slug: 'bamba', name: `במבה וחטיפים מלוחים`, aka: [`במבה`, `ביסלי`, `חטיף`, `צ'יפס בשקית`], verdict: 'no', text: `לא מצאנו מקור וטרינרי שבדק במבה. ידוע שעודף מלח מזיק לכלבים ושמותרים להם רק בוטנים בלי מלח. במבה אחת שנפלה היא לא הרעלה, שקית שלמה היא הרבה מלח ושומן.`, source: ASPCA },
  { slug: 'tahini', name: `טחינה גולמית ושומשום`, aka: [`טחינה`, `שומשום`, `חלבה`], verdict: 'care', text: `ליקוק של טחינה גולמית. לא טחינה מוכנה, שיש בה לרוב שום, לימון ומלח. המקורות שמצאנו כאן חלשים יחסית.`, source: { label: `Dial A Vet`, url: `https://www.dialavet.com/blog/can-dogs-eat-sesame-seeds` } },
  { slug: 'hummus', name: `ממרח חומוס`, aka: [`חומוס`], verdict: 'no', text: `יש בו שום, לימון, מלח ושמן. גרגירי חומוס מבושלים בלי מלח הם בסדר.`, source: { label: `Dial A Vet`, url: `https://www.dialavet.com/blog/can-dogs-eat-hummus` } },
  { slug: 'honey', name: `דבש`, verdict: 'care', text: `שמינית עד רבע כפית לכלב עד 9 ק"ג, פעם או פעמיים בשבוע. לא לגורים עד גיל שנה, לא לכלבים עם סוכרת, ודבש לא מפוסטר לא לכלבים עם מערכת חיסון חלשה.`, source: petmd('can-dogs-eat-honey') },
  // ── פחמימות ומאפים ──
  { slug: 'rice', name: `אורז`, verdict: 'ok', text: `מבושל ובלי תיבול, כף או שתיים לכלב קטן.`, source: petmd('can-dogs-eat-rice') },
  { slug: 'pasta', name: `פסטה`, aka: [`ספגטי`, `מקרוני`], verdict: 'care', text: `מבושלת ובלי רוטב, מעט. ברוטב יש לרוב שום, בצל ומלח.`, source: petmd('can-dogs-eat-pasta') },
  { slug: 'bread', name: `לחם ופיתה`, aka: [`פיתה`, `לחם`, `חלה`, `טוסט`], verdict: 'care', text: `חתיכה קטנה של לחם אפוי ופשוט, בלי שום, בצל או צימוקים. אין לו ערך מיוחד לכלב.`, source: petmd('can-dogs-eat-bread') },
  { slug: 'dough', name: `בצק שמרים לא אפוי`, aka: [`בצק`, `בצק חלה`, `בצק פיצה`], verdict: 'danger', text: `הבצק תופח בקיבה ומייצר אלכוהול. מצב חירום, נוסעים לווטרינר.`, source: merck('food-hazards/bread-dough-toxicosis-in-animals') },
  { slug: 'sufganiyot', name: `סופגניות`, aka: [`סופגנייה`, `דונאט`], verdict: 'no', text: `הרבה שומן וסוכר, שעלולים לגרום לדלקת בלבלב. אם במילוי היה שוקולד או ממתיק קסיליטול, מתקשרים לווטרינר.`, source: LSU },
  { slug: 'latkes', name: `לביבות`, aka: [`לביבה`], verdict: 'no', text: `שומניות, ולרוב יש בהן בצל.`, source: { label: `AMC`, url: `https://www.amcny.org/pet_health_library/hanukkah-safety-for-pets/` } },
  { slug: 'chips', name: `צ'יפס`, aka: [`טוגנים`], verdict: 'no', text: `שמן, מלוח ולפעמים מתובל בשום. אחד או שניים מהרצפה כנראה לא יזיקו.`, source: petmd('can-dogs-eat-french-fries') },
  { slug: 'pizza', name: `פיצה`, verdict: 'no', text: `ברוטב יש בדרך כלל שום ובצל, והגבינה והתוספות מלוחות ושמנות.`, source: petmd('can-dogs-eat-pizza') },
  // ── חלב וביצים ──
  { slug: 'eggs', name: `ביצה`, aka: [`ביצים`, `חביתה`, `ביצה קשה`], verdict: 'care', text: `מבושלת עד הסוף ובלי מלח ושמן. רבע ביצה לכלב קטן מאוד, ביצה אחת לכלב בינוני, לא כל יום.`, source: petmd('can-dogs-eat-eggs') },
  { slug: 'yogurt', name: `יוגורט`, verdict: 'care', text: `טבעי ובלי סוכר, מחצי כפית עד כף לפי גודל. לא יוגורט דיאטטי, שעלול להכיל קסיליטול.`, source: petmd('can-dogs-eat-yogurt') },
  { slug: 'cheese', name: `קוטג' וגבינה צהובה`, aka: [`קוטג`, `גבינה`, `גבינה לבנה`, `גבינה צהובה`], verdict: 'care', text: `כמות קטנה, עדיף רזה. גבינה כחולה אסורה.`, source: petmd('can-dogs-eat-cheese') },
  { slug: 'milk', name: `חלב`, verdict: 'no', text: `לא רעיל, אבל הרבה כלבים לא מעכלים לקטוז ומקבלים שלשול.`, source: petmd('can-dogs-drink-milk') },
  { slug: 'ice-cream', name: `גלידה`, aka: [`ארטיק`, `קרטיב`], verdict: 'no', text: `הרבה סוכר ושומן, והרבה כלבים לא מעכלים חלב. גלידת שוקולד או בלי סוכר מסוכנת.`, source: petmd('can-dogs-eat-ice-cream') },
  // ── בשר ודגים ──
  { slug: 'sausage', name: `נקניקיות ונקניק`, aka: [`נקניקייה`, `נקניק`, `סלמי`, `פסטרמה`], verdict: 'no', text: `הרבה מלח ושומן, ולרוב גם שום או בצל.`, source: petmd('can-dogs-eat-sausage') },
  { slug: 'chicken', name: `עוף מבושל`, aka: [`עוף`, `חזה עוף`, `פרגית`], verdict: 'care', text: `בלי עצמות, בלי עור ובלי תיבול, שום ובצל.`, source: petmd('can-dogs-eat-chicken') },
  { slug: 'turkey', name: `הודו מבושל`, aka: [`הודו`, `הודו טחון`], verdict: 'care', text: `בשר לבן מבושל, בלי עצמות, עור ותיבול. לא פסטרמה.`, source: petmd('can-dogs-eat-turkey') },
  { slug: 'bones', name: `עצמות`, aka: [`עצם`, `עצמות עוף`, `עצמות מבושלות`, `כנפיים`, `צלעות`], verdict: 'danger', text: `מבושלות מתפצלות לרסיסים. גם נאות עלולות לחנוק, לשבור שן או לחסום את המעי. כלב שבלע עצם: מתקשרים לווטרינר.`, source: petmd('can-dogs-eat-bones') },
  { slug: 'tuna', name: `טונה`, aka: [`טונה בקופסה`], verdict: 'care', text: `מעט, לעיתים רחוקות, במים ובלי מלח. לא לגורים. PetMD ממליץ לוותר לגמרי.`, source: AKC_HUMAN },
  { slug: 'shrimp', name: `שרימפס`, aka: [`שרימפסים`, `חסילונים`], verdict: 'care', text: `מעט, מבושל לגמרי, בלי שריון, זנב ותיבול. לא נא.`, source: petmd('can-dogs-eat-shrimp') },
  { slug: 'salmon', name: `סלמון מבושל`, aka: [`סלמון`], verdict: 'care', text: `מבושל עד הסוף, בלי עצמות ותיבול.`, source: akc('can-dogs-eat-salmon') },
  { slug: 'raw-salmon', name: `סלמון נא או מעושן`, aka: [`סושי`, `לקס`], verdict: 'no', text: `סלמון נא לא בטוח לכלבים, ומעושן מלוח מדי ולא מבושל מספיק. אכל סלמון נא? מתקשרים לווטרינר.`, source: akc('can-dogs-eat-salmon') },
  { slug: 'cat-food', name: `אוכל של חתולים`, aka: [`אוכל חתולים`], verdict: 'no', text: `ביס גנוב לא יזיק לרוב הכלבים. כמות גדולה עלולה לגרום לקלקול קיבה ואפילו לדלקת בלבלב.`, source: petmd('can-dogs-eat-cat-food') },
  // ── מסוכן ──
  { slug: 'chocolate', name: `שוקולד וקקאו`, aka: [`שוקולד`, `נוטלה`, `בראוניז`], verdict: 'danger', text: `ככל שהשוקולד מריר וכהה יותר, הוא מסוכן יותר. הסימנים מופיעים לרוב אחרי 6 עד 12 שעות. מתקשרים מיד.`, source: merck('food-hazards/chocolate-toxicosis-in-animals') },
  { slug: 'coffee', name: `קפה`, aka: [`פולי קפה`, `קפסולת קפה`, `משקה אנרגיה`], verdict: 'danger', text: `קפאין פועל על כלבים כמו שוקולד. פולים, אבקה או קפסולה שנאכלו הם סיבה להתקשר מיד.`, source: ASPCA },
  { slug: 'xylitol', name: `מסטיק וממתקים בלי סוכר`, aka: [`מסטיק`, `קסיליטול`, `סוכרייה`, `משחת שיניים`], verdict: 'danger', text: `הממתיק קסיליטול מוריד את הסוכר בדם, לפעמים תוך 30 דקות, ועלול לפגוע בכבד. נוסעים מיד.`, source: merck('food-hazards/xylitol-toxicosis-in-dogs') },
  { slug: 'alcohol', name: `אלכוהול`, aka: [`יין`, `בירה`], verdict: 'danger', text: `נספג מהר ועלול לגרום לקשיי נשימה ולתרדמת. מתקשרים מיד.`, source: ASPCA },
]
