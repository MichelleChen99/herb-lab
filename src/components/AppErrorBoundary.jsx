import { Component } from 'react';

export default class AppErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Herb Lab 畫面載入失敗:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError)
      return (
        <main
          role="alert"
          className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center"
        >
          <h1 className="text-2xl font-bold">畫面暫時無法顯示</h1>
          <p>請重新載入 Herb Lab，或返回首頁再試一次。</p>
          <button
            className="bg-grass rounded-full px-6 py-2 text-white"
            onClick={() => window.location.reload()}
          >
            重新載入
          </button>
          <a href="/">返回首頁</a>
        </main>
      );
    return this.props.children;
  }
}
