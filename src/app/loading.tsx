export default function Loading() {
  return (
    <div className="container-page flex items-center justify-center py-24 text-sm text-ink-muted">
      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-wine-200 border-t-wine-700" aria-hidden />
      Carregando…
    </div>
  );
}
