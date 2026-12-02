# Marca

O logo mostra **cinco botões Ameixa em diagonal ligados por um fio mostarda**, sobre o ladrilho escuro com pesponto: é a própria costura de 5 botões. Usa só o símbolo, **sem o nome escrito**: o nome "Trama de Cinco" (definitivo desde 02/12/2026) aparece ao lado, como texto (`appName`), na fonte Fredoka.

| Arquivo | Uso |
| --- | --- |
| `logo.svg` | Logo principal (símbolo sobre o ladrilho). Fonte da verdade. |
| `logo-mark.svg` | Só os botões e o fio, sem fundo. Para fundos escuros. |
| `logo-maskable.svg` | Versão com fundo cheio e margem de segurança, para ícone "maskable" do PWA. |
| `logo-512.png`, `logo-192.png` | Ícones do PWA (tamanhos exigidos pelo manifesto). |
| `logo-maskable-512.png` | Ícone maskable do PWA. |
| `favicon.svg`, `favicon-32.png` | Favicon simplificado (3 botões grandes, sem furinhos e sem pesponto), legível em abas de 16 a 32 px (Etapa 6). |

Cores (tokens da spec, seção 10.1): fundo `#1E2A33`, pesponto `#4E6578`, botão Ameixa `#A78BFA`, anel `#F4EBDD`, fio `#E8B04A`.

## Onde usar no código

- Origem: esta pasta (`docs/brand/`). Ao começar a interface (Etapa 3), copie os arquivos para `apps/web/public/` (ícones do PWA e o favicon simplificado `favicon.svg`/`favicon-32.png`) e use o `logo-mark.svg` como componente nos cabeçalhos.
- Os mockups (`docs/mockups/source/`) já usam este logo em SVG inline.

## Pendências

- ~~Teste em tamanho de aba (16 a 32 px)~~ **Feito (Etapa 6):** com o logo completo, os furinhos somem; o app usa o `favicon.svg` simplificado.
- ~~Versão para fundo claro~~ **Conferido (Etapa 6):** o ladrilho escuro do ícone se destaca em abas claras e escuras.
