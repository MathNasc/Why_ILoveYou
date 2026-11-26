import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LOVE_PHRASES, DEFAULT_SIGNATURE } from './data/phrases';
import { ShareModal } from './components/ShareModal';
import { PhrasesListModal } from './components/PhrasesListModal';
import { PersonalizeModal } from './components/PersonalizeModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RotateCw, Heart, List, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

const isAdminPath = () => {
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '').toLowerCase();
  return pathname === '/admin' || hash === '/admin';
};

// SVG Icons matching Android vector drawables exactly
const HeartIcon = ({ className = "w-6 h-6", fill = "currentColor", stroke = "none" }: { className?: string; fill?: string; stroke?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill} stroke={stroke} strokeWidth={stroke !== "none" ? "1.5" : "0"}>
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

const HeartShareIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className}>
    {/* Base Heart */}
    <path
      fill="currentColor"
      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
    />
    {/* Inner Share overlay */}
    <path
      fill="#FFFFFF"
      d="M18 16.08c-.76 0-1.44.3-1.96.77L12.65 12.5l3.39-4.35c.52.47 1.2.77 1.96.77 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L12.5 10.5 9.91 6.62c.05-.23.09-.46.09-.7 0-1.66-1.34-3-3-3s-3 1.34-3 3 1.34 3 3 3c.76 0 1.44-.3 1.96-.77L12.35 11.5 8.96 15.85c-.52-.47-1.2-.77-1.96-.77-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3c0-.24-.04-.47-.09-.7l2.59-3.88 2.59 3.88c-.05.23-.09.46-.09.7 0 1.66 1.34 3 3 3s3-1.34 3-3-1.34-3-3-3z"
    />
  </svg>
);

const StarIcon = ({ className = "w-5 h-5", fill = "#FFD54F" }: { className?: string; fill?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill}>
    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
  </svg>
);

const FlowerIcon = ({ className = "w-4 h-4", fill = "#F06292" }: { className?: string; fill?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill}>
    <circle cx="12" cy="7" r="4" opacity="0.9" />
    <circle cx="17" cy="12" r="4" opacity="0.9" />
    <circle cx="12" cy="17" r="4" opacity="0.9" />
    <circle cx="7" cy="12" r="4" opacity="0.9" />
    <circle cx="12" cy="12" r="3" fill="#FFF0F5" />
  </svg>
);

