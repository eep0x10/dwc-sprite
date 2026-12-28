# Segunda criação: ShineGreymon Burst Mode

![Folha v6 aprovada](shinegreymon-bm/previa.png)

Este estudo acrescenta um caso de anatomia e revisão restrita ao roteiro do
[Examon](revisao.md). A versão aprovada é a **v6**, construída sobre a **v4**.
A aprovação da v4 tinha uma exceção: trocar a cauda inteiramente de fogo por
placas prateadas, com friso vermelho e chama apenas na ponta. O pedido não
autorizava redesenhar os pés, mudar a postura ou alterar a animação.

## Referências com funções diferentes

| Entrada | Função no estudo |
| --- | --- |
| Forma base local | Postura, apoio das pernas e desenho dos pés |
| Referências do usuário | Chifre frontal, focinho, olho, elmo e armadura |
| Imperialdramon FM | Duas caixas de repouso exatas: 59 × 52 e 58 × 50 px |
| Examon | Linguagem de pixel art e legibilidade, sem substituir a anatomia |
| v4 aprovada | Base congelada para o restante da revisão |

Versões anteriores falharam no rosto, no corpo, na asa e no tamanho. Usar um
personagem já desenhado como molde completo não preservou a identidade da
espécie. A v5 também mudou os pés e a animação além do pedido. A correção foi
retomar a v4 e aplicar somente a troca de cauda, preservando o que já estava
aprovado. Não use o número de versão mais alto como sinônimo de base válida.

## O que precisa permanecer igual

Congele paleta, lado da célula, IDs e ordem das poses, repousos, postura, pernas,
pés e tempos. Compare as camadas visíveis e os pixels resultantes em todas as
16 poses. São permitidas alterações quando **ambos** os pixels, antigo e novo,
pertencem à cauda ou à transparência; um pixel de corpo coberto pela nova cauda
deve reprovar. Mudanças de proprietário com cor igual também merecem rejeição.

O fechamento automático de furos provocou nove alterações fora da cauda em um
ensaio. A limpeza é uma transformação do desenho e precisa da mesma comparação
da revisão principal. Na v6, a fonte preserva explicitamente quatro pixels de
borda de `body`/`shield` que a cauda antiga influenciava. Isso registra uma
correção específica da aprovação, não uma lista universal de coordenadas.

```powershell
node scripts/comparar-camadas.cjs examples/shinegreymon-bm/base/design.cjs examples/shinegreymon-bm/design.cjs tail
python scripts/verificar-exemplo-bm.py
```

O primeiro teste relata 16 poses, 2722 posições alteradas e zero posições fora
do escopo, contando também mudanças de proprietário. O teste completo gera
as duas versões em uma pasta temporária, confere 49 hashes registrados e as
referências, valida folhas/atlas/poses, caixas de repouso e tempo GIF.

## Tempo e movimento

O [GIF principal](shinegreymon-bm/burst.gif) mantém 27 quadros e 7580 ms, com
loop infinito. A [respiração](shinegreymon-bm/repouso.gif) tem dois quadros de
270 ms. Compare durações por índice; um total igual pode ocultar pausas trocadas.
O teste temporal não identifica semanticamente uma pose. Neste exemplo, a
sequência está explícita em `grade.cjs` e os hashes aprovados detectam troca de
conteúdo e ordem. Para novos estudos, preserve uma referência equivalente.

O [exemplo](../examples/shinegreymon-bm/README.md) explica reprodução, exercícios
negativos, direitos e limites. Não há teste de execução no jogo nesta entrega.
Uma inspeção real precisa registrar versão do jogo, cenário e ações observadas;
uma prévia animada não comprova colisão, física, deslocamento nem integração.
