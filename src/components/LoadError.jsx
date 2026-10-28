export default function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="my-8 p-4 text-center">
      <p>{message}</p>
      <button className="bg-grass my-4 rounded-full px-6 py-2 text-white" onClick={onRetry}>
        重新載入
      </button>
    </div>
  );
}
