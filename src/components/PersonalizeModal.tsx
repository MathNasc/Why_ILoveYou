import React, { useState, useEffect } from 'react';
import { X, Sparkles, RotateCcw, Heart, BookOpen, Smartphone, Download, Share, PlusSquare, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { DEFAULT_SIGNATURE } from '../data/phrases';
import { usePWAInstall } from '../hooks/usePWAInstall';
import confetti from 'canvas-confetti';

interface PersonalizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  signature: string;
  allowEditing: boolean;
  onToggleAllowEditing: (enabled: boolean) => void;
  onSaveSignature: (sig: string) => void;
  onResetToDefaults: () => void;
}

export const PersonalizeModal: React.FC<PersonalizeModalProps> = ({
  isOpen,
  onClose,
  signature,
  allowEditing,
  onToggleAllowEditing,
  onSaveSignature,
  onResetToDefaults,
}) => {
  const [currentSig, setCurrentSig] = useState(signature);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    setCurrentSig(signature);
    setConfirmingReset(false);
  }, [signature, isOpen]);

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
    if (!allowEditing) return;
    onSaveSignature(currentSig);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleReset = () => {
    if (!allowEditing) return;
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    setCurrentSig(DEFAULT_SIGNATURE);
    onSaveSignature(DEFAULT_SIGNATURE);
    onResetToDefaults();
    setConfirmingReset(false);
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
          {/* Edit Permission Toggle Switch */}
          <div className="p-4 rounded-2xl bg-white/90 border border-pink-200 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  allowEditing ? 'bg-pink-100 text-[#E91E63]' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {allowEditing ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </div>
              <div className="text-xs text-[#4A4A4A] space-y-0.5">
                <span className="font-bold text-pink-800 block">Permitir edições</span>
                <p className="text-[11px] text-gray-600 leading-snug">
                  {allowEditing
                    ? 'Edição da assinatura do cartão e adição de novas mensagens ativadas.'
                    : 'Edição desativada. A assinatura e a lista de mensagens estão bloqueadas.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={allowEditing}
              aria-label="Permitir edições da assinatura e novas mensagens"
              onClick={() => {
                onToggleAllowEditing(!allowEditing);
                setConfirmingReset(false);
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#E91E63]/40 cursor-pointer ${
                allowEditing ? 'bg-[#E91E63]' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  allowEditing ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {allowEditing ? (
            <>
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
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs rounded-xl transition-colors cursor-pointer ${
                      confirmingReset
                        ? 'bg-red-50 text-red-700 border border-red-200 font-semibold'
                        : 'text-gray-500 hover:text-gray-800 hover:bg-white'
                    }`}
                    title="Restaurar padrão original"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{confirmingReset ? 'Confirmar?' : 'Restaurar Padrão'}</span>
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
            </>
          ) : (
            <div className="p-4 rounded-2xl bg-white/60 border border-pink-200/70 space-y-2 text-center">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-pink-700/80">
                Assinatura atual do cartão
              </span>
              <p className="font-dancing text-lg text-[#E91E63] font-semibold">{signature}</p>
              <p className="text-[11px] text-gray-500">
                Ative a opção <strong>Permitir edições</strong> acima caso queira alterar a assinatura ou adicionar novas mensagens.
              </p>
            </div>
          )}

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

