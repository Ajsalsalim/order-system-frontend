import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';

export function Navbar() {
  const totalItems = useCartStore((s) => s.totalItems());

  return (
    <nav className="bg-orange-500 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight">
          🍕 FoodDash
        </Link>
        <Link to="/cart" className="relative flex items-center gap-2 hover:opacity-80">
          <span className="text-2xl">🛒</span>
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 bg-white text-orange-500 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </Link>
      </div>
    </nav>
  );
}
