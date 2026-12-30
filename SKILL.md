---
name: dwcsprite-skill
description: Crie, refine e valide sprites e spritesheets nativos de Digimon no estilo de Digimon World Championship para o idigipet, inclusive poses, escala, sobreposições de pixel art e revisão de atlas.
---

# DWCsprite-skill

## Animações reutilizáveis

Depois de validar a folha, use `python scripts/exportar-gif.py PASTA animations/repouso.json --saida PASTA/gifs`.
Para caminhada, ataque, defesa e descanso, use `animations/acoes.json`. Leia o
[guia de animações](docs/animacoes.md) para mapear IDs com `--aliases`, definir
novas sequências ou reproduzir os tempos aprovados. Trabalhe em uma pasta
separada das referências. Não sobrescreva uma aprovação. Confira a sequência,
a duração de cada quadro e o retorno ao início em reprodução.

## Pixel art de World Championship

Use as referências do usuário para a anatomia e sprites do mesmo estágio para tamanho e linguagem visual. Separe estudo, revisão e integração conforme o pedido. Para recriar o processo do Examon ou revisar artefatos, leia [o roteiro visual](references/revisao.md).

Para a segunda criação, consulte [ShineGreymon Burst Mode v6](references/shinegreymon-bm.md)
e o [exemplo reproduzível aprovado](examples/shinegreymon-bm/README.md). O Examon
orienta a linguagem visual; não deve impor rosto, corpo, asas ou proporções a
outra espécie. Use a forma base local para postura e as referências do usuário
para chifre frontal, focinho, olho, elmo e armadura. Escolha explicitamente o
sprite de escala; neste estudo foi Imperialdramon FM, com duas caixas de repouso
exatas, não apenas altura aproximada.

## Revisões com escopo fechado

- Antes de editar, registre versão aprovada, peça autorizada e o que fica
  congelado: postura, pernas, pés, escala, paleta, ordem de poses e tempos. Na
  v6, a única mudança autorizada foi a cauda: placas prateadas com friso vermelho
  e chama apenas na ponta. A v5 alterou indevidamente pés e animação; retome a
  v4 aprovada em vez de construir sobre uma revisão rejeitada.
- Nomeie camadas com `part()` e teste pixels finais e seus proprietários nos
  dois lados da comparação. Uma cauda nova não pode cobrir pixels aprovados
  de corpo, pés ou equipamento. Preservar apenas máscara ou caixa não prova
  preservação da anatomia. Use `node scripts/comparar-camadas.cjs base/design.cjs
  nova/design.cjs tail` e exija saída sem alterações fora do escopo. O teste
  executa JavaScript local: revise fontes recebidas antes de usar.
- Confira também o resultado após limpeza de componentes e fechamento de furos.
  Um ensaio deste estudo alterou nove pixels fora da cauda nessa etapa; o teste
  deve falhar mesmo que o reparo pareça pequeno. Corrija na fonte sem redesenhar
  partes aprovadas e sem relaxar o limite para fazer a revisão passar.
- Compare todos os tempos GIF com `python scripts/comparar-gif.py base/burst.gif
  nova/burst.gif`. O teste confere cada duração, quantidade, tamanho e loop.
  Não prova por si a ordem semântica das poses; confira a sequência da fonte e
  reproduza os hashes aprovados quando disponíveis. Regere folha, atlas e GIF
  juntos, preservando os tempos aprovados.
- Execute [os exercícios negativos e a reconstrução](examples/shinegreymon-bm/README.md).
  Inspecione rosto, corpo, asas, tamanho, pernas e pés em 1× e ampliação inteira.
  Informe separadamente aprovação do usuário, prova automatizada e teste no
  jogo. Só declare integração validada após observar a versão e o fluxo reais.

## Criação e entrega

