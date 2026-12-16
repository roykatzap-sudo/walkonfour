/* המקורות של רשימת הגינות (lib/dogParksManual.ts), לפי המפתח שבשדה src.
   date = מועד הקובץ כשהעירייה מפרסמת אותו, ואחרת היום שבו קראנו את הדף. */
export type ParkSource = { name: string; url: string; date: string }

export const PARK_SOURCES: Record<string, ParkSource> = {
  bs: { name: 'קובץ גינות הכלבים של עיריית באר שבע', url: 'https://data.gov.il/he/datasets/beer-sheva/dog-gardens-br7', date: '2026-12-13' },
  tlv: { name: 'שכבת גינות הכלבים של עיריית תל אביב-יפו', url: 'https://gisn.tel-aviv.gov.il/arcgis/rest/services/IView2/MapServer/586', date: '2026-09-16' },
  mod: { name: 'עיריית מודיעין', url: 'https://www.modiin.muni.il/modiinwebsite/ArticlePage.aspx?PageID=1054_2056', date: '2026-12-16' },
  ris: { name: 'עיריית ראשון לציון', url: 'https://www.rishonlezion.muni.il/RecreationalAndLeisure/Gardensparks/Pages/DogGardens.aspx', date: '2026-12-16' },
  hf: { name: 'עיריית חיפה', url: 'https://www.haifa.muni.il/operation/veterinary-service/dog-park/', date: '2026-12-16' },
  hfb: { name: 'עיריית חיפה, חוף הכלבים', url: 'https://www.haifa.muni.il/place/dogs-beach/', date: '2026-12-16' },
  ra: { name: 'עיריית רעננה', url: 'https://www.raanana.muni.il/residents/veterinary-service/dogpark/', date: '2026-12-16' },
  ks: { name: 'עיריית כפר סבא', url: 'https://www.kfar-saba.muni.il/גינות-כלבים-בעיר/', date: '2026-12-16' },
  rhs: { name: 'עיריית רמת השרון', url: 'https://ramat-hasharon.muni.il/גינות-כלבים/', date: '2026-12-16' },
  nz: { name: 'עיריית נס ציונה', url: 'https://www.nzc.org.il/גינות-כלבים-נס-ציונה/', date: '2026-12-16' },
  gv: { name: 'עיריית גבעתיים', url: 'https://www.givatayim.muni.il/גנים-וריאות-ירוקות/', date: '2026-12-16' },
  ho: { name: 'עיריית חולון', url: 'https://www.holon.muni.il/Residents/VeterinaryService/DogsCats/pages/gardensfordogs.aspx', date: '2026-12-16' },
  hh: { name: 'עיריית הוד השרון', url: 'https://www.hod-hasharon.muni.il/כלבים/', date: '2026-12-16' },
  nt: { name: 'עיריית נתניה', url: 'https://www.netanya.muni.il/City/Gardens/PublicGardens/Pages/default.aspx?gardensForDog=1&tab=1', date: '2026-12-16' },
  ntd: { name: 'עיריית נתניה', url: 'https://www.netanya.muni.il/City/Gardens/PublicGardens/DogParks/Pages/default.aspx', date: '2026-12-16' },
  by: { name: 'עיריית בת ים', url: 'https://www.bat-yam.muni.il/he/articles/item/261/', date: '2026-12-16' },
  hfg: { name: 'המפה של עיריית חיפה, גינות כלבים', url: 'https://gis.haifa.muni.il/arcgiswebadaptor/rest/services/PublicSite/Haifa_Community_Public/MapServer/18', date: '2026-12-16' },
  pt: { name: 'המפה של עיריית פתח תקווה, פארקים לכלבים', url: 'https://services9.arcgis.com/tfeLX7LFVABzD11G/arcgis/rest/services/ForPets2/FeatureServer/0', date: '2026-03-25' },
  hz: { name: 'המפה של עיריית הרצליה, גינות כלבים', url: 'https://services3.arcgis.com/9qGhZGtb39XMVQyR/arcgis/rest/services/Layers_agol/FeatureServer/1', date: '2025-06-22' },
  hog: { name: 'המפה של עיריית חולון, גינות כלבים', url: 'https://services2.arcgis.com/cjDo9oPmimdHxumn/arcgis/rest/services/Shilat/FeatureServer/1', date: '2026-02-12' },
  as: { name: 'עיריית אשדוד', url: 'https://www.ashdod.muni.il/he-il/אתר-העיר/תפעול/תברואה-פיקוח-וחניה/השירות-הווטרינרי/גינות-כלבים-בעיר/', date: '2026-12-16' },
  bsp: { name: 'עיריית באר שבע', url: 'https://www.beer-sheva.muni.il/Residents/Environment/Pages/DogsGardens.aspx', date: '2026-12-16' },
}
