import { MAX_COMPARED_IMAGES } from '@orbita/contracts';
import { useDispatch, useSelector } from 'react-redux';
import { imageRemoved, imageToggled, selectTrayIds, trayCleared } from '../traySlice';

/** The only way components read or change the tray. */
export function useCompareTray() {
  const dispatch = useDispatch();
  const ids = useSelector(selectTrayIds);

  return {
    ids,
    isFull: ids.length >= MAX_COMPARED_IMAGES,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => dispatch(imageToggled(id)),
    remove: (id: string) => dispatch(imageRemoved(id)),
    clear: () => dispatch(trayCleared()),
  };
}
