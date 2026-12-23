# Prisma

**Pesquisa, navegação e atalhos dentro das suas notas do Obsidian.**

Transforme uma nota diária, um índice ou um painel no ponto de partida do seu cofre. Com o Prisma, você pode encontrar uma seção, editar o resultado ali mesmo e seguir para a próxima nota sem perder o fio da leitura.

## O que você pode fazer

- **Pesquisar dentro da nota.** Encontre trechos e filtre os resultados por cabeçalhos, etiquetas, links e anexos. Abra ou edite o trecho direto no resultado e incorpore buscas em outras notas.
- **Criar uma entrada para o seu cofre.** Monte um Boas-vindas com texto, ícone, imagens e setas de navegação. Use um trecho mais curto quando o espaço apertar.
- **Acessar seus destinos favoritos.** Reúna a página inicial, notas e URLs em botões e atalhos. Marque uma nota com a caixa de seleção `prisma` para torná-la o destino do comando **Prisma: Executar**.
- **Copiar seções com precisão.** Copie o conteúdo, apenas o título, a seção completa ou a seção com suas subseções. A cópia também pode ser colada como texto simples.
- **Escolher onde começar a escrever.** Defina em que linha o cursor deve ficar ao abrir uma nota, como o início, o fim ou uma seção específica.
- **Adicionar um relógio à nota.** Mostre a hora e a data com um relógio transparente, formato e fuso horário configuráveis.

Os elementos ficam no Markdown da própria nota e podem ser reutilizados por meio de perfis. Use o Prisma no computador e no celular, no modo de leitura ou no Live Preview.

## Instalação

O Prisma requer o Obsidian 1.7.2 ou posterior.

### Pelo Obsidian

1. Abra **Configurações → Plugins da comunidade** e, se necessário, ative os plugins da comunidade.
2. Selecione **Explorar** e pesquise por **Prisma**, de Pedro Azevedo.
3. Selecione **Instalar** e, em seguida, **Ativar**.

