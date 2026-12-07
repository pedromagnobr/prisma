# Prisma

**Repositório:** [pedromagnobr/prisma](https://github.com/pedromagnobr/prisma)

Elementos nativamente integrados.

**Autor:** [pedromagnobr](https://pedromx.com) · **Obsidian:** 1.7.2 ou posterior, desktop e celular.

Reúne Pesquisa nativa, Relógio Transparente e Boas-vindas, com copiador de seções e posicionamento simples de notas. Mantém os nomes dos blocos e dos comandos, as cores e fontes do tema. Não cria aba de configurações; os controles ficam na barra lateral. O botão **Prisma**, com o ícone de pirâmide, abre https://community.obsidian.md/plugins/prisma no navegador. Os botões são adicionados nesta ordem: Prisma, Boas-vindas, Relógio transparente, Pesquisa nativa, Copiadores e Posicionamento.

## Installation / Instalação

1. Baixe `main.js`, `manifest.json` e `styles.css` nos anexos da release **Prisma**. Não use os arquivos automáticos “Source code” para instalar.
2. Crie a pasta `.obsidian/plugins/prisma/` dentro do cofre e coloque os três arquivos nela.
3. No Obsidian, abra **Configurações → Plugins não oficiais** e ative **Prisma**.
4. Para atualizar uma instalação existente, substitua os três arquivos e desative e reative o plugin.

Copie a pasta `prisma` para `.obsidian/plugins/` do cofre. Desative os plugins independentes **Pesquisa nativa**, **Relógio Transparente** e **Boas-vindas** e ative **Prisma**. Os blocos das notas continuam com os mesmos nomes. Não mantenha as versões independentes ativas junto com Prisma, pois elas registram os mesmos blocos.

O copiador integrado funciona sem **Copiar Seção** ou **Copy Section**. Se um deles estiver ativo, seus botões e preferências prevalecem; o Prisma não o desativa nem duplica seus controles. O posicionamento integrado é opcional: deixe em **Posicionamento desligado** quando preferir a Coordenada Inteligente ou outro plugin de cursor.

Se o cofre usa outra pasta de configuração, instale em sua pasta `plugins`. O Favorito padrão abre https://community.obsidian.md/plugins/prisma, sem depender de um README local. Para atualizar, substitua os arquivos e desative e reative Prisma.

## Usage / Como usar

Abra uma nota em edição, use um dos comandos abaixo pela paleta de comandos ou pelos botões da barra lateral e deixe o cursor fora do bloco para vê-lo renderizado. A pesquisa funciona na própria nota; o relógio e as boas-vindas usam a configuração escrita em seus respectivos blocos. Os exemplos completos estão logo abaixo e nos arquivos `Exemplo*.md`.

Os três comandos e botões de inserção mantêm os nomes:

- **Inserir a pesquisa nativa** — lupa.
- **Inserir o relógio transparente** — relógio.
- **Inserir boas-vindas** — sol.

## Copiador

O botão do copiador alterna entre **Exibindo copiadores** e **Ocultando copiadores**. O padrão é Exibindo copiadores, com ícone de copiar; quando oculto, usa #. O botão não recebe cor de destaque. Quando habilitado, o botão de cópia aparece suavemente somente ao passar o mouse sobre o título da nota ou um título de nível 1 a 6, em leitura, edição e visualização ao vivo. Funciona também nos resultados e no editor nativo da pesquisa. As descrições ficam somente nos controles da barra lateral.

As preferências integradas são fixas: copia o conteúdo direto da seção, sem incluir seu título e encerrando antes da próxima subseção; remove comentários; preserva links, propriedades, linhas vazias e etiquetas. No título da nota, copia a nota inteira, incluindo suas seções, com as mesmas regras de limpeza. Se não houver conteúdo copiável, copia o próprio título da seção, preservando sua escrita e formatação; em uma nota vazia, copia o nome da nota.

Quando Copy Section ou Copiar Seção está ativo, respeita a exibição e a cópia daquele plugin. O controle do copiador integrado não modifica as configurações externas. A escolha fica salva em `data.json`, junto ao posicionamento, sem criar menu de configurações. Para compartilhar as escolhas entre dispositivos, inclua esse arquivo na sincronização do cofre. Alterações recebidas atualizam os controles sem deslocar a nota aberta.

## Posicionamento simples

O botão usa o ícone **Número** das propriedades (01/10) em todos os estados. Fica sem destaque quando desligado e recebe a cor de destaque nas outras opções. Alterna nesta ordem:

1. **Posicionamento desligado**: não altera o cursor nem a rolagem.
2. **Posicionamento ao fim da nota**.
3. **Posicionamento no primeiro título nível 1**.
4. **Posicionamento no último título nível 1**.

A escolha fica salva fisicamente em `.obsidian/plugins/prisma/data.json`, junto à preferência dos copiadores. Ao clicar no controle, somente a definição, o nome e a cor do botão são atualizados, inclusive no Android; o cursor e a rolagem permanecem onde estão. O modo atua ao entrar em outra nota, reabrir o aplicativo ou alternar entre leitura e edição. Em leitura, posiciona a visualização; em edição, posiciona o cursor. Se não houver título de nível 1, os dois últimos modos usam o final da nota.

Na abertura comum, o foco habilitado da Pesquisa nativa tem prioridade. Destinos explícitos, como títulos, blocos e coordenadas, são preservados. Para usar outro plugin de posicionamento, mantenha **Posicionamento desligado**. O retorno automático do Obsidian ao primeiro caractere não bloqueia o posicionamento ou o foco habilitado. Um clique do usuário encerra a tentativa automática e permite escolher qualquer ponto da nota.

### Pesquisa nativa

````markdown
```pesquisa-nativa
perfil: nenhum
foco-escrita: falso
foco-leitura: falso
texto: Pesquisar na nota
elementos: todos
pagina-inicial: [Índice](https://p.pedromx.com/indice/)
favorito: [Prisma](https://community.obsidian.md/plugins/prisma)
site: [Pedro Azevedo](https://pedromx.com)
```
````

Pesquisa por palavras em qualquer ordem, inclusive em campos de linhas diferentes da mesma seção, com prioridade para correspondências no título e na mesma linha. Seções curtas aparecem completas; nas maiores, a prévia destaca os trechos encontrados. Prévias longas, inclusive nos filtros e nas seções completas, têm barra própria à direita e setas sob os controles de edição e expansão, sem mensagens ao passar o mouse; no celular, texto e título rolam o conteúdo cortado, enquanto a área vazia move os resultados. A busca preserva os limites entre subseções, linhas de tabela e itens de lista, além de datas e números. Edição nativa nos resultados, foco por modo e botões de navegação. Veja [Pesquisa nativa](README-pesquisa-nativa.md).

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
texto: **Boas-vindas**
icone: sol
png-esquerdo: nenhum
png-direito: nenhum
recuo: 0
```
````

Frase formatada, links sem expansão, imagens PNG, ícones e recuo de 0 a 3. Use `icone: prisma` para o ícone nativo `pyramid`, com a cor de destaque do tema. Ícone vazio ou omitido significa `nenhum`. Frase vazia, omitida ou `nenhum` não mostra texto nem reserva uma linha. Somente ícone e somente frase têm a mesma altura de base. Veja [Boas-vindas](README-boas-vindas.md).

## Um padrão de perfil para os três elementos

`perfil: [[Nota]]` é inválido e gera um aviso. Para herdar outro bloco, informe a referência completa: `perfil: [[Nota]].perfil.perfil` ou `perfil: [[Nota]].linha.13`. Nomes locais de modelo, `perfil: nenhum` e campo vazio continuam válidos.

O comportamento é o mesmo da Pesquisa nativa:

| Valor de `perfil` | Comportamento |
| --- | --- |
| `nenhum`, vazio ou omitido | Usa somente os valores locais. |
| `perfil` | Identifica o próprio bloco como modelo com esse nome. |
| `[[Sumário]].perfil.perfil` | Usa o modelo desse nome na nota indicada. |
| `[[Sumário]].linha.13` | Usa o bloco que começa na linha 13 da nota indicada. |

A linha é contada a partir de 1, incluindo propriedades e linhas vazias, e deve apontar para a abertura do bloco. Uma referência válida herda a configuração inteira do modelo, sem misturar valores locais. Links e imagens herdados são resolvidos a partir da nota do modelo. A pesquisa continua limitada à nota que contém a caixa.

Cada tipo procura somente modelos do mesmo tipo. Uma nota pode conter um modelo `perfil` de cada elemento. Nomes de perfil diferenciam maiúsculas de minúsculas; use `_` no lugar de espaços. Um nome sozinho não procura um modelo pelo cofre.

Referências inexistentes, incoerentes, em ciclo ou apontando para configurações inválidas usam silenciosamente a configuração local. Os campos não podem se repetir. Não existem parâmetros alternativos de perfil nem mensagens de sincronização.

Os erros de sintaxe têm apenas o prefixo **Prisma:**, sem repetir o nome do componente.

## Exemplos e aparência

Use `!((Sumário))` para incorporar uma pesquisa genérica com Etiquetas, Links internos, Links externos, Anexos e h1–h6. Sem `#perfil`, essa incorporação não herda nenhuma caixa ou perfil da nota. Ela também funciona se a nota não tiver pesquisa configurada.

Use `!((Sumário#perfil))` para incorporar a configuração do perfil `perfil`, ou `((Sumário#perfil))` para abrir essa pesquisa na nota, pronta para digitar. A forma sem `!` exige um perfil válido: `((Sumário))` exibe no lugar da citação um bloco de código nativo com **Prisma: Perfil de pesquisa inválido.**, sem escolher uma pesquisa e sem criar cabeçalhos na nota.

As duas formas válidas são classificadas como **Links internos**. Sem nome personalizado, `((Sumário#perfil))` exibe **Pesquisar em Sumário**, enquanto `!((Sumário#perfil))` exibe **Pesquisando em Sumário**. Com `|Nome personalizado`, exibem exatamente **Nome personalizado**, sem prefixo. Por exemplo, `!((Pasta/Nota|Nome personalizado))` usa a pesquisa genérica, enquanto `((Pasta/Nota#perfil|Nome personalizado))` abre a pesquisa do perfil indicado.

Ao digitar a referência, o menu nativo sugere notas; depois de `#`, sugere somente perfis. Depois de `|`, oferece a interface de **Exibir texto**, com o texto digitado ou aliases da nota. Um perfil inexistente é mostrado imediatamente como erro nativo, sem link ativo. Funciona também no editor nativo dos resultados, em leitura e na visualização ao vivo.

Na visualização ao vivo, a navegação com o cursor revela a sintaxe das referências para edição, inclusive nas pesquisas incorporadas, sem levar o foco ao campo de pesquisa.

As citações de acesso rápido são exibidas na própria linha, sem um bloco de erro provisório que possa deixar espaço extra abaixo do link no Android. O mesmo fluxo é usado no desktop, preservando as linhas escritas na nota.

O espaçamento dos resultados é o mesmo na pesquisa da própria nota e na pesquisa citada, inclusive em prévias e na visualização ao vivo.

Os focos automáticos por `foco-escrita` e `foco-leitura` atuam ao entrar na nota, reabrir o aplicativo e alternar entre leitura e edição, conforme o modo atual. Abrir ou fechar menus e usar os painéis laterais não dispara o foco novamente. Acessos direcionados a títulos, blocos, coordenadas ou por `((Nota))` preservam seu destino.

Os quatro arquivos `Exemplo*.md` desta pasta podem ser copiados para uma pasta visível do cofre. A pasta de plugins não aparece como uma pasta normal de notas.

No desktop, as setas dos filtros avançam um ícone por clique quando o menu ocupa menos de um terço da largura disponível da tela. Nas larguras maiores, mantêm o avanço até a extremidade. No celular, a navegação continua pelo gesto de arrastar.

Todos os estilos necessários estão em `styles.css`. A moldura externa do bloco e o botão nativo de editar bloco ficam ocultos nos três elementos, inclusive ao passar o mouse ou focar o bloco. As divisórias do relógio e os contornos próprios dos campos e filtros da pesquisa são preservados. Os blocos renderizam em leitura e na visualização ao vivo, com o cursor fora do código. Relógio e Boas-vindas também renderizam nas prévias da Pesquisa nativa que incluem seus blocos.

## Licença

Consulte `LICENSE` e `NOTICE`. O relógio deriva do Obsidian Widgets de Rafael Veiga; o motor do copiador deriva do Copy Section de skztr, com as adaptações do Copiar Seção. As atribuições foram preservadas. Pesquisa nativa e Boas-vindas mantêm a atribuição a pedromagnobr.

## Build / Gerar os arquivos da release

Nesta distribuição, o código está em `main.js`. Com Node.js instalado, execute `npm run build` para validar sua sintaxe, sem instalar dependências. Se houver `src/main.js`, o comando o copia para a raiz antes da validação.

Para publicar uma versão, atualize `version` em `manifest.json` e `package.json`, crie uma tag com o mesmo número, sem `v`, e use o título Prisma seguido desse número. Anexe **main.js**, **manifest.json** e **styles.css** diretamente à release. Enviar os arquivos apenas ao repositório ou anexar somente um ZIP não substitui esses três anexos.

### Anexos da release

Este pacote contém os arquivos do plugin, exemplos e documentação. Para publicar uma release do **Prisma**, envie `main.js`, `manifest.json` e `styles.css` diretamente aos anexos da release. Se houver uma automação de publicação instalada no repositório, confirme que ela usa esses arquivos e a versão definida no manifesto. Os arquivos automáticos “Source code” e os ZIPs completos não substituem os três anexos.
