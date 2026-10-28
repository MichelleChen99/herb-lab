import { createContext, useContext, useEffect, useRef, useState } from 'react';
import axios from '../utils/axiosInstance';
import { loadWithRetry } from '../utils/loadWithRetry';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authHasError, setAuthHasError] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [requestKey, setRequestKey] = useState(0);
  const authControllerRef = useRef(null);

  // 初始化階段，自動同步登入狀態（頁面刷新仍保留登入狀態）
  useEffect(() => {
    const controller = new AbortController();
    authControllerRef.current = controller;
    setIsAuthChecking(true);
    async function fetchCurrentUser() {
      try {
        const res = await loadWithRetry(
          () => axios.get('/users/me', { signal: controller.signal }),
          controller.signal
        );
        const data = res.data?.data?.user;
        if (!data?._id) throw new Error('Invalid user response');

        if (!controller.signal.aborted) {
          setUser(data);
          setAuthHasError(false);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          if (err.response?.status === 401) {
            setUser(null);
            setAuthHasError(false);
          } else {
            console.error('登入狀態確認失敗:', err.message);
            setAuthHasError(true);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsAuthReady(true);
          setIsAuthChecking(false);
        }
      }
    }

    fetchCurrentUser();
    return () => controller.abort();
  }, [requestKey]);

  // 提供登入方法給 Login 頁呼叫
  async function loginAsGuest() {
    const payload = {
      email: 'guest_user_1@herblab.dev',
      password: 'herblab000',
    };

    const res = await axios.post('/users/login', payload, {
      withCredentials: true,
    });
    console.log('❤️‍🔥後端已回覆', res);

    const data = res.data.data.user;

    authControllerRef.current?.abort();
    setIsAuthChecking(false);
    setIsAuthReady(true);
    setUser(data);
    setAuthHasError(false);
    console.log('❤️‍🔥已傳登入狀態', data);
  }

  // 提供登出方法給 Login 頁呼叫
  async function logout() {
    try {
      await axios.post('/users/logout', { withCredentials: true });

      authControllerRef.current?.abort();
      setIsAuthChecking(false);
      setUser(null);
      setAuthHasError(false);
    } catch (error) {
      console.error('登出失敗', error);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isAuthReady,
        loginAsGuest,
        logout,
        authHasError,
        isAuthChecking,
        retryAuth: () => setRequestKey((key) => key + 1),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined)
    throw new Error('AuthContext was used outside of the ContextProvider.');
  return context;
}
