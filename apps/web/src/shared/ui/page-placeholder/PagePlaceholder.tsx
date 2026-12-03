interface PagePlaceholderProps {
  title: string;
  description: string;
}

export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <section className="flex min-h-[calc(100dvh-153px)] flex-col justify-center py-8">
      <div className="rounded-3xl bg-surface p-6 shadow-sm">
        <p className="mb-2 text-xs font-medium text-muted">Раздел в разработке</p>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted">{description}</p>
      </div>
    </section>
  );
}
