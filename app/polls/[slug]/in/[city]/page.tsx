import { PollPageView, pollMetadata } from '@/components/polls/PollPageView'

/* אותו דף של הסקר, עם תמונת השיתוף של העיר. מגיעים לכאן רק דרך /polls/<סקר>?city=<עיר>,
   והכתובת בדפדפן לא משתנה. נבנה בכניסה הראשונה ונשמר. עיר לא מוכרת מקבלת את הדף הרגיל. */
export const dynamic = 'force-static'

export const generateStaticParams = () => []

type Props = { params: Promise<{ slug: string; city: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug, city } = await params
  return pollMetadata(slug, city)
}

export default async function PollCityPage({ params }: Props) {
  return <PollPageView slug={(await params).slug} />
}
