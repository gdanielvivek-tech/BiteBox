export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-forest border border-border">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="font-serif text-xl text-charcoal">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-muted leading-relaxed">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
