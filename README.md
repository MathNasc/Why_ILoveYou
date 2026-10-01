# O Porquê Eu Te Amo ❤️

Um aplicativo romântico e delicado desenvolvido como um presente digital especial. O aplicativo exibe frases aleatórias que completam a sentença "Eu te amo porque...", permitindo que você compartilhe esses sentimentos como belas imagens personalizadas em alta resolução (1080x1080).

Reescrito a partir do projeto original Android para uma aplicação moderna em **React + TypeScript + Vite + Tailwind CSS**.

## ✨ Funcionalidades

- **PWA Completo (Instalável no Celular)**: Funciona como um aplicativo nativo (APK) no Android e iOS, instalável diretamente pelo navegador para a tela de início com ícone próprio e inicialização em tela cheia (*standalone*).
- **100% Offline com Service Worker**: O cache inteligente do Workbox garante que todas as 111 frases, fontes e recursos funcionem perfeitamente mesmo sem conexão com a internet.
- **Metodologia Mobile-First**:
  - Gestos de toque intuitivos: deslize para a esquerda/direita para trocar de frase.
  - Toque duplo para favoritar instantaneamente com efeito visual de corações.
  - Feedback háptico (vibração nativa suave) nos botões e gestos.
  - Suporte total a *Safe Area Insets* (entalhes/Dynamic Island e barra de navegação).
  - Altura dinâmica em `100dvh` para evitar saltos de barra de endereço do navegador.
- **111 Frases Românticas**: Todas as 111 frases de amor pré-definidas do aplicativo original, sorteadas aleatoriamente a cada visita ou ao clicar no botão de atualização.
- **Gerador de Cartão em Alta Resolução**: Cria dinamicamente no Canvas um cartão quadrado 1080x1080 com tipografia caligráfica (*Dancing Script*), molduras decorativas, corações, estrelas e a assinatura personalizada ("*Com amor, Matheus ❤️*").
- **Compartilhamento Flexível**:
  - Web Share API nativa (compartilhamento direto em WhatsApp, Instagram, Telegram)
  - Download da imagem PNG do cartão (`frase_amor.png`)
  - Cópia da imagem diretamente para a área de transferência (Clipboard)
  - Cópia do texto da frase com um clique
- **Biblioteca de Frases**: Visualização das 111 frases com busca em tempo real, sistema de favoritos e possibilidade de adicionar novas frases personalizadas.
- **Personalização de Assinatura**: Edite a assinatura que aparece nos cartões para qualquer nome ou declaração carinhosa.
- **Design Fiel e Acolhedor**: Gradiente suave em tons de rosa (#FFF0F5 a #FFE4E1), elementos decorativos (corações, estrelas douradas, flores) e botões flutuantes (FABs).
- **Atalhos**: Pressione `Espaço` ou a seta para a direita para sortear uma nova frase instantaneamente.

## 🚀 Tecnologias

- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Bundler**: [Vite](https://vitejs.dev/)
- **Estilização**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Ícones**: [Lucide React](https://lucide.dev/) + SVGs fiéis aos drawables do Android
- **Renderização Gráfica**: HTML5 Canvas API (geração de cartões 1080x1080)
- **Efeitos**: Canvas Confetti

## 🛠️ Como Executar

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Gerar build de produção
npm run build
```

## 📱 Configuração PWABuilder / TWA (Remover Barra de URL no APK)

A pasta `public/.well-known/` já está devidamente estruturada para a validação do **Digital Asset Links** no Android:

1. **Arquivo**: `public/.well-known/assetlinks.json` (disponível automaticamente em `https://seusite.com/.well-known/assetlinks.json`).
2. Quando gerar o pacote Android APK/AAB no [PWABuilder](https://www.pwabuilder.com/) ou Google Play Console, copie o **SHA-256 fingerprint** do certificado de assinatura da sua aplicação.
3. Substitua o placeholder `"INSIRA_AQUI_O_SHA256_CERT_FINGERPRINT_GERADO_PELO_PWABUILDER"` dentro de `public/.well-known/assetlinks.json` pelo seu hash SHA-256.
4. Isso valida a associação do domínio com o aplicativo no Android, **removendo 100% a barra de endereço do navegador (CCT)** ao abrir o APK gerado!

---
Desenvolvido com ❤️ para celebrar o amor.
