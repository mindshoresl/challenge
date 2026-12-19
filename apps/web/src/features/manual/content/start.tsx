import { List, P, Steps, Table, TryIt } from '../components/blocks';
import type { ManualChapter } from '../types';

export const introduction: ManualChapter = {
  slug: 'introduccion',
  title: 'Qué es Órbita',
  group: 'Empezar',
  summary:
    'Una aplicación para buscar imágenes de la NASA, guardarlas en colecciones y entenderlas con ayuda de la inteligencia artificial.',
  sections: [
    {
      id: 'que-puedes-hacer',
      title: 'Qué puedes hacer',
      body: (
        <>
          <P>
            Puedes buscar, ver imágenes, compararlas y pedir su contexto con IA sin registrarte. La
            cuenta hace falta para guardar lo que te gusta y trabajar con ello.
          </P>
          <Table
            head={['Acción', '¿Necesita cuenta?']}
            rows={[
              ['Buscar en el Archivo NASA y en los rovers de Marte', 'No'],
              ['Ver el detalle de una imagen y comparar varias', 'No'],
              ['Pedir el contexto con IA de una imagen', 'No'],
              ['Ver una exhibición publicada y leer este manual', 'No'],
              ['Buscar describiendo lo que quieres ver', 'Sí'],
              ['Guardar, anotar y ordenar imágenes en colecciones', 'Sí'],
              ['Ver el timeline de una colección', 'Sí'],
              ['Usar tags y el análisis con IA del comparador', 'Sí'],
              ['Exportar a PDF y publicar exhibiciones', 'Sí'],
            ]}
          />
        </>
      ),
    },
    {
      id: 'moverse',
      title: 'Cómo moverse',
      body: (
        <>
          <P>El menú superior de la aplicación tiene:</P>
          <List
            items={[
              '«Inicio»: un acceso a las imágenes y a lo principal.',
              '«Explorar»: las tres formas de buscar.',
              '«Colecciones», con la sesión iniciada: lo que has guardado.',
              '«Manual»: estas páginas.',
              '«Iniciar sesión» y «Crear cuenta», o tu nombre cuando ya has iniciado sesión.',
            ]}
          />
          <P>En el teléfono, estas opciones se abren con el botón «Menú».</P>
          <TryIt
            links={[
              ['Ir al inicio', '/'],
              ['Ir a explorar', '/explorar'],
            ]}
          />
        </>
      ),
    },
  ],
};

export const account: ManualChapter = {
  slug: 'cuenta',
  title: 'Tu cuenta',
  group: 'Empezar',
  summary: 'Cómo registrarte, entrar y salir. Para buscar y explorar no hace falta cuenta.',
  sections: [
    {
      id: 'registro',
      title: 'Crear una cuenta',
      body: (
        <>
          <Steps
            items={[
              'Pulsa «Crear cuenta» en el menú.',
              'Escribe el «Nombre visible», el «Correo electrónico» y una contraseña de al menos 10 caracteres.',
              'Pulsa «Crear cuenta».',
            ]}
          />
          <TryIt links={[['Crear cuenta', '/registro']]} />
        </>
      ),
    },
    {
      id: 'ingreso',
      title: 'Iniciar sesión',
      body: (
        <>
          <Steps
            items={[
              'Pulsa «Iniciar sesión» en el menú.',
              'Escribe tu correo electrónico y tu contraseña.',
              'Pulsa «Iniciar sesión».',
            ]}
          />
          <P>No hay recuperación de contraseña: guárdala en un lugar seguro.</P>
          <TryIt links={[['Ir al inicio de sesión', '/login']]} />
        </>
      ),
    },
    {
      id: 'salir',
      title: 'Cerrar sesión',
      body: (
        <Steps items={['Pulsa tu nombre en el menú.', 'En «Tu cuenta», pulsa «Cerrar sesión».']} />
      ),
    },
  ],
};
