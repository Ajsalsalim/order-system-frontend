import '../tests/setup';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { OrderStatusPage } from '../src/pages/OrderStatusPage';
import * as api from '../src/services/api';

const mockOrder: api.Order = {
  id: 42,
  customerName: 'Jane Doe',
  address: '123 Main Street',
  phoneNumber: '5551234567',
  status: 'Preparing',
  totalAmount: 19.98,
  createdAt: new Date().toISOString(),
  items: [{ menuItemId: 1, name: 'Pizza', quantity: 2, price: 9.99 }],
};

// Mock EventSource globally
class MockEventSource {
  onmessage: ((e: MessageEvent) => void) | null = null;
  close = jest.fn();
  constructor() {}
}
(global as unknown as { EventSource: typeof MockEventSource }).EventSource = MockEventSource;

jest.mock('../src/services/api', () => ({
  fetchOrder: jest.fn(),
  subscribeOrderStatus: jest.fn(() => new MockEventSource()),
}));

const renderPage = (id: string) =>
  render(
    <MemoryRouter initialEntries={[`/order/${id}`]}>
      <Routes>
        <Route path="/order/:id" element={<OrderStatusPage />} />
      </Routes>
    </MemoryRouter>
  );

describe('OrderStatusPage', () => {
  beforeEach(() => {
    (api.fetchOrder as jest.Mock).mockResolvedValue(mockOrder);
  });

  it('highlights the correct active step — Preparing', async () => {
    renderPage('42');
    await waitFor(() => {
      expect(screen.getByText('Preparing')).toBeInTheDocument();
    });
    // The active step label should be visible
    const preparingLabel = screen.getByText('Preparing');
    expect(preparingLabel).toHaveClass('text-orange-500');
  });

  it('shows order summary with correct total', async () => {
    renderPage('42');
    await waitFor(() => {
      expect(screen.getByText(/19\.98/)).toBeInTheDocument();
    });
  });

  it('shows 404 message for non-existent order', async () => {
    (api.fetchOrder as jest.Mock).mockRejectedValue(new Error('not found'));
    renderPage('9999');
    await waitFor(() => {
      expect(screen.getByText(/Order not found/i)).toBeInTheDocument();
    });
  });
});
