import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import axios from '../utils/axiosInstance';
import { loadWithRetry } from '../utils/loadWithRetry';
import { dataSaveReducer, dataSaveInitialState } from '../reducers/dataSaveReducer';
import { useAuthContext } from './AuthContext';

const FolderContext = createContext();

export function FolderProvider({ children }) {
  const { isAuthReady, user } = useAuthContext();
  const [folders, setFolders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [requestKey, setRequestKey] = useState(0);
  const [saveState, saveDispatch] = useReducer(dataSaveReducer, dataSaveInitialState);

  useEffect(() => {
    if (!isAuthReady) return;
    const controller = new AbortController();
    const { signal } = controller;
    setHasError(false);
    setFolders([]);
    saveDispatch({ type: 'initFolders', payload: [] });
    if (!user) {
      setIsLoading(false);
      return () => controller.abort();
    }
    setIsLoading(true);
    async function fetchFolderData() {
      try {
        const res = await loadWithRetry(() => axios.get('/my-lab/folders', { signal }), signal);
        const raw = res.data?.data?.folders;
        if (!Array.isArray(raw)) throw new Error('Invalid folders response');
        const data = raw.filter(Boolean).map((folder) => ({
          ...folder,
          items: (Array.isArray(folder.items) ? folder.items : []).filter(
            (item) => item?.herbId?._id
          ),
        }));
        if (!signal.aborted) {
          setFolders(data);
          saveDispatch({ type: 'initFolders', payload: data });
        }
      } catch (err) {
        if (!signal.aborted) {
          console.error('無法取得資料夾:', err);
          setHasError(true);
        }
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    }
    fetchFolderData();
    return () => controller.abort();
  }, [isAuthReady, user, requestKey]);

  return (
    <FolderContext.Provider
      value={{
        originFolders: folders,
        folderIsLoading: isLoading,
        folderHasError: hasError,
        retryFolders: () => setRequestKey((key) => key + 1),
        saveState,
        saveDispatch,
      }}
    >
      {children}
    </FolderContext.Provider>
  );
}

export function useFolderContext() {
  const context = useContext(FolderContext);
  if (context === undefined)
    throw new Error('FolderContext was used outside of the FolderProvider.');
  return context;
}
