import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Header } from '@/components/layout/Header';
import { defaultHandpanConfig } from '@/lib/default-handpan';

describe('components/layout/Header', () => {
  it('shows the instrument name and a "Cómo usar" button', () => {
    render(<Header instrument={defaultHandpanConfig} />);
    expect(screen.getByText(defaultHandpanConfig.name)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cómo usar' })).toBeTruthy();
  });

  it('opens the instructions dialog on click', () => {
    render(<Header instrument={defaultHandpanConfig} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Cómo usar' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('¿Cómo usar el editor?')).toBeTruthy();
  });

  it('closes the dialog with the ✕ button', () => {
    render(<Header instrument={defaultHandpanConfig} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cómo usar' }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Cerrar instrucciones' })
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes the dialog on Escape', () => {
    render(<Header instrument={defaultHandpanConfig} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cómo usar' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
