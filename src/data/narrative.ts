export type SceneMotif =
  | 'intro'
  | 'vinyl'
  | 'distance'
  | 'messages'
  | 'trust'
  | 'care'
  | 'silence'
  | 'dawn'
  | 'reunion'
  | 'jessica'
  | 'rings'
  | 'family'
  | 'daughter'
  | 'home'
  | 'prayer'
  | 'forever';

export type CinemaSequenceId =
  | 'cena-00'
  | 'cena-01'
  | 'cena-02'
  | 'cena-03'
  | 'cena-04'
  | 'cena-05'
  | 'cena-06';

export interface StoryChapter {
  id: string;
  index: number;
  sequenceId: CinemaSequenceId;
  sequenceLabel: string;
  label: string;
  act: string;
  era: string;
  titleLines: string[];
  emphasisLine: string;
  text: string[];
  note: string;
  scene: SceneMotif;
  quote: string;
  accentHex: string;
}

export interface LetterPart {
  id: string;
  number: string;
  title: string;
  body: string[];
}

export const PROLOGUE_COPY = {
  openingPhrase: 'Existem histórias que começam muito antes de percebermos.',
  title: 'O nosso amanhã.',
  subtitle: 'Uma história para Jéssica.',
  concept: 'Dois caminhos, uma história, uma escolha que continua sendo feita.',
  ctaLabel: 'COMEÇAR NOSSA HISTÓRIA',
};

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'prologo',
    index: 0,
    sequenceId: 'cena-00',
    sequenceLabel: 'CENA 00 · O PRÓLOGO',
    label: 'O nosso amanhã',
    act: 'Prólogo',
    era: 'PARA JÉSSICA, MINHA FUTURA ESPOSA',
    titleLines: ['Eu já não sonho', 'só com o meu amanhã.'],
    emphasisLine: 'Sonho com o nosso.',
    text: [
      'Mais de dez anos. Caminhos diferentes. Reencontros que pareciam pequenos. E uma vida que hoje escolhemos construir juntos.',
    ],
    note: 'Uma história para sentir, no seu tempo.',
    scene: 'intro',
    quote: 'Você sempre esteve por perto. De alguma maneira, sempre esteve.',
    accentHex: '#C3A77A',
  },
  {
    id: 'dois-emos',
    index: 1,
    sequenceId: 'cena-01',
    sequenceLabel: 'CENA 01 · DOIS CAMINHOS',
    label: 'Dois emos',
    act: 'I · Os caminhos',
    era: 'HÁ MAIS DE DEZ ANOS',
    titleLines: ['Dois emos.'],
    emphasisLine: 'Sem imaginar nós.',
    text: [
      'Nossos caminhos já se cruzavam. A gente se conhecia, com uma proximidade tão natural que não precisava significar outra coisa.',
      'Sem intenção. Sem expectativa. Sem imaginar o que um dia poderíamos representar um para o outro.',
    ],
    note: 'Algumas histórias começam muito antes de a gente perceber.',
    scene: 'vinyl',
    quote: 'Você sempre esteve por perto, Jéssica.',
    accentHex: '#A87982',
  },
  {
    id: 'caminhos-diferentes',
    index: 2,
    sequenceId: 'cena-01',
    sequenceLabel: 'CENA 01 · DOIS CAMINHOS',
    label: 'Caminhos diferentes',
    act: 'I · Os caminhos',
    era: 'ENTÃO, A VIDA ACONTECEU',
    titleLines: ['Outros sonhos.'],
    emphasisLine: 'Outros caminhos.',
    text: [
      'Cada um fez suas escolhas e tentou construir uma história com outra pessoa. Eu depositei uma parte enorme da minha vida em um casamento. Você também seguiu o seu caminho.',
      'Em lugares diferentes, vivíamos histórias dolorosamente parecidas. Não acredito que Deus tenha desejado nossas dores. Mas acredito que nunca tenha deixado de cuidar de nós.',
    ],
    note: 'O sofrimento não foi o preço do nosso amor.',
    scene: 'distance',
    quote: 'Mesmo longe, existiam capítulos que um dia conheceríamos um do outro.',
    accentHex: '#A87982',
  },
  {
    id: 'memes-e-reels',
    index: 3,
    sequenceId: 'cena-01',
    sequenceLabel: 'CENA 01 · DOIS CAMINHOS',
    label: 'Memes e reels',
    act: 'I · Os caminhos',
    era: 'ANOS DEPOIS, ENTRE UMA RISADA E OUTRA',
    titleLines: ['Um meme.', 'Mais um reel.'],
    emphasisLine: 'Você, de novo.',
    text: [
      'Foram muitos. Memes, reels, pequenas coisas que encontravam um jeito de nos aproximar outra vez.',
      'Depois, nossos caminhos se afastaram de novo. Ainda havia vida para acontecer antes de chegarmos até aqui.',
    ],
    note: 'O reencontro também morava nas coisas pequenas.',
    scene: 'messages',
    quote: 'Às vezes, estar perto começava com compartilhar uma risada.',
    accentHex: '#A87982',
  },
  {
    id: 'amigos-confidentes',
    index: 4,
    sequenceId: 'cena-01',
    sequenceLabel: 'CENA 01 · DOIS CAMINHOS',
    label: 'Amigos, confidentes',
    act: 'I · Os caminhos',
    era: 'UM ESPAÇO PARA FALAR A VERDADE',
    titleLines: ['Você me ouvia.'],
    emphasisLine: 'Eu confiava.',
    text: [
      'Dois amigos, confidentes. Contando e confiando um ao outro a realidade das nossas vidas.',
      'Nós dois vivíamos vidas infelizes. Mas, nas conversas, havia espaço para contar como as coisas realmente estavam. Antes dos planos e das promessas, havia confiança.',
    ],
    note: 'Conhecer a realidade do outro também é uma forma de cuidado.',
    scene: 'trust',
    quote: 'Não era preciso medir palavras para ser ouvido.',
    accentHex: '#A87982',
  },
  {
    id: 'o-seu-cuidado',
    index: 5,
    sequenceId: 'cena-02',
    sequenceLabel: 'CENA 02 · O TEMPO E OS PROCESSOS',
    label: 'O seu cuidado',
    act: 'II · O recomeço',
    era: 'UM DOS DIAS MAIS DIFÍCEIS DA MINHA VIDA',
    titleLines: ['Você não tinha', 'obrigação.'],
    emphasisLine: 'Mas se importou.',
    text: [
      'Depois de um divórcio conturbado, eu tinha perdido sonhos, referências e a confiança em mim mesmo. Na minha pior fase, foi você quem me encontrou.',
      'Não havia promessa nem compromisso entre nós. Ainda assim, você me procurou. E, quando eu não conseguia enxergar meu próprio valor, seu cuidado me mostrou que minha vida importava.',
    ],
    note: 'Aquele gesto jamais saiu do meu coração.',
    scene: 'care',
    quote: 'E o que me marcou não foi apenas ter sido encontrado, mas ter sido encontrado por você.',
    accentHex: '#C3A77A',
  },
  {
    id: 'mensagens-sem-resposta',
    index: 6,
    sequenceId: 'cena-02',
    sequenceLabel: 'CENA 02 · O TEMPO E OS PROCESSOS',
    label: 'As mensagens sem resposta',
    act: 'II · O recomeço',
    era: 'O QUE FICOU GUARDADO',
    titleLines: ['Eu não respondi.'],
    emphasisLine: 'Mas nunca esqueci.',
    text: [
      'Eu não consegui responder às suas mensagens naquele dia. Durante muito tempo, essa lembrança pesou dentro de mim.',
      'Havia uma gratidão enorme que você merecia conhecer. Quantas vezes pensei em te procurar, agradecer, perguntar como você estava. Mas alguma coisa ainda me fazia esperar.',
    ],
    note: 'O silêncio não apagou a importância do que você fez.',
    scene: 'silence',
    quote: 'Hoje, olhando para tudo, gosto de pensar que Deus ainda estava trabalhando em nós.',
    accentHex: '#A87982',
  },
  {
    id: 'voltar-a-caminhar',
    index: 7,
    sequenceId: 'cena-02',
    sequenceLabel: 'CENA 02 · O TEMPO E OS PROCESSOS',
    label: 'Voltar a caminhar',
    act: 'II · O recomeço',
    era: 'O TEMPO DE ME REENCONTRAR',
    titleLines: ['Ainda havia'],
    emphasisLine: 'uma vida inteira.',
    text: [
      'Eu precisava compreender minhas dores, assumir minhas responsabilidades e descobrir que minha existência não estava limitada ao que havia perdido. Você também tinha seus próprios processos.',
      'Deus foi me devolvendo o propósito, a fé no futuro e a vontade de viver e cuidar das pessoas. Meu passado não precisava determinar quem eu seria dali em diante.',
    ],
    note: 'Um recomeço construído aos poucos.',
    scene: 'dawn',
    quote: 'Você não chegou para me salvar. Deus já estava me ensinando a caminhar novamente.',
    accentHex: '#C3A77A',
  },
  {
    id: 'tudo-recomecou',
    index: 8,
    sequenceId: 'cena-03',
    sequenceLabel: 'CENA 03 · O REENCONTRO',
    label: 'Tudo recomeçou com gratidão',
    act: 'III · A escolha',
    era: 'UMA CONVERSA APARENTEMENTE SIMPLES',
    titleLines: ['Eu só queria'],
    emphasisLine: 'te agradecer.',
    text: [
      'Tudo recomeçou com a necessidade de te falar o quanto sou grato por você existir. Eu sorrio toda vez que lembro disso.',
      'Sem um plano, sem intenção escondida. A gente voltou a conversar e, aos poucos, conheceu partes um do outro que antes não tinha tido a oportunidade de conhecer.',
    ],
    note: 'Da gratidão nasceu espaço para conhecer você de novo.',
    scene: 'reunion',
    quote: 'Você me fez perceber como seria bonito compartilhar essa caminhada com alguém.',
    accentHex: '#A87982',
  },
  {
    id: 'a-jessica-que-descobri',
    index: 9,
    sequenceId: 'cena-03',
    sequenceLabel: 'CENA 03 · O REENCONTRO',
    label: 'A Jéssica que eu descobri',
    act: 'III · A escolha',
    era: 'QUANTO MAIS EU TE CONHECIA',
    titleLines: ['A mulher.', 'A mãe.'],
    emphasisLine: 'A menina em você.',
    text: [
      'Sua força, inteligência, humor, sensibilidade. A mãe dedicada. A mulher que carrega tantas responsabilidades e ainda demonstra um carinho tão bonito.',
      'E esse lado doce, brincalhão, apaixonado, que me faz sorrir feito um bobo. Você queria conhecer quem eu estava me tornando. Enxergou meu propósito e acreditou no que eu estava construindo.',
    ],
    note: 'Eu amo quem você é. E quero continuar te conhecendo.',
    scene: 'jessica',
    quote: 'Você não precisa ser perfeita para ser amada.',
    accentHex: '#A87982',
  },
  {
    id: 'quero-ser-seu-marido',
    index: 10,
    sequenceId: 'cena-04',
    sequenceLabel: 'CENA 04 · A ESCOLHA',
    label: 'Quero ser seu marido',
    act: 'III · A escolha',
    era: 'UMA ESCOLHA CONSCIENTE',
    titleLines: ['Eu escolhi você,'],
    emphasisLine: 'Jéssica.',
    text: [
      'Não apenas pela empolgação de um começo. Pelos valores que compartilhamos, pela maneira como enxergamos a vida e pelo futuro que decidimos construir.',
      'Quando falo em casar com você, estou dizendo que quero assumir uma vida ao seu lado. Nossa casa, nossas responsabilidades, nossa família. Não quero passar a vida só dizendo que te amo. Quero passar a vida te mostrando.',
    ],
    note: 'Quero ser seu marido. Com tudo o que isso representa.',
    scene: 'rings',
    quote: 'Nosso futuro não é uma brincadeira. É a vida que decidimos construir juntos.',
    accentHex: '#C3A77A',
  },
  {
    id: 'voce-eu-e-a-lilica',
    index: 11,
    sequenceId: 'cena-05',
    sequenceLabel: 'CENA 05 · NOSSA FAMÍLIA',
    label: 'Você, eu e a Lilica',
    act: 'IV · O nosso amanhã',
    era: 'A FAMÍLIA QUE JÁ COMEÇAMOS A SONHAR',
    titleLines: ['Você. Eu. Lilica.'],
    emphasisLine: 'Nosso lugar.',
    text: [
      'Nossa casa, nossa rotina. O privilégio de acompanhar o crescimento da Lilica e conquistar meu espaço em sua vida com respeito e carinho.',
      'Construir uma relação verdadeira, sem forçar sentimentos nem antecipar o que o tempo precisa amadurecer. Quero que ela se sinta igualmente amada e acolhida nessa família.',
    ],
    note: 'Pertencer também se constrói com paciência.',
    scene: 'family',
    quote: 'Que você nunca precise carregar sozinha aquilo que deve ser responsabilidade nossa.',
    accentHex: '#C3A77A',
  },
  {
    id: 'a-nossa-pequena',
    index: 12,
    sequenceId: 'cena-05',
    sequenceLabel: 'CENA 05 · NOSSA FAMÍLIA',
    label: 'A nossa pequena',
    act: 'IV · O nosso amanhã',
    era: 'QUANDO FOR POSSÍVEL E ESTIVERMOS PREPARADOS',
    titleLines: ['Já tão amada.'],
    emphasisLine: 'Antes de chegar.',
    text: [
      'Nossa futura filha. Eu me emociono só de imaginar a primeira vez que ouvirmos seu coraçãozinho, o quartinho e nossas conversas sobre com quem ela vai se parecer.',
      'Quero segurar sua mão, cuidar dela de madrugada, acompanhar seus primeiros passos. Ser um pai presente, amoroso e responsável. Que nossas meninas vejam o amor na maneira como nos tratamos.',
    ],
    note: 'Um sonho que queremos receber com amor e preparo.',
    scene: 'daughter',
    quote: 'Que nossa filha cresça sabendo que foi desejada, sonhada e amada antes mesmo de chegar.',
    accentHex: '#C3A77A',
  },
  {
    id: 'um-amor-com-paz',
    index: 13,
    sequenceId: 'cena-06',
    sequenceLabel: 'CENA 06 · O NOSSO AMANHÃ',
    label: 'Um amor com paz',
    act: 'IV · O nosso amanhã',
    era: 'NAS PALAVRAS. E, PRINCIPALMENTE, NAS ATITUDES.',
    titleLines: ['Intensidade.'],
    emphasisLine: 'E tranquilidade.',
    text: [
      'Quero a maturidade de conversar quando discordarmos, a humildade de reconhecer os erros e o compromisso de não transformar dificuldades numa guerra entre nós.',
      'Um amor com desejo e respeito. Planos e atitudes. Espaço para crescer individualmente e continuar juntos. Não quero só os seus dias bons. Quero estar ao seu lado também quando você precisar de silêncio.',
    ],
    note: 'Cuidar do que é precioso, todos os dias.',
    scene: 'home',
    quote: 'Um amor que não precise provar sua grandeza pelo sofrimento, mas pela paz que consegue construir.',
    accentHex: '#C3A77A',
  },
  {
    id: 'obrigado-meu-deus',
    index: 14,
    sequenceId: 'cena-06',
    sequenceLabel: 'CENA 06 · O NOSSO AMANHÃ',
    label: 'Obrigado, meu Deus',
    act: 'IV · O nosso amanhã',
    era: 'GRATIDÃO PELO QUE JÁ COMEÇOU',
    titleLines: ['Não peço perfeição.'],
    emphasisLine: 'Peço sabedoria.',
    text: [
      'Obrigado, meu Deus, por não permitir que o pior capítulo da minha história fosse o último. Pela Jéssica, pelo coração dela e pela oportunidade de transformar esse reencontro numa família.',
      'Que eu saiba ouvir, respeitar, pedir e oferecer perdão. Que nossas atitudes sejam tão verdadeiras quanto nossas palavras. Abençoa a Jéssica, a Lilica e nossa pequena, quando chegar o momento.',
    ],
    note: 'Fé para agradecer. Responsabilidade para cuidar.',
    scene: 'prayer',
    quote: 'Hoje não estou apenas pedindo que algo bom aconteça. Estou reconhecendo a responsabilidade de cuidar de algo bom que já começou.',
    accentHex: '#C3A77A',
  },
  {
    id: 'eu-escolheria-voce-outra-vez',
    index: 15,
    sequenceId: 'cena-06',
    sequenceLabel: 'CENA 06 · O NOSSO AMANHÃ',
    label: 'Eu escolheria você outra vez',
    act: 'Epílogo',
    era: 'O PRÓXIMO CAPÍTULO É NOSSO',
    titleLines: ['Eu escolheria você'],
    emphasisLine: 'outra vez, meu amor.',
    text: [
      'A mesma pessoa que esteve presente num dos capítulos mais difíceis da minha vida é hoje a mulher com quem escolho escrever os próximos.',
      'Jéssica, você é minha escolha. Minha futura esposa. A mulher com quem quero envelhecer. Eu não sonho apenas com o meu amanhã. Eu sonho com o nosso.',
    ],
    note: 'Uma vida inteira para transformar amor em atitudes.',
    scene: 'forever',
    quote: 'Eu quero essa vida com você.',
    accentHex: '#C3A77A',
  },
];