1. Registre direção, proporções, cores, marcas e lados anatômicos. Escolha o modelo de escala. Meça as caixas pela opacidade de cada quadro local, excluindo espaço transparente. Confira o estilo em tamanho real. Prefira uma silhueta legível a uma miniatura de uma ilustração grande.
   Para calibrar um personagem detalhado, consulte o [Examon v4.4 atual](references/revisao.md#examon-v44). Compare primeiro a [folha](references/examon/previa.png) e depois o [ciclo animado](references/examon/examon.gif). Use a legibilidade como referência. Escolha proporções, paleta e gestos próprios para cada espécie. Ao entregar uma animação, confira o retorno ao repouso, o apoio e os recortes durante o movimento.

2. Para o formato de estudo do Examon, use Node 24 e Python 3.10+ com Pillow 9.1+. Resolva os caminhos abaixo a partir desta skill. Use uma pasta nova dentro de um diretório existente. Preserve a versão aprovada.

```sh
node scripts/iniciar.cjs PASTA
# Desenhe em PASTA/design.cjs antes de gerar a folha.
node PASTA/grade.cjs
python scripts/validar.py PASTA
```

3. Em design.cjs defina nome de arquivo simples, lado, até 15 cores hexadecimais minúsculas e 16 identificadores únicos. Mantenha as duas primeiras poses em repouso. Os destaques usam índices 0, 13 e 5. Adapte nomes e gestos à anatomia. O exemplo mínimo de torso é apenas uma demonstração de sintaxe. Substitua-o por desenho autoral completo.
4. Escreva a geometria na resolução final. Use part(nome, profundidade) uma vez por peça, em profundidade crescente, começando por costas e apêndices traseiros. Use dot(c,x,y), L(c,x,y,...) para linhas, P(c,x,y,...) para polígonos preenchidos e at(dx,dy,função) para pivôs locais inteiros. Zero é transparente. Desenhe primeiro a massa escura, depois os planos de luz. Use keep(nome,mínimo,índicesOpcionais) para testar pixels finais visíveis de rosto, tórax e equipamento. Escolha limites que detectem obstruções reais.
5. Comece pela dupla e revise as 16 poses individualmente, incluindo articulações, apoio e sobreposições, conforme o roteiro. Verifique a 1× e ampliado. Use contraste.png para examinar em fundos claro e escuro. Um aviso de mesma silhueta pede revisão do movimento, pois uma mudança de cor sozinha pode passar no teste de igualdade. Corrija na fonte e regenere. O validador exige grade 4 × 4, poses distintas, margem superior e lateral, apoio na última linha, corpo conectado em oito direções, ausência de furos isolados, paleta, transparência binária, recortes e ampliações exatos.
6. Revise contorno por material antes de clarear uma folha inteira. Compare a mediana, média, proporção de pixels escuros e tinta dominante da borda com sprites da mesma fase. Não transforme uma medida global em alvo obrigatório. Vermelho, membrana, metal e equipamento pedem tintas próprias. Preserve preto interno, olhos, separações anatômicas e toda a máscara alfa. A v4.4 inclui a função opcional `outline({color,part,up,left,down,right,x,y,mode})`. Apenas pixels opacos com pelo menos um vizinho ortogonal transparente são candidatos, com decisão sobre uma cópia imutável. A função escolhe um índice opaco da paleta. Não automatize opacidade, não pinte interiores nem uniformize todos os materiais ou espécies. Confira primeiro em 1×, em fundos de arena, depois ampliado. Veja [o comparativo atual](references/examon/compare3.png).
7. Escolha as opções de `validar.py` conforme a revisão. Use `--referencia tira.png` para exigir as duas caixas de repouso exatas do modelo. Use `--base pasta-anterior --mudar guard glide cast` com os IDs realmente alterados na revisão. Use `--contorno modelo.png` para comparar as estatísticas da borda com a primeira pose de uma tira quadrada horizontal. Isso não exige caixas iguais. Em revisão só de cor, use `--base pasta-anterior --apenas-cor` para exigir a máscara alfa idêntica de cada pose. Esse teste não garante sozinho a preservação das cores internas. Confira o callback e os pixels internos. Use `--zip entrega.zip` para comparar cada arquivo com o pacote sem pasta externa. Teste a reconstrução executando grade.cjs em uma pasta isolada com design.cjs e compare os resultados.
8. Entregue folha, repouso, ampliações, atlas, poses individuais, fontes reproduzíveis e uma nota de escala, ordem, âncora e limites do teste. Mostre uma prévia e identifique o que foi efetivamente testado no jogo. Mantenha o estudo separado do app até haver pedido de integração.
