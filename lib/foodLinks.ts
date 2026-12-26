/* לאן מוביל שם של מאכל בטבלה. קובץ קטן ונפרד, כדי שהטבלה בדפדפן לא תטען את התוכן של כל העמודים.
   רשימת ה-slug חייבת להתאים ל-FOOD_PAGES. הבדיקה רצה ב-build (app/sitemap.ts). */

export const FOOD_PAGE_SLUGS = [
  'watermelon',
  'melon',
  'strawberries',
  'blueberries',
  'mango',
  'kiwi',
  'orange',
  'persimmon',
  'pomegranate',
  'avocado',
  'figs',
  'dates',
  'pear',
  'cucumber',
  'tomato',
  'zucchini',
  'sweet-potato',
  'potato',
  'broccoli',
  'corn',
  'rice',
  'bread',
  'eggs',
  'cheese',
  'yogurt',
  'milk',
  'chicken',
  'salmon',
  'honey',
  'peanut-butter',
  'cat-food',
] as const

export const FOOD_HREFS: Record<string, string> = {
  ...Object.fromEntries(FOOD_PAGE_SLUGS.map((s) => [s, `/food/${s}`])),
  // יש להם מדריך משלהם
  banana: '/guides/dogs-eat-bananas',
  apple: '/guides/dogs-eat-bananas',
  carrot: '/guides/dogs-eat-bananas',
  grapes: '/guides/dog-ate-grapes',
  chocolate: '/guides/dog-ate-chocolate',
  onion: '/guides/onion-garlic',
  garlic: '/guides/onion-garlic',
  xylitol: '/guides/xylitol',
  // מכוסים בעמוד של המאכל הקרוב
  'corn-cob': '/food/corn',
  bones: '/food/chicken',
  dough: '/food/bread',
  'raw-salmon': '/food/salmon',
}
