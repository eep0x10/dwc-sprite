# Do estudo ao pixel final

## Examon v4.3

[![Folha ampliada do Examon com quatro linhas de quatro poses](examon/previa.png)](examon/examon.png)

Leia cada linha da esquerda para a direita. O [atlas](examon/atlas.json) usa a mesma ordem dos [PNGs individuais](examon/poses/).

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
