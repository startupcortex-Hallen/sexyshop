export default function Loading() {
  return (
    <div className="container-page py-8" role="status" aria-live="polite">
      <span className="sr-only">Carregando…</span>
      <div className="skeleton h-3.5 w-24" aria-hidden />
      <div className="skeleton mt-3 h-8 w-64 max-w-[70%]" aria-hidden />
      <div className="skeleton mt-2.5 h-3.5 w-80 max-w-[85%]" aria-hidden />
      <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="rounded-3xl border border-wine-900/5 bg-white p-3 shadow-card">
            <div className="skeleton aspect-square w-full rounded-2xl" />
            <div className="skeleton mt-4 h-2.5 w-1/3" />
            <div className="skeleton mt-2.5 h-3.5 w-11/12" />
            <div className="skeleton mt-1.5 h-3.5 w-2/3" />
            <div className="skeleton mt-4 h-5 w-1/2" />
            <div className="skeleton mt-4 h-9 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
