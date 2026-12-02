// Types and interfaces for the portfolio website

export type ProjectCategory = 'ai' | 'full-stack' | 'tools';

export interface Project {
  id: string;
  /** URL segment for /projects/[slug]; must be unique. */
  slug: string;
  title: string;
  category: ProjectCategory;
  description: string[];
  /** Path under /public, e.g. '/projects/stackforge.png'. Falls back to a generated visual. */
  screenshot?: string;
  image?: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface Skill {
  name: string;
  icon: string;
  category: 'frontend' | 'backend' | 'tools' | 'other';
  proficiency?: number; // 0-100
}

export interface Experience {
  id: string;
  company: string;
  companyUrl?: string;
  role: string;
  duration: string;
  startDate: string;
  endDate?: string;
  description: string;
  highlights: string[];
  techStack?: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  duration: string;
  grade: string;
}

export interface Hackathon {
  id: string;
  event: string;
  eventUrl?: string;
  /** Short label, e.g. a category or sponsor. */
  tag: string;
  project: string;
  summary: string;
  techStack: string[];
  links: { label: string; url: string }[];
}

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

export interface PersonalInfo {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  email: string;
  location?: string;
  avatar?: string;
  resumeUrl?: string;
  birthDate?: string;
}
