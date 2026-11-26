import React, { useEffect, useState } from 'react';
import { generatePhraseCardBlob } from '../utils/cardGenerator';
import { Download, Share2, Copy, Check, X, Sparkles, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ShareModalProps {
  phrase: string;
  signature: string;
  allowEditing: boolean;
  isOpen: boolean;
  onClose: () => void;
  onUpdateSignature: (newSig: string) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  phrase,
  signature,
  allowEditing,
  isOpen,
  onClose,
  onUpdateSignature,
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [editingSig, setEditingSig] = useState(signature);

  useEffect(() => {
    setEditingSig(signature);
  }, [signature]);

  useEffect(() => {
    if (!isOpen) {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
        setImageUrl(null);
      }
      return;
    }

    let active = true;
    setIsGenerating(true);

    generatePhraseCardBlob({ phrase, signature: editingSig })
      .then((blob) => {
        if (!active) return;
        setImageBlob(blob);
        const url = URL.createObjectURL(blob);
        setImageUrl(url);
      })
      .catch((err) => {
        console.error('Error generating card image:', err);
      })
      .finally(() => {
        if (active) setIsGenerating(false);
      });

    return () => {
      active = false;
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [isOpen, phrase, editingSig]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = 'frase_amor.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#E91E63', '#F48FB1', '#FFD54F']
    });
  };

  const handleNativeShare = async () => {
    if (!imageBlob) return;
    const file = new File([imageBlob], 'frase_amor.png', { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'O Porquê Eu Te Amo ❤️',
          text: `"${phrase}" - ${editingSig}`,
          files: [file],
        });
        return;
      } catch (e) {
        // User cancelled or share failed, fallback below
        console.warn('Native file share failed:', e);
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'O Porquê Eu Te Amo ❤️',
          text: `"${phrase}"\n\n${editingSig}`,
          url: window.location.href,
        });
        return;
      } catch (e) {
        console.warn('Native text share failed:', e);
      }
    }

    // Fallback: download
    handleDownload();
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(`"${phrase}"\n\n${editingSig}`);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch (e) {
      console.error('Failed to copy text:', e);
    }
  };

  const handleCopyImage = async () => {
    if (!imageBlob) return;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': imageBlob }),
        ]);
        setCopiedImage(true);
        setTimeout(() => setCopiedImage(false), 2000);
      } else {
        handleCopyText();
      }
    } catch (e) {
      console.warn('Failed to copy image to clipboard:', e);
      handleCopyText();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-[#FFF5F8] to-[#FFE4E1] rounded-3xl shadow-2xl border border-pink-200/80 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-pink-100 bg-white/60">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#E91E63] fill-[#E91E63]" />
            <h3 className="font-semibold text-lg text-[#4A4A4A]">Compartilhar com Amor</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-500 hover:text-gray-800 hover:bg-pink-100/70 transition-colors"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Card Preview */}
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-md border-2 border-pink-200/60 bg-white flex items-center justify-center">
            {isGenerating || !imageUrl ? (
              <div className="flex flex-col items-center gap-3 text-pink-600">
                <Sparkles className="w-8 h-8 animate-spin text-[#E91E63]" />
                <span className="text-sm font-medium">Gerando cartão romântico...</span>
              </div>
            ) : (
              <img
                src={imageUrl}
                alt="Cartão Romântico"
                className="w-full h-full object-contain select-none"
              />
            )}
          </div>

          {/* Signature customizer (only when editing is enabled) */}
          {allowEditing && (
            <div className="bg-white/70 rounded-xl p-3 border border-pink-100 shadow-xs space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-pink-700">
                Assinatura do Cartão
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingSig}
                  onChange={(e) => {
                    setEditingSig(e.target.value);
                    onUpdateSignature(e.target.value);
                  }}
                  placeholder="Ex: Com amor, Matheus ❤️"
                  className="flex-1 px-3 py-1.5 text-sm rounded-lg bg-white border border-pink-200 focus:outline-none focus:ring-2 focus:ring-[#E91E63]/30 text-[#4A4A4A]"
                />
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={handleNativeShare}
              disabled={isGenerating || !imageBlob}
              className="col-span-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#E91E63] hover:bg-[#AD1457] text-white font-medium shadow-md shadow-pink-500/25 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              <Share2 className="w-5 h-5" />
              <span>Compartilhar Imagem</span>
            </button>

            <button
              onClick={handleDownload}
              disabled={isGenerating || !imageUrl}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white hover:bg-pink-50 border border-pink-300 text-[#4A4A4A] font-medium text-sm shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#E91E63]" />
              <span>Baixar Imagem</span>
            </button>

            <button
              onClick={handleCopyImage}
              disabled={isGenerating || !imageBlob}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white hover:bg-pink-50 border border-pink-300 text-[#4A4A4A] font-medium text-sm shadow-xs transition-colors cursor-pointer"
            >
              {copiedImage ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-green-700">Copiada!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#E91E63]" />
                  <span>Copiar Imagem</span>
                </>
              )}
            </button>
          </div>

          <div className="text-center">
            <button
              onClick={handleCopyText}
              className="text-xs text-pink-700/80 hover:text-pink-900 underline transition-colors"
            >
              {copiedText ? 'Texto copiado com sucesso! ✓' : 'Ou clique aqui para copiar apenas o texto da frase'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
