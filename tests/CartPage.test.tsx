import '../tests/setup';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CartPage } from '../src/pages/CartPage';

// Mock zustand store with controllable state
const mockItems = [
  { menuItemId: 1, name: 'Pizza', price: 12.99, quantity: 2 },
  { menuItemId: 2, name: 'Soda', price: 2.49, quantity: 1 },
];

const mockStore = {
  items: mockItems,
  removeItem: jest.fn(),
  incrementItem: jest.fn(),
  decrementItem: jest.fn(),
  clearCart: jest.fn(),
  totalPrice: () => mockItems.reduce((s, i) => s + i.price * i.quantity, 0),
};

jest.mock('../src/store/cartStore', () => ({
  useCartStore: (selector: (s: typeof mockStore) => unknown) =>
    selector(mockStore),
}));

jest.mock('../src/services/api', () => ({
  createOrder: jest.fn(),
}));

const renderCart = () =>
  render(
    <MemoryRouter>
      <CartPage />
    </MemoryRouter>
  );

describe('CartPage', () => {
  it('shows correct total when items are in cart', () => {
    renderCart();
    // 12.99*2 + 2.49*1 = 28.47
    expect(screen.getByText(/28\.47/)).toBeInTheDocument();
  });

  it('shows validation errors when form is submitted empty', async () => {
    renderCart();
    fireEvent.click(screen.getByText('Place Order'));
    await waitFor(() => {
      expect(screen.getByText(/Name must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/Address must be at least 5 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/Phone must be a valid 10-digit number/i)).toBeInTheDocument();
    });
  });
});