Você também pode começar pela [página do Prisma na comunidade Obsidian](https://community.obsidian.md/plugins/prisma).

### Manualmente

1. Baixe `main.js`, `manifest.json` e `styles.css` da [versão mais recente](https://github.com/pedromagnobr/prisma/releases/latest).
2. Coloque os três arquivos na pasta `.obsidian/plugins/prisma` do seu cofre.
3. Reinicie o Obsidian e ative o **Prisma** em **Configurações → Plugins da comunidade**.

## Uso

1. Abra uma nota em modo de edição e posicione o cursor em uma linha vazia.
2. Abra a paleta de comandos com `Ctrl+P` (`Cmd+P` no macOS) e escolha um elemento:
   - **Prisma: Inserir a pesquisa nativa**
   - **Prisma: Inserir boas-vindas**
   - **Prisma: Inserir o relógio transparente**
3. Tire o cursor do bloco inserido ou passe para o modo de leitura para ver o elemento.
4. Para personalizar, edite os campos do bloco, como o texto, o ícone, os links ou o fuso horário.

Os mesmos elementos podem ser inseridos pelos botões da barra lateral. Por exemplo, este bloco cria uma pesquisa na própria nota:

````markdown
```pesquisa-nativa
texto: Pesquisar na nota
elementos: pagina-inicial, h1, h2, tags, link-interno
pagina-inicial: [[Minha página inicial]]
```
````

Outros comandos úteis:

- **Prisma: Executar** abre a nota marcada com a propriedade `prisma` do tipo caixa de seleção. Sem uma nota marcada, cria e abre a [nota Prisma](#nota-prisma).
- **Prisma: Exibir ou ocultar copiadores** controla os botões de cópia nos cabeçalhos.
- **Prisma: Posicionamento ao início da nota** alterna onde o cursor fica ao abrir uma nota.
- **Prisma: Acessar a URL global** (`Alt+F2`) abre o link do campo [`acessar`](#campos-acessar-pagina-inicial-e-favorito) da nota marcada. Sem esse campo, abre o primeiro link da nota. Sem uma nota marcada ou sem links nela, abre [pedromx.com](https://pedromx.com).
- **Prisma: Retroceder** (`Alt+Page Up`) e **Prisma: Prosseguir** (`Alt+Page Down`) abrem a nota anterior e a seguinte da mesma pasta. Ao chegar à última nota, Prosseguir segue para a primeira nota da próxima pasta do mesmo nível. Na primeira nota, Retroceder segue para a última nota da pasta anterior. Pastas do mesmo nível são as que ficam dentro da mesma pasta, em ordem alfabética, e as que não têm notas são puladas. As pastas da raiz do cofre não se ligam entre si. A nota reabre como no voltar e avançar do Obsidian: onde você estava nela, ou no topo se ainda não foi aberta nessa guia. Ao clicar no botão, a seta aparece dentro de um círculo, na mesma cor. Quando não há mais notas, ela aponta para uma barra, fica apagada e o clique não faz nada.
- **Prisma: Abrir a página inicial** (`Alt+Home`) e **Abrir o favorito** (`Alt+End`) usam os campos `pagina-inicial` e `favorito` dos elementos da nota marcada.
- **Prisma: Abrir a primeira nota** até a sexta e **Acessar a primeira URL** até a sexta usam os campos `n1` a `n6` e `u1` a `u6` das Pesquisas nativas da nota marcada.

### Nota Prisma

Sem uma nota marcada, o botão da barra lateral mostra a versão do plugin. Ao acionar o botão ou o comando **Prisma: Executar**, a nota `Prisma` é criada na raiz do cofre, já com a caixa de seleção `prisma` marcada e com o elemento Prisma:

````markdown
```prisma
recuo: 0
escala: 150%-125%
data: verdadeiro
menu: verdadeiro
pagina-inicial: [Índice](https://p.pedromx.com/indice/)
favorito: [Pedro Azevedo](https://pedromx.com)
acessar: https://community.obsidian.md/plugins/prisma
```
````

Com uma nota marcada, o botão mostra somente **Prisma**, na cor de destaque. Se já houver uma nota `Prisma` na raiz sem a caixa marcada, ela é aberta sem alterações, com um aviso para marcar a caixa.

### Elemento Prisma

O elemento Prisma guarda os destinos dos atalhos e mostra o ícone e a versão do Prisma, com um botão de cada lado, que podem ser ocultados com `menu: falso`:

- **À esquerda**, liga ou desliga a nota: marca ou desmarca a caixa de seleção `prisma` da nota onde o elemento está, criando a propriedade se ela não existir. O botão acompanha a propriedade, mesmo quando ela é alterada de outra forma.
- **À direita**, abre o código do elemento para edição, com o cursor nos campos. No modo de leitura, a nota passa para o modo de edição. Como nos outros elementos, você também pode levar o cursor até o bloco ou usar o modo de código-fonte.

Ele aceita somente estes campos, todos opcionais, e não usa perfis:

- `acessar`, `pagina-inicial` e `favorito`: os destinos dos atalhos.
- `recuo`: `0` a `3`, ou um par como `0-3`. Aproxima os botões do ícone. No computador, `0` e `1` dão a mesma posição. O padrão é `0`.
- `escala`: `100%`, `125%`, `150%`, `175%` ou `200%`, ou um par como `150%-125%`. Define o tamanho do ícone. O padrão é `150%-125%`.
- `data`: `verdadeiro` ou `falso`. Com `verdadeiro`, toda nota nova recebe a propriedade `data` com a [data de criação](#data-nas-notas-novas). Sem o campo, vale `falso`.
- `menu`: `verdadeiro` ou `falso`. Com `falso`, somem os botões de ligar ou desligar a nota e de editar o elemento. O padrão é `verdadeiro`.

`recuo` e `escala` funcionam como no [Boas-vindas](README-boas-vindas.md) e vêm na nota criada pelo Prisma com os valores padrão. Os campos `data` e `menu` vêm como `verdadeiro`.

Se houver mais de uma nota marcada, vale a que estiver mais perto da raiz do cofre. Na mesma profundidade, vale a primeira na ordem do explorador de arquivos.

### Data nas notas novas

Com `data: verdadeiro` no elemento Prisma da nota marcada, cada nota criada no Obsidian recebe a propriedade `data` com o dia da criação, como `2026-12-23`. Para desligar, use `data: falso`, remova o campo ou desmarque a nota.

- A propriedade entra logo depois da criação. Se a nota já tiver uma `data` preenchida, como a de um modelo, ela é mantida. Se a propriedade estiver vazia, é preenchida.
- Notas que já existiam, que chegam por sincronização ou que são copiadas para o cofre por fora do Obsidian não são alteradas.
- Notas criadas na pasta de modelos do Obsidian ou do Templater também não são alteradas.

Para mostrar a data na nota, use o campo `data` do [Boas-vindas](README-boas-vindas.md#data).

### Campos `acessar`, `pagina-inicial` e `favorito`

Os três campos são opcionais e podem ser usados em todos os elementos: Prisma, Pesquisa nativa, Boas-vindas e Relógio transparente. Eles definem o que **Prisma: Acessar a URL global**, **Abrir a página inicial** e **Abrir o favorito** abrem:

````markdown
```relogio-transparente
fuso: UTC-03:00
acessar: [Pedro Azevedo](https://pedromx.com)
pagina-inicial: [[Minha página inicial]]
```
````

Se a nota marcada tiver o mesmo campo em mais de um elemento, a ordem para cada campo é:

1. O primeiro elemento Prisma que tiver o campo, em qualquer lugar da nota.
2. O campo que estiver na linha mais alta entre os outros elementos.

Com `nenhum` ou vazio, o campo é ignorado. O campo `acessar` só aceita link externo com protocolo, como `https://`.

### Links para os atalhos

Os atalhos também podem ser acionados de fora do Obsidian, como em um site, em outro app ou na tela inicial do celular:

| Link | O que faz |
| --- | --- |
| `obsidian://prisma` ou `obsidian://prisma?executar` | **Prisma: Executar** |
| `obsidian://prisma?acessar` | **Prisma: Acessar a URL global** |
| `obsidian://prisma?pagina-inicial` | Abre a página inicial |
| `obsidian://prisma?favorito` | Abre o favorito |
| `obsidian://prisma?nota1` a `obsidian://prisma?nota6` | Abre a nota dos campos `n1` a `n6` |
| `obsidian://prisma?url1` a `obsidian://prisma?url6` | Abre a URL dos campos `u1` a `u6` |

Para escolher o cofre, acrescente `vault` com o nome dele: `obsidian://prisma?vault=Meu%20cofre` ou `obsidian://prisma?vault=Meu%20cofre&nota1`. Troque os espaços do nome por `%20`. O Prisma precisa estar ativo nesse cofre.

### Botões da barra lateral

Na primeira vez, os botões do Prisma entram no topo da barra lateral, nesta ordem: Prisma, Página inicial, Favorito, Acessar a URL global, Inserir boas-vindas, Inserir o relógio transparente, Inserir a pesquisa nativa, copiadores, posicionamento, Retroceder e Prosseguir. Depois disso, vale a ordem que você definir. Atualizar o plugin ou apagar o `data.json` não muda os botões de lugar.

Três desses botões são opcionais e vêm ocultos: Página inicial, Favorito e Acessar a URL global. Eles usam a nota marcada, como os comandos correspondentes. O botão Acessar a URL global mostra o nome do link quando o campo `acessar` tem um: com `acessar: [Índice](https://p.pedromx.com/indice)`, ele se chama **Índice**. Só com o endereço, ou sem o campo, continua **Acessar a URL global**. Para exibir:

- No computador, clique com o botão direito em um espaço vazio da barra lateral e marque os botões que quiser.
- No celular, abra as configurações do Obsidian, vá em **Interface** e edite os itens do menu da barra lateral.

A escolha de exibir ou ocultar esses três botões também é mantida ao atualizar o plugin ou apagar o `data.json`.

### Barra de navegação e gesto no celular

A partir do Obsidian 1.16 para celular, com a interface nativa ligada, a barra de navegação aceita comandos. Na primeira vez em que o Prisma abre em cada aparelho, ele define:

- **Barra de navegação:** Prisma, Nota diária, Retroceder, Prosseguir, Marcadores e Procurar em todos os arquivos. Os botões que não cabem na largura da tela ficam no menu **•••**.
- **Puxar para baixo:** **Prisma: Abrir a página inicial**. Em versões anteriores do Obsidian, só este padrão é aplicado.

Se você já tiver escolhido os botões ou a ação, sua escolha é mantida. Para mudar, abra as configurações do Obsidian e vá em **Interface**.

Nessa barra, Retroceder e Prosseguir ficam ocultos quando não há nota para onde ir, e voltam quando houver. Nos outros lugares, continuam visíveis e apagados.

### Copiadores

Com os copiadores ativos, cada cabeçalho tem um botão de cópia:

| Ação | O que é copiado |
| --- | --- |
| Clique | Conteúdo da seção, sem o título nem as subseções |
| `Ctrl` + clique | Somente o título |
| `Ctrl+Alt` + clique | Título e conteúdo, sem as subseções |
| `Ctrl+Shift` + clique | Título, conteúdo e subseções |

Cole com `Ctrl+Shift+V` para inserir como texto simples. Se o plugin Copy Section ou Copiar Seção estiver ativo, os copiadores do Prisma ficam ocultos.

### Posicionamento

O botão de posicionamento alterna onde o cursor fica ao abrir uma nota: início, fim, primeiro cabeçalho 1, último cabeçalho 1 ou desligado. Para definir uma posição em uma nota específica, use a propriedade numérica `posicionar`, que prevalece sobre o botão:

| Valor | Posição |
| --- | --- |
| `0` | Início da nota, depois das propriedades e dos elementos do Prisma |
| `1` | Última linha da nota |
| `2` e `3` | Primeiro e último cabeçalho 1 |
| `4` e `5` | Primeiro e último cabeçalho 2 |
| `6` e `7` | Primeiro e último cabeçalho 3 |
| `8` e `9` | Primeiro e último cabeçalho 4 |
| `10` | Fim da nota, antes das notas de rodapé finais |
| `20` a `90` | Fim da seção: `20` e `30` para o primeiro e o último cabeçalho 1, `40` e `50` para o cabeçalho 2, `60` e `70` para o 3, `80` e `90` para o 4 |

Um decimal escolhe a linha: `0.4` é a quarta linha da nota, `1.2` é a penúltima e `2.3` é a terceira linha da seção, contando o cabeçalho. O cursor não é colocado dentro dos elementos do Prisma. Links para um título ou bloco e o campo `foco` da Pesquisa nativa têm prioridade. Retroceder, Prosseguir e as setas dos elementos não usam o posicionamento.

### Preferências salvas

O arquivo `data.json` do plugin guarda se os copiadores estão visíveis e o posicionamento escolhido. Apagar o arquivo e recarregar o plugin restaura somente essas duas preferências. A ordem dos botões e a escolha de exibir os opcionais ficam fora dele, guardadas em cada aparelho. No celular, o arquivo também registra que os comandos do Prisma já foram adicionados à barra de ferramentas.

## Elementos

- [Pesquisa nativa](README-pesquisa-nativa.md)
- [Boas-vindas](README-boas-vindas.md)
- [Relógio transparente](README-relogio-transparente.md)

## Installation

Prisma requires Obsidian 1.7.2 or later.

1. In Obsidian, open **Settings → Community plugins** and turn on community plugins if needed.
2. Select **Browse**, search for **Prisma** by Pedro Azevedo, and select **Install**.
3. Select **Enable**.

To install manually, download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/pedromagnobr/prisma/releases/latest), place them in `.obsidian/plugins/prisma` in your vault, restart Obsidian and enable **Prisma** in **Settings → Community plugins**.

## Usage

1. Open a note in editing mode and place the cursor on an empty line.
2. Open the command palette with `Ctrl+P` (`Cmd+P` on macOS) and run **Prisma: Inserir a pesquisa nativa** (search in the note), **Prisma: Inserir boas-vindas** (welcome banner) or **Prisma: Inserir o relógio transparente** (clock).
3. Move the cursor out of the block, or switch to reading view, to see the element.
4. Edit the fields inside the block to customize it.

Use **Prisma: Executar** to create or open your Prisma note, which stores your shortcuts. **Prisma: Abrir a página inicial** (`Alt+Home`) opens the home page set in that note.
