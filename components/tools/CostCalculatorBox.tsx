import { breeds } from '@/lib/breeds'
import { getBreedDetail } from '@/lib/breedDetails'
import { CostCalculator, type CostBreed } from '@/components/tools/CostCalculator'

/**
 * עוטף את המחשבון בצד השרת ומעביר לו רק שם, גודל ומשקל של כל גזע.
 * בלי העטיפה הדפדפן הוריד את כל תוכן הגזעים (כ-45 ק"ב דחוס) בכל מדריך ובכל עמוד גזע.
 */
export function CostCalculatorBox({ presetBreed }: { presetBreed?: string } = {}) {
  const list: CostBreed[] = (presetBreed ? breeds.filter((b) => b.slug === presetBreed) : breeds).map((b) => ({
    slug: b.slug,
    name: b.name,
    size: b.size,
    kg: getBreedDetail(b.slug)?.weightKg ?? null,
  }))
  return <CostCalculator presetBreed={presetBreed} breeds={list} />
}
