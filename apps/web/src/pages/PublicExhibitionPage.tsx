import { useParams } from 'react-router';
import { PublicExhibitionView } from '../features/exhibition';
import { ServerStatusNotice } from '../features/system';

/** Outside the layout: the tour takes the whole screen. */
export default function PublicExhibitionPage() {
  const { slug = '' } = useParams();

  return (
    <main className="flex h-dvh flex-col">
      <ServerStatusNotice />
      <PublicExhibitionView slug={slug} />
    </main>
  );
}
