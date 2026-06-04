import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

export interface OrderItem {
  menuItemId: number;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  customerName: string;
  address: string;
  phoneNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderPayload {
  customerName: string;
  address: string;
  phoneNumber: string;
  items: OrderItem[];
}

export async function fetchMenu(): Promise<MenuItem[]> {
  const res = await api.get<{ success: boolean; data: MenuItem[] }>('/api/menu');
  return res.data.data;
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  console.log(payload);
  
  const res = await api.post<{ success: boolean; data: Order }>('/api/orders', payload);
  return res.data.data;
}

export async function fetchOrder(id: number): Promise<Order> {
  const res = await api.get<{ success: boolean; data: Order }>(`/api/orders/${id}`);
  return res.data.data;
}

export function subscribeOrderStatus(
  orderId: number,
  onUpdate: (status: string) => void
): EventSource {
  const eventSource = new EventSource(`${API_BASE}/api/orders/${orderId}/status-stream`);
  eventSource.onmessage = (event) => {
    const data = JSON.parse(event.data);
    onUpdate(data.status);
  };
  return eventSource;
}
