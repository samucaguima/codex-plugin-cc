# 🦖 Família Dinossauro — Hora do Jantar

Um jogo básico de navegador (HTML5 Canvas) tematizado na clássica série
**Família Dinossauro** (os Sinclair). Sem dependências — abra e jogue.

## Como jogar

Abra o arquivo `index.html` em qualquer navegador moderno:

```bash
# direto no navegador
open game/index.html          # macOS
xdg-open game/index.html      # Linux

# ou via servidor local
npx serve game
```

## Objetivo

Você controla o **Baby Sinclair** 🦕. A Fran está cozinhando e a comida
cai do céu:

- Pegue a comida 🍗 🥩 🍰 🍔 🍖 🥚 para ganhar **pontos**.
- Desvie das **frigideiras** 🍳 — "Não é a mamãe!"
- Deixar comida cair no chão também custa uma **vida**.
- Você tem **3 vidas**. O jogo fica mais rápido conforme sua pontuação sobe.

## Controles

- **Setas ⬅️ ➡️** do teclado, ou
- **Mouse / toque** — o Baby segue o ponteiro.

## Recurso extra

O **recorde** é salvo localmente no navegador (`localStorage`).

## Arquivos

| Arquivo      | Descrição                          |
| ------------ | ---------------------------------- |
| `index.html` | Estrutura da página e da interface |
| `style.css`  | Estilo visual com tema selva       |
| `game.js`    | Lógica do jogo (Canvas 2D)         |
