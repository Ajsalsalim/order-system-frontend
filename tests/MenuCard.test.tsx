import '../tests/setup';
import { render, screen, fireEvent } from '@testing-library/react';
import { MenuCard } from '../src/components/MenuCard';
import { MenuItem } from '../src/services/api';

// Mock the cart store so we don't need a real zustand store in tests
jest.mock('../src/store/cartStore', () => ({
  useCartStore: (selector: (s: { addItem: jest.Mock }) => unknown) => {
    const mockAddItem = jest.fn();
    return selector({ addItem: mockAddItem });
  },
}));

const mockItem: MenuItem = {
  id: 1,
  name: 'Test Burger',
  description: 'A delicious test burger',
  price: 9.99,
  imageUrl: 'https://placehold.co/300x200',
};

describe('MenuCard', () => {
  it('renders name, price, and description', () => {
    render(<MenuCard item={mockItem} />);
    expect(screen.getByText('Test Burger')).toBeInTheDocument();
    expect(screen.getByText('A delicious test burger')).toBeInTheDocument();
    expect(screen.getByText('$9.99')).toBeInTheDocument();
  });

  it('calls onAddToCart callback when Add to Cart is clicked', () => {
    const onAddToCart = jest.fn();
    render(<MenuCard item={mockItem} onAddToCart={onAddToCart} />);
    fireEvent.click(screen.getByText('Add to Cart'));
    expect(onAddToCart).toHaveBeenCalledTimes(1);
  });
});
