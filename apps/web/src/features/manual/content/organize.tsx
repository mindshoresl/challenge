import { List, Note, P, Steps, TryIt } from '../components/blocks';
import type { ManualChapter } from '../types';

export const collections: ManualChapter = {
  slug: 'colecciones',
  title: 'Colecciones',
  group: 'Organizar',
  summary:
    'Cómo guardar imágenes y cómo crear, editar, ordenar y eliminar colecciones. Necesitas una cuenta.',
  sections: [
    {
      id: 'guardar',
      title: 'Guardar una imagen',
      body: (
        <>
          <Steps
            items={[
              'En los resultados o en el detalle, pulsa «Guardar».',
              'Marca las colecciones donde la quieres. El cambio se guarda al instante.',
              'Para crear una en el momento, abre «Nueva colección», ponle nombre y pulsa «Crear y guardar».',
              'Pulsa «Listo».',
            ]}
          />
          <P>
            El botón pasa a decir «Guardada». Para sacarla de una colección, ábrelo y desmárcala.
          </P>
          <P>
            Sin sesión, «Guardar» te lleva a iniciarla o a crear una cuenta, y después vuelves a la
            página donde estabas.
          </P>
        </>
      ),
    },
    {
      id: 'crear',
      title: 'Crear y editar una colección',
      body: (
        <>
          <Steps
            items={[
              'En «Colecciones», pulsa «Nueva colección».',
              'Escribe el nombre y, si quieres, una descripción. Pulsa «Crear».',
              'Para cambiarlos después, abre la colección y pulsa «Editar».',
            ]}
          />
          <P>Puedes tener hasta 50 colecciones, con hasta 200 imágenes cada una.</P>
          <TryIt links={[['Tus colecciones', '/colecciones']]} />
        </>
      ),
    },
    {
      id: 'ordenar',
      title: 'Anotar, ordenar y quitar',
      body: (
        <>
          <List
            items={[
              'Nota: escribe en «Nota» y pulsa «Guardar nota». Las notas son privadas.',
              'Orden: usa «Subir» y «Bajar».',
              'Quitar: el botón «Quitar» saca la imagen de esa colección.',
            ]}
          />
          <P>Con un filtro por tags activo no se puede cambiar el orden.</P>
        </>
      ),
    },
    {
      id: 'eliminar',
      title: 'Eliminar una colección',
      body: (
        <>
          <Steps
            items={[
              'Pulsa «Eliminar», en la lista de colecciones o dentro de la colección.',
              'Confirma con «Eliminar».',
            ]}
          />
          <Note title="No se puede deshacer">
            Se borran la colección, sus notas y su exhibición publicada, si la tenía.
          </Note>
        </>
      ),
    },
  ],
};

export const tags: ManualChapter = {
  slug: 'tags',
  title: 'Tags',
  group: 'Organizar',
  summary: 'Etiquetas propias para clasificar imágenes y filtrar tus colecciones.',
  sections: [
    {
      id: 'agregar',
      title: 'Etiquetar una imagen',
      body: (
        <>
          <Steps
            items={[
              'Con la sesión iniciada, abre el detalle de una imagen.',
              'En «Tus tags», escribe en «Nuevo tag» y pulsa «Agregar» o la tecla Intro.',
              'Para quitar un tag de la imagen, pulsa la «×» que está junto a él.',
            ]}
          />
          <P>Cada imagen admite hasta 10 tags. Las mayúsculas y las tildes no los diferencian.</P>
        </>
      ),
    },
    {
      id: 'sugerencias',
      title: 'Sugerencias de la IA',
      body: (
        <Steps
          items={[
            'Pulsa «Sugerir tags con IA».',
            'Las propuestas aparecen con borde punteado: todavía no están guardadas.',
            'Acepta una pulsando su nombre, descártala con «×» o usa «Aceptar todos».',
          ]}
        />
      ),
    },
    {
      id: 'filtrar',
      title: 'Filtrar y administrar',
      body: (
        <>
          <List
            items={[
              'Dentro de una colección, pulsa uno o varios tags en «Filtrar por tags». Se muestran las imágenes que los tienen todos.',
              '«Limpiar filtro» vuelve a mostrar todo.',
              'En «Colecciones», «Administrar tags» permite renombrarlos o eliminarlos. Eliminar un tag no borra imágenes.',
            ]}
          />
          <TryIt links={[['Tus tags', '/etiquetas']]} />
        </>
      ),
    },
  ],
};

export const timeline: ManualChapter = {
  slug: 'timeline',
  title: 'Timeline',
  group: 'Organizar',
  summary: 'Las imágenes de una colección ordenadas en el tiempo.',
  sections: [
    {
      id: 'usar',
      title: 'Cómo usarlo',
      body: (
        <>
          <Steps
            items={[
              'Abre una colección y, en «Vista», elige «Timeline».',
              'Cambia la «Escala» entre «Año», «Mes» y «Día».',
              'Pulsa un período para ir hasta él.',
              'Recorre las imágenes con las flechas del teclado; pulsa una para ver su detalle.',
            ]}
          />
          <P>
            En el Archivo NASA la fecha puede ser la de publicación y no la de captura. Para anotar,
            ordenar o quitar imágenes, vuelve a «Cuadrícula».
          </P>
        </>
      ),
    },
  ],
};
