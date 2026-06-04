import { MenuItem } from '../services/api';
import { useCartStore } from '../store/cartStore';

interface MenuCardProps {
  item: MenuItem;
  onAddToCart?: () => void; // optional override for testing
}

export function MenuCard({ item, onAddToCart }: MenuCardProps) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = () => {
    addItem({ menuItemId: item.id, name: item.name, price: item.price });
    onAddToCart?.();
  };

  return (
    <div className="bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden flex flex-col">
      <img
        src={item.imageUrl}
        alt={item.name}
        className="w-full h-44 object-cover"
      />
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
        <p className="text-sm text-gray-500 mt-1 flex-1">{item.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-orange-500 font-bold text-lg">
            ${Number(item.price).toFixed(2)}
          </span>
          <button
            onClick={handleAdd}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 rounded-full text-sm font-medium transition"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
