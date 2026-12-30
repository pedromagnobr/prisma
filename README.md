# Prisma

**Pesquisa, navegação e atalhos dentro das suas notas do Obsidian.**

Transforme uma nota diária, um índice ou um painel no ponto de partida do seu cofre. Com o Prisma, você pode encontrar uma seção, editar o resultado ali mesmo e seguir para a próxima nota sem perder o fio da leitura.

## O que você pode fazer

- **Pesquisar dentro da nota.** Encontre trechos e filtre os resultados por cabeçalhos, etiquetas, links e anexos. Abra ou edite o trecho direto no resultado e incorpore buscas em outras notas.
- **Criar uma entrada para o seu cofre.** Monte um Boas-vindas com texto, ícone, imagens e setas de navegação. Use um trecho mais curto quando o espaço apertar.
- **Acessar seus destinos favoritos.** Reúna a página inicial, notas e URLs em botões e atalhos. Marque uma nota com a caixa de seleção `prisma` para torná-la o destino do comando **Prisma: Ação**.
- **Copiar seções com precisão.** Copie o conteúdo, apenas o título, a seção completa ou a seção com suas subseções. A cópia também pode ser colada como texto simples.
- **Saber quando cada nota nasceu e mudou.** Dê às notas novas uma tag, a data de criação e outras propriedades, e deixe o Prisma atualizar a data e a hora da última alteração.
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
4. Para personalizar, edite os campos do bloco, como o texto, o ícone, os links ou o fuso horário. Para evitar mudanças sem querer depois, use o botão para [trancar](#trancar).

Os mesmos elementos podem ser inseridos pelos botões da barra lateral. Por exemplo, este bloco cria uma pesquisa na própria nota:

````markdown
```pesquisa-nativa
texto: Pesquisar na nota
elementos: pagina-inicial, h1, h2, tags, link-interno
pagina-inicial: [[Minha página inicial]]
```
````

Outros comandos úteis:

- **Prisma: Ação** abre a nota marcada com a propriedade `prisma` do tipo caixa de seleção, ou o destino do campo [`acao`](#campo-acao). Sem uma nota marcada, cria e abre a [nota Prisma](#nota-prisma).
- **Prisma: Alternar copiadores** passa pelas três opções dos [copiadores](#copiadores): exibindo, mantendo ou ocultando.
- **Prisma: Alternar posicionamento** muda onde o cursor fica ao abrir uma nota.
- **Prisma: Trancar/Destrancar** [tranca](#trancar) ou destranca. Os três comandos gravam a escolha na [nota Prisma](#nota-prisma) e mostram um aviso curto com a nova opção.
- **Prisma: Acessar a URL global** (`Alt+F2`) abre o link do campo [`url-global`](#campos-url-global-pagina-inicial-e-favorito) do elemento Prisma da nota marcada. Sem esse campo, abre o primeiro link da nota. Sem uma nota marcada ou sem links nela, abre [pedromx.com](https://pedromx.com).
- **Prisma: Criar nova nota** cria uma nota com o nome e a pasta padrão do Obsidian e a abre, como o link `obsidian://new`. Ele não vem com atalho: escolha um nas configurações do Obsidian, em **Atalhos**.
- **Prisma: Retroceder** (`Alt+Page Up`) e **Prisma: Prosseguir** (`Alt+Page Down`) abrem a nota anterior e a seguinte da mesma pasta. Ao chegar à última nota, Prosseguir segue para a primeira nota da próxima pasta do mesmo nível. Na primeira nota, Retroceder segue para a última nota da pasta anterior. Pastas do mesmo nível são as que ficam dentro da mesma pasta, em ordem alfabética, e as que não têm notas são puladas. As pastas da raiz do cofre não se ligam entre si. A nota reabre como no voltar e avançar do Obsidian: onde você estava nela, ou no topo se ainda não foi aberta nessa guia. Ao clicar no botão, a seta aparece dentro de um círculo, na mesma cor. Quando não há mais notas, ela aponta para uma barra, fica apagada e o clique não faz nada; na [barra superior do computador](#barras-no-computador) e na barra de navegação do celular, ela some.
- **Prisma: Abrir a página inicial** (`Alt+Home`) e **Abrir o favorito** (`Alt+End`) usam os campos [`pagina-inicial` e `favorito`](#campos-url-global-pagina-inicial-e-favorito) da nota marcada.
- **Prisma: Apertar o botão 1** até o 9 e o 0 fazem o que está no campo `acao` de cada um dos [seus botões](#seus-botões). Só existem os comandos dos botões que você criou, sem atalho: escolha um nas configurações do Obsidian, em **Atalhos**.
- **Prisma: Abrir a primeira nota** até a sexta e **Acessar a primeira URL** até a sexta usam os campos `n1` a `n6` e `u1` a `u6` das Pesquisas nativas da nota marcada.

### Nota Prisma

Sem uma nota marcada, o botão da barra lateral se chama **Configurar o Prisma**; com ela, **Prisma**. Ao acionar o botão ou o comando **Prisma: Ação**, a nota `Prisma` é criada na raiz do cofre, já com a caixa de seleção `prisma` marcada, as outras [propriedades do Prisma](#ícones-das-propriedades) e o elemento Prisma:

````markdown
---
tags: configurar
criado: 2026-12-25
modificado: 2026-12-25T11:36
copiar: 0
posicionar: 0
prisma: true
---
```prisma
trancar: falso
recuo: 0
escala: 175%-150%
calendario: nenhum
menu: verdadeiro
propriedades: tags, criado, modificado, copiar, posicionar
tags: rascunho
copiar: 1
posicionar: 0
colagem-corretiva: verdadeiro
indicadores: verdadeiro
aparencia-modificada: verdadeiro
interface-modificada: verdadeiro
pagina-inicial: [[Sumário]]
favorito: https://pedromx.com/pt-BR/obsidian
url-global: [Abrir navegador](https://pedromx.com/pagina-inicial)
acao: https://community.obsidian.md/plugins/prisma
```
````

Em `criado` e `modificado` entram o dia e a hora da criação. Com esse padrão, toda nota nova recebe a tag `rascunho` e as outras quatro propriedades. Para não adicionar nada, use `propriedades: nenhum`.

Com uma nota marcada, o botão mostra somente **Prisma**, na cor de destaque. Com `interface-modificada` ligada, o botão fica na cor normal, e, no computador, a cor de destaque aparece no [Prisma da barra de status](#prisma-na-barra-de-status).

Toda a configuração do Prisma fica nessa nota: não há página de configurações nem `data.json`. O que você editar nela vale na hora. Sem uma nota marcada, valem os padrões, e os indicadores, a aparência modificada e a interface modificada ficam desligados: eles só aparecem quando a nota Prisma existe.

Os botões de copiadores, de posicionamento e de trancar gravam nela. Se ela não existir, o primeiro clique a cria. Se ela não tiver o campo, o clique o acrescenta no elemento em uso: `trancar` como primeira linha, os outros como última. Nos copiadores e no posicionamento, esse clique grava o padrão (`copiar: 1` ou `posicionar: 0`) e leva à linha do campo, para você trocar o valor se quiser. Se a nota marcada não tiver o elemento Prisma, nada muda e um aviso explica o motivo.

Se já houver uma nota `Prisma` na raiz sem a caixa marcada:

- **Com o elemento Prisma:** ela é aberta no elemento, com um aviso para marcar a caixa. Nenhuma outra é criada.
- **Sem o elemento:** é uma nota comum e não é alterada. O Prisma cria `Prisma-1` ou, se o nome também estiver em uso, a seguinte, até `Prisma-9` e, por último, `Prisma-0`. Com todos os nomes ocupados, um aviso pede para marcar uma nota.

#### Mais de uma nota marcada

Só uma nota vale: a que estiver mais perto da raiz do cofre. Na mesma profundidade, vale a primeira na ordem do explorador de arquivos. Enquanto houver mais de uma marcada, o botão Prisma fica vermelho (no computador, com `interface-modificada` ligada, o Prisma da barra de status), e o elemento Prisma das que não valem mostra o nome da que está valendo. Ao desmarcar ou apagar as que sobram, tudo volta ao normal na hora.

### Elemento Prisma

O elemento Prisma guarda os destinos dos atalhos e mostra o ícone e a versão do Prisma, com um botão de cada lado, que podem ser ocultados com `menu: falso`:

- **À esquerda**, liga ou desliga a nota: marca ou desmarca a caixa de seleção `prisma` da nota onde o elemento está, criando a propriedade se ela não existir. O botão acompanha a propriedade, mesmo quando ela é alterada de outra forma.
- **À direita**, abre o código do elemento para edição, com o cursor nos campos. No modo de leitura, a nota passa para o modo de edição. Você também pode levar o cursor até o bloco ou usar o modo de código-fonte.

Ele aceita somente estes campos, todos opcionais. Um campo que não é dele gera um aviso:

- `trancar`: `verdadeiro` ou `falso`. Com `verdadeiro`, impede mudanças sem querer nos outros elementos. Este continua livre. O padrão é `falso`. Veja [Trancar](#trancar).
- `recuo`: `0` a `3`, ou um par como `0-3`. Aproxima os botões do ícone. No computador, `0` e `1` dão a mesma posição. O padrão é `0`.
- `escala`: `100%`, `125%`, `150%`, `175%` ou `200%`, ou um par como `175%-150%`. Define o tamanho do ícone. O padrão é `175%-150%`.
- `calendario`: a data mostrada acima do ícone, como no [Boas-vindas](README-boas-vindas.md#calendário). Use `hoje` para o dia atual ou o nome de uma propriedade de data da nota, como `criado` ou `modificado`. Com `nenhum`, vazio ou sem o campo, nada aparece.
- `menu`: `verdadeiro` ou `falso`. Com `falso`, somem os botões de ligar ou desligar a nota e de editar o elemento. O padrão é `verdadeiro`.
- `propriedades`: a lista do que toda nota nova recebe: `tags`, `criado`, `modificado`, `copiar` e `posicionar`, separados por vírgula, ou `nenhum`. Sem o campo, nada é adicionado. Veja [Propriedades nas notas novas](#propriedades-nas-notas-novas).
- `tags`: a tag, sem espaços, usada nas notas novas quando `tags` está em `propriedades`, como `projeto` ou `projeto/ideia`. Com `nenhum`, vazio ou sem o campo, nenhuma tag é adicionada.
- `copiar`: `0` oculta os copiadores, `1` exibe ao passar o mouse e `2` mantém sempre visíveis. `10` e `20` são iguais a `1` e `2`, mas fazem as [notas novas](#propriedades-nas-notas-novas) receberem a propriedade como número. O padrão é `1`. Veja [Copiadores](#copiadores).
- `posicionar`: o número da posição em que as notas abrem. O padrão é `0`. Veja [Posicionamento](#posicionamento).
- `colagem-corretiva`: `verdadeiro` ou `falso`. Com `falso`, desliga a [colagem corretiva](#colagem-corretiva). O padrão é `verdadeiro`.
- `indicadores`: `verdadeiro` ou `falso`. Com `falso` ou sem o campo, somem os [ícones do Prisma ao lado dos links](#indicadores-dos-links).
- `aparencia-modificada`: `verdadeiro` ou `falso`. Com `falso` ou sem o campo, o Obsidian volta às suas cores, ícones e textos. Veja [Aparência modificada](#aparência-modificada).
- `interface-modificada`: `verdadeiro` ou `falso`. Com `verdadeiro`, vale a organização do Prisma para as [barras no computador](#barras-no-computador) e para as [barras no celular](#barras-e-gesto-no-celular). Com `falso` ou sem o campo, o Obsidian volta a como era, e só os botões Prisma e Trancar ficam visíveis.
- `pagina-inicial`, `favorito` e `url-global`: os [destinos dos atalhos](#campos-url-global-pagina-inicial-e-favorito).
- `acao`: o que o comando **Prisma: Ação** e, com a nota [trancada](#trancar), o botão Prisma fazem. Sem o campo, vale `configurar`. Veja [Campo `acao`](#campo-acao).
- `nome-1`, `icone-1`, `ativado-1` e `acao-1`: um [botão seu](#seus-botões). São até dez, com os números de `1` a `9` e `0`.

A nota criada pelo Prisma já traz `indicadores`, `aparencia-modificada` e `interface-modificada` como `verdadeiro`. Eles só aceitam `verdadeiro` ou `falso`: com outro valor, o elemento avisa que o campo é inválido, e a opção fica desligada.

`recuo`, `escala` e `calendario` funcionam como no [Boas-vindas](README-boas-vindas.md).

Se a nota tiver mais de um elemento Prisma, vale, para cada campo, o primeiro elemento que o tiver.

### Propriedades nas notas novas

O campo `propriedades` do elemento Prisma da nota marcada lista o que cada nota criada no Obsidian recebe, na ordem da lista:

| Propriedade | Valor na nota nova |
| --- | --- |
| `tags` | A tag do campo `tags` do elemento, se a nota ainda não tiver nenhuma tag. Com `nenhum` ou vazio, nem a propriedade é adicionada |
| `criado` | O [dia da criação](#criado) |
| `modificado` | O dia e a hora da criação, [atualizados a cada edição](#modificado) |
| `copiar` | Conforme o campo `copiar` do elemento, na tabela abaixo |
| `posicionar` | O valor do campo `posicionar` do elemento, exceto `999`, que não vale em notas |

| `copiar` do elemento | Propriedade `copiar` na nota nova |
| --- | --- |
| `1` | Caixa de seleção desmarcada |
| `2` | Caixa de seleção marcada |
| `10` | Número `1` |
| `20` | Número `2` |
| `0` | Número `0` |

- Cada propriedade só é adicionada se a nota ainda não a tiver. As que já estiverem preenchidas, como as de um modelo, são mantidas. As vazias são preenchidas. Se a nota já nascer com uma tag, nas propriedades ou no texto, a tag do elemento não entra.
- Os valores são os do momento da criação. Depois disso, você pode trocar ou remover as propriedades: mudar o elemento não altera as notas que já existem. Só `modificado` continua sendo atualizado.
- Notas que já existiam, que chegam por sincronização ou que são copiadas para o cofre por fora do Obsidian não são alteradas.
- Notas criadas na pasta de modelos do Obsidian ou do Templater também não são alteradas.

A tag não pode ter espaços nem ser só números.

#### Criado

Com `criado` em `propriedades`, cada nota criada no Obsidian recebe a propriedade `criado` com o dia da criação, como `2026-12-23`.

- Uma nota diária criada para outro dia, como ontem ou amanhã, recebe a data do dia dela. Ela é reconhecida pela pasta e pelo formato definidos no plugin nativo Notas diárias, que precisa estar ativo.

Para mostrar a data na nota, use `calendario: criado` no elemento Prisma ou no [Boas-vindas](README-boas-vindas.md#calendário).

#### Modificado

A propriedade `modificado` guarda o dia e a hora da última alteração da nota, como `2026-12-25T11:36`, no horário do aparelho e sem os segundos. O Prisma a atualiza na hora em que você edita, no máximo uma vez por minuto. Ao colar propriedades em uma nota que não tem nenhuma, o `modificado` que veio no texto fica como está até a próxima edição.

- Vale para toda nota que tenha a propriedade, inclusive as em que você a adicionou à mão, vazia ou com uma data. Não depende da nota Prisma. Para parar de atualizar uma nota, remova a propriedade dela.
- Notas sem a propriedade nunca são alteradas, e abrir uma nota sem mudar nada também não a altera.
- Mudanças que chegam por sincronização ou feitas fora do Obsidian não contam. Os links que o Obsidian corrige em notas fechadas, ao renomear outra nota, também não.
- Um valor que não é uma data, como um texto, é mantido. Notas na pasta de modelos não são atualizadas.
- Enquanto o cursor estiver em uma propriedade da nota, a atualização espera você sair dela. Nas propriedades, nas células de tabela e no modo de código-fonte com o cursor nas propriedades, ela leva alguns segundos. Se você fechar o Obsidian antes disso, a hora dessa edição pode não entrar.
- No celular, a atualização espera o teclado terminar a palavra que você está digitando.

### Campos `url-global`, `pagina-inicial` e `favorito`

Os três campos são opcionais e definem o que **Prisma: Acessar a URL global**, **Abrir a página inicial** e **Abrir o favorito** abrem:

| Elemento | `url-global` | `pagina-inicial` e `favorito` |
| --- | --- | --- |
| Prisma | Sim | Sim |
| [Pesquisa nativa](README-pesquisa-nativa.md) | Não | Sim, também para os botões da própria pesquisa |
| [Boas-vindas](README-boas-vindas.md) e [Relógio transparente](README-relogio-transparente.md) | Não | Não |

Para os atalhos, vale o elemento Prisma da nota marcada. Se `pagina-inicial` ou `favorito` faltar nele, vale o campo da primeira Pesquisa nativa da mesma nota que o tiver. Os botões de uma pesquisa usam sempre os campos dela.

Em `pagina-inicial`, um nome de nota sem pasta, como `[[Sumário]]`, abre a nota que está na raiz do cofre. Se ela só existir em uma pasta, abre essa. Se não existir em lugar nenhum, é criada na raiz. Vale também para o botão Página inicial da Pesquisa nativa.

Com `nenhum` ou vazio, o campo é ignorado. Os três campos aceitam endereços com protocolo, puros ou com nome: `https://pedromx.com`, `obsidian://new`, `spotify:`, `mailto:`, `tel:` ou `[Ligar](tel:+5511999999999)`. O campo `url-global` só aceita esses endereços; os outros dois também aceitam notas. Endereços `javascript:` e `data:` são recusados.

Um campo pode usar um [link dos atalhos](#links-para-os-atalhos), como `obsidian://prisma?favorito`. Se ele acabar apontando para o próprio campo, o Prisma avisa em vez de abrir.

### Campo `acao`

Define o que acontece no comando **Prisma: Ação**, no link `obsidian://prisma` e no clique do botão Prisma, quando há uma nota marcada. O botão só segue o campo com a nota [trancada](#trancar): destrancada, ele sempre abre a nota Prisma. O comando, com o seu atalho, e o link seguem o campo nos dois casos. A regra do botão vale na barra lateral, na barra de cima, na barra de navegação do celular e na Pesquisa nativa.

| `acao` | O que faz |
| --- | --- |
| `configurar`, vazio ou sem o campo | Abre a nota Prisma |
| `criar` | Cria uma nova nota e a abre |
| `nota-diaria` | Abre a nota diária, ou a cria se ela não existir |
| `nenhum` | Nada |
| Link interno, como `[[Minha nota]]` | Abre a nota |
| Endereço com protocolo, como `https://pedromx.com`, `obsidian://new` ou `spotify:` | Abre o endereço |

### Seus botões

Você pode criar até dez botões no elemento Prisma da nota marcada. Eles não vêm no elemento padrão: acrescente os campos quando quiser.

````markdown
```prisma
nome-1: Agenda
icone-1: calendar
ativado-1: calendar-check
acao-1: [[Agenda]]
nome-2: Correio
icone-2: mail
acao-2: https://mail.google.com
```
````

| Campo | O que define |
| --- | --- |
| `nome-1` | O nome do botão, com até 30 caracteres. Obrigatório |
| `icone-1` | Qualquer [ícone do Obsidian](https://lucide.dev/icons/), pelo nome. Obrigatório |
| `ativado-1` | O ícone que aparece ao passar o mouse. Opcional: sem ele, ou com `nenhum`, o ícone não muda |
| `acao-1` | O que o botão abre: um link interno, como `[[Agenda]]`, um site ou qualquer endereço com protocolo, como `obsidian://new` ou `spotify:`. Sem ele, o botão aparece e o clique avisa que falta o campo |

Troque o `1` pelo número do botão, de `1` a `9` e, por último, `0`.

- **No computador**, com `interface-modificada` ligada, o botão entra na [barra lateral](#barras-no-computador), entre Procurar e Explorador de arquivos, na ordem de `1` a `9` e `0`. Ele vem oculto: para exibir, clique com o botão direito em um espaço vazio da barra e marque-o. Depois, arraste-o para onde quiser. Mudar o nome ou o ícone, ou apagar o botão e criá-lo de novo com o mesmo número, não muda o lugar nem a marcação.
- **Em qualquer aparelho**, cada botão tem o comando **Prisma: Apertar o botão 1**, com o ícone que você escolheu, e o [link](#links-para-os-atalhos) `obsidian://prisma?botao1`. No celular, acrescente o comando à barra de navegação, em **Interface**, nas configurações do Obsidian: nela, ele aparece com o nome que você deu. Sem a interface nativa, no Android, o botão também pode ser marcado no [menu da barra de baixo](#android-sem-a-interface-nativa).
- **Na [Pesquisa nativa](README-pesquisa-nativa.md)**, `b1` a `b6` colocam os botões 1 a 6 na caixa de pesquisa. No [Boas-vindas](README-boas-vindas.md), servem também de ícone.

Se faltar o nome ou o ícone, ou se um valor não valer, o elemento mostra um aviso e só esse botão deixa de aparecer.

### Links para os atalhos

Os atalhos também podem ser acionados de fora do Obsidian, como em um site, em outro app ou na tela inicial do celular:

| Link | O que faz |
| --- | --- |
| `obsidian://prisma` ou `obsidian://prisma?acao` | **Prisma: Ação** |
| `obsidian://prisma?url-global` | **Prisma: Acessar a URL global** |
| `obsidian://prisma?pagina-inicial` | Abre a página inicial |
| `obsidian://prisma?favorito` | Abre o favorito |
| `obsidian://prisma?nota1` a `obsidian://prisma?nota6` | Abre a nota dos campos `n1` a `n6` |
| `obsidian://prisma?url1` a `obsidian://prisma?url6` | Abre a URL dos campos `u1` a `u6` |
| `obsidian://prisma?botao1` a `obsidian://prisma?botao9` e `obsidian://prisma?botao0` | Aperta um dos [seus botões](#seus-botões) |

Para escolher o cofre, acrescente `vault` com o nome dele: `obsidian://prisma?vault=Meu%20cofre` ou `obsidian://prisma?vault=Meu%20cofre&nota1`. Troque os espaços do nome por `%20`. O Prisma precisa estar ativo nesse cofre.

### Indicadores dos links

O Prisma mostra um ícone ao lado dos links, na edição ao vivo, no modo leitura e no Boas-vindas:

| Link | Ícone |
| --- | --- |
| Interno, como `[[Minha nota]]` | Link interno |
| Interno quebrado, quando a nota ou o arquivo de destino não existe | Link partido |
| Endereço do próprio Obsidian, `obsidian://` | Quadrado com seta entrando |
| Outros endereços de aplicativos, como `mailto:`, `tel:` ou `spotify:` | Quadrado com seta saindo |
| Link que abre um perfil da [Pesquisa nativa](README-pesquisa-nativa.md) | Lupa |
| Site, com `http` ou `https` | Link na horizontal |

Os links também mostram o ícone nas propriedades e nas Bases. No celular e no tablet, a partir do Obsidian 1.16, o menu do botão de link da barra de edição usa os mesmos ícones em **Adicionar link interno** e **Adicionar link externo**.

O ícone de link quebrado volta ao de link interno assim que o destino é criado, e reaparece se ele for apagado ou renomeado sem atualizar o link. Um link para um título ou bloco que não existe, em uma nota que existe, continua com o ícone de link interno.

Para ocultar os ícones do Prisma, use **Desativar os indicadores** no [menu da barra de status](#prisma-na-barra-de-status) ou escreva `indicadores: falso` no elemento Prisma da [nota Prisma](#nota-prisma). Com eles ocultos, volta a seta de link externo do próprio Obsidian, nos sites e nos endereços de aplicativos.

### Aparência modificada

Com `aparencia-modificada: verdadeiro`, como na nota criada pelo Prisma, ele ajusta três detalhes do Obsidian:

- **Cor de destaque:** o texto sobre a cor de destaque fica claro ou escuro conforme ela, para ser sempre legível.
- **Ícone de expandir:** o ícone que abre a nota de um trecho incorporado fica centralizado na altura da primeira linha dele, seja título ou texto.
- **Obsidian Sync em português:** o estado da sincronização aparece em português, como **Sincronização: Completa**, no botão, na dica e no menu.

Para voltar ao original, use **Desativar a aparência modificada** no [menu da barra de status](#prisma-na-barra-de-status) ou escreva `aparencia-modificada: falso` no elemento Prisma da [nota Prisma](#nota-prisma).

Os indicadores, a aparência modificada e a interface modificada são independentes: cada um pode ficar ligado ou desligado sem mudar os outros.

### Barras no computador

Com `interface-modificada: verdadeiro`, como na nota criada pelo Prisma, ele organiza no computador as duas barras à esquerda e a barra direita:

- **Barra superior**, na linha das abas da barra lateral esquerda: Prisma, Nota Diária, Retroceder, Prosseguir, Marcadores e Procurar, com o Fechar à direita dele enquanto a pesquisa estiver aberta. As abas de outros plugins vêm depois.
- **Barra lateral**, na vertical: Página inicial, Favorito, Acessar a URL global, Inserir boas-vindas, Inserir o relógio transparente, Inserir a pesquisa nativa, copiadores, posicionamento, trancar e Criar nova nota. Os outros botões do Obsidian e dos plugins vêm depois.
- **Barra direita**, na linha das abas da barra lateral direita: só as outras abas. A pesquisa abre nela, sem lupa nem X.
- **Barra de status**, embaixo, à direita: o [Prisma](#prisma-na-barra-de-status), com um menu.

A ordem da barra lateral entra uma vez, também para quem já usava o Prisma. Depois, vale a sua: arraste os botões para onde quiser. Ela fica guardada no Obsidian, em cada aparelho, fora da nota Prisma e sem `data.json`.

Alguns botões da barra lateral vêm ocultos: Prisma, Nota Diária, Retroceder, Prosseguir, Marcadores, Procurar, [seus botões](#seus-botões), se houver, e Explorador de arquivos, nessa ordem, depois de Criar nova nota. Para exibir, clique com o botão direito em um espaço vazio da barra lateral e marque os que quiser. Esse menu segue a mesma ordem da barra. O botão da nota de hoje do Obsidian também fica oculto e sai desse menu, porque a Nota Diária do Prisma faz o mesmo.

Na barra superior, **Retroceder** some quando não há nota anterior, e **Prosseguir**, quando não há próxima. Os outros botões ocupam o espaço, e a seta volta quando houver nota para onde ir. Se ela sumir por causa do seu clique, isso acontece depois de um segundo, para o clique seguinte não cair no botão ao lado. As duas setas são um bloco só: ficam sempre juntas, nada entra entre elas e arrastar uma leva a outra, mesmo escondida.

**Marcadores** e **Procurar** acendem por um segundo ao clicar e não ficam acesos enquanto os painéis estão abertos.

Com o Prisma [destrancado](#trancar), a barra superior é sua para arrumar: arraste os botões para mudar a ordem e acrescente abas de outros painéis, arrastando-as para lá. Os botões do Prisma não saem da barra nem vão para outra janela; as abas que você acrescentou podem sair. Com o Prisma trancado, a barra não muda, e os cliques continuam funcionando. A ordem fica guardada em cada aparelho.

**Procurar** abre a pesquisa do Obsidian sempre na barra lateral direita, e o clique seguinte recolhe essa barra. O comando, o atalho e o clique em uma etiqueta também abrem a pesquisa na direita. Os Marcadores continuam na esquerda. No celular vale o mesmo para o botão Procurar da barra de navegação.

**Fechar** é o X à direita da lupa, na barra superior. Ele só aparece enquanto a pesquisa está à vista na barra direita e some quando ela fecha ou quando você abre outra aba. Fechar limpa o texto da pesquisa e recolhe a barra direita; o segundo clique em Procurar só recolhe e mantém o texto. Fechar a aba da pesquisa pelo atalho também só recolhe a barra. A lupa e o X são um bloco só: arrastar um leva o outro. Com o Prisma [destrancado](#trancar), arraste as outras abas da barra direita para mudar a ordem. Com o Prisma trancado, a barra direita também não muda.

**Obsidian Sync no canto superior direito.** Com o Sync conectado, o botão dele, com o estado da sincronização, fica à esquerda da seta para baixo, e o botão que abre a barra direita sai. O ícone do Sync sai também da barra de status, onde fica o Prisma. O clique mostra o menu do Sync. Ele aparece também nas janelas separadas. Para abrir a barra direita, use Procurar ou o comando do Obsidian que alterna essa barra. Sem o Sync conectado, o botão original continua no lugar.

O explorador de arquivos não aparece na barra superior. Para abri-lo com um clique, marque **Explorador de arquivos** na barra lateral, como acima.

#### Prisma na barra de status

O ícone do Prisma fica embaixo, à direita, na cor de destaque. Com mais de uma nota marcada, fica vermelho. O clique abre um menu, que começa com **Prisma: Configurado**:

| Opção | O que faz |
| --- | --- |
| Trancar ou Destrancar | O mesmo que o botão com o cadeado |
| Alternar copiadores | Passa para a próxima opção dos [copiadores](#copiadores), como o comando de mesmo nome |
| Alternar posicionamento | Passa para a próxima opção do [posicionamento](#posicionamento), como o comando de mesmo nome |
| Configurações do plugin | Abre a nota Prisma, ou a cria, já no código do elemento Prisma, com o cursor nos campos, como o botão de editar do elemento |
| Desativar ou Ativar os indicadores | Oculta ou mostra os [ícones ao lado dos links](#indicadores-dos-links) |
| Desativar ou Ativar a aparência modificada | Desliga ou liga a [aparência modificada](#aparência-modificada) |
| Desativar a interface modificada | Grava `interface-modificada: falso` na nota Prisma, sem abri-la |

As três últimas opções gravam a escolha na nota Prisma. As de trancar, dos copiadores, do posicionamento, dos indicadores e da aparência mostram um aviso curto com a nova escolha. Ao desativar a interface, o ícone some junto, e um aviso explica como ligar de novo.

Com a barra lateral esquerda recolhida, o Obsidian esconde também a barra superior. Os atalhos e os comandos continuam funcionando.

Para voltar às barras de antes, use **Desativar a interface modificada** no menu do Prisma da barra de status ou escreva `interface-modificada: falso` no elemento Prisma da [nota Prisma](#nota-prisma). As barras voltam a como eram, a pesquisa do Obsidian volta para a barra esquerda, se foi o Prisma que a mudou de lado, o botão da barra direita reaparece, a aba da pesquisa volta a ter a lupa, o ícone do Prisma sai da barra de status, o do Sync volta a ela, e o Prisma deixa visíveis só dois botões na barra lateral: Prisma e Trancar. A organização da barra lateral nova fica guardada para quando você ligar de novo.

### Botões da barra lateral

Esta seção vale para o celular, o tablet e o computador com `interface-modificada: falso`.

Com `interface-modificada: falso`, só Prisma e Trancar ficam visíveis. Os outros botões do Prisma ficam ocultos, disponíveis no menu. Isso vale no computador, no celular e no tablet.

Na primeira vez, os botões do Prisma entram no topo da barra lateral. Depois disso, vale a ordem que você definir. Atualizar o plugin não muda os botões que você arrumou.

- **No computador:** Página inicial, Favorito, Acessar a URL global, Inserir boas-vindas, Inserir o relógio transparente, Prisma, Inserir a pesquisa nativa, copiadores, posicionamento, trancar, Criar nova nota, Retroceder e Prosseguir.
- **No celular e no tablet**, menos no [celular Android](#android-sem-a-interface-nativa): Prisma, Página inicial, Favorito, Acessar a URL global, Inserir boas-vindas, Inserir o relógio transparente, Inserir a pesquisa nativa, copiadores, posicionamento, trancar, Criar nova nota, Retroceder e Prosseguir.

No celular e no tablet com `interface-modificada: verdadeiro`, Página inicial, Favorito e Acessar a URL global vêm ocultos, e os outros, visíveis, menos no celular Android. Esses três usam a nota marcada, como os comandos correspondentes. O botão Acessar a URL global mostra o nome do link quando o campo `url-global` tem um: com `url-global: [Índice](https://p.pedromx.com/indice)`, ele se chama **Índice**. Só com o endereço, ou sem o campo, continua **Acessar a URL global**. Para exibir ou ocultar:

- No computador, clique com o botão direito em um espaço vazio da barra lateral e marque os botões que quiser.
- No celular, com a interface nativa desligada, abra as configurações do Obsidian, vá em **Interface** e edite os itens do menu da barra lateral.

A escolha de exibir ou ocultar cada botão também é mantida ao atualizar o plugin, separada para o campo ligado e desligado. A ordem e a exibição dos botões são guardadas em cada aparelho.

### Barras e gesto no celular

A partir do Obsidian 1.16 para celular, com a interface nativa ligada, as barras aceitam comandos. O Prisma define:

- **Barra de navegação:** Prisma, Nota diária, Retroceder, Prosseguir, Marcadores e Procurar em todos os arquivos. Os botões que não cabem na largura da tela ficam no menu **•••**. Procurar abre a pesquisa na barra lateral direita.
- **Barra de edição**, acima do teclado: Comandos, Desfazer, Refazer, Inserir boas-vindas, Inserir o relógio transparente e Inserir a pesquisa nativa. Depois seguem os botões que você já tinha, na mesma ordem. Vale também no tablet.
- **Puxar para baixo:** **Prisma: Abrir a página inicial**. Este padrão entra uma vez em cada aparelho, com `interface-modificada` ligada, e a ação que você já tiver escolhido é mantida. Para mudar, abra as configurações do Obsidian e vá em **Interface**.
- **Obsidian Sync no cabeçalho**, só em celulares Android: com o Sync conectado, o botão dele, com o estado da sincronização, fica no lugar do botão da barra lateral direita, antes dos três pontinhos. O botão do Sync na parte de baixo da barra lateral direita continua lá, como no Obsidian. Para abrir a barra direita, deslize o dedo da direita para a esquerda. Sem o Sync, o cabeçalho não muda.

#### Android sem a interface nativa

Com a interface nativa do Obsidian desligada em um celular Android e `interface-modificada: verdadeiro`, o Prisma arruma as barras que o próprio Obsidian desenha:

- **Barra de baixo:** os mesmos botões da barra de navegação com a interface nativa: Prisma, Nota diária, Retroceder, Prosseguir, Marcadores e Procurar. Depois vêm Criar nova nota e o botão do menu. Retroceder e Prosseguir somem quando não há para onde ir. Se você mudou a barra de navegação com a interface nativa ligada, vale a sua escolha, com Criar nova nota no fim.
- **Menu dos três traços:** igual ao [menu vertical do computador](#barras-no-computador), com os mesmos itens, na mesma ordem e com a mesma marcação: começa por Página inicial, Favorito e Acessar a URL global. Depois de Criar nova nota, vêm ocultos Prisma, Nota Diária, Retroceder, Prosseguir, Marcadores, Procurar, [seus botões](#seus-botões) e Explorador de arquivos. Isso é aplicado uma vez; depois, vale a sua escolha.
- **Cabeçalho:** com o Sync conectado, o botão dele fica à esquerda dos três pontinhos, no lugar do botão do modo leitura, que continua dentro dos três pontinhos. Sem o Sync, o botão do modo leitura fica.

Com `interface-modificada: falso`, as barras voltam a ser as do Obsidian.

Em versões anteriores do Obsidian, a barra de navegação não aceita comandos, e na barra de edição o primeiro botão é a Paleta de comandos.

As duas barras são organizadas uma vez em cada aparelho, quando `interface-modificada` está em `verdadeiro`. Depois, vale o que você mudar nelas em **Interface**, nas configurações do Obsidian. Com `interface-modificada: falso`, voltam as barras que você tinha antes, sem os botões que o Prisma acrescentou, e puxar para baixo volta à ação do Obsidian. Ao ligar de novo, a organização do Prisma é aplicada outra vez.

Na barra de navegação, o botão Prisma abre a nota Prisma, ou a cria se ela não existir. Com a nota [trancada](#trancar), ele faz o que está no campo [`acao`](#campo-acao).

Nela, Retroceder e Prosseguir ficam ocultos quando não há nota para onde ir, e voltam quando houver. O mesmo vale para a [barra superior do computador](#barras-no-computador). Nos outros lugares, continuam visíveis e apagados.

### Copiadores

O botão de copiadores da barra lateral passa por três opções e grava a escolha no campo `copiar` da [nota Prisma](#nota-prisma):

| Botão | `copiar` | O que faz |
| --- | --- | --- |
| Exibindo copiadores | `1` ou `10` | Aparecem ao passar o mouse no cabeçalho |
| Mantendo copiadores | `2` ou `20` | Ficam sempre visíveis nos cabeçalhos |
| Ocultando copiadores | `0` | Não aparecem |
| Configurar copiadores | Sem a nota, sem o campo ou vazio | O clique cria o que faltar, com `copiar: 1`, e leva à linha do campo |

Com `10` no campo, o botão passa a `20` e depois a `0`. De `0`, ele volta sempre a `1`.

Para uma exceção em uma nota, use nela a propriedade `copiar`, de um destes tipos:

- **Caixa de seleção:** desmarcada, os copiadores aparecem ao passar o mouse; marcada, ficam sempre visíveis.
- **Número:** `0` oculta, `1` exibe ao passar o mouse e `2` mantém sempre visíveis. É o tipo que permite ocultar os copiadores em uma só nota.

Na versão 3.2.0, a caixa desmarcada ocultava os copiadores. Para ocultar em uma nota, use agora o número `0`.

Sem a propriedade, ou com outro valor, a nota segue o elemento Prisma. A propriedade funciona mesmo sem uma nota Prisma. Um trecho incorporado segue a nota de onde ele vem.

Cada cabeçalho tem um botão de cópia:

| Ação | O que é copiado |
| --- | --- |
| Clique | Conteúdo da seção, sem o título nem as subseções |
| `Ctrl` + clique | Somente o título |
| `Ctrl+Alt` + clique | Título e conteúdo, sem as subseções |
| `Ctrl+Shift` + clique | Título, conteúdo e subseções |

Cole com `Ctrl+Shift+V` para inserir como texto simples. Se o plugin Copy Section ou Copiar Seção estiver ativo, os copiadores do Prisma ficam ocultos.

### Ícones das propriedades

As propriedades do Prisma têm ícones próprios, e os valores válidos aparecem na cor de destaque, inclusive um `criado` escrito como texto, como `2026-12-24`:

| Propriedade | Ícone |
| --- | --- |
| `criado` | Calendário |
| `modificado` | Quadrado com lápis |
| `copiar`, caixa de seleção | Páginas com `−` desmarcada e com `✓` marcada |
| `copiar`, número | Páginas com `×` em `0`, `−` em `1` e `✓` em `2` |
| `posicionar` | Muda com o valor: seta para cima no início, seta para baixo no fim (com barra em `9`, sem barra em `8` e só a ponta em `7`), `H1` a `H6` nos cabeçalhos e sinal de proibido em `99`, vazio ou inválido |
| `prisma` | Pirâmide |

### Colagem corretiva

Ao colar um texto de várias linhas pela área de transferência do teclado do celular, o Obsidian pode apagar quebras de linha em outros pontos da nota, ao lado de propriedades, elementos, tabelas e linhas horizontais. É um erro do próprio Obsidian, que acontece mesmo sem plugins.

O Prisma corrige essa colagem por padrão, mesmo sem o campo ou sem uma nota marcada. Para usar a colagem do Obsidian, use `colagem-corretiva: falso` no elemento Prisma da [nota Prisma](#nota-prisma). A opção não tem botão nem propriedade.

Ela não age dentro de tabelas. Se o teclado ainda estiver sublinhando a palavra que você digita, dê um espaço antes de colar.

### Trancar

O botão com o cadeado, na barra lateral, tranca ou destranca. Trancar impede mudanças sem querer no Boas-vindas, no Relógio transparente e na Pesquisa nativa. O elemento Prisma não é trancado: dá para editar sem destrancar. O botão grava a escolha no campo `trancar` da [nota Prisma](#nota-prisma):

| Botão | `trancar` | O que faz |
| --- | --- | --- |
| Destrancado, com o cadeado aberto | `falso` | Tudo pode ser editado. É o padrão, também sem o campo ou sem uma nota marcada |
| Trancado, com o cadeado fechado | `verdadeiro` | Impede editar e apagar os outros elementos no editor e mudar a [barra superior e a barra direita](#barras-no-computador) do computador |

O botão acompanha também o que você mudar direto na nota. O comando **Prisma: Trancar/Destrancar** faz o mesmo e aceita um atalho. Trancado:

- O código não abre na visualização em tempo real: o elemento continua desenhado mesmo ao abrir a nota nele, clicar, selecionar ou usar as setas, e o cursor passa por cima.
- Apagar, recortar, colar por cima, mover linhas e substituir não alteram o elemento. Se a seleção tiver texto e elementos, só o texto muda.
- No modo de código-fonte, você pode ver e copiar o código, mas não alterar.
- Um elemento que você está digitando ou acabou de colar fica livre até o cursor sair dele.

Quando uma mudança é impedida, um aviso explica como destrancar: clique no botão **Trancado** ou use o comando **Prisma: Trancar/Destrancar**, que também está na busca de comandos do celular.

Trancar vale só para o que você faz no editor. Não impede excluir a nota, desfazer uma inserção recente, nem mudanças feitas pela sincronização, por outros plugins ou fora do Obsidian. Também não alcança elementos dentro de callouts nem as pesquisas incorporadas com `!((...))`. Com a colagem corretiva desligada, um texto de várias linhas colado pelo teclado do celular ao lado de um elemento pode ser recusado.

### Posicionamento

O botão de posicionamento alterna onde o cursor fica ao abrir uma nota e grava a escolha no campo `posicionar` da [nota Prisma](#nota-prisma): início (`0`), fim (`9`), primeiro cabeçalho 1 a 6 (`1` a `6`), último cabeçalho 1 a 6 (`10` a `60`) ou desligado (`99`), nessa ordem. Na nota, você pode usar qualquer valor da tabela. Com `999`, o botão mostra **Posicionamento desativado**; com os outros valores, **Posicionamento personalizado**. Nesses casos, o clique volta ao início da nota (`0`) e segue a ordem normal.

Em dois casos, o clique leva à linha do campo `posicionar` da nota Prisma, para você ajustar o valor:

- **Configurar o posicionamento** aparece sem a nota Prisma, sem o campo ou com ele vazio. O clique também cria o que falta, com `posicionar: 0`.
- **Posicionamento personalizado** com um valor que não está na tabela. O clique não altera o valor.

Nos dois, as notas abrem no início, que é o padrão, exceto as que têm a propriedade `posicionar`.

Para uma exceção em uma nota, use nela a propriedade numérica `posicionar`, com os mesmos valores, que prevalece sobre a nota Prisma:

| Valor | Posição |
| --- | --- |
| `0` | Início da nota, depois das propriedades e dos elementos do Prisma |
| `1` a `6` | Primeiro cabeçalho 1 a 6 |
| `7` | Fim absoluto: na leitura, rola até depois das notas de rodapé; na edição, o cursor fica no último caractere |
| `8` | Última linha de todas, mesmo que seja uma nota de rodapé |
| `9` | Fim da nota: a última linha antes das notas de rodapé finais |
| `10`, `20`, `30`, `40`, `50` e `60` | Último cabeçalho 1 a 6 |
| `100`, `200`, `300`, `400`, `500` e `600` | Fim da seção do primeiro cabeçalho 1 a 6 |
| `1000`, `2000`, `3000`, `4000`, `5000` e `6000` | Fim da seção do último cabeçalho 1 a 6 |
| `99` | Desligado. No elemento Prisma, uma nota com a propriedade ainda usa a posição dela |
| `999` | Desativado em todo o cofre, sem considerar a propriedade das notas. Só vale no elemento Prisma |

O botão mostra o nome e o ícone da opção, em que `N` é o nível do cabeçalho:

| Valor | Nome no botão | Ícone no botão |
| --- | --- | --- |
| `0` | Posicionamento ao início da nota | Seta para cima com barra |
| `9` | Posicionamento ao fim da nota | Seta para baixo com barra |
| `1` a `6` | Posicionamento no primeiro cabeçalho N | `H1` a `H6` |
| `10` a `60` | Posicionamento no último cabeçalho N | `H1` a `H6` |
| `99` | Posicionamento desligado | Sinal de proibido |
| `999` | Posicionamento desativado | Sinal de proibido |
| Qualquer outro valor | Posicionamento personalizado | Controles deslizantes |
| Sem o campo ou sem valor | Configurar o posicionamento | Ponteiro do mouse |

Nas notas, a propriedade `posicionar` mostra o ícone de cada valor, como descrito em [Ícones das propriedades](#ícones-das-propriedades).

Em `0`, `9` e nos cabeçalhos (`1` a `6` e `10` a `60`), um decimal de `.1` a `.9` escolhe a linha: `0.4` é a quarta linha da nota, `9.1` é a mesma linha do `9`, `9.2` é a de cima e `1.3` é a terceira linha da seção do primeiro cabeçalho 1, contando o cabeçalho. O cursor não é colocado dentro dos elementos do Prisma. Links para um título ou bloco e o campo `foco` da Pesquisa nativa têm prioridade. Retroceder, Prosseguir e as setas dos elementos não usam o posicionamento.

## Elementos

- [Pesquisa nativa](README-pesquisa-nativa.md)
- [Boas-vindas](README-boas-vindas.md)
- [Relógio transparente](README-relogio-transparente.md)