export function App() {
  const [phrasesList, setPhrasesList] = useState<string[]>(() => {
    const saved = localStorage.getItem('love_phrases_custom');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error('Failed to parse saved custom phrases', e);
      }
    }
    return LOVE_PHRASES;
  });

  const [currentPhrase, setCurrentPhrase] = useState<string>('');
  const [signature, setSignature] = useState<string>(() => {
    return localStorage.getItem('love_signature') || DEFAULT_SIGNATURE;
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('love_favorites');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });
  const [allowEditing, setAllowEditing] = useState<boolean>(() => {
    const saved = localStorage.getItem('love_allow_editing');
    return saved !== null ? saved === 'true' : true;
  });

  const [isRotating, setIsRotating] = useState(false);
  const [isChangingPhrase, setIsChangingPhrase] = useState(false);
  const [copiedQuick, setCopiedQuick] = useState(false);

  // Modals state
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);
  const [personalizeModalOpen, setPersonalizeModalOpen] = useState<boolean>(() => isAdminPath());

  useEffect(() => {
    const syncAdminRoute = () => {
      setPersonalizeModalOpen(isAdminPath());
    };
    window.addEventListener('popstate', syncAdminRoute);
    window.addEventListener('hashchange', syncAdminRoute);
    return () => {
      window.removeEventListener('popstate', syncAdminRoute);
      window.removeEventListener('hashchange', syncAdminRoute);
    };
  }, []);

  const handleClosePersonalizeModal = useCallback(() => {
    setPersonalizeModalOpen(false);
    if (isAdminPath()) {
      window.history.replaceState({}, '', '/');
    }
  }, []);

  // Touch gesture states for mobile-first experience
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const lastTapTime = useRef<number>(0);

  // Pick a random phrase
  const getRandomPhrase = useCallback(() => {
    if (phrasesList.length === 0) return '';
    const randomIndex = Math.floor(Math.random() * phrasesList.length);
    return phrasesList[randomIndex];
  }, [phrasesList]);

  // Initial load
  useEffect(() => {
    const initial = getRandomPhrase();
    setCurrentPhrase(initial);
  }, [getRandomPhrase]);

  // Handle refresh action with haptic feedback
  const handleRefresh = useCallback(() => {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(15);
      } catch (e) {
        console.debug('Vibration not supported', e);
      }
    }

    setIsRotating(true);
    setIsChangingPhrase(true);

    setTimeout(() => {
      let next = getRandomPhrase();
      if (phrasesList.length > 1 && next === currentPhrase) {
        next = getRandomPhrase();
      }
      setCurrentPhrase(next);
      setIsChangingPhrase(false);
    }, 180);

    setTimeout(() => {
      setIsRotating(false);
    }, 550);
  }, [getRandomPhrase, phrasesList, currentPhrase]);

  // Keyboard shortcut: Space or Right Arrow for next phrase
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (shareModalOpen || listModalOpen || personalizeModalOpen) return;
      if (e.code === 'Space' || e.code === 'ArrowRight') {
        e.preventDefault();
        handleRefresh();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shareModalOpen, listModalOpen, personalizeModalOpen, handleRefresh]);

  // Toggle favorite with haptic feedback
  const handleToggleFavorite = useCallback((phrase: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(phrase);
      const next = exists ? prev.filter((p) => p !== phrase) : [...prev, phrase];
      localStorage.setItem('love_favorites', JSON.stringify(next));

      if (navigator.vibrate) {
        try {
          navigator.vibrate(exists ? 10 : [20, 40]);
        } catch (e) {
          console.debug(e);
        }
      }

      if (!exists) {
        confetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.6 },
          colors: ['#E91E63', '#F48FB1', '#FFD54F']
        });
      }
      return next;
    });
  }, []);

  // Mobile Touch Gestures: Swipe left / right and double tap
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    // Detect horizontal swipe (at least 45px, mostly horizontal)
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      handleRefresh();
    }
  };

  const handleCardDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTapTime.current < DOUBLE_TAP_DELAY) {
      // Double tapped!
      handleToggleFavorite(currentPhrase);
      lastTapTime.current = 0;
    } else {
      lastTapTime.current = now;
    }
  };

  const handleToggleAllowEditing = (enabled: boolean) => {
    setAllowEditing(enabled);
    localStorage.setItem('love_allow_editing', String(enabled));
    if (navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch (e) {
        console.debug(e);
      }
    }
  };

  const handleUpdateSignature = (newSig: string) => {
    if (!allowEditing) return;
    setSignature(newSig);
    localStorage.setItem('love_signature', newSig);
  };

  const handleAddPhrase = (newPhrase: string) => {
    if (!allowEditing) return;
    const updated = [newPhrase, ...phrasesList];
    setPhrasesList(updated);
    localStorage.setItem('love_phrases_custom', JSON.stringify(updated));
  };

  const handleResetToDefaults = () => {
    if (!allowEditing) return;
    setSignature(DEFAULT_SIGNATURE);
    localStorage.removeItem('love_signature');
    setPhrasesList(LOVE_PHRASES);
    localStorage.removeItem('love_phrases_custom');
  };

  const handleQuickCopy = async () => {
    try {
      await navigator.clipboard.writeText(`"${currentPhrase}" - ${signature}`);
      setCopiedQuick(true);
      if (navigator.vibrate) navigator.vibrate(10);
      setTimeout(() => setCopiedQuick(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const isCurrentFavorite = favorites.includes(currentPhrase);

  return (
    <div
      className="relative min-h-[100dvh] h-[100dvh] w-full flex flex-col justify-between overflow-hidden select-none touch-manipulation pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
      style={{
        background: 'linear-gradient(135deg, #FFF0F5 0%, #FFE4E1 100%)',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Offline Mode Indicator */}
      <OfflineIndicator />

      {/* Subtle floating background romantic particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[12%] left-[8%] animate-gentle-float text-pink-200/50">
          <HeartIcon className="w-8 h-8 sm:w-10 sm:h-10" fill="#F8BBD9" />
        </div>
        <div className="absolute top-[25%] right-[10%] animate-gentle-float text-pink-200/40" style={{ animationDelay: '1.5s' }}>
          <HeartIcon className="w-7 h-7 sm:w-8 sm:h-8" fill="#F8BBD9" />
        </div>
        <div className="absolute bottom-[22%] left-[10%] animate-gentle-float text-pink-200/40" style={{ animationDelay: '3s' }}>
          <HeartIcon className="w-6 h-6 sm:w-7 sm:h-7" fill="#F8BBD9" />
        </div>
        <div className="absolute bottom-[16%] right-[12%] animate-gentle-float text-pink-200/35" style={{ animationDelay: '2s' }}>
          <HeartIcon className="w-8 h-8 sm:w-9 sm:h-9" fill="#F8BBD9" />
        </div>
      </div>

      {/* Top Header / Nav - Mobile First Responsive */}
      <header className="relative z-10 w-full px-4 sm:px-6 pt-2 pb-1 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#E91E63]/10 flex items-center justify-center text-[#E91E63] shrink-0">
            <Heart className="w-4 h-4 fill-current" />
          </div>
          <div>
            <h1 className="text-xs sm:text-base font-bold text-[#4A4A4A] tracking-tight">
              O Porquê Eu Te Amo
            </h1>
            <span className="text-[10px] sm:text-[11px] text-pink-600 block -mt-0.5">
              Um presente para o coração ❤️
            </span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setListModalOpen(true)}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-full bg-white/80 hover:bg-white border border-pink-200/80 text-xs font-medium text-[#4A4A4A] shadow-xs active:scale-95 transition-all cursor-pointer"
            title="Ver todas as 111 frases"
          >
            <List className="w-3.5 h-3.5 text-[#E91E63]" />
            <span className="hidden sm:inline">Frases</span>
            <span className="px-1.5 py-0.2 rounded-full bg-pink-100 text-pink-700 text-[10px] font-bold">
              {phrasesList.length}
            </span>
          </button>
        </div>
      </header>

      {/* Main Container mirroring Android activity_main.xml layout */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-2 max-w-xl mx-auto w-full">
        {/* Top-Left Heart Decoration (matching android:id="@+id/heart_decoration_top_left") */}
        <div
          className="absolute top-4 left-4 sm:top-10 sm:left-10 opacity-60 animate-gentle-pulse pointer-events-none"
          title="Elemento decorativo"
        >
          <HeartIcon className="w-5 h-5 sm:w-7 sm:h-7" fill="#F48FB1" stroke="none" />
        </div>

        {/* Top-Right Star Decoration (matching android:id="@+id/star_decoration_top_right") */}
        <div
          className="absolute top-6 right-4 sm:top-12 sm:right-12 opacity-50 animate-sparkle pointer-events-none"
          title="Elemento decorativo"
        >
          <StarIcon className="w-4 h-4 sm:w-6 sm:h-6" fill="#FFD54F" />
        </div>

        {/* Phrase Center Card Container (matching android:id="@+id/phrase_container") */}
        <div
          onClick={handleCardDoubleTap}
          className="w-full flex flex-col items-center justify-center py-6 px-3 sm:px-8 text-center cursor-pointer active:scale-[0.99] transition-transform"
        >
          {/* Heart above phrase (matching android:id="@+id/heart_decoration_center") */}
          <div className="mb-3 sm:mb-5 animate-gentle-pulse">
            <HeartIcon className="w-8 h-8 sm:w-11 sm:h-11" fill="#E91E63" />
          </div>

          {/* Love Phrase Text (matching android:id="@+id/love_phrase_text") */}
          <div
            className={`min-h-[130px] sm:min-h-[160px] flex items-center justify-center transition-all duration-300 transform ${
              isChangingPhrase ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}
          >
            <h2
              className="text-[#4A4A4A] font-dancing text-2xl sm:text-3xl md:text-4xl font-normal leading-relaxed sm:leading-loose tracking-wide max-w-lg select-text drop-shadow-xs"
              style={{
                lineHeight: '1.45',
              }}
            >
              {currentPhrase || 'Carregando uma frase de amor...'}
            </h2>
          </div>

          {/* Three decorative flowers below phrase (matching activity_main.xml) */}
          <div className="mt-4 sm:mt-6 flex items-center justify-center gap-3">
            <div className="opacity-70">
              <FlowerIcon className="w-4 h-4" fill="#F06292" />
            </div>
            <div className="opacity-85">
              <FlowerIcon className="w-5 h-5" fill="#F48FB1" />
            </div>
            <div className="opacity-70">
              <FlowerIcon className="w-4 h-4" fill="#F06292" />
            </div>
          </div>

          {/* Signature badge & quick interactive actions */}
          <div className="mt-5 flex flex-col items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold text-[#E91E63] font-dancing tracking-wider">
              {signature}
            </span>

            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleFavorite(currentPhrase);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all active:scale-95 cursor-pointer ${
                  isCurrentFavorite
                    ? 'bg-pink-100 text-[#E91E63] border border-pink-300 shadow-xs'
                    : 'bg-white/70 hover:bg-white text-gray-500 hover:text-pink-600 border border-pink-200/70'
                }`}
                title={isCurrentFavorite ? "Remover dos favoritos" : "Salvar nos favoritos"}
              >
                <Heart className={`w-3.5 h-3.5 ${isCurrentFavorite ? 'fill-[#E91E63] text-[#E91E63]' : ''}`} />
                <span>{isCurrentFavorite ? 'Favorita' : 'Favoritar'}</span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleQuickCopy();
                }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/70 hover:bg-white text-gray-500 hover:text-pink-600 border border-pink-200/70 transition-all active:scale-95 cursor-pointer"
                title="Copiar texto"
              >
                {copiedQuick ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-600" />
                    <span className="text-green-700">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            {/* Mobile hint */}
            <span className="text-[10px] text-pink-700/60 mt-1 block">
              Deslize a tela para trocar • Toque duas vezes para favoritar
            </span>
          </div>
        </div>

        {/* Bottom-Left Star Decoration (matching android:id="@+id/star_decoration_bottom_left") */}
        <div
          className="absolute bottom-12 left-6 sm:bottom-16 sm:left-12 opacity-40 animate-sparkle pointer-events-none"
          title="Elemento decorativo"
        >
          <StarIcon className="w-4 h-4 sm:w-5 sm:h-5" fill="#FFD54F" />
        </div>

        {/* Bottom-Right Heart Decoration (matching android:id="@+id/heart_decoration_bottom_right") */}
        <div
          className="absolute bottom-16 right-16 sm:bottom-20 sm:right-24 opacity-50 animate-gentle-pulse pointer-events-none"
          title="Elemento decorativo"
        >
          <HeartIcon className="w-4 h-4 sm:w-6 sm:h-6" fill="#F48FB1" stroke="none" />
        </div>
      </main>

      {/* Floating Action Buttons (stacked bottom-right, matching activity_main.xml layout) */}
      <aside className="fixed bottom-6 right-5 sm:bottom-8 sm:right-8 z-20 flex flex-col items-center gap-3.5">
        {/* Refresh Button (matching android:id="@+id/refresh_button") */}
        <div className="relative group">
          <button
            onClick={handleRefresh}
            id="refresh_button"
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#E91E63] hover:bg-[#AD1457] active:scale-90 text-white shadow-lg shadow-pink-600/30 flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-pink-300"
            aria-label="Atualizar frase de amor"
          >
            <RotateCw
              className={`w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-500 ${
                isRotating ? 'rotate-180 scale-110' : 'group-hover:rotate-45'
              }`}
            />
          </button>
          <span className="absolute right-16 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-gray-900/80 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Nova frase
          </span>
        </div>

        {/* Share Button (matching android:id="@+id/share_button") */}
        <div className="relative group">
          <button
            onClick={() => setShareModalOpen(true)}
            id="share_button"
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#E91E63] hover:bg-[#AD1457] active:scale-90 text-white shadow-lg shadow-pink-600/30 flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-pink-300"
            aria-label="Compartilhar como imagem"
          >
            <HeartShareIcon className="w-5 h-5 sm:w-6 sm:h-6 group-hover:scale-110 transition-transform" />
          </button>
          <span className="absolute right-16 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-gray-900/80 text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Compartilhar imagem
          </span>
        </div>
      </aside>

      {/* Footer info / keyboard hint */}
      <footer className="relative z-10 px-4 py-2 text-center">
        <p className="text-[11px] text-[#757575] opacity-80 hidden sm:block">
          Dica: pressione <kbd className="px-1.5 py-0.5 rounded bg-white/70 border border-pink-200 text-gray-700 font-mono text-[10px]">Espaço</kbd> para sortear uma nova frase
        </p>
      </footer>

      {/* Modals */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        phrase={currentPhrase}
        signature={signature}
        allowEditing={allowEditing}
        onUpdateSignature={handleUpdateSignature}
      />

      <PhrasesListModal
        isOpen={listModalOpen}
        onClose={() => setListModalOpen(false)}
        phrases={phrasesList}
        currentPhrase={currentPhrase}
        allowEditing={allowEditing}
        onSelectPhrase={(phrase) => {
          setCurrentPhrase(phrase);
          confetti({
            particleCount: 20,
            spread: 40,
            origin: { y: 0.6 },
            colors: ['#E91E63', '#FFD54F']
          });
        }}
        onAddPhrase={handleAddPhrase}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
      />

      <PersonalizeModal
        isOpen={personalizeModalOpen}
        onClose={handleClosePersonalizeModal}
        signature={signature}
        allowEditing={allowEditing}
        onToggleAllowEditing={handleToggleAllowEditing}
        onSaveSignature={handleUpdateSignature}
        onResetToDefaults={handleResetToDefaults}
      />
    </div>
  );
}

export default App;
