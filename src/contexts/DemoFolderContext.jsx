import { createContext, useContext, useEffect, useState } from 'react';
import axios from '../utils/axiosInstance';
import { loadWithRetry } from '../utils/loadWithRetry';

const DemoFolderContext = createContext();

export function DemoFolderProvider({ children }) {
  const [folders, setFolders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [requestKey, setRequestKey] = useState(0);

  // Demo 模式（未登入，Read only）
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setIsLoading(true);
    setHasError(false);
    async function fetchDemoFolder() {
      try {
        const res = await loadWithRetry(
          () => axios.get('/my-lab/demo/folders', { signal }),
          signal
        );
        const data = res.data?.data?.filteredFolders;
        if (!Array.isArray(data)) throw new Error('Invalid demo folders response');

        if (!signal.aborted)
          setFolders(
            data.filter(Boolean).map((folder) => ({
              ...folder,
              items: (Array.isArray(folder.items) ? folder.items : []).filter(
                (item) => item?.herbId?._id
              ),
            }))
          );
      } catch (err) {
        if (!signal.aborted) {
          console.error('無法取得資料夾:', err);
          setHasError(true);
        }
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    }
    fetchDemoFolder();
    return () => controller.abort();
  }, [requestKey]);

  return (
    <DemoFolderContext.Provider
      value={{
        demoFolders: folders,
        demoFolderIsLoading: isLoading,
        demoFolderHasError: hasError,
        retryDemoFolders: () => setRequestKey((key) => key + 1),
      }}
    >
      {children}
    </DemoFolderContext.Provider>
  );
}

export function useDemoFolderContext() {
  const context = useContext(DemoFolderContext);
  if (context === undefined)
    throw new Error('DemoFolderContext was used outside of the DemoFolderProvider.');
  return context;
}
