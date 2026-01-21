
import { HealthArea, Term, HumanizedQuote, BodyPart, BodySystem, Symptom } from './types';

export const INITIAL_SYMPTOMS: Symptom[] = [
  {
    id: 'dispneia',
    name: 'Falta de Ar (Dispneia)',
    description: 'Sensação de dificuldade ou desconforto ao respirar.',
    potentialCauses: ['Problemas pulmonares', 'Ansiedade', 'Insuficiência cardíaca', 'Esforço físico intenso'],
    relatedTerms: ['Sinais Vitais', 'Pulmões', 'Coração'],
    humanizedAdvice: 'Mantenha a calma, procure uma posição confortável (como sentado levemente inclinado para frente) e respire fundo.',
    severityLevel: 'Alto',
    icon: '🫁'
  },
  {
    id: 'cefaleia',
    name: 'Dor de Cabeça (Cefaleia)',
    description: 'Qualquer tipo de dor localizada na região da cabeça ou parte superior do pescoço.',
    potentialCauses: ['Estresse', 'Desidratação', 'Cansaço visual', 'Má postura'],
    relatedTerms: ['Cérebro', 'Sinais Vitais'],
    humanizedAdvice: 'Muitas vezes o corpo pede descanso ou água. Tente relaxar em um local silencioso.',
    severityLevel: 'Baixo',
    icon: '🤕'
  },
  {
    id: 'edema',
    name: 'Inchaço (Edema)',
    description: 'Acúmulo de líquido nos tecidos do corpo, geralmente visível nas pernas ou mãos.',
    potentialCauses: ['Retenção de líquidos', 'Problemas renais', 'Má circulação', 'Uso de certos medicamentos'],
    relatedTerms: ['Rins', 'Adesão ao Tratamento', 'Coração'],
    humanizedAdvice: 'Tente elevar os membros afetados e evite ficar muito tempo na mesma posição.',
    severityLevel: 'Moderado',
    icon: '🦵'
  }
];

export const INITIAL_BODY_PARTS: BodyPart[] = [
  {
    id: 'coracao',
    name: 'Coração',
    system: BodySystem.CARDIOVASCULAR,
    technicalFunction: 'Órgão muscular oco que atua como bomba propulsora do sistema circulatório.',
    simpleFunction: 'É o motor do corpo, que empurra o sangue com oxigênio para todos os cantos.',
    curiosity: 'O coração bate cerca de 100 mil vezes por dia.',
    humanizedLink: 'O coração não é apenas físico; emoções fortes afetam seu ritmo. Cuidar do estresse é cuidar do coração.',
    icon: '❤️'
  },
  {
    id: 'cerebro',
    name: 'Cérebro',
    system: BodySystem.NERVOUS,
    technicalFunction: 'Principal órgão do sistema nervoso central, responsável pelo processamento de informações.',
    simpleFunction: 'É o computador central que controla nossos pensamentos, movimentos e memórias.',
    curiosity: 'Ele consome cerca de 20% de toda a energia do nosso corpo.',
    humanizedLink: 'Respeitar o tempo de descanso e a saúde mental é fundamental para o bom funcionamento cerebral.',
    icon: '🧠'
  },
  {
    id: 'pulmoes',
    name: 'Pulmões',
    system: BodySystem.RESPIRATORY,
    technicalFunction: 'Órgãos responsáveis pelas trocas gasosas entre o ambiente e o sangue.',
    simpleFunction: 'Fazem o trabalho de trazer o ar bom (oxigênio) para dentro e tirar o ar usado (gás carbônico).',
    curiosity: 'Se esticássemos os pulmões, eles cobririam quase uma quadra de tênis.',
    humanizedLink: 'Respirar fundo ajuda a acalmar o sistema nervoso em momentos de ansiedade.',
    icon: '🫁'
  },
  {
    id: 'estomago',
    name: 'Estômago',
    system: BodySystem.DIGESTIVE,
    technicalFunction: 'Órgão do trato digestivo onde ocorre a digestão parcial dos alimentos pela ação do suco gástrico.',
    simpleFunction: 'É o liquidificador do corpo que dissolve a comida para podermos absorver energia.',
    curiosity: 'O estômago produz um novo revestimento de muco a cada duas semanas para não se digerir.',
    humanizedLink: 'Nossas "borboletas no estômago" mostram como o sistema digestivo está ligado às nossas emoções.',
    icon: '🥣'
  },
  {
    id: 'figado',
    name: 'Fígado',
    system: BodySystem.DIGESTIVE,
    technicalFunction: 'A maior glândula do corpo, responsável pela desintoxicação e produção de bile.',
    simpleFunction: 'É o laboratório químico do corpo, limpando toxinas e processando nutrientes.',
    curiosity: 'O fígado é o único órgão capaz de se regenerar completamente.',
    humanizedLink: 'Cuidar da alimentação é dar um descanso para o seu "faxineiro" interno.',
    icon: '🧪'
  },
  {
    id: 'intestinos',
    name: 'Intestinos',
    system: BodySystem.DIGESTIVE,
    technicalFunction: 'Segmentos do tubo digestivo responsáveis pela absorção de nutrientes e formação de fezes.',
    simpleFunction: 'São os longos túneis que escolhem o que é bom para o corpo e descartam o que não serve.',
    curiosity: 'O intestino é chamado de "segundo cérebro" pois possui milhões de neurônios próprios.',
    humanizedLink: 'Um intestino saudável contribui diretamente para o nosso bom humor e imunidade.',
    icon: '➰'
  },
  {
    id: 'pancreas',
    name: 'Pâncreas',
    system: BodySystem.DIGESTIVE,
    technicalFunction: 'Glândula mista que produz enzimas digestivas e hormônios como a insulina.',
    simpleFunction: 'É o controlador do açúcar no corpo, produzindo a chave (insulina) para a energia entrar nas células.',
    curiosity: 'Ele produz cerca de 1,5 litro de suco pancreático por dia.',
    humanizedLink: 'Equilíbrio é a palavra-chave para o pâncreas; uma vida balanceada protege sua função.',
    icon: '🗝️'
  },
  {
    id: 'rins',
    name: 'Rins',
    system: BodySystem.URINARY,
    technicalFunction: 'Órgãos que filtram o sangue para remover resíduos metabólicos e excesso de água.',
    simpleFunction: 'Funcionam como as máquinas de lavar do corpo, limpando o sangue e produzindo o xixi.',
    curiosity: 'Filtram cerca de 180 litros de sangue todos os dias.',
    humanizedLink: 'A hidratação constante é um gesto direto de carinho com seus rins.',
    icon: '🧼'
  },
  {
    id: 'cranio',
    name: 'Crânio',
    system: BodySystem.SKELETAL,
    technicalFunction: 'Estrutura óssea que envolve e protege o encéfalo e dá suporte aos órgãos dos sentidos.',
    simpleFunction: 'É o capacete natural do corpo, protegendo o cérebro contra impactos.',
    curiosity: 'O crânio de um bebê não é totalmente fechado para permitir o crescimento do cérebro.',
    humanizedLink: 'Proteger a cabeça é proteger a sede de quem somos e de nossas memórias.',
    icon: '💀'
  },
  {
    id: 'diafragma',
    name: 'Diafragma',
    system: BodySystem.MUSCULAR,
    technicalFunction: 'Músculo estriado esquelético em forma de cúpula que separa a cavidade torácica da abdominal.',
    simpleFunction: 'É o principal músculo da respiração; ele desce para o ar entrar e sobe para o ar sair.',
    curiosity: 'O soluço nada mais é do que uma contração involuntária e repentina do diafragma.',
    humanizedLink: 'A respiração consciente através do diafragma é a ferramenta mais rápida para acalmar o sistema nervoso.',
    icon: '🌬️'
  }
];

