import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AboutPage from './AboutPage';
import { isAboutLocation } from '../lib/aboutRoute';

describe('AboutPage (guest accessible)', () => {
  it('renders story, mission and contributors without login', () => {
    render(<AboutPage onExit={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /3 a\.m\. fear/i })).toBeInTheDocument();
    expect(screen.getByText(/beef and khichuri/i)).toBeInTheDocument();
    expect(screen.getByText(/Nobody should face a panic attack/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Akanksha Gupta/i })).toHaveAttribute(
      'href',
      'https://github.com/AkankshaakGupta',
    );
    expect(screen.getByText(/not a substitute for professional care/i)).toBeInTheDocument();
  });

  it('matches /about and #/about routes only', () => {
    expect(isAboutLocation({ pathname: '/about', hash: '' })).toBe(true);
    expect(isAboutLocation({ pathname: '/', hash: '#/about' })).toBe(true);
    expect(isAboutLocation({ pathname: '/', hash: '' })).toBe(false);
    expect(isAboutLocation({ pathname: '/admin', hash: '' })).toBe(false);
  });
});

import AppFooter from './AppFooter';

describe('AppFooter (all pages)', () => {
  it('shows About, contact links and maker credit', () => {
    render(<AppFooter />);
    expect(screen.getByRole('link', { name: /About this app/i })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/hasan2733/panic-support-website',
    );
    expect(screen.getByRole('link', { name: 'Abid Hasan' })).toHaveAttribute(
      'href',
      'https://abidhasan27.me',
    );
    expect(screen.getByText(/Built with ❤️ by/i)).toBeInTheDocument();
  });
});
