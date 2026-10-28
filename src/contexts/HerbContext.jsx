import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import axios from '../utils/axiosInstance';
import { loadWithRetry } from '../utils/loadWithRetry';
import { herbQueryReducer, herbQueryInitialState } from '../reducers/herbQueryReducer';

const HerbContext = createContext();

export function HerbProvider({ children }) {
  const [queryState, queryDispatch] = useReducer(herbQueryReducer, herbQueryInitialState);
  const [herbs, setHerbs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setIsLoading(true);
    setHasError(false);
    async function fetchHerbs() {
      try {
        const res = await loadWithRetry(() => axios.get('/herbs', { signal }), signal);
        const data = res.data?.data?.herbs;
        if (!Array.isArray(data)) throw new Error('Invalid herbs response');
        if (!signal.aborted) setHerbs(data);
      } catch (error) {
        if (!signal.aborted) {
          console.error('無法取得中藥資料:', error);
          setHasError(true);
        }
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    }
    fetchHerbs();
    return () => controller.abort();
  }, [requestKey]);

  return (
    <HerbContext.Provider
      value={{
        herbs,
        isLoading,
        setIsLoading,
        hasError,
        queryState,
        queryDispatch,
        retryHerbs: () => setRequestKey((key) => key + 1),
      }}
    >
      {children}
    </HerbContext.Provider>
  );
}

export function useHerbContext() {
  const context = useContext(HerbContext);
  if (context === undefined)
    throw new Error('HerbContext was used outside of the ContextProvider.');
  return context;
}
