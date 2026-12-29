# Boas-vindas

**Repositório:** [pedromagnobr/prisma](https://github.com/pedromagnobr/prisma)

Uma frase entre imagens do cofre, com um ícone central e aparência adaptada ao Obsidian. Fundo transparente, fontes do tema e contornos do ícone na cor de destaque. Setas opcionais levam à nota anterior e à seguinte da pasta, em ordem alfabética ou de data. Sem divisórias nem descrições ao passar o mouse.

[pedromagnobr](https://pedromx.com) · Obsidian 1.7.2 ou posterior · Desktop e celular.

## Instalação

Este componente faz parte do plugin **Prisma**. Instale e ative somente Prisma para usar todos os blocos. Desative a versão independente deste componente. Consulte o [README do Prisma](README.md).

## Inserir

O comando e o botão da barra lateral **Inserir boas-vindas** inserem:

````markdown
```boas-vindas
perfil: nenhum
icone: sol
texto: **Boas-vindas**
trecho: nenhum
recuo: 0
escala: 175%-150%
calendario: hoje
setas: hierarquia
png-direito: nenhum
png-esquerdo: nenhum
```
````

O bloco renderiza em leitura, na visualização ao vivo com o cursor fora dele e nos resultados que preservam esse bloco na Pesquisa nativa. Se estiver [trancado](README.md#trancar), destranque antes de editar as configurações.

## Campos

| Campo | Função | Vazio ou ausente |
| --- | --- | --- |
| `perfil` | Nome do modelo, referência a outro bloco ou `nenhum` | Configuração local |
| `texto` | Texto formatado e links abaixo do ícone; `nenhum` oculta | Sem frase |
| `trecho` | Texto mais curto, usado no celular ou quando o principal não cabe | Sem trecho |
| `png-esquerdo` | Imagem PNG do cofre ou `nenhum` | Sem imagem à esquerda |
| `icone` | Um dos [nomes abaixo](#ícones), o nome de qualquer ícone do Obsidian ou `nenhum` | `sol` |
| `png-direito` | Imagem PNG do cofre ou `nenhum` | Sem imagem à direita |
| `recuo` | `0` a `3`, ou um par como `0-3`: aproxima as imagens do ícone | `0` |
| `escala` | `100%`, `125%`, `150%`, `175%` ou `200%`, ou um par como `175%-150%`: tamanho do ícone e das imagens | `175%-150%` |
| `setas` | `hierarquia`, o nome de uma propriedade de data, como `criado` ou `modificado`, ou `nenhum`: [ordem das setas](#setas) para a nota anterior e a seguinte | `hierarquia` |
| `calendario` | `hoje`, o nome de uma propriedade de data da nota, como `criado` ou `modificado`, ou `nenhum`: [data mostrada](#calendário) acima do ícone | Sem data |

Os campos não podem se repetir. `recuo`, `escala` e `setas` não aceitam valor vazio: para usar o padrão, remova a linha. Use somente `texto`, `png-esquerdo` e `png-direito` para o texto e as imagens. Os nomes antigos `frase`, `esquerda` e `direita` não são aceitos e geram um aviso de campo inválido. Para incluir dois-pontos, basta escrever normalmente depois de `texto:`.

## Ícones

A moldura externa do bloco e o botão nativo de editar bloco ficam ocultos em todos os elementos, inclusive ao passar o mouse ou focar o bloco. As divisórias do relógio e os contornos próprios dos campos e filtros da pesquisa são preservados.

Se `icone` estiver vazio ou ausente, aparece o sol. Para não mostrar ícone, use `icone: nenhum`. `edicao` usa o lápis, `leitura` usa o ícone nativo do modo de leitura e `favorito` usa a estrela. O botão **Inserir boas-vindas** usa o ícone de sol. Os nomes antigos `obsidian` e `lapis` não são aceitos.

Use `icone: nenhum` para ocultar o ícone sem reservar sua altura. `png-esquerdo: nenhum` e `png-direito: nenhum` ocultam as respectivas imagens. Esses valores também são herdados do perfil.

É aceito o nome de qualquer ícone que o seu Obsidian tenha, como `heart`, `rocket` ou `book-open`. Os nomes, em inglês, estão em [lucide.dev/icons](https://lucide.dev/icons). Um ícone muito recente pode ainda não existir no Obsidian; nesse caso, aparece o aviso de ícone inválido.

```text
icone: heart
```

O Prisma também tem nomes próprios, que têm prioridade quando coincidem com um nome do Obsidian. São aceitos os nomes dos botões com ícone da Pesquisa nativa:

```text
pagina-inicial, favorito, nota-diaria, tags, link-interno, link-externo, anexos, troca-rapida, barra-lateral, configuracoes, explorador-de-arquivos, procurar, marcadores, prisma, criar, voltar, avancar, retroceder, prosseguir, url-global, n1 a n6, u1 a u6, b1 a b6
```

Também estão disponíveis `leitura`, `edicao`, `nota`, `url`, `cofre`, `relogio`, `limpar`, `cafe`, `cha`, `sol`, `lua` e `h1` a `h6`. `h1` a `h6` usam os ícones de cabeçalho do Obsidian, `nota` e `n1` a `n6` usam a folha de papel, `url` e `u1` a `u6` usam o globo, `b1` a `b6` usam o ícone do [botão](README.md#seus-botões) 1 a 6 do elemento Prisma, ou um cursor quando o botão não existe, `nota-diaria` usa o calendário e `relogio` usa o relógio. Os nomes `data` e `hora` não são aceitos como ícone em Boas-vindas. Os ícones são decorativos: não executam as ações da Pesquisa nativa. Café, chá, sol e lua usam desenhos próprios de contorno; os demais usam os ícones do aplicativo. Todos seguem a cor de destaque do tema. O nome `prisma` usa o ícone nativo `pyramid` do Obsidian, com o mesmo tamanho, contorno e cor de destaque dos demais ícones.

```text
icone: prisma
```

## Frase formatada

`texto: nenhum`, o campo vazio ou ausente não exibem texto nem reservam uma linha para a frase. Uma frase que não cabe na largura disponível é cortada com reticências; configure `trecho` para mostrar um texto menor no lugar. Com ícone e frase, a frase aparece abaixo. Sem frase, ícone ou imagens, o elemento fica oculto e não ocupa altura.

A frase aceita **negrito**, *itálico*, ~~tachado~~, links internos e externos e links para anexos:

```text
texto: **Boas-vindas** ao *meu cofre*
texto: Voltar ao [[Sumário|início]]
texto: Acessar o [Índice](https://p.pedromx.com/indice/)
texto: Consultar [[Anexos/manual.pdf|o manual]]
```

Cada linha é uma alternativa. Quando o campo mostra texto, e não uma pesquisa, o texto fica mais perto do ícone e o elemento, mais baixo. Uma linha do bloco que começa com `#` é ignorada, como um comentário. Os links são clicáveis e seguem o comportamento nativo do Obsidian. A frase não expande notas ou anexos: `![[...]]` e `![...](...)` são convertidos em links sem o `!`. Qualquer outra formatação é exibida como texto: cor, HTML, marcação, código, fórmulas, títulos, listas, citações, tabelas, etiquetas, comentários e notas de rodapé. Não há descrições ao passar o mouse sobre o elemento ou os links.

## Trecho

`trecho` é uma versão mais curta de `texto`. No celular, ele é sempre usado quando está configurado. No computador, entra quando o texto principal não cabe. Vazio, ausente ou `nenhum`, o texto principal é mantido. O trecho precisa ser menor que o texto.

```text
texto: **Boas-vindas** ao meu cofre
trecho: **Boas-vindas**
```

## Mini pesquisa

O campo `texto` também aceita uma pesquisa incorporada, que deve ocupar o campo sozinha:

```text
texto: !((Sumário))
texto: !((.aqui|Pesquisar nesta nota))
texto: !((Sumário##link-interno))
```

`.aqui` indica a própria nota. Depois de `##`, informe um filtro ou atalho da Pesquisa nativa para mostrar o botão correspondente ao lado do campo. Quando o recuo é alto ou falta espaço, a mini pesquisa vira um link para a nota. Veja [Incorporar a pesquisa de outra nota](README-pesquisa-nativa.md#incorporar-a-pesquisa-de-outra-nota).

## Setas

Com uma frase configurada, aparecem as setas **Retroceder** e **Prosseguir**, que abrem a nota anterior e a seguinte. O campo `setas` define a ordem:

- `hierarquia`: ordem alfabética da pasta. No fim ou no começo da pasta, elas seguem para a próxima pasta ou para a anterior do mesmo nível, pulando as que não têm notas. As pastas da raiz do cofre não se ligam entre si.
- `criado`, `modificado` ou o nome de qualquer outra propriedade de data ou de data e hora: ordem dessa data, só com as notas da mesma pasta. A seta da esquerda leva à mais antiga e a da direita, à mais recente. No fim da pasta, elas param. Notas sem a propriedade, ou com um valor que não é uma data, ficam fora do caminho.
- `nenhum`: as setas não aparecem, e o espaço delas fica livre para a frase ou a pesquisa.

A ordem por data é definida ao abrir a nota e mantida enquanto você segue pelas setas, mesmo que você edite as notas no caminho. Se a nota aberta não tiver a propriedade ou uma data nela, o elemento mostra **Propriedade não encontrada. Selecione hierarquia, nenhum ou uma propriedade de data ou de data e hora.** Os valores antigos `verdadeiro` e `falso` não são mais aceitos e mostram a mesma mensagem: troque por `hierarquia` e `nenhum`. Com um perfil, o campo vem do modelo, mas a propriedade lida é a da nota onde o elemento está. Os comandos e botões Retroceder e Prosseguir seguem sempre a hierarquia.

Ao clicar nas setas, a nota seguinte abre na mesma altura de rolagem em que você estava. Uma nota mais curta vai até onde der. As setas usam a cor de destaque e, no clique, aparecem dentro de um círculo. Uma seta sem destino aponta para uma barra e fica desativada. As setas somem quando não cabem ao lado do conteúdo.

## Calendário

O campo `calendario` define a data que aparece acima do ícone:

- `hoje`: o dia atual, que muda sozinho na virada do dia. A nota não precisa de nenhuma propriedade.
- `criado`, `modificado` ou o nome de qualquer outra propriedade de data: o dia dessa propriedade na nota onde o elemento está.
- `nenhum`: nada aparece.

A data aparece assim:

```text
23/dez · quarta
```

O texto aparece em negrito. O ponto que separa a data do dia da semana fica no centro, alinhado ao ícone. O tamanho acompanha a `escala`, inclusive o segundo valor do par. A distância entre a data e o ícone é a mesma que existe entre o ícone e a mini pesquisa. A propriedade pode ser do tipo data ou data e hora, e só o dia aparece. Sem a propriedade, ou com um valor que não é uma data, nada aparece. Com um perfil, o campo `calendario` vem do modelo, mas a propriedade lida é sempre a da nota onde o elemento está.

Para que as notas novas já venham com `criado` ou `modificado`, veja [Propriedades nas notas novas](README.md#propriedades-nas-notas-novas).

## Imagens

As imagens mantêm suas cores e proporções, incluindo PNGs quadrados, largos ou altos, sem corte. Com `escala: 100%`, o ícone e as imagens quadradas têm 32 pixels; as outras escalas aumentam os dois na mesma proporção. Imagens largas têm a altura reduzida para equilibrar sua área visual com a de uma imagem quadrada, preservando a proporção. Quando não há espaço para as imagens, elas ficam ocultas e o ícone permanece.

As duas áreas laterais continuam com a mesma largura e nas mesmas posições. O ajuste acontece somente dentro dessas áreas: cada imagem fica centralizada, preservando a simetria entre uma imagem 5:1 e outra 1:1, sem deslocar o ícone, a frase ou os lados.

O recuo move as áreas laterais iguais, preservando essa simetria.

`recuo: 0` mantém a posição original das imagens, junto às laterais. `1`, `2` e `3` aproximam progressivamente as imagens do centro, sem deslocar o ícone ou a frase. O maior recuo preserva uma distância do ícone. Campo omitido usa `0`. O recuo também é herdado do perfil.

`recuo` e `escala` aceitam um par de valores. O primeiro vale para o texto principal. O segundo é usado no celular e quando o trecho entra, por exemplo:

```text
recuo: 0-3
escala: 175%-150%
```

O segundo recuo deve ser igual ou maior que o primeiro, e a segunda escala deve ser igual ou menor que a primeira.

Você pode usar o nome sem extensão, o caminho do arquivo ou um link interno:

```text
png-esquerdo: imagem1
png-esquerdo: Anexos/logotipo.png
png-esquerdo: [[Anexos/logotipo.png]]
png-direito: ![[Anexos/outra imagem.png]]
```

Cada linha acima é uma alternativa. Use um único campo por lado. Nomes sem extensão precisam identificar um PNG do cofre; se houver arquivos com nomes iguais, informe o caminho completo. Links externos não carregam imagens. Arquivos ausentes ou inválidos ficam ocultos, sem texto de aviso nem imagem quebrada.

## Perfis

`perfil: [[Nota]]` é inválido e gera um aviso. Para herdar outro bloco, informe a referência completa: `perfil: [[Nota]].perfil.perfil` ou `perfil: [[Nota]].linha.13`. Nomes locais de modelo, `perfil: nenhum` e campo vazio continuam válidos.

Um nome identifica o próprio bloco como modelo:

````markdown
```boas-vindas
perfil: perfil
texto: Boas-vindas ao meu cofre
png-esquerdo: [[Anexos/logotipo.png]]
icone: cafe
png-direito: [[Anexos/simbolo.png]]
```
````

Para usar esse modelo em outra nota:

```text
perfil: [[Sumário]].perfil.perfil
```

Também é possível indicar a linha de abertura do bloco, contando a partir de 1 e incluindo propriedades e linhas vazias:

```text
perfil: [[Sumário]].linha.13
```

Uma referência válida herda toda a configuração do modelo, incluindo as imagens resolvidas a partir da nota do modelo. Referências incoerentes, inexistentes ou em ciclo usam silenciosamente os valores locais. Os nomes diferenciam maiúsculas de minúsculas e usam `_` em lugar de espaços. `perfil: nenhum`, vazio ou omitido mantém os valores locais. O plugin acompanha alterações nos modelos e anexos.

## Exemplo

Baixe [Exemplo Boas-vindas.md](Exemplo%20Boas-vindas.md) do repositório e coloque a nota no seu cofre. Ela não vem com a instalação do plugin. Substitua os nomes das imagens pelos seus PNGs.
