import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Smartphone, Download, Share, PlusSquare, X, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner' | 'fab';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    return sessionStorage.getItem('pwa_banner_dismissed') === 'true';
  });

  // If already running inside standalone PWA mode, don't show install buttons
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const installed = await install();
      if (installed) {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#E91E63', '#F48FB1', '#FFD54F']
        });
      }
    } else {
      setShowGuideModal(true);
    }
  };

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    sessionStorage.setItem('pwa_banner_dismissed', 'true');
  };

  // Header button variant
  if (variant === 'header') {
    return (
      <>
        <button
          onClick={handleInstallClick}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-pink-500 to-[#E91E63] text-white text-xs font-semibold shadow-xs hover:shadow-md active:scale-95 transition-all cursor-pointer"
          title="Instalar aplicativo no celular"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Instalar App</span>
        </button>

        {showGuideModal && (
          <InstallGuideModal
            isIOS={isIOS}
            onClose={() => setShowGuideModal(false)}
            onTryInstall={isInstallable ? install : undefined}
          />
        )}
      </>
    );
  }

  // Mobile-first bottom banner variant (shown once to mobile visitors)
  if (variant === 'banner') {
    if (bannerDismissed) return null;

    return (
      <>
        <aside
          aria-label="Instalar aplicativo"
          className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-24 sm:max-w-sm z-30 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-pink-200 animate-in slide-in-from-bottom-4 duration-300"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center text-[#E91E63] shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-[#4A4A4A]">Instalar no Celular</h4>
              <p className="text-[11px] text-gray-500 leading-tight mt-0.5">
                Tenha o app na tela inicial como um APK, com tela cheia e acesso offline.
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={handleInstallClick}
                  className="px-3 py-1 bg-[#E91E63] hover:bg-[#AD1457] text-white text-xs font-medium rounded-lg shadow-xs active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Download className="w-3 h-3" />
                  <span>Instalar Agora</span>
                </button>
                <button
                  onClick={handleDismissBanner}
                  className="text-[11px] text-gray-400 hover:text-gray-600 px-2 py-1"
                >
                  Depois
                </button>
              </div>
            </div>
            <button
              onClick={handleDismissBanner}
              className="text-gray-400 hover:text-gray-600 p-1"
              aria-label="Fechar banner de instalação"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>

        {showGuideModal && (
          <InstallGuideModal
            isIOS={isIOS}
            onClose={() => setShowGuideModal(false)}
            onTryInstall={isInstallable ? install : undefined}
          />
        )}
      </>
    );
  }

  return null;
};

interface InstallGuideModalProps {
  isIOS: boolean;
  onClose: () => void;
  onTryInstall?: () => Promise<boolean>;
}

const InstallGuideModal: React.FC<InstallGuideModalProps> = ({ isIOS, onClose, onTryInstall }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-gradient-to-b from-[#FFF5F8] to-[#FFE4E1] rounded-3xl shadow-2xl border border-pink-200 overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#E91E63]" />
            <h3 className="font-bold text-base text-[#4A4A4A]">Instalar Aplicativo</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-pink-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-center py-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white shadow-md border border-pink-200 flex items-center justify-center mb-2">
            <img src="/apple-touch-icon.png" alt="Ícone do App" className="w-12 h-12 rounded-xl" />
          </div>
          <h4 className="font-semibold text-sm text-[#4A4A4A]">O Porquê Eu Te Amo</h4>
          <p className="text-xs text-gray-500">Progressive Web App (PWA)</p>
        </div>

        {isIOS ? (
          /* iOS Safari Guide */
          <div className="bg-white/80 rounded-2xl p-4 border border-pink-200 space-y-3 text-xs text-[#4A4A4A]">
            <p className="font-semibold text-pink-700">Para instalar no iPhone / iPad:</p>
            <ol className="space-y-2 list-decimal list-inside text-gray-600">
              <li className="flex items-center gap-2">
                <span>1. Toque no botão de <strong>Compartilhar</strong></span>
                <Share className="w-3.5 h-3.5 text-blue-500 inline" />
              </li>
              <li className="flex items-center gap-2">
                <span>2. Role para baixo e selecione:</span>
              </li>
              <div className="pl-4 py-1 flex items-center gap-1.5 font-medium text-[#4A4A4A]">
                <PlusSquare className="w-4 h-4 text-[#E91E63]" />
                <span>"Adicionar à Tela de Início"</span>
              </div>
              <li>
                <span>3. Toque em <strong>Adicionar</strong> no canto superior direito.</span>
              </li>
            </ol>
          </div>
        ) : (
          /* Android / Chrome Guide */
          <div className="bg-white/80 rounded-2xl p-4 border border-pink-200 space-y-3 text-xs text-[#4A4A4A]">
            <p className="font-semibold text-pink-700">Como funciona o PWA no celular:</p>
            <ul className="space-y-1.5 text-gray-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                <span>Cria o ícone direto na tela inicial</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                <span>Abre em tela cheia idêntico a um APK nativo</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                <span>Funciona 100% offline sem gastar dados</span>
              </li>
            </ul>

            {onTryInstall && (
              <button
                onClick={async () => {
                  await onTryInstall();
                  onClose();
                }}
                className="w-full py-2.5 px-4 bg-[#E91E63] hover:bg-[#AD1457] text-white rounded-xl font-medium shadow-md transition-all mt-2 cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Instalar Agora</span>
              </button>
            )}

            {!onTryInstall && (
              <p className="text-[11px] text-gray-500 pt-1 text-center">
                Toque no menu do navegador (três pontinhos ⋮) e escolha <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.
              </p>
            )}
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-2 bg-pink-100 hover:bg-pink-200 text-pink-800 text-xs font-medium rounded-xl transition-colors cursor-pointer"
        >
          Entendi
        </button>
      </div>
    </div>
  );
};
