
export enum HealthArea {
  NURSING = 'Enfermagem',
  FAMILY_MEDICINE = 'Medicina Familiar',
  EMERGENCY = 'Emergência',
  GENERAL = 'Geral'
}

export enum BodySystem {
  NERVOUS = 'Sistema Nervoso',
  CARDIOVASCULAR = 'Sistema Cardiovascular',
  RESPIRATORY = 'Sistema Respiratório',
  DIGESTIVE = 'Sistema Digestivo',
  URINARY = 'Sistema Urinário',
  INTEGUMENTARY = 'Pele e Anexos',
  SKELETAL = 'Sistema Esquelético',
  MUSCULAR = 'Sistema Muscular'
}

export interface Term {
  id: string;
  name: string;
  technicalDefinition: string;
  simpleMeaning: string;
  whereApplies: string[];
  whoUses: string[];
  practicalExample: string;
  attention?: string;
  area: HealthArea;
  reference?: string;
  author?: string;
  creationDate?: string;
}

export interface BodyPart {
  id: string;
  name: string;
  system: BodySystem;
  technicalFunction: string;
  simpleFunction: string;
  curiosity: string;
  humanizedLink: string;
  icon: string;
  imageUrl?: string;
}

export interface PhraseExplanation {
  id: string;
  originalPhrase: string;
  simpleMeaning: string;
  evenSimpler: string;
  whereUsed: string[];
  humanizedApplication: string;
  timestamp: number;
}

export interface Symptom {
  id: string;
  name: string;
  description: string;
  potentialCauses: string[];
  relatedTerms: string[];
  humanizedAdvice: string;
  severityLevel: 'Baixo' | 'Moderado' | 'Alto';
  icon: string;
}

export type Page = 'home' | 'terms' | 'phrases' | 'history' | 'humanized' | 'about' | 'references' | 'contact' | 'human-structure' | 'symptoms';

export interface HumanizedQuote {
  text: string;
  author: string;
}

export interface HistoryItem {
  type: 'term' | 'phrase' | 'body-part' | 'symptom';
  data: Term | PhraseExplanation | BodyPart | Symptom;
  timestamp: number;
}
