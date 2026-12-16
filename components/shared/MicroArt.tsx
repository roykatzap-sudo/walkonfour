import { ArtMotion } from '@/components/shared/ArtMotion'

type Motif = 'pin'|'shade'|'water'|'saved'|'copy'|'welcome'|'chat'|'night'|'budget'|'trail'|'mail'|'search'

export function MicroArt({ name }: { name: Motif }) {
  const dir = '/wof/micro'
  return (
    <span aria-hidden="true" style={{ display:'inline-block', width:80, height:50, verticalAlign:'middle' }}>
      <ArtMotion still={dir+'/still/'+name+'.svg'} moving={dir+'/svg/'+name+'.svg'}
        width={80} height={50} lazy={false} />
    </span>
  )
}
