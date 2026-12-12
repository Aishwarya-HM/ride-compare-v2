import { useNavigate } from 'react-router-dom';
export default function NotFoundPage() {
  const nav = useNavigate();
  return (
    <div className="container py-32 text-center">
      <p className="text-8xl font-extrabold text-gray-100 dark:text-gray-800 mb-4">404</p>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Page not found</h1>
      <p className="text-gray-400 mb-8">The page you're looking for doesn't exist.</p>
      <div className="flex gap-3 justify-center">
        <button onClick={()=>nav('/')} className="btn-secondary">Go home</button>
        <button onClick={()=>nav('/compare')} className="btn-primary">Compare rides</button>
      </div>
    </div>
  );
}
