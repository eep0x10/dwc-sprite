# Do estudo ao pixel final

## Examon v4.4

[![Folha atual v4.4 ampliada, com quatro linhas de quatro poses](examon/previa.png)](examon/examon.png)

A referência atual é [a folha](examon/previa.png), com [GIF atualizado](examon/examon.gif), [atlas](examon/atlas.json) e [sprites transparentes](examon/examon.png). A v4.4 mantém o desenho da v4.3 e revisa a paleta e a tinta de borda por material. O teste com o atlas anterior confirmou a mesma máscara alfa nas 16 poses. A tira de repouso da v4.3 está disponível para comparação. Consulte o histórico abaixo para as correções anatômicas anteriores.

[![Comparativo atual de borda sobre dois fundos de arena](examon/compare3.png)](examon/compare3.png)

O [comparativo de contornos](examon/compare3.png) permite observar o contorno ao lado dos sprites de referência em dois fundos. Comece em 1× e use ampliação de vizinho mais próximo para localizar pixels. Não decida a tinta apenas pelo zoom. Confira também as referências de [equipes](examon/arena-teams.jpg) e [raid](examon/arena-raid.jpg), sem confundir imagem de contexto com teste de integração na versão publicada.

### Cor por material e preservação da máscara

O callback opcional `outline` recebe cor, peça, vizinhos ortogonais, posição e pose. Só a borda opaca exposta pode ser recolorida. Os vizinhos são lidos de uma cópia imutável para evitar resultados dependentes da ordem de varredura. No exemplo, os planos vermelhos usam sombras avermelhadas, a arma e o metal usam cinzas próprios e os detalhes internos mantêm sua função estrutural escura. Ao revisar a paleta interna, a cor `#201820` passou a `#382838`. O callback atua apenas na borda. Não uniformize todos os materiais e não automatize alterações de opacidade.

Para toda a borda, o validador mede luminância média e mediana, fração de pixels abaixo de 40 e participação da cor dominante. No repouso atual, mediu média **78,4**, mediana **65**, 0% escuros e tinta dominante `#782030` em 40%. No [repouso v4.3 preservado](examon/repouso-v43.png), mediu média **39,5**, mediana **26**, 86% escuros e `#201820` em 86%. Essas estatísticas descrevem a amostra. Não substituem a comparação de rampas por material nem impõem uma luminosidade universal. A fórmula é uma aproximação de luminância em RGB, não uma avaliação perceptual completa.

```sh
python scripts/validar.py references/examon --contorno references/examon/repouso-v43.png
# Use a pasta anterior completa para conferir apenas a cor
python scripts/validar.py revisao --base pasta-anterior --apenas-cor
```

`--contorno` compara a primeira pose da tira fornecida. Não obriga escala ou máscara iguais. `--apenas-cor` exige igualdade exata da máscara alfa em todas as poses e requer `--base`. Não use apenas `repouso-v43.png` como pasta base: ele é uma tira histórica, não um atlas completo. A preservação do preto interno precisa também de revisão do callback e dos pixels, pois máscaras iguais não garantem cores internas iguais. Geometria e cor são verificações distintas.

<a id="examon-v43-historico"></a>

## Examon v4.3 histórico

[![Repouso v4.3 preservado como referência histórica](examon/repouso-v43.png)](examon/repouso-v43.png)

A tabela abaixo descreve a organização de poses da revisão anatômica v4.3, mantida na atual. Leia cada linha da esquerda para a direita. O [atlas](examon/atlas.json) usa a mesma ordem dos [PNGs individuais](examon/poses/).

| Linha | Poses | O que observar no [GIF](examon/examon.gif) |
| --- | --- | --- |
| 1 | Repouso A e B, passos A e B | O peito respira e os pés mantêm a linha de apoio. |
| 2 | Rugido, investida, defesa, impacto | A lança acompanha o braço e a garra fica legível na defesa. |
| 3 | Mordida, brincadeira, alegria, sono | A cabeça muda de altura sem perder o contorno do focinho. |
| 4 | Salto, voo, mira, disparo | A cauda se estende e a asa deixa o ombro visível. |

