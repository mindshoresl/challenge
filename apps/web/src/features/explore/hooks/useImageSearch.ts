import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { exploreApi, useSearchImagesQuery } from '../api';
import { applyFilters, type FilterChanges, readSearchState } from '../lib/searchParams';

/** Reads the filters from the URL and asks for the matching images. */
export function useImageSearch() {
  const [params, setParams] = useSearchParams();
  const state = readSearchState(params);

  const request = useSearchImagesQuery(state.apiSearch, { skip: !state.query });
  useAbortPrevious(state.apiSearch);

  return {
    ...state,
    // Only the results of the current filters, never those of the previous ones.
    data: state.query ? request.currentData : undefined,
    isError: request.isError,
    errorMessage: request.error ? readApiProblem(request.error).message : undefined,
    retry: () => void request.refetch(),
    setFilters: (changes: FilterChanges, options?: { replace?: boolean }) =>
      setParams((current) => applyFilters(current, changes), options),
    setPage: (page: number) =>
      setParams((current) => {
        const next = new URLSearchParams(current);
        next.set('page', String(page));
        return next;
      }),
  };
}

/** A search the user already moved away from is not worth waiting for. */
function useAbortPrevious(apiSearch: string) {
  const dispatch = useDispatch<ThunkDispatch<unknown, unknown, UnknownAction>>();
  const previous = useRef(apiSearch);

  useEffect(() => {
    if (previous.current === apiSearch) return;

    dispatch(exploreApi.util.getRunningQueryThunk('searchImages', previous.current))?.abort();
    previous.current = apiSearch;
  }, [apiSearch, dispatch]);
}
