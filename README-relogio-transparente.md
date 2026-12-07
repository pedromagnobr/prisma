# Relógio Transparente

**Repositório:** [pedromagnobr/prisma](https://github.com/pedromagnobr/prisma)

O relógio não exibe descrições ao passar o mouse, inclusive dentro dos resultados da Pesquisa nativa. A descrição **Inserir o relógio transparente** permanece no botão de inserção da barra lateral.

Relógio com segundos e data em português, fundo transparente e aparência adaptada às cores e à fonte do Obsidian. Pode aparecer dentro de notas e na barra lateral.

## Instalação

Este componente faz parte do plugin **Prisma**. Instale e ative somente Prisma para usar os três blocos. Desative a versão independente deste componente. Consulte o [README do Prisma](README.md).

## Inserir na nota

Use a lupa da paleta de comandos para localizar **Prisma: Inserir o relógio transparente**, ou clique no ícone de relógio da faixa lateral enquanto edita uma nota. O bloco é:

````markdown
```relogio-transparente
perfil: nenhum
ajuste: 0ms
formato: 24h
fuso: UTC-03:00
```
````

Na visualização ao vivo, tire o cursor de dentro do bloco para renderizá-lo. Ele também funciona no modo de leitura. Para abrir o relógio lateral, use **Abrir relógio na barra lateral** na paleta de comandos.

## Campos

| Campo | Valores | Se ausente |
| --- | --- | --- |
| `ajuste` | Inteiro em milissegundos ou texto como `+1000ms`, `-1000ms`, `0ms` | Sem ajuste. |
| `formato` | `24h` ou `12h` | `24h`. |
| `fuso` | Deslocamento fixo como `UTC-03:00` ou `UTC+04:00` | Fuso local do aparelho. |
| `perfil` | Nome, referência a outro bloco ou `nenhum` | Configuração local, sem sincronização. |

Para usar o fuso local, remova a linha `fuso:`; uma linha vazia não é um fuso válido. O intervalo aceito vai de UTC-14:00 a UTC+14:00. O deslocamento é fixo e não acompanha automaticamente alterações sazonais de um local.

`ajuste` desloca somente a hora mostrada pelo relógio; não muda o horário do aparelho. Use inteiros. No formato 12h, aparece AM ou PM. Somente os quatro campos acima são aceitos.

## Perfis

`perfil: [[Nota]]` é inválido e gera um aviso. Para herdar outro bloco, informe a referência completa: `perfil: [[Nota]].perfil.perfil` ou `perfil: [[Nota]].linha.13`. Nomes locais de modelo, `perfil: nenhum` e campo vazio continuam válidos.

Um nome identifica este bloco como modelo:

````markdown
```relogio-transparente
perfil: perfil
ajuste: 0ms
formato: 24h
fuso: UTC-03:00
```
````

Em outra caixa, referencie o modelo pelo nome:

````markdown
```relogio-transparente
perfil: [[Minha nota]].perfil.perfil
```
````

Ou pela linha da abertura do bloco:

```text
perfil: [[Minha nota]].linha.13
```

Esse número é a linha real do arquivo, começando em 1 e incluindo YAML e linhas vazias. A linha deve ser a abertura do bloco de relógio e o bloco de destino deve ter um perfil configurado. A referência por nome evita depender do número da linha.

Nomes de perfil não aceitam espaços: use `perfil_celular`. Referências de nomes diferenciam maiúsculas de minúsculas. `perfil: nenhum`, vazio ou ausente desativa a referência a outro modelo. Um nome sozinho identifica o próprio bloco; não procura automaticamente outro modelo pelo cofre.

A referência aplica a configuração completa do modelo; não mescla campo a campo com os valores locais. Ela pode encadear referências. Quando uma referência não é encontrada, é incoerente ou forma um ciclo, o relógio mantém sua configuração local. Valores locais inválidos ainda precisam ser corrigidos.

## Aparência

A moldura externa do bloco e o botão nativo de editar bloco ficam ocultos nos três elementos, inclusive ao passar o mouse ou focar o bloco. As divisórias do relógio e os contornos próprios dos campos e filtros da pesquisa são preservados.

A hora se adapta à largura disponível. Os divisores usam a cor de destaque; o texto acompanha as cores e a fonte do Obsidian. SPSCOM.css mantém o destaque laranja e Pessoal.css usa amarelo `#FFD700`. Ative somente uma dessas variantes por vez.

## Exemplo

Copie `Exemplo.md` para uma pasta visível do cofre e renomeie a cópia para **Exemplo Relógio Transparente.md**. A nota apresenta um modelo e outro relógio que referencia esse modelo. Os documentos guardados em `.obsidian/plugins/` não aparecem como notas normais até serem copiados para fora dessa pasta.
