/* ════════════════════════════════════════════════════════════
   מחירי שקי מזון יבש לכלבים, שנפתחו בעמודי החנויות עצמן.
   כלל: שורה נכנסת רק אחרי שפתחו את עמוד החנות באותו יום, והמוצר היה במלאי.
   מעדכנים את checked בכל שורה שנבדקה, ומוחקים שורה שלא נבדקה מחדש.
   אחרי STALE_DAYS ימים העמוד מסמן בעצמו שהמחיר ישן.
   ════════════════════════════════════════════════════════════ */

export type FoodPrice = {
  brand: string
  product: string
  weightKg: number
  /** המחיר לתשלום ביום הבדיקה (₪), בלי משלוח */
  price: number
  /** המחיר לפני הנחה, אם החנות הציגה כזה */
  before?: number
  shop: string
  url: string
  /** YYYY-MM-DD */
  checked: string
}

export const STALE_DAYS = 45

const JUNGLE = 'https://www.jungle-city.co.il/page/%D7%9E%D7%96%D7%95%D7%9F-%D7%99%D7%91%D7%A9-%D7%9C%D7%9B%D7%9C%D7%91'
const SHUFERSAL = 'https://www.shufersal.co.il/online/he/c/A370201'
const ACANA = 'https://petplanet.co.il/brand/%D7%90%D7%A7%D7%90%D7%A0%D7%94'
const HILLS = 'https://petplanet.co.il/brand/%D7%94%D7%99%D7%9C%D7%A1'
const petbuy = (group: number) => `https://www.petbuy.co.il/SearchProduct.aspx?op=search&group_id=${group}&mini_store_id=`
const D = '2026-12-26'

export const foodPrices: FoodPrice[] = [
  { brand: 'בונזו', product: 'לכלב בוגר, בשר', weightKg: 20, price: 189, before: 199, shop: 'פטביי', url: petbuy(242), checked: D },
  { brand: 'בונזו', product: 'לכלבים', weightKg: 10.2, price: 135, shop: 'שופרסל', url: SHUFERSAL, checked: D },
  { brand: 'בונזו', product: 'לכלבים, בשר, שק קטן', weightKg: 3, price: 48, before: 54.9, shop: 'שופרסל', url: SHUFERSAL, checked: D },
  { brand: 'Furacao', product: 'עוף והודו', weightKg: 10, price: 119.9, shop: 'שופרסל', url: SHUFERSAL, checked: D },
  { brand: 'בריט', product: 'לכלב בוגר בינוני, עוף', weightKg: 15, price: 225, before: 279, shop: `ג'ונגל בעיר`, url: JUNGLE, checked: D },
  { brand: 'דוגלי', product: 'לכלב בוגר, עוף, שק קטן', weightKg: 3, price: 52.9, shop: 'שופרסל', url: SHUFERSAL, checked: D },
  { brand: 'פרו פלאן', product: 'לכלב בוגר, עוף', weightKg: 14, price: 239, before: 299, shop: `ג'ונגל בעיר`, url: JUNGLE, checked: D },
  { brand: 'פרו פלאן', product: 'לכלב בוגר בינוני, עוף', weightKg: 14, price: 269, before: 280, shop: 'פטביי', url: petbuy(240), checked: D },
  { brand: 'רויאל קנין', product: 'לכלב בוגר בינוני', weightKg: 15, price: 340, before: 350, shop: 'פטביי', url: petbuy(241), checked: D },
  { brand: 'הילס', product: 'לכלב בוגר גדול, כבש ואורז', weightKg: 14, price: 319, shop: 'פט פלנט', url: HILLS, checked: D },
  { brand: 'אקאנה', product: 'לכלב בוגר גדול', weightKg: 17, price: 399, before: 439, shop: 'פט פלנט', url: ACANA, checked: D },
  { brand: 'אקאנה', product: 'קלאסיק, דגים', weightKg: 14.5, price: 349, before: 389, shop: 'פט פלנט', url: ACANA, checked: D },
  { brand: 'אקאנה', product: 'פסיפיקה, דגים', weightKg: 11.4, price: 359, shop: 'פט פלנט', url: ACANA, checked: D },
]

export const perKg = (p: FoodPrice) => p.price / p.weightKg

/** 2026-12-16 > 16.12.2026 */
export function hebDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d}.${m}.${y}`
}

export function isStale(iso: string, now: Date): boolean {
  return now.getTime() - new Date(`${iso}T00:00:00Z`).getTime() > STALE_DAYS * 86400000
}

const oldest = foodPrices.map((p) => p.checked).sort()[0]
/** התאריך הישן ביותר בטבלה. */
export const FOOD_PRICES_CHECKED = oldest
export const FOOD_PRICES_UPDATED = hebDate(oldest)

export const FOOD_SHOPS: { label: string; url: string }[] = [
  { label: 'פטביי', url: 'https://www.petbuy.co.il/' },
  { label: `ג'ונגל בעיר`, url: JUNGLE },
  { label: 'פט פלנט', url: 'https://petplanet.co.il/' },
  { label: 'שופרסל', url: SHUFERSAL },
]
