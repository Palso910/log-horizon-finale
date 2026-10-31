// Squelette affiché pendant le chargement des données
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-24" aria-busy="true" aria-label="Chargement">
      <div className="skeleton mx-auto h-24 w-3/4 rounded-3xl" />
      <div className="skeleton mx-auto h-6 w-1/2 rounded-xl" />
      <div className="grid gap-6 md:grid-cols-2"><div className="skeleton h-72 rounded-3xl" /><div className="skeleton h-72 rounded-3xl" /></div>
    </div>
  );
}
