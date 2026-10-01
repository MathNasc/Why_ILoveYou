import React, { useState } from 'react';
import { X, Sparkles, RotateCcw, Heart, BookOpen, Smartphone, Download, Share, PlusSquare, CheckCircle2 } from 'lucide-react';
import { DEFAULT_SIGNATURE } from '../data/phrases';
import { usePWAInstall } from '../hooks/usePWAInstall';
import confetti from 'canvas-confetti';

interface PersonalizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  signature: string;
  onSaveSignature: (sig: string) => void;
  onResetToDefaults: () => void;
}

export const PersonalizeModal: React.FC<PersonalizeModalProps> = ({
  isOpen,
  onClose,
  signature,
  onSaveSignature,
  onResetToDefaults,
}) => {
  const [currentSig, setCurrentSig] = useState(signature);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      const installed = await install();
      if (installed) {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#E91E63', '#F48FB1', '#FFD54F'],
        });
      }
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSignature(currentSig);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleReset = () => {
    if (confirm('Deseja restaurar a assinatura original ("Com amor, Matheus ❤️")?')) {
      setCurrentSig(DEFAULT_SIGNATURE);
      onSaveSignature(DEFAULT_SIGNATURE);
      onResetToDefaults();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-gradient-to-b from-[#FFF5F8] to-[#FFE4E1] rounded-3xl shadow-2xl border border-pink-200/80 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-pink-100 bg-white/70">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#E91E63] fill-[#E91E63]" />
            <h3 className="font-semibold text-lg text-[#4A4A4A]">Personalizar Presente</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-500 hover:text-gray-800 hover:bg-pink-100/70 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Guide banner */}
          <div className="p-3.5 rounded-2xl bg-white/80 border border-pink-200 flex items-start gap-3 shadow-xs">
            <BookOpen className="w-5 h-5 text-[#E91E63] shrink-0 mt-0.5" />
            <div className="text-xs text-[#4A4A4A] space-y-1">
              <span className="font-semibold text-pink-700 block">Guia de Personalização</span>
              <p className="text-gray-600">
                Personalize o nome de quem está enviando a declaração de amor para o cartão gerado.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-pink-800 mb-1.5">
                Assinatura que aparece no cartão
              </label>
              <input
                type="text"
                value={currentSig}
                onChange={(e) => setCurrentSig(e.target.value)}
                placeholder="Ex: Com amor, Matheus ❤️"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-pink-300 focus:outline-none focus:ring-2 focus:ring-[#E91E63]/30 text-[#4A4A4A] font-medium"
              />
              <p className="text-[11px] text-pink-500/80 mt-1.5">
                Esta assinatura é impressa no rodapé da imagem do cartão compartilhável.
              </p>
            </div>

            {/* Quick suggestions */}
            <div className="space-y-1.5">
              <span className="text-xs text-gray-500 font-medium">Sugestões rápidas:</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Com amor, Matheus ❤️',
                  'Para sempre seu amor ❤️',
                  'Com todo meu carinho 🌹',
                  'Do amor da sua vida ✨',
                  'Te amo infinitamente 💖'
                ].map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setCurrentSig(s)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-white/80 border border-pink-200 text-pink-700 hover:bg-pink-100 transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {savedSuccess && (
              <div className="p-2.5 rounded-xl bg-green-50 text-green-700 text-xs border border-green-200 text-center font-medium">
                Personalização salva com sucesso! ❤️
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-2 text-xs text-gray-500 hover:text-gray-800 hover:bg-white rounded-xl transition-colors cursor-pointer"
                title="Restaurar padrão original"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Padrão</span>
              </button>

              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#E91E63] hover:bg-[#AD1457] text-white font-medium text-sm shadow-md shadow-pink-500/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Salvar Alterações</span>
              </button>
            </div>
          </form>

          {/* PWA Section Discreetly placed inside Personalize Present */}
          <div className="pt-2 border-t border-pink-200/80">
            <div className="bg-white/80 rounded-2xl p-4 border border-pink-200 shadow-xs space-y-2.5">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#E91E63]" />
                <h4 className="text-xs font-bold text-[#4A4A4A]">Instalar Aplicativo no Celular</h4>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                Adicione o aplicativo à tela inicial do seu celular (Android ou iPhone) para ter acesso direto em tela cheia e funcionamento 100% offline, como um aplicativo instalado.
              </p>

              {isInstalled ? (
                <div className="flex items-center gap-1.5 text-xs text-green-700 font-medium bg-green-50 px-3 py-1.5 rounded-xl border border-green-200">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Aplicativo já instalado no dispositivo!</span>
                </div>
              ) : (
                <div className="pt-1">
                  {isInstallable ? (
                    <button
                      type="button"
                      onClick={handleInstallClick}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-gradient-to-r from-pink-500 to-[#E91E63] hover:from-pink-600 hover:to-[#AD1457] text-white text-xs font-semibold rounded-xl shadow-xs active:scale-98 transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Instalar na Tela Inicial</span>
                    </button>
                  ) : isIOS ? (
                    <button
                      type="button"
                      onClick={() => setShowIOSGuide(!showIOSGuide)}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-pink-100 hover:bg-pink-200 text-pink-800 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                    >
                      <Share className="w-3.5 h-3.5" />
                      <span>Ver como instalar no iPhone (iOS)</span>
                    </button>
                  ) : (
                    <div className="text-[11px] text-gray-500 bg-pink-50/70 p-2.5 rounded-xl border border-pink-100">
                      💡 Para instalar: toque no menu ⋮ do navegador e selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.
                    </div>
                  )}

                  {/* iOS Safari step-by-step instructions if clicked */}
                  {showIOSGuide && (
                    <div className="mt-2.5 p-3 rounded-xl bg-pink-50/90 border border-pink-200 space-y-2 text-xs text-gray-700 animate-in fade-in">
                      <span className="font-semibold text-pink-800 block text-[11px]">Passo a passo no iPhone:</span>
                      <ol className="list-decimal list-inside space-y-1 text-[11px] text-gray-600">
                        <li>Toque no ícone de <strong>Compartilhar</strong> (quadrado com seta para cima) no Safari.</li>
                        <li className="flex items-center gap-1">
                          <span>Role e toque em <strong>"Adicionar à Tela de Início"</strong></span>
                          <PlusSquare className="w-3.5 h-3.5 text-[#E91E63] inline" />
                        </li>
                        <li>Toque em <strong>Adicionar</strong> no canto superior direito.</li>
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

