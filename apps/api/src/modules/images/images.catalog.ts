import { type ImageFiltersResponse, ROVER_CAMERAS, ROVER_NAMES } from '@orbita/contracts';

interface Mission {
  id: string;
  name: string;
  /** Words sent to the Image Library, which has no mission parameter. */
  term: string;
}

export const MISSIONS: readonly Mission[] = [
  { id: 'apollo', name: 'Apolo', term: 'apollo' },
  { id: 'artemis', name: 'Artemis', term: 'artemis' },
  { id: 'cassini', name: 'Cassini', term: 'cassini' },
  { id: 'curiosity', name: 'Curiosity', term: 'curiosity' },
  { id: 'hubble', name: 'Hubble', term: 'hubble' },
  { id: 'iss', name: 'Estación Espacial Internacional', term: 'international space station' },
  { id: 'juno', name: 'Juno', term: 'juno' },
  { id: 'perseverance', name: 'Perseverance', term: 'perseverance' },
  { id: 'voyager', name: 'Voyager', term: 'voyager' },
  { id: 'webb', name: 'James Webb', term: 'james webb' },
];

export function buildFilters(): ImageFiltersResponse {
  return {
    rovers: (['curiosity', 'perseverance'] as const).map((id) => ({
      id,
      name: ROVER_NAMES[id],
      cameras: ROVER_CAMERAS[id].map((camera) => ({ ...camera })),
    })),
    missions: MISSIONS.map(({ id, name }) => ({ id, name })),
  };
}