export const LETTER_PARTS: LetterPart[] = [
  {
    id: 'parte-01',
    number: '01',
    title: 'Você sempre esteve por perto',
    body: [
      'Meu amor, tem uma coisa que eu venho tentando colocar em palavras há algum tempo. Não porque eu tenha dúvidas sobre o que sinto, mas porque, quanto mais olho pra nossa história, mais percebo que ela tem uma profundidade que eu jamais conseguiria explicar numa simples declaração de amor.',
      'E talvez seja justamente por isso que eu sinta tanta necessidade de agradecer a Deus.',
      'Porque, quando penso em nós, não consigo pensar apenas no que estamos vivendo agora. Preciso voltar muitos anos, quando nossos caminhos já se cruzavam, quando a gente já fazia parte, mesmo que indiretamente, da vida um do outro, sem qualquer intenção, expectativa ou sequer imaginar o que um dia poderíamos representar.',
      'Você sempre esteve por perto, Jéssica. De alguma maneira, sempre esteve.',
      'A gente se conhecia, tinha uma proximidade tão natural que nunca precisou significar outra coisa. E então a vida aconteceu. Cada um seguiu seu caminho, acreditou em seus próprios sonhos, fez suas escolhas e tentou construir uma história com outra pessoa.',
      'Você também seguiu seu caminho. E, sem que soubéssemos, estávamos vivendo histórias dolorosamente parecidas. Em lugares diferentes, com pessoas diferentes, enfrentando feridas que, de alguma forma, acabaram nos ensinando lições muito semelhantes.',
      'Não acredito que Ele tenha desejado nossas dores. Mas acredito que, mesmo nelas, nunca tenha deixado de cuidar de nós.',
    ],
  },
  {
    id: 'parte-02',
    number: '02',
    title: 'Aquele cuidado jamais saiu do meu coração',
    body: [
      'Depois de um divórcio conturbado, de tantas situações que me consumiram emocionalmente, eu cheguei a um ponto em que já não conseguia reconhecer o homem que havia me tornado. Tinha perdido sonhos, referências, a confiança em mim mesmo e, por um momento, até a capacidade de acreditar que minha vida ainda poderia ser diferente.',
      'E foi você quem me encontrou.',
      'Você não era minha companheira. Não existia entre nós nenhuma promessa, nenhum compromisso, nenhuma responsabilidade que justificasse tudo aquilo que fez. Você poderia ter seguido seu dia, poderia ter escolhido não se envolver numa situação que nem era sua.',
      'Mas você se importou.',
      'E, naquele momento em que eu já não conseguia enxergar meu próprio valor, alguém que não tinha obrigação nenhuma de cuidar de mim demonstrou que minha vida importava.',
      'Foi você, Jéssica.',
      'Eu não consegui responder às suas mensagens naquele dia. E, durante muito tempo, essa foi uma das lembranças que mais pesaram dentro de mim. Não pela ausência de uma resposta em si, mas porque eu sabia que existia uma gratidão enorme que você merecia conhecer.',
      'Quantas vezes pensei em te procurar. Quantas vezes tive vontade de explicar o que aconteceu, de agradecer, de perguntar como você estava. Mas sempre que essa vontade aparecia, alguma coisa me fazia esperar.',
      'Hoje, olhando pra tudo que aconteceu depois, gosto de pensar que Deus ainda estava trabalhando em nós.',
    ],
  },
  {
    id: 'parte-03',
    number: '03',
    title: 'Uma vida inteira pela frente',
    body: [
      'Eu precisava me reencontrar antes de conseguir oferecer a alguém o melhor de mim. Precisava compreender minhas dores, assumir minhas responsabilidades, aprender com o que vivi e, principalmente, descobrir que minha existência não estava limitada àquilo que havia perdido.',
      'Você também tinha seu próprio caminho, suas próprias decisões, suas feridas e seus processos.',
      'Durante esse tempo, Deus foi me devolvendo aquilo que eu acreditava ter perdido. Meu propósito. Minha fé no futuro. Minha vontade de viver, de cuidar das pessoas, de transformar minhas experiências em algo que pudesse fazer diferença na vida de alguém.',
      'Eu comecei a compreender que meu passado não precisava determinar quem eu seria dali em diante. Que ainda existia uma vida inteira pela frente, e que eu tinha a responsabilidade de fazer algo bonito com ela.',
      'E foi nesse momento que você voltou.',
      'E pensar que tudo recomeçou com a mera necessidade de te falar o quão grato eu sou por você existir.',
      'Não houve uma tentativa de conquistar, nenhuma intenção escondida, nenhum plano. A gente simplesmente voltou a conversar e, aos poucos, foi conhecendo partes um do outro que antes nunca tínhamos tido a oportunidade de conhecer.',
      'Eu descobri uma Jéssica que me encantou de uma maneira que eu não esperava. A mulher forte que você é, sua inteligência, seu humor, sua sensibilidade, seu cuidado com quem ama. A mãe dedicada, a mulher que carrega tantas responsabilidades e que, mesmo depois de tudo que viveu, ainda consegue demonstrar um carinho tão bonito.',
      'Você não chegou para me salvar. Deus já estava me ensinando a caminhar novamente. Mas você chegou e me fez perceber como seria bonito compartilhar essa caminhada com alguém.',
    ],
  },
  {
    id: 'parte-04',
    number: '04',
    title: 'Eu escolhi você, Jéssica',
    body: [
      'Eu não queria simplesmente estar perto de você. Eu queria fazer parte da sua vida. Queria conhecer seus sonhos, suas preocupações, seus dias difíceis. Queria ser a pessoa com quem você pudesse conversar sem precisar medir palavras, com quem pudesse descansar depois de um dia cansativo, com quem pudesse ser exatamente quem é.',
      'Eu escolhi você, Jéssica.',
      'E não estou falando de uma escolha feita pela empolgação de um começo apaixonado. Estou falando de uma decisão que nasce daquilo que conheço de você, dos valores que compartilhamos, da maneira como enxergamos a vida e, principalmente, do futuro que decidimos construir.',
      'Quando falo em casar com você, não estou tentando encontrar uma maneira bonita de dizer que te amo. Estou dizendo que quero assumir uma vida ao seu lado. Quero ser seu marido.',
      'Quero construir nossa casa, compartilhar nossas responsabilidades, cuidar da nossa família e estar presente em tudo aquilo que a vida nos trouxer.',
      'Quero que a gente tenha a maturidade de conversar quando discordar, a humildade de reconhecer nossos erros e o compromisso de nunca transformar nossas dificuldades numa guerra entre nós.',
      'Quero construir uma história diferente, não apenas nas promessas, mas principalmente nas atitudes.',
    ],
  },
  {
    id: 'parte-05',
    number: '05',
    title: 'Nossa casa, nossas meninas',
    body: [
      'Você, eu, a Lilica, nossa casa, nossa rotina. O privilégio de acompanhar o crescimento dela, de conquistar meu espaço em sua vida com respeito e carinho, de construir uma relação verdadeira, sem forçar sentimentos ou antecipar aquilo que o tempo precisa amadurecer.',
      'E também penso na nossa pequena. Na nossa futura filha, que a gente já ama antes mesmo de conhecer.',
      'Pensar que um dia, assim que for possível e estivermos preparados para recebê-la, poderemos ter nossa menina nos braços. Que ela poderá ser fruto de uma escolha tão consciente, de um amor que nasceu depois de tantas experiências e que hoje encontra em nós dois a vontade de formar uma família.',
      'Imagino você grávida, imagino a emoção de descobrir que ela está chegando, a primeira vez que ouvirmos seu coraçãozinho, as consultas, a preparação do quartinho, nossas conversas tentando imaginar com quem ela vai se parecer.',
      'Imagino segurar sua mão no dia em que ela nascer, olhar pra você e perceber que aquela mulher que conheço há tantos anos agora também é a mãe da nossa filha.',
      'Quero acordar de madrugada pra cuidar dela, acompanhar seus primeiros passos, ouvir suas primeiras palavras, participar da sua infância, ser um pai presente, amoroso e responsável.',
      'Quero que nossas meninas cresçam numa casa onde o amor não seja apenas uma palavra bonita, mas uma coisa que elas consigam enxergar na maneira como nos tratamos.',
      'Que elas aprendam, olhando pra nós, que amar não significa machucar, diminuir ou abandonar. Que conheçam o respeito, a paciência, o diálogo, o perdão e a presença.',
      'E que você nunca precise carregar sozinha aquilo que deve ser responsabilidade nossa.',
    ],
  },
  {
    id: 'parte-06',
    number: '06',
    title: 'Intensidade e tranquilidade',
    body: [
      'Quando te chamo de minha futura esposa, quando imagino você como Jéssica Murbach, quando falamos da nossa filha e da nossa casa, não estou fantasiando uma vida perfeita. Estou expressando uma escolha real.',
      'Uma vida em que possamos crescer individualmente sem deixar de caminhar juntos.',
      'Não quero apenas os seus dias bons. Quero estar ao seu lado quando você estiver cansada, preocupada, insegura, quando precisar de carinho ou simplesmente de silêncio.',
      'Quero que você saiba que não precisa ser perfeita para ser amada. E quero poder encontrar em você essa mesma liberdade.',
      'Um amor que tenha intensidade, mas também tranquilidade. Que tenha desejo, mas também respeito. Que tenha planos, mas também atitudes. Que tenha Deus não apenas nas palavras que usamos para descrevê-lo, mas na maneira como escolhemos vivê-lo.',
      'A mesma pessoa que esteve presente num dos capítulos mais difíceis da minha vida é hoje a mulher com quem escolho escrever os próximos.',
      'E não porque aquele sofrimento precisasse acontecer para que ficássemos juntos. Eu jamais desejaria nossas dores, nem acredito que elas tenham sido o preço do nosso amor.',
    ],
  },
  {
    id: 'parte-07',
    number: '07',
    title: 'Obrigado, meu Deus',
    body: [
      'Obrigado por ter me sustentado quando eu já não conseguia enxergar o amanhã. Obrigado por não permitir que o pior capítulo da minha história fosse também o último.',
      'Obrigado por ter me devolvido a capacidade de sonhar, de acreditar, de encontrar propósito na minha existência. E obrigado pela Jéssica.',
      'Pela vida dela, pelo coração que o Senhor preservou, pela mulher que ela se tornou apesar de tudo que enfrentou.',
      'Obrigado por aquele dia em que ela se preocupou comigo sem ter obrigação nenhuma. Por aquele gesto que ficou guardado dentro de mim mesmo quando a vida nos manteve em silêncio.',
      'Eu Te agradeço, Senhor, porque hoje não estou apenas pedindo que algo bom aconteça na minha vida. Estou reconhecendo a responsabilidade de cuidar de algo bom que já começou.',
      'Que eu seja um homem capaz de honrar a mulher que escolhi amar. Que minhas atitudes sejam tão verdadeiras quanto minhas palavras. Que eu nunca me acomode na certeza de ser amado a ponto de esquecer que o amor precisa ser cultivado todos os dias.',
      'Que eu saiba ouvir, compreender, respeitar, pedir perdão e oferecer perdão.',
      'Abençoa a nossa família, Pai. Abençoa a Jéssica, a Lilica e a nossa pequena que tanto desejamos receber quando chegar o momento.',
      'Que nossa casa seja um lugar de paz, de alegria, de fé, de conversas sinceras e de amor demonstrado nas pequenas coisas.',
    ],
  },
  {
    id: 'parte-08',
    number: '08',
    title: 'Eu quero essa vida com você',
    body: [
      'Meu amor, se tem uma coisa que quero que você compreenda depois de ler tudo isso, é que a minha certeza não vem da ideia de que tudo será fácil. Ela vem de saber quem eu quero ao meu lado, inclusive quando não for.',
      'Estou escolhendo a mulher com quem quero dividir minhas manhãs, minhas preocupações, minhas conquistas, meus projetos e meus anos. Estou escolhendo você para ser minha família.',
      'Um dia, quando estivermos na nossa casa, com a Lilica crescendo, nossa pequena nos braços e toda aquela rotina que hoje só conseguimos imaginar, eu quero olhar pra você e lembrar de tudo.',
      'Dos anos em que nos conhecíamos sem imaginar que chegaríamos até aqui. Dos caminhos que seguimos separadamente. Daquele dia em que você me encontrou. Das mensagens que ficaram sem resposta. Do tempo em que a vida nos manteve distantes. E daquela conversa aparentemente simples que nos aproximou novamente.',
      'E quero poder te dizer, com a mesma certeza que tenho hoje: “Eu escolheria você outra vez, meu amor.”',
      'Eu amo você, Jéssica. Amo o que conheço da sua história, amo quem você é hoje e quero continuar conhecendo a mulher que você será ao longo dos anos.',
      'É esse amor que quero viver com você. Um amor que não precise provar sua grandeza pelo sofrimento, mas pela paz que consegue construir. Que não seja medido por promessas impossíveis, mas pela verdade das nossas atitudes.',
      'Hoje eu tenho a oportunidade de te agradecer de uma maneira que vai muito além das palavras. Quero passar a vida cuidando de você, como você cuidou de mim naquele dia, mas agora por uma escolha nossa, consciente, recíproca e cheia de amor.',
      'Eu te amo, Jéssica.',
      'E de tudo que Deus tem me permitido reconstruir, uma das coisas mais bonitas é saber que hoje eu não sonho apenas com o meu amanhã. Eu sonho com o nosso.',
    ],
  },
];

export const LETTER_CLOSING = {
  dedication: 'Jéssica, você é minha escolha. Minha futura esposa.',
  dream: 'Eu não sonho apenas com o meu amanhã.',
  dreamEmphasis: 'Eu sonho com o nosso.',
  signature: 'Eu escolheria você outra vez.',
  subsignature: 'Com amor, hoje e em todos os nossos amanhãs.',
};
