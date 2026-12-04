# Prisma

**Repositório:** [pedromagnobr/prisma](https://github.com/pedromagnobr/prisma)

Elementos nativamente integrados.

**Versão:** 1.1.0 · **Autor:** [pedromagnobr](https://pedromx.com) · **Obsidian:** 1.7.2 ou posterior, desktop e celular.

Reúne Pesquisa nativa, Relógio Transparente e Boas-vindas, com copiador de seções e posicionamento simples de notas. Mantém os nomes dos blocos e dos comandos, as cores e fontes do tema. Não cria aba de configurações; os controles ficam na barra lateral.

## Installation / Instalação

1. Baixe `main.js`, `manifest.json` e `styles.css` nos anexos da release **Prisma 1.1.0**. Não use os arquivos automáticos “Source code” para instalar.
2. Crie a pasta `.obsidian/plugins/prisma/` dentro do cofre e coloque os três arquivos nela.
3. No Obsidian, abra **Configurações → Plugins não oficiais** e ative **Prisma**.
4. Para atualizar uma instalação existente, substitua os três arquivos e desative e reative o plugin.

Copie a pasta `prisma` para `.obsidian/plugins/` do cofre. Desative os plugins independentes **Pesquisa nativa**, **Relógio Transparente** e **Boas-vindas** e ative **Prisma**. Os blocos das notas continuam com os mesmos nomes. Não mantenha as versões independentes ativas junto com Prisma, pois elas registram os mesmos blocos.

O copiador integrado funciona sem **Copiar Seção** ou **Copy Section**. Se um deles estiver ativo, seus botões e preferências prevalecem; o Prisma não o desativa nem duplica seus controles. O posicionamento integrado é opcional: deixe em **Posicionamento desligado** quando preferir a Coordenada Inteligente ou outro plugin de cursor.

Se o cofre usa outra pasta de configuração, instale em sua pasta `plugins`. O comando de inserir a pesquisa ajusta automaticamente o caminho do README para essa instalação. Para atualizar, substitua os arquivos e desative e reative Prisma.

## Usage / Como usar

Abra uma nota em edição, use um dos comandos abaixo pela paleta de comandos ou pelos botões da barra lateral e deixe o cursor fora do bloco para vê-lo renderizado. A pesquisa funciona na própria nota; o relógio e as boas-vindas usam a configuração escrita em seus respectivos blocos. Os exemplos completos estão logo abaixo e nos arquivos `Exemplo*.md`.

Os três comandos e botões de inserção mantêm os nomes:

- **Inserir a pesquisa nativa** — lupa.
- **Inserir o relógio transparente** — relógio.
- **Inserir boas-vindas** — edição.

## Copiador

O botão do copiador alterna entre **Exibindo copiadores** e **Ocultando copiadores**. O padrão é Exibindo copiadores, com ícone de copiar; quando oculto, usa #. O botão não recebe cor de destaque. Quando habilitado, o botão de cópia aparece suavemente somente ao passar o mouse sobre o título da nota ou um título de nível 1 a 6, em leitura, edição e visualização ao vivo. Funciona também nos resultados e no editor nativo da pesquisa. As descrições ficam somente nos controles da barra lateral.

As preferências integradas são fixas: copia o conteúdo direto da seção, sem incluir seu título e encerrando antes da próxima subseção; remove comentários; preserva links, propriedades, linhas vazias e etiquetas. No título da nota, copia a nota inteira, incluindo suas seções, com as mesmas regras de limpeza.

Quando Copy Section ou Copiar Seção está ativo, respeita a exibição e a cópia daquele plugin. O controle do copiador integrado não modifica as configurações externas.

## Posicionamento simples

O botão usa o ícone **Número** das propriedades (01/10) em todos os estados. Fica sem destaque quando desligado e recebe a cor de destaque nas outras opções. Alterna nesta ordem:

1. **Posicionamento desligado**: não altera o cursor nem a rolagem.
2. **Posicionamento ao fim da nota**.
3. **Posicionamento no primeiro título nível 1**.
4. **Posicionamento no último título nível 1**.

A escolha fica salva no cofre. Ao clicar no controle, o modo selecionado é aplicado à nota atual; depois atua ao entrar em outra nota ou reabrir o aplicativo. Em leitura, posiciona a visualização; em edição, posiciona o cursor. Se não houver título de nível 1, os dois últimos modos não deslocam a nota.

Na abertura comum, o foco habilitado da Pesquisa nativa tem prioridade. Destinos explícitos, como títulos, blocos e coordenadas, são preservados. Para usar outro plugin de posicionamento, mantenha **Posicionamento desligado**.

### Pesquisa nativa

````markdown
```pesquisa-nativa
perfil: nenhum
foco-escrita: verdadeiro
foco-leitura: falso
texto: Pesquisar na nota
elementos: todos
pagina-inicial: [Índice](https://p.pedromx.com/indice/)
favorito: [[.obsidian/plugins/prisma/README.md]]
site: [pedromx.com](https://pedromx.com)
```
````

Pesquisa e edição nativa nos resultados, foco por modo e botões de navegação. Veja [Pesquisa nativa](README-pesquisa-nativa.md).

### Relógio Transparente

````markdown
```relogio-transparente
perfil: nenhum
ajuste: 0ms
formato: 24h
fuso: UTC-03:00
```
````

Hora e data em português com fundo transparente. Veja [Relógio Transparente](README-relogio-transparente.md).

### Boas-vindas

````markdown
```boas-vindas
perfil: nenhum
frase: ***Boas-vindas***
icone: cafe
esquerda: nenhum
direita: nenhum
recuo: 1
```
````

Frase formatada, links sem expansão, imagens PNG, ícones e recuo de 0 a 3. Ícone vazio ou omitido significa `nenhum`. Frase vazia, omitida ou `nenhum` não mostra texto nem reserva uma linha. Somente ícone e somente frase têm a mesma altura de base. Veja [Boas-vindas](README-boas-vindas.md).

## Um padrão de perfil para os três elementos

O comportamento é o mesmo da Pesquisa nativa:

| Valor de `perfil` | Comportamento |
| --- | --- |
| `nenhum`, vazio ou omitido | Usa somente os valores locais. |
| `principal` | Identifica o próprio bloco como modelo com esse nome. |
| `[[Sumário]].perfil.principal` | Usa o modelo desse nome na nota indicada. |
| `[[Sumário]].linha.13` | Usa o bloco que começa na linha 13 da nota indicada. |

A linha é contada a partir de 1, incluindo propriedades e linhas vazias, e deve apontar para a abertura do bloco. Uma referência válida herda a configuração inteira do modelo, sem misturar valores locais. Links e imagens herdados são resolvidos a partir da nota do modelo. A pesquisa continua limitada à nota que contém a caixa.

Cada tipo procura somente modelos do mesmo tipo. Uma nota pode conter um modelo `principal` de cada elemento. Nomes de perfil diferenciam maiúsculas de minúsculas; use `_` no lugar de espaços. Um nome sozinho não procura um modelo pelo cofre.

Referências inexistentes, incoerentes, em ciclo ou apontando para configurações inválidas usam silenciosamente a configuração local. Os campos não podem se repetir. Não existem parâmetros alternativos de perfil nem mensagens de sincronização.

Os erros de sintaxe têm apenas o prefixo **Prisma:**, sem repetir o nome do componente.

## Exemplos e aparência

Para incorporar a primeira Pesquisa nativa de outra nota, use `!((Sumário))`. Ela pesquisa no conteúdo da nota de origem e exibe obrigatoriamente **Pesquisando em Sumário**. Para abrir essa nota na primeira pesquisa e já digitar, use `((Sumário))`.

Use `!((Sumário#principal))` para incorporar a primeira caixa com o perfil `principal`, ou `((Sumário#principal))` para abri-la com foco na escrita. Ao digitar a referência, o menu nativo sugere notas; depois de `#`, sugere apenas os perfis das caixas de pesquisa daquela nota, identificados como **Perfil**. Funciona também no editor nativo dos resultados. As incorporações aparecem em leitura, visualização ao vivo e prévias dos resultados.

O espaçamento dos resultados é o mesmo na pesquisa da própria nota e na pesquisa citada, inclusive em prévias e na visualização ao vivo.

Os focos automáticos por `foco-escrita` e `foco-leitura` atuam somente ao entrar na nota ou reabrir o aplicativo, conforme o modo daquela entrada. Alternar leitura e edição, abrir ou fechar menus e usar os painéis laterais não dispara o foco novamente. Acessos direcionados a títulos, blocos, coordenadas ou por `((Nota))` preservam seu destino.

Os quatro arquivos `Exemplo*.md` desta pasta podem ser copiados para uma pasta visível do cofre. A pasta de plugins não aparece como uma pasta normal de notas.

No desktop, as setas dos filtros avançam um ícone por clique quando o menu ocupa menos de um terço da largura disponível da tela. Nas larguras maiores, mantêm o avanço até a extremidade. No celular, a navegação continua pelo gesto de arrastar.

Todos os estilos necessários estão em `styles.css`. Os blocos renderizam em leitura e na visualização ao vivo, com o cursor fora do código. Relógio e Boas-vindas também renderizam nas prévias da Pesquisa nativa que incluem seus blocos. Os arquivos `SPSCOM.css` e `Pessoal.css` do kit oferecem as duas personalizações do cofre.

## Licença

Consulte `LICENSE` e `NOTICE`. O relógio deriva do Obsidian Widgets de Rafael Veiga; o motor do copiador deriva do Copy Section de skztr, com as adaptações do Copiar Seção. As atribuições foram preservadas. Pesquisa nativa e Boas-vindas mantêm a atribuição a pedromagnobr.

## Build / Gerar os arquivos da release

O código-fonte está em `src/main.js`. Com Node.js instalado, execute `npm run build` para gerar o `main.js` da distribuição, sem instalar dependências. O arquivo gerado na raiz é ignorado pelo Git; o código-fonte permanece no repositório.

Para publicar esta versão, confirme `version: 1.1.0` em `manifest.json`, crie a tag **1.1.0** sem `v` e use o título **Prisma 1.1.0**. Anexe **main.js**, **manifest.json** e **styles.css** diretamente à release. Enviar os arquivos apenas ao repositório ou anexar somente um ZIP não substitui esses três anexos.

### Publicação automática dos anexos

O pacote do repositório inclui `.github/workflows/release.yml`. Envie essa pasta e todos os demais arquivos de `prisma-github` ao repositório **antes** de criar a tag ou a release. A automação precisa estar presente no código apontado pela tag.

Ao publicar a tag ou release **1.1.0**, o fluxo **Publicar Prisma** verifica a versão, gera o plugin, define o título **Prisma 1.1.0** e envia os três anexos com seus nomes exatos. Também verifica se os anexos estão disponíveis. Aguarde o fluxo terminar com sucesso na aba **Actions** antes de solicitar outra revisão no diretório do Obsidian.

Se a automação ainda não estiver instalada ou não puder executar, faça o envio manual dos três arquivos da pasta `prisma-release-1.1.0` para os anexos da release. Os arquivos automáticos “Source code” e os ZIPs completos não substituem esses anexos.
