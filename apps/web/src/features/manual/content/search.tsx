import { List, Note, P, Steps, TryIt } from '../components/blocks';
import type { ManualChapter } from '../types';

export const search: ManualChapter = {
  slug: 'buscar',
  title: 'Buscar imágenes',
  group: 'Buscar',
  summary:
    'En «Explorar» hay tres formas de buscar. Elige una con los botones de arriba. El Archivo NASA y los rovers no piden cuenta; «Describir», sí.',
  sections: [
    {
      id: 'archivo',
      title: 'Archivo NASA',
      body: (
        <>
          <Steps
            items={[
              'Escribe en «Texto», en inglés: por ejemplo, «nebula» o «apollo 11».',
              'Si quieres, acota por «Misión», «Desde el año» y «Hasta el año».',
              'Los resultados se actualizan solos.',
            ]}
          />
          <TryIt
            links={[
              ['Buscar «nebula»', '/explorar?q=nebula'],
              ['Buscar «apollo 11»', '/explorar?q=apollo+11'],
            ]}
          />
        </>
      ),
    },
    {
      id: 'rovers',
      title: 'Rovers en Marte',
      body: (
        <>
          <Steps
            items={[
              'Elige la «Misión (rover)»: Curiosity o Perseverance.',
              'Si quieres, elige una «Cámara».',
              'Filtra por «Sol (día marciano)» o por «Desde la fecha» y «Hasta la fecha».',
            ]}
          />
          <P>El sol y las fechas no se combinan: al usar uno se borra el otro.</P>
          <TryIt
            links={[
              [
                'Perseverance, sol 1000',
                '/explorar?mode=mars&rover=perseverance&camera=MCZ_LEFT&sol=1000',
              ],
            ]}
          />
        </>
      ),
    },
    {
      id: 'describir',
      title: 'Describir',
      body: (
        <>
          <Steps
            items={[
              'Inicia sesión y elige «Describir».',
              'Escribe en español lo que quieres ver, por ejemplo «atardeceres en Marte».',
              'Pulsa «Buscar», o elige uno de los ejemplos.',
            ]}
          />
          <Note title="Busca en un catálogo propio">
            No recorre todo el archivo de la NASA. La pantalla indica cuántas imágenes tiene el
            catálogo, y este crece cuando alguien guarda una imagen nueva. Si no encuentra nada,
            ofrece repetir la búsqueda en el Archivo NASA.
          </Note>
        </>
      ),
    },
    {
      id: 'resultados',
      title: 'Filtros y resultados',
      body: (
        <List
          items={[
            'En el teléfono, los filtros se abren con el botón «Filtros».',
            'Cada filtro activo aparece como una etiqueta: púlsala para quitarlo.',
            'Al final de la lista, «Anterior» y «Siguiente» cambian de página.',
            'La dirección de la página guarda la búsqueda: puedes copiarla y compartirla.',
          ]}
        />
      ),
    },
    {
      id: 'detalle',
      title: 'Ver una imagen',
      body: (
        <List
          items={[
            'Pulsa una imagen para ver su descripción, fecha, misión, cámara y crédito.',
            '«Ver la imagen original» abre el archivo de la NASA.',
            '«Volver a explorar» regresa a tus resultados.',
          ]}
        />
      ),
    },
  ],
};
