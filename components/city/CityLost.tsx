import { QuietLink as Link } from '@/components/shared/QuietLink'
import { GroupLink } from '@/components/shared/GroupLink'

/* כלב אבד או נמצא בעיר: מודעה בדקה (נוצרת בדפדפן, שום פרט לא נשלח לאתר), ופוסט חדש בקבוצה.
   לא לשרשור של העיר: הוא על גינות, ופוסט חדש מגיע ליותר אנשים. האתר עצמו לא אוסף דיווחים: לוח דיווחים באתר ידרוש לשמור טלפון ושם,
   וזה לא מכוסה היום במדיניות הפרטיות. */

export function CityLost({ slug, name }: { slug: string; name: string }) {
  return (
    <section id="lost" className="city-lost" aria-labelledby="city-lost-h">
      <h2 id="city-lost-h">כלב אבד או נמצא ב{name}?</h2>
      <ol>
        <li>
          <b>מכינים מודעה בדקה.</b> תמונה, תיאור וטלפון, ומקבלים מודעה להדפסה ותמונה לשליחה בוואטסאפ. הפרטים נשארים במכשיר שלכם.
          <Link href={`/tools/lost-dog-poster?city=${slug}`} className="city-lost-go">להכנת מודעה</Link>
        </li>
        <li>
          <b>מעלים את המודעה לקבוצת הפייסבוק.</b> פוסט חדש, עם {name}, האזור והשעה. בעלי כלבים מסתובבים באותם רחובות כמה פעמים ביום.
          <GroupLink src={`lost-${slug}`} className="city-lost-go city-lost-fb">לקבוצת הפייסבוק</GroupLink>
        </li>
        <li>
          <b>ומה עוד עושים ב-24 השעות הראשונות.</b> למי מתקשרים קודם ואיפה מחפשים.
          <Link href="/guides/lost-dog-first-24-hours" className="city-lost-go city-lost-ln">למדריך המלא</Link>
        </li>
        <li>
          <b>מצאתם כלב ולא איבדתם?</b> למי מתקשרים, ולמה לא מעלים אותו ישר הביתה.
          <Link href="/guides/found-dog-what-to-do" className="city-lost-go city-lost-ln">מצאתי כלב: מה עושים</Link>
        </li>
      </ol>
    </section>
  )
}
