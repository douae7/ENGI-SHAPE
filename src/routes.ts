import { AppView } from './types/elevate';
import {
  HARD_SKILLS_CATALOG,
  LEADERSHIP_CATALOG,
  MANAGEMENT_CATALOG,
  PROBLEM_SOLVING_CHALLENGES,
  SOFT_SKILLS_CATALOG,
} from './data/skillsData';

export const VIEW_TO_PATH: Record<AppView, string> = {
  landing: '/',
  auth: '/auth',
  onboarding: '/onboarding',
  dashboard: '/dashboard',
  profile: '/profile',
  development: '/skills',
  'hard-skills': '/skills/hard',
  'soft-skills': '/skills/soft',
  leadership: '/skills/leadership',
  management: '/skills/management',
  'problem-solving': '/problem-solving',
  'writing-lab': '/academic-writing',
  research: '/research',
  communication: '/communication',
  'career-dev': '/career',
  opportunities: '/opportunities',
  entrepreneurship: '/entrepreneurship',
  tracker: '/tracker',
  'ai-mentor': '/ai-mentor',
  roadmap: '/roadmap',
  achievements: '/achievements',
  'settings-account': '/settings',
  'settings-preferences': '/settings?tab=preferences',
};

export interface BreadcrumbMeta {
  category: string;
  title: string;
  parentPath?: string;
  detailLabel?: string;
}

export function getBreadcrumbForPath(pathname: string): BreadcrumbMeta {
  if (pathname === '/dashboard') {
    return { category: 'Main', title: 'Dashboard' };
  }
  if (pathname === '/skills') {
    return { category: 'Skills Development', title: 'All Dimensions' };
  }
  if (pathname.startsWith('/skills/hard')) {
    const id = pathname.split('/')[3];
    const item = id ? HARD_SKILLS_CATALOG.find((s) => s.id === id) : undefined;
    return {
      category: 'Skills Development',
      title: 'Hard Skills',
      parentPath: '/skills/hard',
      detailLabel: item?.name,
    };
  }
  if (pathname.startsWith('/skills/soft')) {
    const id = pathname.split('/')[3];
    const item = id ? SOFT_SKILLS_CATALOG.find((s) => s.id === id) : undefined;
    return {
      category: 'Skills Development',
      title: 'Soft Skills',
      parentPath: '/skills/soft',
      detailLabel: item?.name,
    };
  }
  if (pathname.startsWith('/skills/leadership')) {
    const id = pathname.split('/')[3];
    const item = id ? LEADERSHIP_CATALOG.find((s) => s.id === id) : undefined;
    return {
      category: 'Skills Development',
      title: 'Leadership',
      parentPath: '/skills/leadership',
      detailLabel: item?.name,
    };
  }
  if (pathname.startsWith('/skills/management')) {
    const id = pathname.split('/')[3];
    const item = id ? MANAGEMENT_CATALOG.find((s) => s.id === id) : undefined;
    return {
      category: 'Skills Development',
      title: 'Management',
      parentPath: '/skills/management',
      detailLabel: item?.name,
    };
  }
  if (pathname.startsWith('/problem-solving')) {
    const id = pathname.split('/')[2];
    const item = id ? PROBLEM_SOLVING_CHALLENGES.find((c) => c.id === id) : undefined;
    return {
      category: 'Skills Development',
      title: 'Problem Solving Lab',
      parentPath: '/problem-solving',
      detailLabel: item?.title,
    };
  }
  if (pathname === '/academic-writing') {
    return { category: 'Academic Development', title: 'Academic Writing Lab' };
  }
  if (pathname === '/communication') {
    return {
      category: 'Academic Development',
      title: 'Academic Writing Lab',
      parentPath: '/academic-writing',
      detailLabel: 'Templates & Communication Guides',
    };
  }
  if (pathname === '/research') {
    return { category: 'Academic Development', title: 'Research Hub' };
  }
  if (pathname === '/career') {
    return { category: 'Career & Opportunities', title: 'Career Development' };
  }
  if (pathname === '/opportunities') {
    return { category: 'Career & Opportunities', title: 'Global Opportunities' };
  }
  if (pathname === '/tracker') {
    return {
      category: 'Career & Opportunities',
      title: 'Global Opportunities',
      parentPath: '/opportunities',
      detailLabel: 'Opportunity Tracker',
    };
  }
  if (pathname === '/entrepreneurship') {
    return { category: 'Career & Opportunities', title: 'Entrepreneurship' };
  }
  if (pathname === '/ai-mentor') {
    return { category: 'Draft Review', title: 'AI Mentor' };
  }
  if (pathname === '/roadmap') {
    return { category: 'My Progress', title: 'Personal Roadmap' };
  }
  if (pathname === '/achievements') {
    return { category: 'My Progress', title: 'My Achievements' };
  }
  if (pathname === '/profile') {
    return { category: 'Settings', title: 'My Profile' };
  }
  if (pathname === '/settings') {
    return { category: 'Settings', title: 'Preferences' };
  }
  return { category: 'Workspace', title: 'Dashboard' };
}
