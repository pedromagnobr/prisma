# Prisma

**Pesquisa, navegação e atalhos dentro das suas notas do Obsidian.**

Transforme uma nota diária, um índice ou um painel no ponto de partida do seu cofre. Com o Prisma, você pode encontrar uma seção, editar o resultado ali mesmo e seguir para a próxima nota sem perder o fio da leitura.

## O que você pode fazer

- **Pesquisar dentro da nota.** Encontre trechos e filtre os resultados por cabeçalhos, etiquetas, links e anexos. Abra ou edite o trecho direto no resultado e incorpore buscas em outras notas.
- **Criar uma entrada para o seu cofre.** Monte um Boas-vindas com texto, ícone, imagens e setas de navegação. Use um trecho mais curto quando o espaço apertar.
- **Acessar seus destinos favoritos.** Reúna a página inicial, notas e URLs em botões e atalhos. Marque uma nota com a caixa de seleção `prisma` para torná-la o destino do comando **Prisma: Abrir**.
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
elementos: todos
pagina-inicial: [[Minha página inicial]]
```
````

Outros comandos úteis:

- **Prisma: Abrir** (`Alt+Home`) abre a nota marcada com a propriedade `prisma` do tipo caixa de seleção. Sem uma nota marcada, abre a página do Prisma na comunidade.
- **Prisma: Exibir ou ocultar os copiadores** controla os botões de cópia nos cabeçalhos.
- **Prisma: Posicionamento ao início da nota** alterna onde o cursor fica ao abrir uma nota.