![Defesa, disparo e voo na versão anterior e na aprovada](examon/comparacao.png)

Acima, v4.2. Abaixo, v4.3. Compare o braço e a garra na defesa, o quadril no disparo e o ombro no voo. Ao corrigir uma articulação, confira também as poses vizinhas em movimento. Neste estudo, as outras 13 poses foram preservadas.

## O que mudou no Examon

- O conceito grande serviu para decidir anatomia. Partir a ilustração em células uniformes cortava a asa. Ao receber uma prancha irregular, identifique os limites de cada figura antes de escolher o tamanho das células. Na versão nativa, redesenhe volumes na grade final.
- Na v3 o Imperialdramon FM passou a controlar tamanho e densidade. A dupla de repouso tem 156 × 78. As caixas alfa locais em coordenadas semiabertas são (9,26,68,78) e (10,28,68,78). São 59 × 52 e 58 × 50 visíveis. Outra espécie ou fase pode pedir outra referência. A última linha visível é 77 e a âncora fica no limite 78. Preserve os pés ao abaixar a cabeça, sem deslocar todo o quadro.
- Na v4 as referências do personagem corrigiram chifres, asa, olho, cauda e arma. Compare com a anatomia pedida e com o estilo do jogo separadamente. Um contorno diagonal contínuo vale mais que vários reflexos soltos. Use tinta escura colorida, rampas de sombra e luz de cima à esquerda, com áreas de dois a quatro pixels e brilho de um pixel nas arestas. Retire ruído quando reduzir a 1×.
- Na v4.1 um segundo passe da asa ocultava o tronco. Uma folha válida ainda podia mostrar uma anatomia errada. Na v4.2 a membrana passou para trás, com proteção de área visível no peito, rosto e arma. Para asas, mantos ou caudas que cruzam o corpo, desenhe as partes anterior e posterior separadamente. Dê nomes diferentes só a partes genuinamente distintas.
- Na v4.3 foi preciso examinar a junção da garra na defesa, o quadril no disparo e o ombro no voo. Corrija o encaixe na peça local e compare com a edição anterior. Preserve as outras 13 poses. Um pixel vazio entre duas garras pode fazer sentido. Um buraco de um pixel cercado de tinta nos oito vizinhos costuma ser erro. Inspecione antes de preencher.

## Revisão de cada pose

1. Observe o par de descanso em 1× ao lado do padrão, depois a prancha em 5× e a dupla em 6×. Em fundos claros e escuros, verifique silhueta, leitura dos olhos, pontas de armas, negativos entre membros e posição dos pés. Use o visualizador com zoom de vizinho mais próximo.
2. Siga cada membro da raiz à ponta. Procure mão sem pulso, ombro duplicado, bainha atravessando joelho, arma trocada de braço, capa passando na frente do rosto. Exija em keep() cores de luz, além de área total, para detalhes que precisam sobreviver.
3. Alterne repouso e passos. Fixe o contato com o chão, preserve a direção de luz e acompanhe o centro de massa. Diferencie as ações por mudança de gesto, apoio ou direção da arma. Evite que só a cor mude. Deixe deslocamento espacial de voo para o motor.
4. Faça uma segunda leitura dos destaques e da grade completa. Se tiver uma revisão aprovada, use a comparação de poses. Se o desenho incluir fragmentos intencionalmente separados, mantenha efeitos em outra folha ou documente a exceção e adapte o teste do projeto. Não suprima falhas silenciosamente.

## Entrega ao idigipet

O atlas 4 × 4 é uma proposta de arte. Confira o contrato local antes de integrar. Na edição usada como referência, Shared/SpriteView.swift lê uma tira PNG por ação, com lado igual à altura e largura múltipla do lado. Art/Ground.json indexa intervalos de bytes em Art/Ground.pack. Consulte Tools/ground_sprites.py para o empacotamento. Confirme chaves de espécie, sequência, duração e orientação por ação no projeto atual. Não registre uma folha de estudo como uma única tira. A aprovação da arte e o teste de execução no app são verificações distintas.
