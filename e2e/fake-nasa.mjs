// Loaded into the API only by the end to end stack: NASA is answered here, without network.
const ASSETS = 'https://images-assets.nasa.gov/image';

const images = [
  ['E2E0001', 'Mars Odyssey Orbiter'],
  ['E2E0002', 'Apollo Lunar Module'],
  // Three of a kind, enough for a collection that can be exhibited.
  ['E2E0003', 'Crab Nebula'],
  ['E2E0004', 'Orion Nebula'],
  ['E2E0005', 'Eagle Nebula'],
];

const item = ([id, title]) => ({
  data: [
    {
      nasa_id: id,
      title,
      center: 'JPL',
      date_created: '2021-10-20T00:00:00Z',
      description: title,
      keywords: [],
    },
  ],
  links: ['thumb', 'medium', 'orig'].map((size) => ({
    href: `${ASSETS}/${id}/${id}~${size}.jpg`,
  })),
});

const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (!url.hostname.endsWith('.nasa.gov')) return realFetch(input, init);
  if (url.hostname !== 'images-api.nasa.gov') return new Response(null, { status: 503 });

  const text = (url.searchParams.get('q') ?? '').toLowerCase();
  const found = images.filter(([, title]) => title.toLowerCase().includes(text));

  return Response.json({
    collection: { items: found.map(item), metadata: { total_hits: found.length } },
  });
};