export const INITIAL_TERMS: Term[] = [
  {
    id: 'adesao-ao-tratamento',
    name: 'Adesão ao Tratamento',
    technicalDefinition: 'Grau em que o paciente segue corretamente as orientações médicas e terapêuticas.',
    simpleMeaning: 'É quando o paciente toma os medicamentos certos, no horário certo, e segue os cuidados recomendados.',
    whereApplies: ['Tratamento de doenças crônicas', 'Saúde familiar', 'Enfermagem comunitária'],
    whoUses: ['Enfermeiros', 'Médicos', 'Técnicos de saúde'],
    practicalExample: 'Um paciente hipertenso que toma o remédio diariamente e mantém a dieta recomendada.',
    attention: 'A falta de adesão pode agravar a doença.',
    area: HealthArea.FAMILY_MEDICINE
  },
  {
    id: 'cuidados-humanizados',
    name: 'Cuidados Humanizados',
    technicalDefinition: 'Abordagem que considera o paciente como um ser biopsicossocial, respeitando sua dignidade, values e emoções.',
    simpleMeaning: 'Cuidar com respeito, empathy e atenção, não apenas da doença, mas da pessoa.',
    whereApplies: ['Enfermagem', 'Medicina familiar', 'Pediatria', 'Cuidados paliativos'],
    whoUses: ['Equipe multidisciplinar', 'Cuidadores'],
    practicalExample: 'Ouvir o paciente antes de qualquer procedimento e explicar o que será feito.',
    area: HealthArea.GENERAL
  }
];

export const HUMANIZED_QUOTES: HumanizedQuote[] = [
  { text: "Cuidar de alguém é o maior gesto de amor que um ser humano pode ter.", author: "Desconhecido" },
  { text: "O segredo do cuidado do paciente está em cuidar do paciente.", author: "Francis Peabody" },
  { text: "A cura está ligada ao tempo, mas às vezes também está ligada à oportunidade.", author: "Hipócrates" },
  { text: "Ciência e caridade devem andar de mãos dadas no leito do enfermo.", author: "Santa Dulce dos Pobres" }
];
