import { render, screen } from '@testing-library/react';
import App from './App';
import api, { getPortfolioData } from './services/api';

jest.mock('./services/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  getPortfolioData: jest.fn(),
}));

test('renders the public home route with projects from the portfolio API', async () => {
  const portfolio = {
    hero: { title: 'Portfolio Owner', cvUrl: '/sample-cv.pdf' },
    about: { skills: [] },
    contact: { contactInfo: [] },
    footer: { additionalLinks: [] },
    projects: {
      items: [
        { title: 'Example Project', description: 'Portfolio smoke test fixture', technologies: ['React'] },
      ],
    },
  };
  getPortfolioData.mockResolvedValue(portfolio);
  api.get.mockResolvedValue({ data: { success: true, data: portfolio } });

  window.history.replaceState({}, '', '/');
  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Portfolio Owner' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Featured Projects' })).toBeInTheDocument();
  expect(await screen.findByText('Example Project')).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledWith('/portfolio', expect.any(Object));
});
