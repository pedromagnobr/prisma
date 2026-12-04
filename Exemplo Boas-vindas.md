# Boas-vindas

Troque os caminhos abaixo por PNGs do seu cofre. Sem esses arquivos, as laterais ficam vazias e o ícone permanece centralizado.

Para comparar proporções, use uma imagem 5:1 à esquerda e uma 1:1 à direita. As duas ocupam áreas de mesma largura, com cada imagem centralizada. A quadrada mantém a altura do ícone; a larga tem a altura ajustada para equilibrar a composição. As posições e a simetria são preservadas, sem distorção nem recorte.

## Padrão de inserção

```boas-vindas
perfil: nenhum
frase: ***Boas-vindas***
icone: cafe
esquerda: nenhum
direita: nenhum
recuo: 1
```

## Com imagens

```boas-vindas
perfil: principal
frase: **Boas-vindas** ao *meu cofre*
esquerda: [[Anexos/imagem1.png]]
icone: leitura
direita: [[Anexos/imagem3.png]]
```

## Outro ícone

```boas-vindas
perfil: nenhum
frase: Hora de organizar as ideias
esquerda:
icone: cafe
direita:
```

## Somente a frase

```boas-vindas
perfil: nenhum
frase: ***Boas-vindas***
esquerda: nenhum
icone: nenhum
direita: nenhum
```

## Somente o ícone

```boas-vindas
perfil: nenhum
frase: nenhum
icone: cafe
esquerda: nenhum
direita: nenhum
recuo: 1
```

Somente ícone e somente frase usam a mesma altura de base. Frase vazia, omitida ou `nenhum` não reserva uma linha adicional.

Se o campo `icone` estiver vazio ou ausente, não aparece ícone. Para testar a posição das imagens, use `recuo: 0`, `1`, `2` ou `3` em um bloco com imagens: quanto maior o número, mais perto do centro elas ficam. Sem esse campo, o recuo é `1`. Os ícones `data` e `hora` mostram o calendário e o relógio.

## Usar o modelo de outra nota

O exemplo abaixo usa o perfil principal de uma nota chamada Sumário. Se ele não existir, usa a frase e o ícone locais.

```boas-vindas
perfil: [[Sumário]].perfil.principal
frase: Boas-vindas
esquerda:
icone: sol
direita:
```

## Links na frase

```boas-vindas
perfil: nenhum
frase: Abrir o [[Sumário|início]] ou o [Índice](https://p.pedromx.com/indice/)
esquerda:
icone: favorito
direita:
```

## Anexo como link

```boas-vindas
perfil: nenhum
frase: Consultar [[Anexos/manual.pdf|o manual]]
esquerda:
icone: nota
direita:
```
