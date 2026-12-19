import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { MAX_COMPARED_IMAGES } from '@orbita/contracts';

/** Only the choice: the data of each image stays in RTK Query. It survives navigation, not a reload. */
export interface CompareRootState {
  compareTray: { ids: string[] };
}

const traySlice = createSlice({
  name: 'compareTray',
  initialState: { ids: [] as string[] },
  reducers: {
    imageToggled: (state, { payload }: PayloadAction<string>) => {
      const index = state.ids.indexOf(payload);
      if (index >= 0) state.ids.splice(index, 1);
      else if (state.ids.length < MAX_COMPARED_IMAGES) state.ids.push(payload);
    },
    imageRemoved: (state, { payload }: PayloadAction<string>) => {
      state.ids = state.ids.filter((id) => id !== payload);
    },
    trayCleared: (state) => {
      state.ids = [];
    },
  },
});

export const { imageToggled, imageRemoved, trayCleared } = traySlice.actions;
export const compareTrayReducer = traySlice.reducer;
export const selectTrayIds = (state: CompareRootState) => state.compareTray.ids;
