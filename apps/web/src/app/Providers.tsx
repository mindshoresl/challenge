import { domMax, LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { ToastProvider } from '../shared/ui/Toast';
import { makeStore } from './store';

const store = makeStore();

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      {/* Small entrances and exits. They follow the reduced motion setting of the system. */}
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user">
          <ToastProvider>{children}</ToastProvider>
        </MotionConfig>
      </LazyMotion>
    </Provider>
  );
}
