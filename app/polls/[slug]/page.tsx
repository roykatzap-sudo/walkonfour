import { PollPageView, pollMetadata } from '@/components/polls/PollPageView'
import { polls } from '@/lib/polls'

// דף מוכן מראש. התוצאות נטענות בדפדפן מ-/api/polls/<סקר>.
// קישור עם ?city= מקבל את הדף שב-in/[city] (ראו rewrites ב-next.config), בשביל תמונת השיתוף של העיר.
export const dynamicParams = false

export const generateStaticParams = () => polls.map(({ slug }) => ({ slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  return pollMetadata((await params).slug)
}

export default async function PollPage({ params }: Props) {
  return <PollPageView slug={(await params).slug} />
}
