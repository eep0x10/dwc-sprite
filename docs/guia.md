# Guia técnico

Consulte [Animações reutilizáveis](animacoes.md) para exportar GIFs a partir de qualquer atlas compatível.

[Voltar ao projeto](../README.md) · [Exemplo completo](../examples/examon.cjs)

## Desenho e exportação

O inicializador copia [o modelo](../assets/design.cjs) e [o renderizador](../assets/grade.cjs) em uma pasta nova. Ele recusa uma pasta existente. Ao rodar novamente o renderizador, os arquivos gerados na pasta do estudo serão substituídos. Preserve uma cópia da versão aprovada antes de revisar.

O módulo de desenho exporta `name`, `side`, `colors`, `poses` e `draw`, com callback `outline` opcional desde a revisão v4.4. Use um nome simples começando por letra, lado inteiro entre 8 e 512, até 15 cores hexadecimais minúsculas sem # e 16 identificadores únicos. Reserve o índice 0 para transparência. Os dois primeiros quadros compõem a tira de repouso.

| Função | Para que serve |
| --- | --- |
| `part(id, z)` | Começa uma peça com nome único e profundidade igual ou maior que a anterior |
| `at(dx, dy, fn)` | Desloca as coordenadas locais durante a execução de uma função |
| `dot(c, x, y)` | Pinta um pixel na grade |
| `L(c, x1, y1, ...)` | Liga vértices por segmentos de um pixel |
| `P(c, x1, y1, ...)` | Fecha e preenche um polígono |
| `keep(id, mínimo, cores)` | Confere a quantidade visível da peça no fim da pose, opcionalmente só nas cores indicadas |

Por exemplo, `keep('visor', 4, [5, 6])` exige quatro pixels claros no visor, mesmo após desenhar a bobina. Defina pelo menos uma proteção por desenho. Dimensione os limites pela anatomia. O modelo de torso é um ponto de partida e falha na validação de uma folha completa se for usado sem alterações.

O atlas usa coordenadas locais com origem superior esquerda. Cada retângulo registra x, y, largura e altura. A âncora é o centro da borda inferior. O modelo descreve um personagem voltado para a esquerda. Confira orientação e formato antes de exportar para outro motor.

## Contorno opcional por material

`outline({color,part,up,left,down,right,x,y,mode})` recebe índices da paleta, a peça proprietária e a posição local. Zero nos vizinhos representa transparência ou exterior da célula. O retorno deve ser índice inteiro opaco de 1 até o último da paleta. A passagem ocorre depois do desenho e antes de `keep()`, sobre os pixels opacos com algum vizinho ortogonal transparente. Uma cópia imutável preserva a leitura dos vizinhos. O callback não altera a máscara alfa.

Escolha tinta por material e orientação de luz, como no [Examon atual](../examples/examon.cjs). Preserve preto interno, olhos e separações anatômicas. Não automatize opacidade nem transforme todos os contornos em uma só cor. Compare medianas e rampas por material com referências da mesma fase, primeiro em 1× nos fundos de arena. As estatísticas agregadas do validador são sinais para revisão, não um alvo universal.

## Testes e revisões

