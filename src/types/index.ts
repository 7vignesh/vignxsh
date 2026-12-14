// Types and interfaces for the portfolio website

export type ProjectCategory = 'ai' | 'full-stack' | 'tools';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectDecision {
  title: string;
  body: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
  /** Context for the number: sample size, baseline, range. */
  note?: string;
}

export interface ProjectDiagramLayer {
  label: string;
  items: { name: string; detail?: string }[];
  /** Describes what passes from this layer to the next one. */
  connector?: string;
}

/** Layered architecture diagram, rendered as accessible HTML (no diagram library). */
export interface ProjectDiagram {
  title: string;
  caption: string;
  layers: ProjectDiagramLayer[];
}

export interface ProjectStatusItem {
  text: string;
  url?: string;
}

export interface ProjectStatus {
  summary: string;
  /** Shipped in a published release. */
  released?: ProjectStatusItem[];
  /** Merged to the default branch but not part of a published release. */
  unreleased?: ProjectStatusItem[];
}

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
  /** The live site is a public demo, not the full product (shown as a label). */
  liveIsDemo?: boolean;
  featured?: boolean;
  /** An actively maintained open-source project (counted in the open-source stats). */
  maintained?: boolean;

  /* Optional case-study fields. Projects without them render the simple layout. */
  /** One or two sentences; used for metadata. Falls back to description[0]. */
  summary?: string;
  overview?: string;
  problem?: string;
  architecture?: { summary: string; diagram?: ProjectDiagram };
  decisions?: ProjectDecision[];
  testing?: { summary: string; metrics?: ProjectMetric[]; caveat?: string };
  status?: ProjectStatus;
  links?: ProjectLink[];
}

export interface Skill {
  name: string;
  /** Label of the skill group it belongs to (see skillGroups). */
  group: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
  /** Spans two columns in the grid so the last row never has an empty cell. */
  wide?: boolean;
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
  /** Verifiable evidence for the highlights, e.g. merged pull requests. */
  links?: { label: string; url: string }[];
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
  /** Area of focus, shown next to the role. */
  specialization: string;
  tagline: string;
  /** Paragraphs; the first is the lead. */
  bio: string[];
  availability: string;
  email: string;
  location?: string;
  avatar?: string;
  resumeUrl?: string;
  birthDate?: string;
}
