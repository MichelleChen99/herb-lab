import './App.css';
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthContext } from './contexts/AuthContext';
import { useLocation } from 'react-router-dom';
import { useRef } from 'react';
import AppLayout from './pages/AppLayout';
import Homepage from './features/homepage/Homepage';
import ConstitutionList from './features/constitution/ConstitutionList';
import ConstitutionDetail from './features/constitution/ConstitutionDetail';
import HerbList from './features/herb/HerbList';
import HerbDetail from './features/herb/HerbDetail';
import PageNotFound from './pages/PageNotFound';
import AppLoader from './components/AppLoader';
import MyLabLayout from './features/my-lab/MyLabLayout';
import Login from './pages/Login';
import DemoLabLayout from './features/my-lab/DemoLabLayout';
import LoadError from './components/LoadError';

export default function App() {
  // 狀態1：是否播完Logo動畫（timer控制時間）
  const [isIntroDone, setIsIntroDone] = useState(false);

  // 狀態2：等待 AuthContext 解析登入狀態與token（避免未準備好就判斷user）。
  const { isAuthReady, user, authHasError, isAuthChecking, retryAuth } = useAuthContext();

  const showLoading = !isIntroDone || !isAuthReady;

  useEffect(() => {
    const timer = setTimeout(() => setIsIntroDone(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  // 改善 SPA 瀏覽體驗：切換路由時（URL真正改變），滾動到最上方
  function ScrollToTop() {
    const { pathname } = useLocation();
    const prevPathRef = useRef(pathname);

    useEffect(() => {
      const isNewPage = pathname !== prevPathRef.current;
      if (isNewPage) {
        window.scrollTo(0, 0);
        prevPathRef.current = pathname;
      }
    }, [pathname]);

    return null;
  }

  if (showLoading) return <AppLoader />;

  return (
    <BrowserRouter>
      <ScrollToTop />
      {authHasError &&
        (isAuthChecking ? (
          <p role="status" className="p-4 text-center">
            正在重新確認登入狀態…
          </p>
        ) : (
          <LoadError
            message="暫時無法確認登入狀態，仍可瀏覽公開內容。請重試以恢復登入功能。"
            onRetry={retryAuth}
          />
        ))}
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Homepage />} />

          <Route path="constitutions">
            <Route index element={<ConstitutionList />} />
            <Route path=":slug" element={<ConstitutionDetail />} />
          </Route>

          <Route path="herbs">
            <Route index element={<HerbList />} />
            <Route path=":id" element={<HerbDetail />} />
          </Route>

          {/* 驗證1：有使用者（進體驗帳號 or 進入下一段驗證）
              驗證2：JWT 是否解析完成（進 Demo or 回傳 null，等解析完成） */}
          <Route
            path="my-lab"
            element={
              authHasError ? (
                <p className="p-8 text-center">請先重新確認登入狀態，再開啟我的實驗室。</p>
              ) : user ? (
                <MyLabLayout />
              ) : isAuthReady ? (
                <Navigate to="/my-lab/demo" replace />
              ) : null
            }
          />
          <Route path="my-lab/demo" element={<DemoLabLayout />} />

          <Route path="login" element={user ? <Navigate to="/my-lab" /> : <Login />} />

          {/* 測試登入用 <Route path="/test-login" element={<LoginTest />} /> */}

          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
