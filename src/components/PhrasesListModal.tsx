import React, { useState, useEffect } from 'react';
import { Search, Heart, Sparkles, X, Plus, Check } from 'lucide-react';

interface PhrasesListModalProps {
  isOpen: boolean;
  onClose: () => void;
  phrases: string[];
  currentPhrase: string;
  allowEditing: boolean;
  onSelectPhrase: (phrase: string) => void;
  onAddPhrase: (newPhrase: string) => void;
  favorites: string[];
  onToggleFavorite: (phrase: string) => void;
}

export const PhrasesListModal: React.FC<PhrasesListModalProps> = ({
  isOpen,
  onClose,
  phrases,
  currentPhrase,
  allowEditing,
  onSelectPhrase,
  onAddPhrase,
  favorites,
  onToggleFavorite,
}) => {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'favorites'>('all');
  const [newPhraseInput, setNewPhraseInput] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!allowEditing) {
      setShowAddForm(false);
    }
  }, [allowEditing]);

  if (!isOpen) return null;

  const filteredPhrases = phrases.filter((p) => {
    const matchesSearch = p.toLowerCase().includes(search.toLowerCase());
    if (tab === 'favorites') {
      return matchesSearch && favorites.includes(p);
    }
    return matchesSearch;
  });

  const handleCreatePhrase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allowEditing) return;
    const trimmed = newPhraseInput.trim();
    if (!trimmed) return;

    let finalPhrase = trimmed;
    if (!finalPhrase.toLowerCase().startsWith('eu te amo porque')) {
      finalPhrase = `Eu te amo porque ${finalPhrase}`;
    }

    onAddPhrase(finalPhrase);
    onSelectPhrase(finalPhrase);
    setNewPhraseInput('');
    setShowAddForm(false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-gradient-to-b from-[#FFF5F8] to-[#FFE4E1] rounded-3xl shadow-2xl border border-pink-200/80 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-pink-100 bg-white/70">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E91E63]" />
            <h3 className="font-semibold text-lg text-[#4A4A4A]">Todas as Frases de Amor</h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-pink-100 text-pink-700">
              {phrases.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-500 hover:text-gray-800 hover:bg-pink-100/70 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls */}
        <div className="p-4 space-y-3 bg-white/40 border-b border-pink-100/60">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-pink-400" />
            <input
              type="text"
              placeholder="Buscar entre os motivos para amar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-white rounded-xl border border-pink-200 focus:outline-none focus:ring-2 focus:ring-[#E91E63]/30 text-[#4A4A4A] placeholder-pink-300"
            />
          </div>

          {/* Tabs and Add Button */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-pink-100/70 p-1 rounded-xl">
              <button
                onClick={() => setTab('all')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  tab === 'all'
                    ? 'bg-white text-[#E91E63] shadow-xs'
                    : 'text-[#757575] hover:text-[#4A4A4A]'
                }`}
              >
                Todas ({phrases.length})
              </button>
              <button
                onClick={() => setTab('favorites')}
                className={`flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  tab === 'favorites'
                    ? 'bg-white text-[#E91E63] shadow-xs'
                    : 'text-[#757575] hover:text-[#4A4A4A]'
                }`}
              >
                <Heart className="w-3 h-3 fill-current" />
                Favoritas ({favorites.length})
              </button>
            </div>

            {allowEditing && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-1.5 text-xs font-medium py-1.5 px-3 rounded-xl bg-pink-500 hover:bg-pink-600 text-white shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Frase</span>
              </button>
            )}
          </div>

          {/* Form to add custom phrase */}
          {allowEditing && showAddForm && (
            <form onSubmit={handleCreatePhrase} className="bg-white p-3.5 rounded-xl border border-pink-200 shadow-sm space-y-2 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-pink-700">Nova Frase Personalizada</span>
                <span className="text-[11px] text-pink-400">Guia de Personalização</span>
              </div>
              <textarea
                value={newPhraseInput}
                onChange={(e) => setNewPhraseInput(e.target.value)}
                placeholder="Ex: seu sorriso tímido me faz esquecer qualquer problema..."
                rows={2}
                className="w-full p-2.5 text-sm bg-pink-50/50 rounded-lg border border-pink-200 focus:outline-none focus:ring-2 focus:ring-[#E91E63]/30 text-[#4A4A4A]"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1 text-xs text-gray-500 hover:text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!newPhraseInput.trim()}
                  className="px-3.5 py-1 text-xs font-medium bg-[#E91E63] hover:bg-[#AD1457] text-white rounded-lg disabled:opacity-50"
                >
                  Salvar Frase
                </button>
              </div>
            </form>
          )}

          {justAdded && (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 text-green-700 text-xs border border-green-200">
              <Check className="w-3.5 h-3.5" />
              <span>Frase adicionada e selecionada com sucesso!</span>
            </div>
          )}
        </div>

        {/* Phrases List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredPhrases.length === 0 ? (
            <div className="text-center py-12 text-[#757575] space-y-2">
              <Heart className="w-8 h-8 mx-auto text-pink-300" />
              <p className="text-sm">Nenhuma frase encontrada.</p>
              {tab === 'favorites' && (
                <p className="text-xs text-pink-400">Clique no coração de qualquer frase para adicioná-la aos favoritos!</p>
              )}
            </div>
          ) : (
            filteredPhrases.map((phrase, index) => {
              const isSelected = phrase === currentPhrase;
              const isFav = favorites.includes(phrase);

              return (
                <div
                  key={index}
                  className={`group flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-pink-100/90 border-[#E91E63]/40 shadow-xs'
                      : 'bg-white/80 hover:bg-white border-pink-100 hover:border-pink-200 shadow-xs'
                  }`}
                  onClick={() => {
                    onSelectPhrase(phrase);
                    onClose();
                  }}
                >
                  <span className="text-xs font-serif font-bold text-pink-400 w-6 pt-0.5 select-none">
                    #{phrases.indexOf(phrase) + 1}
                  </span>

                  <p className="flex-1 text-sm text-[#4A4A4A] font-medium leading-relaxed font-dancing sm:text-base">
                    {phrase}
                  </p>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onToggleFavorite(phrase)}
                      className="p-1.5 rounded-full hover:bg-pink-50 transition-colors"
                      title={isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                    >
                      <Heart
                        className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                          isFav
                            ? 'text-[#E91E63] fill-[#E91E63]'
                            : 'text-gray-300 hover:text-pink-400'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-pink-100 bg-white/60 text-center">
          <p className="text-xs text-[#757575]">
            Clique em qualquer frase para exibi-la na tela principal e gerar seu cartão ❤️
          </p>
        </div>
      </div>
    </div>
  );
};