Execute o [exemplo do README](../README.md#gerar-o-examon) após alterar os scripts. Com o Python do ambiente ativo, use estas variações conforme os insumos disponíveis.

```sh
python scripts/validar.py estudo
python scripts/validar.py estudo --referencia tira.png
python scripts/validar.py revisao --base estudo --mudar guard glide
python scripts/validar.py estudo --zip estudo.zip
python scripts/validar.py estudo --contorno modelo.png
python scripts/validar.py revisao --base estudo --apenas-cor
```

- A referência é uma tira horizontal de células quadradas. O teste exige o mesmo lado e caixas de opacidade idênticas nos dois primeiros quadros.
- A comparação entre pastas verifica se o conjunto de poses alteradas corresponde exatamente aos IDs indicados.
- `--contorno` compara as estatísticas da borda com a primeira pose de uma tira horizontal de células quadradas, sem exigir caixas iguais.
- `--apenas-cor` exige `--base` e mantém a máscara alfa de todas as poses. Sem `--mudar`, pode alterar cores de qualquer pose. Com `--mudar`, restringe o conjunto exato de poses alteradas. Não verifica sozinho a preservação das cores internas.
- O ZIP de estudo deve conter todos os arquivos da pasta diretamente na raiz. A opção compara nomes, integridade e conteúdo. Use esta opção com o pacote da arte, separado do download do repositório.
- Para provar a reconstrução, copie só `design.cjs` e `grade.cjs` para uma pasta vazia e execute `node grade.cjs`. Compare a folha e o atlas com a versão anterior usando a mesma versão do Node.

O [validador](../scripts/validar.py) verifica transparência binária, contorno conectado em oito direções, margem nas laterais e no topo, apoio inferior, furos isolados, recortes e ampliações. Uma silhueta repetida gera um aviso para revisão. Quadros idênticos geram erro. Efeitos separados do corpo devem ser tratados em outra folha.

## Revisar uma peça sem alterar o restante

Leia [o caso ShineGreymon Burst Mode v6](../references/shinegreymon-bm.md) e
[o exemplo reproduzível](../examples/shinegreymon-bm/README.md). Use a versão
aprovada como base e declare as camadas permitidas antes de editar.

```powershell
node scripts/comparar-camadas.cjs base/design.cjs nova/design.cjs tail
python scripts/comparar-gif.py base/burst.gif nova/burst.gif
node scripts/testar-escopo.cjs
python scripts/testar-gif.py
python scripts/verificar-exemplo-bm.py
```

`comparar-camadas.cjs` executa o contrato nativo de desenho, incluindo `P`, `L`,
`at`, visibilidade e contorno. Exige lado, paleta e IDs/ordem das poses iguais.
Compara índice de cor e proprietário final, rejeitando qualquer pixel cujo
proprietário antigo ou novo esteja fora das peças autorizadas. Isso cobre
oclusões, limpeza de furos e mudanças de camada com cor idêntica. Não inspeciona
pixels ocultos ou nomes de camadas falsificados; revise a fonte e a prévia.
Não substitui `validar.py`, que verifica os PNGs exportados e o atlas.

`comparar-gif.py` compara cada duração, quantidade de quadros, dimensões e loop.
Não prova ordem semântica nem igualdade da arte, que deve mudar numa revisão.
No exemplo aprovado, hashes e a sequência explícita completam essa prova.
Os testes negativos demonstram que pés/limpeza/sobreposições fora de escopo e
troca de pausas com o mesmo total são rejeitados. Ambos os scripts são locais e
não acessam serviços externos. Pillow é o mesmo requisito do validador existente.

## Privacidade e contribuição

Os scripts incluídos operam em arquivos locais. O arquivo de desenho é código executável. Revise módulos de terceiros antes de rodá-los. Ao usar um assistente, compartilhe somente referências que possa enviar ao serviço.

Para contribuir, descreva a pose afetada, o resultado esperado e o comando de reprodução. Use um exemplo original pequeno, execute a validação e confira a prévia em tamanho real e ampliada. Exclua capturas pessoais, credenciais, ambientes virtuais e arquivos de jogos.

## Conferir o Examon v4.4

Na raiz do repositório, com Pillow instalado, execute `python scripts/validar.py references/examon`. O resultado esperado é uma folha de 312 × 312 px com 16 poses e 15 cores visíveis. Confira a [comparação visual](../references/revisao.md#examon-v44) depois do teste.

O [GIF de revisão](../references/examon/examon.gif) tem 78 quadros em 520 × 440 px. Ele reutiliza as 16 poses com pausas e deslocamentos. O [atlas](../references/examon/atlas.json) descreve recortes e âncoras. Para integrar ao jogo, use os PNGs transparentes e controle os tempos e a trajetória no motor. A sombra e o fundo do GIF pertencem à prévia.
