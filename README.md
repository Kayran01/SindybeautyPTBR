# Sindy Soares Studio Beauty — landing page

Página estática (HTML + CSS + JS puros). Sem banco de dados, sem backend, sem build.
Todo o agendamento é direcionado ao WhatsApp.

## Como abrir
- **Direto:** dê dois cliques em `index.html`.
- **XAMPP:** copie a pasta para `C:\xampp\htdocs\sindy` e abra `http://localhost/sindy/`.
- **VS Code:** extensão *Live Server* → botão direito em `index.html` → *Open with Live Server*.

## Onde editar
| O quê | Onde |
|---|---|
| Número de WhatsApp, Instagram, link do Maps, mensagens pré-configuradas | bloco `SITE` no topo de `js/main.js` |
| Textos, preços e descrições dos procedimentos | `index.html` (cada `<article class="card">`; destaques em `.feat__slide`) |
| Depoimentos reais | `index.html`, seção `#experiencia` (há um bloco comentado para copiar) |
| Cores, tipografia, espaçamentos | `:root` no topo de `css/style.css` |
| Fotos | `assets/img/` (mantenha os mesmos nomes ou ajuste o `src` no HTML) |

Os `href` do HTML já trazem o link do WhatsApp como reserva (sem JS); o `main.js` os regenera a partir do bloco `SITE`.
Se trocar o número, altere também `5577988026036` no `index.html` (busca e substituição).

## Antes de publicar
1. Trocar `SEU-DOMINIO.com` em `index.html` (canonical, `og:url`, `og:image` e JSON-LD).
2. Substituir/adicionar depoimentos reais (com autorização das clientes) e confirmar a autorização de uso das fotos de resultados.
3. Tema: `<html data-theme="light">` trava a paleta clara da marca. Remova o atributo para permitir o tema escuro automático.

## Hospedagem
Qualquer hospedagem estática serve (Netlify, Vercel, Cloudflare Pages, GitHub Pages, cPanel). Basta enviar a pasta.

## Notas técnicas
- Animações: só `transform`/`opacity` (e `clip-path` nas cenas fixas); respeitam `prefers-reduced-motion` (layout estático, sem sticky).
- Fontes hospedadas localmente (Cormorant Garamond, Jost, Pinyon Script — licença OFL).
- Imagens em WebP com `loading="lazy"`; o hero é pré-carregado.
