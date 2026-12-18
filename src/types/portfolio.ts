export interface ProfileEffects {
  typewriter?: boolean;
  slides?: boolean;
  blink?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  role: string;
  tagline: string;
  bio: string;
  photo: string;
  skills: string[];
  location: string;
  resume: string;
  effects: ProfileEffects;
  section_order?: string[];
  sectionOrder?: string[];
  updated_at?: string;
}

export interface Experience {
  id: string;
  role: string;
  org: string;
  type?: string;
  period: string;
  location?: string;
  link?: string;
  description: string;
  desc?: string;
  order_num?: number;
  orderNum?: number;
  created_at?: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  period: string;
  grade?: string;
  description?: string;
  desc?: string;
  order_num?: number;
  orderNum?: number;
  created_at?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  desc?: string;
  tech: string[];
  link?: string;
  repo?: string;
  image?: string;
  order_num?: number;
  orderNum?: number;
  created_at?: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  cred_id?: string;
  credId?: string;
  link?: string;
  image?: string;
  order_num?: number;
  orderNum?: number;
  created_at?: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface Contact {
  id: string;
  email: string;
  phone: string;
  location: string;
  sub: string;
  socials: SocialLink[];
  updated_at?: string;
}

export interface PortfolioData {
  profile: Profile;
  experience: Experience[];
  education: Education[];
  projects: Project[];
  certificates: Certificate[];
  contact: Contact;
}

export interface SupabaseConfig {
  url: string;
  key: string;
}
