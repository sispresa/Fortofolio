export interface HeroContent {
  brandName: string;
  ownerName: string;
  profession: string;
  rotatingRoles: string[];
  shortBio: string;
  welcomeMessage?: string;
  avatarUrl: string;
  hoverAvatarUrl?: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  availabilityText: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface OrganizationItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
}

export interface AboutContent {
  fullName: string;
  headline: string;
  bio: string;
  profileImageUrl: string;
  location: string;
  skills: string[];
  hobbies: string[];
  experiences: ExperienceItem[];
  organizations: OrganizationItem[];
  education: EducationItem[];
}

export interface SocialLinks {
  email: string;
  whatsapp: string;
  instagram: string;
  github: string;
  linkedin: string;
  behance?: string;
}

export interface ProjectImage {
  id: string;
  url: string;
  caption?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  coverImage: string;
  images: ProjectImage[];
  client?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface PortfolioPublicData {
  hero: HeroContent;
  about: AboutContent;
  social: SocialLinks;
  categories: string[];
  projects: PortfolioProject[];
}

export interface AdminStats {
  totalProjects: number;
  totalPhotos: number;
  totalCategories: number;
  unreadMessages: number;
}

export interface AuthStatusResponse {
  authenticated: boolean;
  needsSetup: boolean;
  envPasscodeConfigured: boolean;
}
