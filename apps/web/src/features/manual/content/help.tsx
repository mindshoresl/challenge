import { Table } from '../components/blocks';
import type { ManualChapter } from '../types';

export const troubleshooting: ManualChapter = {
  slug: 'problemas-frecuentes',
  title: 'Problemas frecuentes',
  group: 'Ayuda',
  summary: 'Qué significa cada aviso y qué hacer.',
  sections: [
    {
      id: 'avisos',
      title: 'Si algo no funciona',
      body: (
        <Table
          head={['Qué pasa', 'Qué hacer']}
          rows={[
            [
              'La primera carga tarda cerca de un minuto',
              'El servidor estaba dormido. Espera: la aplicación reintenta sola.',
            ],
            [
              'Una búsqueda en el Archivo NASA no encuentra nada',
              'Escribe en inglés o quita algún filtro.',
            ],
            [
              'Aparecen resultados guardados de una búsqueda anterior',
              'La NASA no está respondiendo. Vuelve a intentarlo más tarde.',
            ],
            [
              'El servicio de IA no responde o no queda cuota',
              'Inténtalo más tarde. Lo que ya se generó sigue visible.',
            ],
            [
              'Has llegado al límite de generaciones con IA',
              'El máximo es de 10 por minuto y 50 por día. Con sesión es personal; sin sesión, lo comparten quienes usan la misma conexión a internet.',
            ],
            ['El botón «Comparar» está desactivado', 'Ya hay 4 imágenes elegidas. Quita una.'],
            ['No se puede publicar una exhibición', 'La colección necesita de 3 a 12 imágenes.'],
          ]}
        />
      ),
    },
  ],
};
