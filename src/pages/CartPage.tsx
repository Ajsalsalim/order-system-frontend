import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { createOrder } from '../services/api';

interface FormValues {
  customerName: string;
  address: string;
  phoneNumber: string;
}

interface FormErrors {
  customerName?: string;
  address?: string;
  phoneNumber?: string;
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.customerName || values.customerName.trim().length < 2) {
    errors.customerName = 'Name must be at least 2 characters.';
  }
  if (!values.address || values.address.trim().length < 5) {
    errors.address = 'Address must be at least 5 characters.';
  }
  if (!values.phoneNumber || !/^\d{10}$/.test(values.phoneNumber)) {
    errors.phoneNumber = 'Phone must be a valid 10-digit number.';
  }
  return errors;
}

export function CartPage() {
  const { items, removeItem, incrementItem, decrementItem, clearCart, totalPrice } =
    useCartStore();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormValues>({
    customerName: '',
    address: '',
    phoneNumber: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    if (items.length === 0) {
      setServerError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    setServerError(null);
    try {
      const order = await createOrder({ ...form, items });
      clearCart();
      navigate(`/order/${order.id}`);
    } catch {
      setServerError('Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 text-lg">Your cart is empty.</p>
        <a href="/" className="mt-4 inline-block text-orange-500 hover:underline">
          Browse menu
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Cart</h1>

      {/* Cart Items */}
      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <div
            key={item.menuItemId}
            className="bg-white rounded-xl shadow p-4 flex items-center justify-between"
          >
            <div>
              <p className="font-medium text-gray-800">{item.name}</p>
              <p className="text-sm text-gray-500">
                ${Number(item.price).toFixed(2)} each
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => decrementItem(item.menuItemId)}
                  className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                >
                  −
                </button>
                <span className="w-5 text-center font-medium">{item.quantity}</span>
                <button
                  onClick={() => incrementItem(item.menuItemId)}
                  className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                >
                  +
                </button>
              </div>
              <span className="w-16 text-right font-semibold text-gray-700">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
              <button
                onClick={() => removeItem(item.menuItemId)}
                className="text-red-400 hover:text-red-600 text-sm ml-2"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="flex justify-end mb-8">
        <div className="text-xl font-bold text-gray-800">
          Total:{' '}
          <span className="text-orange-500">${totalPrice().toFixed(2)}</span>
        </div>
      </div>

      {/* Checkout Form */}
      <form onSubmit={handleSubmit} noValidate className="bg-white rounded-xl shadow p-6 space-y-4">
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Delivery Details</h2>

        {serverError && (
          <p className="text-red-500 text-sm">{serverError}</p>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            name="customerName"
            value={form.customerName}
            onChange={handleChange}
            placeholder="Jane Doe"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          {errors.customerName && (
            <p className="text-red-500 text-xs mt-1">{errors.customerName}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Delivery Address
          </label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={2}
            placeholder="123 Main Street, City"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
          />
          {errors.address && (
            <p className="text-red-500 text-xs mt-1">{errors.address}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            name="phoneNumber"
            value={form.phoneNumber}
            onChange={handleChange}
            placeholder="5551234567"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          {errors.phoneNumber && (
            <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-2.5 rounded-lg font-semibold transition"
        >
          {submitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}
