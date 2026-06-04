import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchOrder, subscribeOrderStatus, Order } from '../services/api';
import { StatusStepper } from '../components/StatusStepper';

export function OrderStatusPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<string>('Order Received');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    fetchOrder(Number(id))
      .then((o) => {
        setOrder(o);
        setStatus(o.status);
      })
      .catch(() => setError('Order not found.'))
      .finally(() => setLoading(false));

    // Open SSE stream for real-time status updates
    const es = subscribeOrderStatus(Number(id), (newStatus) => {
      setStatus(newStatus);
    });

    return () => es.close();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-gray-500 animate-pulse">Loading order...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-red-500">{error || 'Order not found.'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Order #{order.id}</h1>
      <p className="text-gray-500 text-sm mb-8">
        Placed on {new Date(order.createdAt).toLocaleString()}
      </p>

      {/* Status Stepper */}
      <div className="bg-white rounded-2xl shadow p-6 mb-6">
        <h2 className="font-semibold text-gray-700 mb-6">Delivery Status</h2>
        <StatusStepper currentStatus={status} />
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl shadow p-6 mb-6">
        <h2 className="font-semibold text-gray-700 mb-4">Order Summary</h2>
        <div className="space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm text-gray-700">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t mt-4 pt-4 flex justify-between font-bold text-gray-800">
          <span>Total</span>
          <span className="text-orange-500">${Number(order.totalAmount).toFixed(2)}</span>
        </div>
      </div>

      {/* Delivery Info */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="font-semibold text-gray-700 mb-3">Delivery Info</h2>
        <p className="text-sm text-gray-600">
          <span className="font-medium">Name:</span> {order.customerName}
        </p>
        <p className="text-sm text-gray-600 mt-1">
          <span className="font-medium">Address:</span> {order.address}
        </p>
        <p className="text-sm text-gray-600 mt-1">
          <span className="font-medium">Phone:</span> {order.phoneNumber}
        </p>
      </div>
    </div>
  );
}
