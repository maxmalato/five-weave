# Roteiro de teste em aparelhos reais (Etapa 5)

**Pronto quando** (roadmap): uma partida completa com uma TV (ou notebook em HDMI) e **4 ou mais celulares**, em aparelhos reais, sem erro visual relevante.

## 1. Onde o jogo roda durante o teste

Para a TV e os celulares abrirem o jogo, ele precisa estar num endereço que todos alcançam. Há duas formas:

### A. Na rede Wi-Fi da casa (sem publicar nada)

No computador (Node 24 e pnpm 12), na pasta do projeto:

```bash
pnpm install
pnpm serve:lan
```

O comando compila o site e liga o servidor local. Ele mostra algo como `Ready on http://192.168.0.10:8787`: esse é o endereço do jogo na rede. Se o sistema perguntar, permita conexões na rede privada (firewall).

- A TV, o tablet e os celulares precisam estar **no mesmo Wi-Fi** do computador.
- Na TV, abra o navegador e digite o endereço (ex.: `http://192.168.0.10:8787`). Escolha "Criar mesa nesta tela".
- Os celulares leem o QR da TV (ele já aponta para o endereço do computador).
- Limite: sem HTTPS, o navegador **não oferece instalar o PWA**. O jogo funciona igual. A instalação dá para testar no próprio computador (`localhost`) ou na forma B.
- O servidor fica ligado enquanto o comando estiver rodando. Para parar: `Ctrl + C`.

### B. Publicado na Cloudflare (com HTTPS)

Precisa da conta do dono do projeto na Cloudflare e de uma decisão sobre o endereço (subdomínio `workers.dev` ou domínio próprio). Não é feito sem aprovação. Com HTTPS, dá para testar também a instalação do PWA e o jogo fora da rede de casa.

## 2. Aparelhos

Anote para cada aparelho: marca, modelo, ano e navegador (com a versão, se a TV mostrar em Configurações → Sobre).

| Aparelho | Papel | Marca, modelo e ano | Navegador e versão |
| --- | --- | --- | --- |
| Smart TV | Mesa | | |
| Notebook em HDMI | Mesa (2ª partida) | | |
| Tablet | Mesa ou jogador | | |
| Celular 1 (Android) | Jogador (anfitrião) | | |
| Celular 2 | Jogador | | |
| Celular 3 | Jogador | | |
| Celular 4 | Jogador | | |

## 3. Roteiro

Marque cada item com ✅ (ok), ⚠️ (funciona com problema) ou ❌ (não funciona) e anote o que viu.

### Mesa (TV)

1. A tela inicial aparece e oferece "Criar mesa nesta tela".
2. O lobby mostra o **QR**, o **código de 6 caracteres** e o endereço curto, legíveis do sofá (cerca de 3 m).
3. O tapete ocupa a tela inteira, sem cortar nada nas bordas (algumas TVs cortam as bordas: "overscan").
4. Os textos da mesa são legíveis a 3 m: vez, linhas, última jogada, cesto e saco.
5. Cores: dá para distinguir Vermelho, Azul, Amarelo e Verde nas estampas, e o botão **Grafite** (triângulo escuro com anel creme) aparece bem sobre o ladrilho. Se alguém daltônico jogar, anote como foi.
6. Durante a partida, o QR some e o código fica no cabeçalho.
7. Recarregar a página da TV (ou desligar e ligar o navegador) volta para a **mesma sala**.

### Celulares

8. Ler o QR abre a tela de entrar com o código certo; o nome vem com um apelido sorteado.
9. Nome repetido (mesmo com maiúsculas diferentes) é recusado com aviso.
10. O anfitrião monta as linhas, põe e tira bots e começa a partida.
11. Na vez, escolher um retalho, a casa e confirmar; a TV mostra a jogada só depois da confirmação.
12. Agulha e Tesoura em 2 passos; troca de retalho sem casa.
13. Desligar o Wi-Fi de um celular por 30 s na vez dele: a TV avisa que o bot assumiu; ao religar, a pessoa volta no início da própria vez.
14. Fechar a aba do navegador da TV no meio da partida: os celulares avisam "A mesa saiu do ar"; ao reabrir, a TV volta à mesma sala.
15. Celular com "site para computador" ligado: a opção de criar a mesa **não** aparece.
16. Partida até o fim (vitória ou empate) e revanche.

### Notebook em HDMI e tablet

17. Repetir os itens 1 a 7 com o notebook ligado na TV e com o tablet como mesa. No tablet e no notebook, os botões de revanche da mesa funcionam com toque ou mouse.
18. Tablet como jogador (a tela de jogador é a mesma do celular).

## 4. Como mandar o resultado

Mande a tabela da seção 2 preenchida, os itens marcados e fotos da TV nos pontos com ⚠️ ou ❌. Se a TV mostrar tela vazia ou erro, anote o modelo e a versão do navegador: o app tem complementos para navegadores a partir do Chromium 63, e TVs mais antigas podem pedir mais ajustes.
