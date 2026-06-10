import { Product } from './types';

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'incenso-lavanda-breu',
    name: 'Incenso de Lavanda Silvestre & Almécega',
    category: 'incenso',
    ingredients: 'Flores desidratadas de Lavanda (Lavandula), Resina de Breu Branco (Almécega), Carvão vegetal ativado e aglutinante natural de flor de lótus.',
    description: 'Criado delicadamente à mão para purificação profunda e paz interior. A doçura relaxante da lavanda purifica os pensamentos enquanto a resina sagrada de breu branco limpa o campo áurico, elevando as vibrações do ambiente.',
    ritual: {
      imantado: true,
      defumado: true,
      musicalizado: true,
      energizado: true,
      additionalDetails: 'Magnetizado sob as vibrações florais e som de flauta xamânica na frequência 432Hz para alinhar o chakra cardíaco.'
    },
    image: '/src/assets/images/natural_incense_1780263002315.png',
    createdAt: new Date('2026-05-31T12:00:00Z').toISOString()
  },
  {
    id: 'vela-palo-santo-cristal',
    name: 'Vela Aromática Palo Santo & Quartzo Verde',
    category: 'vela',
    ingredients: 'Cera 100% de soja vegetal ecológica, óleo essencial de Palo Santo puro, lascas de madeira de palo santo sagrado e mini cristais de quartzo verde natural.',
    description: 'Uma vela curativa e revigorante. Desenvolvida para atrair prosperidade e cura emocional. Ao queimar, a cera derrete revelando os cristais imantados que continuam a emanar a força da floresta.',
    ritual: {
      imantado: true,
      defumado: true,
      musicalizado: true,
      energizado: true,
      additionalDetails: 'Energizada com Reiki sob a luz solar e harmonizada com tambores xamânicos medicinais para aterramento cósmico.'
    },
    image: '/src/assets/images/natural_candle_1780263017907.png',
    createdAt: new Date('2026-05-31T12:10:00Z').toISOString()
  },
  {
    id: 'aromatizador-alecrim-capim-limao',
    name: 'Aromatizador Alquímico de Alecrim & Capim-Limão',
    category: 'aromatizador',
    ingredients: 'Hidrolato puro de Alecrim (Rosmarinus officinalis), óleo essencial orgânico de Capim-limão, água destilada solarizada e tintura de folhas sagradas.',
    description: 'Home spray restaurador projetado para limpar energias mentais densas, promovendo foco, vitalidade e alegria. Ideal para pulverizar no ambiente de meditação, trabalho ou ao acordar.',
    ritual: {
      imantado: true,
      defumado: true,
      musicalizado: true,
      energizado: true,
      additionalDetails: 'Fórmula defumada com canela em casca e musicalizada com mantras sagrados direcionados a despertar a luz e o foco cósmico.'
    },
    image: '/src/assets/images/natural_aromatizer_1780263034596.png',
    createdAt: new Date('2026-05-31T12:20:00Z').toISOString()
  },
  {
    id: 'incenso-lavanda-extra-azul',
    name: 'Incenso de Lavanda Extra Azul & Mil Flores',
    category: 'incenso',
    ingredients: 'Flores selecionadas de Lavanda Extra Azul cultivadas acima de mil metros, aglutinante vegetal de mil flores silvestres, resina de breu absoluto e pó de sândalo imantado.',
    description: 'Um incenso majestoso e único. Feito com flores de lavanda extra azul de intensidade aromática máxima, colhidas sob lunas específicas. Cada vareta é generosamente recoberta por centenas de pétalas e sementes puras de lavanda e mil flores, liberando um aroma floral doce, extremamente relaxante e propício para meditações transcendentais e purificação da alma.',
    ritual: {
      imantado: true,
      defumado: true,
      musicalizado: true,
      energizado: true,
      additionalDetails: 'Defumado com palo santo de colheita sustentável e musicalizado com frequências binaurais de 528Hz e flauta nativa para harmonização do chakra coronário.'
    },
    image: '/src/assets/images/lavanda_extra_azul_1780264607864.png',
    createdAt: new Date('2026-05-31T21:56:00Z').toISOString()
  }
];

export const SHAMANIC_ALTAR_IMAGE = '/src/assets/images/shamanic_altar_1780263049366.png';
export const BRAND_LOGO_IMAGE = '/src/assets/images/casa_do_xama_logo_1780264228590.png';
