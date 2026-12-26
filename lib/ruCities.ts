/* שמות יישובים ברוסית לעמוד /ru/ploshchadki. המפתח הוא הכתובת של העיר באתר.
   המספרים מגיעים מ-dogParkTable, כך שהם תמיד תואמים לעמוד בעברית. */

import { dogParkTable } from './dogParkTable'

const NAMES: Record<string, string> = {
  'tel-aviv': 'Тель-Авив-Яффо', 'petah-tikva': 'Петах-Тиква', 'ramat-gan': 'Рамат-Ган', rishon: 'Ришон-ле-Цион',
  jerusalem: 'Иерусалим', 'beer-sheva': 'Беэр-Шева', haifa: 'Хайфа', 'kfar-saba': 'Кфар-Саба', netanya: 'Нетания',
  raanana: 'Раанана', holon: 'Холон', modiin: 'Модиин', givatayim: 'Гиватаим', 'hod-hasharon': 'Ход-ха-Шарон',
  rehovot: 'Реховот', ashkelon: 'Ашкелон', herzliya: 'Герцлия', 'ramat-hasharon': 'Рамат-ха-Шарон', 'bat-yam': 'Бат-Ям',
  'nes-tziona': 'Нес-Циона', ashdod: 'Ашдод', nahariya: 'Нагария', 'kiryat-ono': 'Кирьят-Оно', 'beer-yaakov': 'Беэр-Яаков',
  yavne: 'Явне', nesher: 'Нешер', 'kiryat-ata': 'Кирьят-Ата', 'rosh-haayin': 'Рош-ха-Аин', 'gan-yavne': 'Ган-Явне',
  'kfar-yona': 'Кфар-Йона', 'pardes-hanna': 'Пардес-Хана-Каркур', 'kiryat-bialik': 'Кирьят-Бялик', ramla: 'Рамла',
  shoham: 'Шохам', karmiel: 'Кармиэль', lod: 'Лод', mevaseret: 'Мевасерет-Цион', 'mazkeret-batya': 'Мазкерет-Батья',
  'kiryat-gat': 'Кирьят-Гат', 'or-yehuda': 'Ор-Йехуда', eilat: 'Эйлат', 'givat-shmuel': 'Гиват-Шмуэль', hadera: 'Хадера',
  harish: 'Хариш', akko: 'Акко', afula: 'Афула', 'kadima-tzoran': 'Кадима-Цоран', sderot: 'Сдерот', yehud: 'Йехуд-Моноссон',
  omer: 'Омер', 'kiryat-yam': 'Кирьят-Ям', 'tel-mond': 'Тель-Монд', 'even-yehuda': 'Эвен-Йехуда', ofakim: 'Офаким',
  'or-akiva': 'Ор-Акива', 'yokneam-illit': 'Йокнеам-Илит', 'kfar-tavor': 'Кфар-Тавор', 'nof-hagalil': 'Ноф-ха-Галиль',
  netivot: 'Нетивот', arad: 'Арад', 'kiryat-tivon': 'Кирьят-Тивон', 'kiryat-motzkin': 'Кирьят-Моцкин',
}

export type RuCity = { name: string; count: number; href: string }

const t = dogParkTable()
export const RU_PARKS = { total: t.total, places: t.places }

const name = (slug: string) => {
  const n = NAMES[slug]
  if (!n) throw new Error(`lib/ruCities.ts: אין שם ברוסית ליישוב ${slug}`)
  return n
}

/** כל הערים שיש להן עמוד, ויישובים בלי עמוד שיש בהם 3 גינות ומעלה. */
const cities: RuCity[] = [
  ...t.withPage.map((r) => ({ name: name(r.slug), count: r.count, href: `/city/${r.slug}#parks` })),
  ...t.others.filter((o) => o.count >= 3 && o.href !== '/dog-parks').map((o) => ({ name: name(o.href.split('/').pop()!), count: o.count, href: o.href })),
]
export const RU_CITIES = [...cities].sort((a, b) => a.name.localeCompare(b.name, 'ru'))
export const RU_TOP = [...cities].sort((a, b) => b.count - a.count).slice(0, 3)
