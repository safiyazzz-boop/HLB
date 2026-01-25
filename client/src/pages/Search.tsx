import { useState, useMemo } from 'react';
import { trpc } from '@/lib/trpc';
import { MasterclassModal } from '@/components/MasterclassModal';
import { Loader2 } from 'lucide-react';

export function Search() {
  const [query, setQuery] = useState('');
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [page, setPage] = useState(1);
  const [selectedMasterclass, setSelectedMasterclass] = useState<any>(null);

  // Build input for search query
  const searchInput = useMemo(
    () => ({
      query: query.trim() || undefined,
      minPrice,
      maxPrice,
      startDate: startDate ? new Date(startDate).toISOString() : undefined,
      endDate: endDate ? new Date(endDate).toISOString() : undefined,
      page,
      limit: 10,
    }),
    [query, minPrice, maxPrice, startDate, endDate, page]
  );

  const { data: searchResults, isLoading } = trpc.masterclass.searchMasterclasses.useQuery(searchInput);

  const handleReset = () => {
    setQuery('');
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const masterclasses = searchResults?.masterclasses || [];
  const total = searchResults?.total || 0;
  const hasMore = searchResults?.hasMore || false;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white pt-20 pb-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Recherche Avancée</h1>
          <p className="text-lg text-slate-600">Trouvez la masterclass parfaite pour vous</p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {/* Search Query */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Rechercher
              </label>
              <input
                type="text"
                placeholder="Titre ou description..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Min Price */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Prix minimum (€)
              </label>
              <input
                type="number"
                placeholder="0"
                value={minPrice ?? ''}
                onChange={(e) => {
                  setMinPrice(e.target.value ? Number(e.target.value) : undefined);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Prix maximum (€)
              </label>
              <input
                type="number"
                placeholder="1000"
                value={maxPrice ?? ''}
                onChange={(e) => {
                  setMaxPrice(e.target.value ? Number(e.target.value) : undefined);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                À partir du
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Jusqu'au
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300 transition"
          >
            Réinitialiser les filtres
          </button>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-slate-600">
            {isLoading ? (
              'Recherche en cours...'
            ) : total === 0 ? (
              'Aucun résultat trouvé'
            ) : (
              <>
                <span className="font-semibold">{total}</span> masterclass{total > 1 ? 'es' : ''} trouvée{total > 1 ? 's' : ''}
              </>
            )}
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        )}

        {/* Results Grid */}
        {!isLoading && masterclasses.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {masterclasses.map((mc) => (
              <div
                key={mc.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition overflow-hidden cursor-pointer"
                onClick={() => setSelectedMasterclass(mc)}
              >
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{mc.title}</h3>
                  {mc.subtitle && (
                    <p className="text-sm text-slate-600 mb-3">{mc.subtitle}</p>
                  )}
                  {mc.description && (
                    <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                      {mc.description}
                    </p>
                  )}

                  {/* Price */}
                  <div className="mb-4">
                    <span className="text-2xl font-bold text-blue-600">
                      {(mc.priceCents / 100).toFixed(2)}€
                    </span>
                  </div>

                  {/* Sessions */}
                  {mc.sessions && mc.sessions.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-slate-500 font-semibold mb-2">
                        {mc.sessions.length} session{mc.sessions.length > 1 ? 's' : ''} disponible{mc.sessions.length > 1 ? 's' : ''}
                      </p>
                      <ul className="space-y-1">
                        {mc.sessions.slice(0, 2).map((session) => (
                          <li key={session.id} className="text-xs text-slate-600">
                            • {new Date(session.startAtUtc).toLocaleDateString('fr-FR')}
                          </li>
                        ))}
                        {mc.sessions.length > 2 && (
                          <li className="text-xs text-slate-500">
                            + {mc.sessions.length - 2} autre{mc.sessions.length - 2 > 1 ? 's' : ''}
                          </li>
                        )}
                      </ul>
                    </div>
                  )}

                  {/* CTA Button */}
                  <button
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                  >
                    Voir les détails
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && masterclasses.length === 0 && total === 0 && (
          <div className="text-center py-12">
            <p className="text-lg text-slate-600 mb-4">
              Aucune masterclass ne correspond à vos critères.
            </p>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Réinitialiser et voir toutes les masterclasses
            </button>
          </div>
        )}

        {/* Pagination */}
        {!isLoading && masterclasses.length > 0 && (
          <div className="flex justify-center items-center gap-4">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium disabled:opacity-50 hover:bg-slate-300 transition"
            >
              Précédent
            </button>
            <span className="text-slate-600">
              Page {page} sur {Math.ceil(total / 10)}
            </span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={!hasMore}
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium disabled:opacity-50 hover:bg-slate-300 transition"
            >
              Suivant
            </button>
          </div>
        )}
      </div>

      {/* Masterclass Modal */}
      {selectedMasterclass && (
        <MasterclassModal
          isOpen={!!selectedMasterclass}
          masterclassId={selectedMasterclass.id}
          onClose={() => setSelectedMasterclass(null)}
        />
      )}
    </div>
  );
}
