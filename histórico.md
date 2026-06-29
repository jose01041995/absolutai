# Histórico do Projeto AbsolutAI5

## Contexto geral

O projeto `AbsolutAI5` é um website premium para a AbsolutAI, focado em serviços de digitalização com IA. A homepage foi pensada como uma experiência imersiva com scroll, galeria visual e 6 serviços principais. As restantes páginas são páginas tradicionais: `services.html`, `packages.html`, `roi.html`, `about.html`, `contact.html`, `faq.html`, `privacy.html` e `terms.html`.

O projeto não usa build tools. É HTML, CSS e JavaScript vanilla, com bibliotecas via CDN:

- Three.js para a galeria WebGL.
- GSAP/ScrollTrigger quando disponível.
- Font Awesome para ícones.
- Google Fonts.
- Web Audio API para som ambiente.

## Ficheiros principais

- `index.html`: homepage com galeria scroll-driven.
- `styles.css`: design system, páginas internas, light/dark mode e estilos da galeria.
- `script.js`: navbar, mobile menu, reveal animations, FAQ, ROI calculator, contact form e theme toggle.
- `gallery.js`: motor Three.js/WebGL da galeria.
- `scroll-engine.js`: sincronização da galeria com scroll, com fallback nativo se GSAP não carregar.
- `audio-engine.js`: som ambiente procedural.
- `dom-gallery.js`: fallback visual e funcional da homepage sem depender de WebGL/GSAP.
- `codex_absolutai5.md`: documentação técnica original da arquitetura.

## Estado atual da homepage

A homepage tem:

- Hero com texto "Digitalize Your Business / Boost Your Productivity".
- Scroll progress lateral.
- 6 slides/serviços.
- Conteúdo dos slides centrado, não lateral.
- Cartões translúcidos com título, descrição, features em chips e CTA.
- Cena visual CSS animada por trás.
- WebGL continua disponível, mas em modo claro o canvas WebGL escuro é ocultado e a cena CSS clara é usada.
- `dom-gallery.js` garante que os slides funcionam mesmo se Three.js ou GSAP falharem.
- A distância de scroll foi reduzida de `7000vh` para `2600vh`, porque antes era preciso fazer scroll demais para mudar de slide.

## Light/Dark mode

Todas as páginas têm botão de tema. A homepage também tem agora o botão de dark/light no header desktop e no menu mobile.

Notas importantes:

- Antes a homepage forçava sempre dark mode. Isso foi removido.
- `script.js` agora aplica o tema também na homepage.
- Em modo claro, a homepage fica clara de verdade.
- Para proteger a experiência visual, em light mode a homepage usa a cena CSS clara em vez do canvas WebGL escuro.

## Services page

A página `services.html` chegou a ser modernizada com:

- Hero com métricas.
- Jumpbar sticky.
- Cards em grelha moderna.

Mas o design não agradou e foi revertido para a versão anterior. Estado atual:

- `services.html` voltou ao layout antigo.
- Foram removidos restos como `services-page`, `service-jumpbar` e `services-hero-*`.
- Os cartões de serviço são novamente grandes, verticais, em coluna, com header, features, benefits e footer "Ideal For".

## Páginas adicionadas

Foram criadas:

- `faq.html`
- `privacy.html`
- `terms.html`

Os footers passaram a apontar para estas páginas em vez de `#`.

## Packages page

`packages.html` foi ajustada para refletir melhor os serviços reais da AbsolutAI, com pacotes como:

- AI Opportunity Audit
- Lead Qualification Engine
- Document Automation
- Knowledge Hub Assistant
- Customer Support AI
- Custom Digitalization Build

Também os add-ons foram adaptados para workflow documentation, launch training e first-month optimization.

## Contact page

O formulário em `contact.html` foi atualizado para listar os serviços reais:

- Sales Automation & Lead Qualification
- Intelligent Data Extraction
- Internal Knowledge Assistants
- B2B/B2C Customer Support
- Auto Catalogue & SEO
- Multilingual B2B Communication
- AI Opportunity Audit
- Custom Digitalization Build

## ROI page

O ROI calculator foi mudado de USD para EUR:

- Labels em euros.
- Valores iniciais em euros.
- `script.js` usa `Intl.NumberFormat('en-IE', { currency: 'EUR' })`.

## Contactos e consistência

Foi uniformizado o telefone:

- `+61 481 370 724`
- `tel:+61481370724`

O ano no footer foi atualizado para 2026.

## Validações feitas

Foram feitos vários checks:

- `node --check` em `script.js`, `scroll-engine.js`, `audio-engine.js`, `gallery.js` e `dom-gallery.js`.
- Confirmação via `curl -I` de páginas em `localhost:8081`.
- Screenshots com Chrome headless para validar homepage, scroll, light mode e mobile.

O servidor usado durante o desenvolvimento foi:

```text
http://127.0.0.1:8081/index.html
```

## Decisões importantes de UX/UI

- A homepage deve ser imersiva e dinâmica, mas não deve obrigar o utilizador a fazer scroll excessivo.
- Os slides da homepage devem aparecer ao centro, não encostados ao lado.
- O header deve ser consistente entre homepage e páginas internas.
- O modo claro deve funcionar também na homepage.
- A Services page foi revertida porque o design moderno testado não agradou.

## Cuidados para trabalho futuro

- Não remover `dom-gallery.js`: ele é importante para garantir que a homepage funciona mesmo sem WebGL/GSAP.
- Se mexer na homepage, testar em dark e light mode.
- Se alterar o scroll da homepage, ajustar `.scroll-spacer` em `styles.css`.
- Se mudar a galeria WebGL, lembrar que em light mode o canvas pode estar oculto por CSS.
- Se modernizar novamente a Services page, preservar primeiro uma cópia ou fazer mudanças graduais.
- Evitar depender apenas de CDNs para comportamento crítico.

## Último estado pretendido pelo utilizador

- Homepage com conteúdo centrado e mais agradável.
- Menos scroll entre slides.
- Header consistente em todas as páginas.
- Homepage com botão dark/light.
- Light mode da homepage realmente claro.
- Services page revertida ao design anterior.

