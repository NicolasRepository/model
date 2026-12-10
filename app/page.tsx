// PLACEHOLDER: substitua por sua página inicial real. Páginas de feature não fazem parte do template.
import { cn } from '@/lib/utils';

export default function HomePage() {
  return (
    <main
      className={cn(
        'flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center'
      )}
    >
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Template base pronto
      </h1>
      <p className="max-w-prose text-muted-foreground">
        Este é o ponto de partida do template. As páginas de feature não fazem
        parte do template: comece a construir a sua a partir daqui.
      </p>
    </main>
  );
}
