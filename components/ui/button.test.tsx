import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button', () => {
  it('renderiza o conteúdo', () => {
    render(<Button>Clique</Button>);
    expect(screen.getByRole('button', { name: 'Clique' })).toBeInTheDocument();
  });

  it('aplica a classe da variante', () => {
    render(<Button variant="destructive">Excluir</Button>);
    expect(screen.getByRole('button', { name: 'Excluir' })).toHaveClass(
      'bg-destructive'
    );
  });

  it('renderiza como âncora quando asChild', () => {
    render(
      <Button asChild>
        <a href="/destino">Ir</a>
      </Button>
    );
    const link = screen.getByRole('link', { name: 'Ir' });
    expect(link).toHaveAttribute('href', '/destino');
    expect(link).toHaveClass('inline-flex');
  });
});
