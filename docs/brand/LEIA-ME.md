# Marca (logo provisório)

O logo mostra **cinco botões Ameixa em diagonal ligados por um fio mostarda**, sobre o ladrilho escuro com pesponto: é a própria costura de 5 botões. Usa só o símbolo, **sem o nome escrito**, porque o nome "Trama de Cinco" é provisório e depende de consulta ao INPI. O nome aparece ao lado, como texto (`appName`), na fonte Fredoka.

| Arquivo | Uso |
| --- | --- |
| `logo.svg` | Logo principal (símbolo sobre o ladrilho). Fonte da verdade. |
| `logo-mark.svg` | Só os botões e o fio, sem fundo. Para fundos escuros. |
| `logo-maskable.svg` | Versão com fundo cheio e margem de segurança, para ícone "maskable" do PWA. |
| `logo-512.png`, `logo-192.png` | Ícones do PWA (tamanhos exigidos pelo manifesto). |
| `logo-maskable-512.png` | Ícone maskable do PWA. |

Cores (tokens da spec, seção 10.1): fundo `#1E2A33`, pesponto `#4E6578`, botão Ameixa `#A78BFA`, anel `#F4EBDD`, fio `#E8B04A`.

## Onde usar no código

- Origem: esta pasta (`docs/brand/`). Ao começar a interface (Etapa 3), copie os arquivos para `apps/web/public/` (ícones do PWA e `favicon.svg`, que pode ser o `logo.svg`) e use o `logo-mark.svg` como componente nos cabeçalhos.
- Os mockups (`docs/mockups/source/`) já usam este logo em SVG inline.

## Pendências (Etapa 6)

- Teste em tamanho de aba do navegador (16 a 32 px): os furinhos somem e os botões ficam pequenos. Se não ficar bom, criar um `favicon.svg` simplificado (3 botões, sem furinhos).
- Versão para fundo claro (o ladrilho escuro já funciona sobre fundo claro, mas confirmar).
- O logo é provisório, junto com o nome. Se o nome mudar, o símbolo pode continuar.
