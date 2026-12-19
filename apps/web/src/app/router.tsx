import { createBrowserRouter } from 'react-router';
import { GuestOnly, RequireAuth } from '../features/auth';
import { PageSkeleton } from '../shared/ui/Skeleton';
import { Layout } from './Layout';
import { RouteError } from './RouteError';

/** While the first screen downloads, its shape is already there. */
function HydrateFallback() {
  return (
    <div className="page-shell py-8 sm:py-12">
      <PageSkeleton />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    // Outside the layout: a published exhibition takes the whole screen.
    path: 'exhibiciones/:slug',
    lazy: async () => ({
      Component: (await import('../pages/PublicExhibitionPage')).default,
    }),
    ErrorBoundary: RouteError,
    HydrateFallback,
  },
  {
    // Outside the layout: the manual has its own navigation.
    path: 'manual/:chapter?',
    lazy: async () => ({ Component: (await import('../pages/ManualPage')).default }),
    ErrorBoundary: RouteError,
    HydrateFallback,
  },
  {
    Component: Layout,
    HydrateFallback,
    children: [
      {
        ErrorBoundary: RouteError,
        children: [
          // Each page downloads only its own code.
          {
            index: true,
            // The home goes edge to edge: its scenes lay out their own sides.
            handle: { bleed: true },
            lazy: async () => ({ Component: (await import('../pages/HomePage')).default }),
          },
          {
            path: 'explorar',
            handle: { title: 'Explorar' },
            lazy: async () => ({ Component: (await import('../pages/ExplorePage')).default }),
          },
          {
            path: 'imagenes/:id',
            handle: { title: 'Imagen' },
            lazy: async () => ({ Component: (await import('../pages/ImagePage')).default }),
          },
          {
            path: 'comparar',
            handle: { title: 'Comparar' },
            lazy: async () => ({ Component: (await import('../pages/ComparePage')).default }),
          },
          {
            // Login and registration are not for someone who is already signed in.
            Component: GuestOnly,
            children: [
              {
                path: 'login',
                handle: { title: 'Iniciar sesión' },
                lazy: async () => ({ Component: (await import('../pages/LoginPage')).default }),
              },
              {
                path: 'registro',
                handle: { title: 'Crear cuenta' },
                lazy: async () => ({ Component: (await import('../pages/RegisterPage')).default }),
              },
            ],
          },
          {
            // Everything that needs a session goes under this route.
            Component: RequireAuth,
            children: [
              {
                path: 'cuenta',
                handle: { title: 'Tu cuenta' },
                lazy: async () => ({ Component: (await import('../pages/AccountPage')).default }),
              },
              {
                path: 'colecciones',
                handle: { title: 'Colecciones' },
                lazy: async () => ({
                  Component: (await import('../pages/CollectionsPage')).default,
                }),
              },
              {
                path: 'etiquetas',
                handle: { title: 'Tags' },
                lazy: async () => ({ Component: (await import('../pages/TagsPage')).default }),
              },
              {
                path: 'colecciones/:id',
                handle: { title: 'Colección' },
                lazy: async () => ({
                  Component: (await import('../pages/CollectionPage')).default,
                }),
              },
              {
                path: 'colecciones/:id/exhibicion',
                handle: { title: 'Exhibición' },
                lazy: async () => ({
                  Component: (await import('../pages/ExhibitionEditorPage')).default,
                }),
              },
            ],
          },
          {
            path: '*',
            handle: { title: 'Página no encontrada' },
            lazy: async () => ({ Component: (await import('../pages/NotFoundPage')).default }),
          },
        ],
      },
    ],
  },
]);
