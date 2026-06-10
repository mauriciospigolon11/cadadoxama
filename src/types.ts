export interface Product {
  id: string;
  name: string;
  category: 'incenso' | 'vela' | 'aromatizador';
  ingredients: string; // Comma separated or free text ingredients
  description: string;
  ritual: {
    imantado: boolean;
    defumado: boolean;
    musicalizado: boolean;
    energizado: boolean;
    additionalDetails?: string;
  };
  image: string;
  createdAt: string;
}

export type CategoryFilter = 'all' | 'incenso' | 'vela' | 'aromatizador';
