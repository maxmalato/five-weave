# Checklist de acessibilidade (Etapa 6)

Data: 02/12/2026. Regras, seção 12. ✅ = cumprido e verificado por teste automático (o nome do teste está na coluna "Como"); 👀 = verificado à mão; ⏳ = depende de aparelho real (`docs/device-test.md`).

| Item | Situação | Como |
| --- | --- | --- |
| Nada depende só de cor: botão com cor, formato e furinhos; estampa com símbolo e cor; retalho sem casa com borda tracejada, opacidade e texto; costura com fio e contorno; última jogada com contorno e texto | ✅ | Peças em `apps/web/src/lib/pieces/`; textos "Sem casa livre", "última jogada" nos rótulos; `docs/color-report.md` |
| Daltonismo (protanopia, deuteranopia, tritanopia) | ✅ | `docs/color-report.md`: nenhum par de cores abaixo de 10 (CIEDE2000) |
| Contraste de texto de pelo menos 4,5:1 | ✅ | axe-core em todas as telas (E2E `sandbox`, `online`, `smoke`) |
| Contraste das peças de pelo menos 3:1 | ✅ | `docs/color-report.md` (o Grafite pelo anel creme) |
| Alvos de toque de pelo menos 44 × 44 px | ✅ | E2E "todo alvo de toque tem pelo menos 44 × 44 px" (entrar, lobby, minha vez, Agulha) |
| Foco visível por teclado | ✅ | Estilo global `:focus-visible`; E2E "dá para jogar só com o teclado" confere o contorno |
| Jogar só com teclado | ✅ | E2E "dá para jogar só com o teclado (Tab e Enter)" |
| Foco não se perde ao mudar de tela no celular | ✅ | O título da tela nova recebe o foco; E2E confere |
| Rótulos por casa ("Casa H3, livre") | ✅ | `RugBoard` (`aria-label` por casa); axe-core |
| Vez e jogadas anunciadas (`aria-live`) | ✅ | Celular: anúncio da vez; avisos (`ToastStack`) com `role="status"` |
| Uma região principal (`main`) e títulos por tela | ✅ | axe-core (regras de landmark e heading) |
| `prefers-reduced-motion` respeitado | ✅ | Regra global no `app.css`; E2E "com 'reduzir movimento' ligado, nada se move" |
| Sem informação passada só por som | ✅ | Todo som da mesa repete algo que já aparece na tela (jogada, costura, fim); botão para desligar o som |
| Texto da mesa legível a 3 m (pelo menos 18 px na base 1280 × 720) | ✅ | E2E "mesa legível a 3 m" |
| Idioma da página (`lang`) e PT-BR/EN | ✅ | E2E `smoke` ("troca o idioma da página") |
| Leitura fácil para 8 anos (frases curtas, sem jargão) | 👀 | Textos revisados em 02/12/2026; "desconectou" e "embaralhado de volta" trocados por palavras simples |
| Nome do jogador: aviso para não usar o nome completo | ✅ | Texto da tela de entrar |
| Teste com leitor de tela (TalkBack e VoiceOver) | ⏳ | Fazer no teste em aparelhos reais |
| Legibilidade e cores em TV real, de longe | ⏳ | `docs/device-test.md`, itens 2 a 5 |
