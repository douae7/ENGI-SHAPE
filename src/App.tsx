import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  EMPTY_BMC,
  INITIAL_SAMPLE_APPLICATIONS,
  INITIAL_SAMPLE_DOCUMENTS,
  INITIAL_SAMPLE_PORTFOLIO,
  INITIAL_SAMPLE_RESEARCH,
} from './data/sampleData';
import {
  auth,
  deletePortfolioEntry,
  deleteUserApplication,
  deleteUserDocument,
  loadDevelopmentProgress,
  loadResearchProject,
  loadSavedOpportunityIds,
  loadStudentProfile,
  loadUserApplications,
  loadUserDocuments,
  loadUserPortfolio,
  loadVentureWorkspace,
  logoutFirebase,
  saveDevelopmentProgress,
  savePortfolioEntry,
  saveResearchProject,
  saveStudentProfile,
  saveUserApplication,
  saveUserDocument,
  saveVentureWorkspace,
  testFirestoreConnection,
  toggleSavedOpportunityRemote,
} from './services/firebase';
import {
  AcademicDocument,
  AiSupportedDocType,
  AppNotificationItem,
  AppView,
  DevelopmentProgress,
  GlobalOpportunity,
  OpportunityApplication,
  PortfolioEntry,
  ResearchProject,
  StudentProfile,
  ThemeMode,
  ToastNotification,
  VentureWorkspace,
} from './types/elevate';
import { VIEW_TO_PATH } from './routes';
import { AppShell } from './components/layout/AppShell';
import { AppErrorBoundary, SkeletonBlock, ToastContainer } from './components/ui/CommonUI';
import { LandingPage } from './components/pages/LandingPage';
import { AuthPage } from './components/pages/AuthPage';
import { OnboardingPage } from './components/pages/OnboardingPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { DevelopmentOverviewPage } from './components/pages/DevelopmentOverviewPage';
import { SkillDimensionPage } from './components/pages/SkillDimensionPage';
import { ProblemSolvingLabPage } from './components/pages/ProblemSolvingLabPage';
import { AcademicWritingLabPage } from './components/pages/AcademicWritingLabPage';
import { AiMentorPage, MentorToolChoice } from './components/pages/AiMentorPage';
import { CommunicationPage } from './components/pages/CommunicationPage';
import { ResearchHubPage } from './components/pages/ResearchHubPage';
import { CareerDevelopmentPage } from './components/pages/CareerDevelopmentPage';
import { OpportunitiesPage } from './components/pages/OpportunitiesPage';
import { EntrepreneurshipPage } from './components/pages/EntrepreneurshipPage';
import { TrackerPage } from './components/pages/TrackerPage';
import { RoadmapPage } from './components/pages/RoadmapPage';
import { AchievementsPage } from './components/pages/AchievementsPage';
import { SettingsPage } from './components/pages/SettingsPage';

const PREVIEW_STORAGE_KEY = 'nex212_preview_workspace_v1';
const THEME_STORAGE_KEY = 'nex212_theme_v1';

const DEFAULT_PROGRESS: DevelopmentProgress = {
  completedSkillIds: [],
  completedStepKeys: [],
  completedChallengeIds: [],
  completedRoadmapStages: ['stage-1'],
  customObjectives: [
    'Complete 1 Hard Skill module quiz and practical exercise',
    'Solve 1 scenario in the Problem Solving Lab using progressive hints',
  ],
};

function buildDefaultProfile(
  uid = 'preview-student',
  email = '',
  fullName = 'Amine Bennani'
): StudentProfile {
  return {
    uid,
    fullName,
    email,
    country: 'Morocco',
    university: 'Ibn Tofail University (ENSA Kenitra)',
    engineeringSchool: 'ENSA — National School of Applied Sciences',
    specialization: 'Robotics & Mechatronics',
    academicLevel: 'Engineering Cycle (Engineering Degree)',
    academicYear: '4th Year Engineering Cycle',
    graduationYear: '2027',
    preferredLanguage: 'English',
    technicalSkills: ['Python', 'C / C++', 'Embedded Systems & IoT', 'Algorithms & Data Structures'],
    softSkills: ['Technical Communication', 'Team Collaboration', 'Critical Thinking'],
    managerialSkills: ['Project Management', 'Agile & Scrum'],
    skillProficiencies: {
      Python: 4,
      'C / C++': 4,
      'Technical Communication': 3,
      'Project Management': 3,
    },
    interests: ['Autonomous Systems & Robotics', 'Applied Machine Learning'],
    desiredIndustry: 'Robotics, Automation & Manufacturing',
    careerGoals: ['Secure an International Internship', 'Write an Outstanding Final-Year Thesis'],
    skillsToImprove: ['Systems Architecture', 'Public Speaking', 'Risk & Project Management'],
    currentObjective:
      'Strengthen systems engineering and technical communication ahead of summer R&D internship applications.',
    theme: 'light',
    onboardingCompleted: true,
    headline: 'Robotics & Embedded Systems Engineering Student',
    bio: 'Building deterministic sensor-fusion pipelines and growing into a complete, collaborative engineer.',
  };
}

function buildStarterWorkspace(uid: string) {
  return {
    documents: INITIAL_SAMPLE_DOCUMENTS.map((d) => ({ ...d, ownerId: uid })),
    applications: INITIAL_SAMPLE_APPLICATIONS.map((a) => ({ ...a, ownerId: uid })),
    savedOpportunityIds: ['opp-cern-summer', 'opp-erasmus-emjm'],
    portfolio: INITIAL_SAMPLE_PORTFOLIO.map((p) => ({ ...p, ownerId: uid })),
    researchProject: { ...INITIAL_SAMPLE_RESEARCH, ownerId: uid },
    progress: DEFAULT_PROGRESS,
    venture: {
      id: 'venture-1',
      ownerId: uid,
      ventureName: 'VoltSense Diagnostics',
      problemStatement:
        'Mid-size manufacturing plants suffer unplanned bearing failures on induction motors because continuous vibration telemetry is too costly to deploy per asset.',
      canvas: EMPTY_BMC,
      validationChecklist: [
        'Interviewed at least 10 target engineering/operations decision makers about the problem (without pitching)',
      ],
      updatedAt: new Date().toISOString(),
    } as VentureWorkspace,
  };
}

interface AuthenticatedShellProps {
  isAuthenticated: boolean;
  pathname: string;
  onNavigate: (next: AppView) => void;
  profile: StudentProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignOut: () => void;
  documents: AcademicDocument[];
  applications: OpportunityApplication[];
  notifications: AppNotificationItem[];
  onMarkAllNotificationsRead: () => void;
  onOpenDocument: (docId: string) => void;
  isGuestMode: boolean;
  emailUnverified: boolean;
  children: React.ReactNode;
}

function AuthenticatedShell({
  isAuthenticated,
  pathname,
  onNavigate,
  profile,
  theme,
  onToggleTheme,
  onSignOut,
  documents,
  applications,
  notifications,
  onMarkAllNotificationsRead,
  onOpenDocument,
  isGuestMode,
  emailUnverified,
  children,
}: AuthenticatedShellProps) {
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  return (
    <AppShell
      onNavigate={onNavigate}
      profile={profile}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onSignOut={onSignOut}
      documents={documents}
      applications={applications}
      notifications={notifications}
      onMarkAllNotificationsRead={onMarkAllNotificationsRead}
      onOpenDocument={onOpenDocument}
      isGuestMode={isGuestMode}
      emailUnverified={emailUnverified}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}

function MainApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const pathnameRef = useRef(location.pathname);
  pathnameRef.current = location.pathname;

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [hasRemoteProfile, setHasRemoteProfile] = useState(false);
  const [hasRemoteProgress, setHasRemoteProgress] = useState(false);

  const [profile, setProfile] = useState<StudentProfile>(() => buildDefaultProfile());
  const [progress, setProgress] = useState<DevelopmentProgress>(() => DEFAULT_PROGRESS);
  const [documents, setDocuments] = useState<AcademicDocument[]>(
    () => buildStarterWorkspace('preview-student').documents
  );
  const [applications, setApplications] = useState<OpportunityApplication[]>(
    () => buildStarterWorkspace('preview-student').applications
  );
  const [savedOpportunityIds, setSavedOpportunityIds] = useState<string[]>(
    () => buildStarterWorkspace('preview-student').savedOpportunityIds
  );
  const [portfolio, setPortfolio] = useState<PortfolioEntry[]>(
    () => buildStarterWorkspace('preview-student').portfolio
  );
  const [researchProject, setResearchProject] = useState<ResearchProject>(
    () => buildStarterWorkspace('preview-student').researchProject
  );
  const [venture, setVenture] = useState<VentureWorkspace>(
    () => buildStarterWorkspace('preview-student').venture
  );

  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [aiDraftSeed, setAiDraftSeed] = useState<{
    text?: string;
    tool?: MentorToolChoice;
  }>({});
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [notifications, setNotifications] = useState<AppNotificationItem[]>([
    {
      id: 'notif-1',
      title: 'Explore Hard Skills & PDF Guides',
      detail: 'Open interactive lessons, flashcards, quizzes, and downloadable study guides.',
      timeLabel: 'Today',
      read: false,
      targetView: 'hard-skills',
    },
    {
      id: 'notif-2',
      title: 'Draft-Based AI Mentor',
      detail: 'Paste your own Report, Letter, Email, or Research draft to get revision priorities.',
      timeLabel: 'Workspace tip',
      read: false,
      targetView: 'ai-mentor',
    },
  ]);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const pushToast = useCallback(
    (title: string, description = '', variant: ToastNotification['variant'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const navigateView = useCallback(
    (next: AppView) => {
      if (next !== 'ai-mentor') setAiDraftSeed({});
      navigate(VIEW_TO_PATH[next] || '/dashboard');
    },
    [navigate]
  );

  useEffect(() => {
    testFirestoreConnection();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setAuthReady(true);
        setHasRemoteProfile(false);
        setHasRemoteProgress(false);
        return;
      }

      setIsGuestMode(false);
      setWorkspaceLoading(true);
      try {
        const remoteProfile = await loadStudentProfile(user);
        if (remoteProfile) {
          setHasRemoteProfile(true);
          setProfile(remoteProfile);
          if (remoteProfile.theme) setTheme(remoteProfile.theme);

          const [
            remoteDocs,
            remoteApps,
            remoteSaved,
            remotePort,
            remoteResearch,
            remoteVenture,
            remoteProgress,
          ] = await Promise.all([
            loadUserDocuments(user.uid),
            loadUserApplications(user.uid),
            loadSavedOpportunityIds(user.uid),
            loadUserPortfolio(user.uid),
            loadResearchProject(user.uid),
            loadVentureWorkspace(user.uid),
            loadDevelopmentProgress(user.uid),
          ]);

          const starter = buildStarterWorkspace(user.uid);
          setDocuments(remoteDocs.length > 0 ? remoteDocs : starter.documents);
          setApplications(remoteApps.length > 0 ? remoteApps : starter.applications);
          setSavedOpportunityIds(remoteSaved.length > 0 ? remoteSaved : starter.savedOpportunityIds);
          setPortfolio(remotePort.length > 0 ? remotePort : starter.portfolio);
          setResearchProject(remoteResearch || starter.researchProject);
          setVenture(remoteVenture || starter.venture);
          if (remoteProgress) {
            setHasRemoteProgress(true);
            setProgress(remoteProgress);
          } else {
            setHasRemoteProgress(false);
            setProgress(starter.progress);
          }

          if (pathnameRef.current === '/' || pathnameRef.current === '/auth') {
            navigate(remoteProfile.onboardingCompleted ? '/dashboard' : '/onboarding', { replace: true });
          }
        } else {
          setHasRemoteProfile(false);
          setHasRemoteProgress(false);
          const freshProfile: StudentProfile = {
            ...buildDefaultProfile(user.uid, user.email || '', user.displayName || 'Engineering Student'),
            university: '',
            engineeringSchool: '',
            onboardingCompleted: false,
          };
          const starter = buildStarterWorkspace(user.uid);
          setProfile(freshProfile);
          setDocuments(starter.documents);
          setApplications(starter.applications);
          setSavedOpportunityIds(starter.savedOpportunityIds);
          setPortfolio(starter.portfolio);
          setResearchProject(starter.researchProject);
          setVenture(starter.venture);
          setProgress(starter.progress);
          navigate('/onboarding', { replace: true });
        }
      } catch (err) {
        console.error('Error hydrating workspace:', err);
        pushToast('Cloud sync notice', 'Loaded local starter workspace.', 'warning');
        navigate('/onboarding', { replace: true });
      } finally {
        setWorkspaceLoading(false);
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [pushToast, navigate]);

  // Persist preview workspace locally when in guest mode
  useEffect(() => {
    if (!isGuestMode) return;
    try {
      localStorage.setItem(
        PREVIEW_STORAGE_KEY,
        JSON.stringify({
          profile,
          progress,
          documents,
          applications,
          savedOpportunityIds,
          portfolio,
          researchProject,
          venture,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    isGuestMode,
    profile,
    progress,
    documents,
    applications,
    savedOpportunityIds,
    portfolio,
    researchProject,
    venture,
  ]);

  const enterGuestPreview = (preset?: {
    university: string;
    engineeringSchool: string;
    specialization: string;
  }) => {
    try {
      const cached = localStorage.getItem(PREVIEW_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.profile) {
          setProfile(
            preset
              ? {
                  ...parsed.profile,
                  university: preset.university,
                  engineeringSchool: preset.engineeringSchool,
                  specialization: preset.specialization,
                }
              : parsed.profile
          );
        } else if (preset) {
          setProfile((prev) => ({
            ...prev,
            university: preset.university,
            engineeringSchool: preset.engineeringSchool,
            specialization: preset.specialization,
          }));
        }
        if (parsed.progress) setProgress(parsed.progress);
        if (Array.isArray(parsed.documents)) setDocuments(parsed.documents);
        if (Array.isArray(parsed.applications)) setApplications(parsed.applications);
        if (Array.isArray(parsed.savedOpportunityIds)) setSavedOpportunityIds(parsed.savedOpportunityIds);
        if (Array.isArray(parsed.portfolio)) setPortfolio(parsed.portfolio);
        if (parsed.researchProject) setResearchProject(parsed.researchProject);
        if (parsed.venture) setVenture(parsed.venture);
      } else if (preset) {
        setProfile((prev) => ({
          ...prev,
          university: preset.university,
          engineeringSchool: preset.engineeringSchool,
          specialization: preset.specialization,
        }));
      }
    } catch {
      if (preset) {
        setProfile((prev) => ({
          ...prev,
          university: preset.university,
          engineeringSchool: preset.engineeringSchool,
          specialization: preset.specialization,
        }));
      }
    }
    setIsGuestMode(true);
    navigate('/dashboard');
    pushToast('Preview workspace active', 'All modules are interactive and saved locally in this browser.', 'info');
  };

  const handleToggleTheme = useCallback(() => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    setProfile((prev) => {
      const updated = { ...prev, theme: nextTheme };
      if (firebaseUser && !isGuestMode) {
        saveStudentProfile(firebaseUser, updated, !hasRemoteProfile).catch(() => undefined);
      }
      return updated;
    });
  }, [theme, firebaseUser, isGuestMode, hasRemoteProfile]);

  const handleSaveProfile = async (updated: StudentProfile) => {
    const nextWithTheme = { ...updated, theme };
    setProfile(nextWithTheme);
    if (firebaseUser && !isGuestMode) {
      await saveStudentProfile(firebaseUser, nextWithTheme, !hasRemoteProfile);
      setHasRemoteProfile(true);
    }
    if (location.pathname === '/onboarding') {
      navigate('/dashboard', { replace: true });
      pushToast('Profile personalized', 'Welcome to your EngiShape workspace.', 'success');
    }
  };

  const persistProgress = async (next: DevelopmentProgress) => {
    setProgress(next);
    if (firebaseUser && !isGuestMode) {
      await saveDevelopmentProgress(firebaseUser, next, !hasRemoteProgress);
      setHasRemoteProgress(true);
    }
  };

  const handleToggleStep = (stepKey: string) => {
    const exists = progress.completedStepKeys.includes(stepKey);
    const next: DevelopmentProgress = {
      ...progress,
      completedStepKeys: exists
        ? progress.completedStepKeys.filter((k) => k !== stepKey)
        : [...progress.completedStepKeys, stepKey],
    };
    persistProgress(next);
  };

  const handleToggleSkillComplete = (skillId: string) => {
    const exists = progress.completedSkillIds.includes(skillId);
    const next: DevelopmentProgress = {
      ...progress,
      completedSkillIds: exists
        ? progress.completedSkillIds.filter((id) => id !== skillId)
        : [...progress.completedSkillIds, skillId],
    };
    persistProgress(next);
    pushToast(
      exists ? 'Skill unmarked' : 'Skill completed',
      exists ? 'Removed from completed skills.' : 'Updated your EngiShape progress & achievements.',
      exists ? 'info' : 'success'
    );
  };

  const handleMarkChallengeComplete = (challengeId: string) => {
    if (progress.completedChallengeIds.includes(challengeId)) return;
    persistProgress({
      ...progress,
      completedChallengeIds: [...progress.completedChallengeIds, challengeId],
    });
  };

  const handleToggleRoadmapStage = (stageId: string) => {
    const exists = progress.completedRoadmapStages.includes(stageId);
    persistProgress({
      ...progress,
      completedRoadmapStages: exists
        ? progress.completedRoadmapStages.filter((id) => id !== stageId)
        : [...progress.completedRoadmapStages, stageId],
    });
  };

  const handleAddObjective = (obj: string) => {
    if (progress.customObjectives.includes(obj)) return;
    persistProgress({
      ...progress,
      customObjectives: [obj, ...progress.customObjectives],
    });
  };

  const handleRemoveObjective = (obj: string) => {
    persistProgress({
      ...progress,
      customObjectives: progress.customObjectives.filter((o) => o !== obj),
    });
  };

  const handleSaveDocument = async (docItem: AcademicDocument, isNew: boolean) => {
    setDocuments((prev) => {
      const exists = prev.some((d) => d.id === docItem.id);
      if (exists) return prev.map((d) => (d.id === docItem.id ? docItem : d));
      return [docItem, ...prev];
    });
    if (firebaseUser && !isGuestMode) {
      const isSample = docItem.id.startsWith('sample-');
      await saveUserDocument(firebaseUser, docItem, isNew || isSample);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    if (activeDocId === docId) setActiveDocId(null);
    if (firebaseUser && !isGuestMode) {
      await deleteUserDocument(firebaseUser, docId);
    }
    pushToast('Document removed', 'Deleted from your Writing Lab.', 'info');
  };

  const handleSaveApplication = async (appItem: OpportunityApplication, isNew: boolean) => {
    setApplications((prev) => {
      const exists = prev.some((a) => a.id === appItem.id);
      if (exists) return prev.map((a) => (a.id === appItem.id ? appItem : a));
      return [appItem, ...prev];
    });
    if (firebaseUser && !isGuestMode) {
      await saveUserApplication(firebaseUser, appItem, isNew || appItem.id.startsWith('sample-'));
    }
  };

  const handleDeleteApplication = async (appId: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    if (firebaseUser && !isGuestMode) {
      await deleteUserApplication(firebaseUser, appId);
    }
    pushToast('Application deleted', 'Removed from your Opportunity Tracker.', 'info');
  };

  const handleToggleSaveOpportunity = async (opp: GlobalOpportunity) => {
    const isSaved = savedOpportunityIds.includes(opp.id);
    const shouldSave = !isSaved;
    setSavedOpportunityIds((prev) =>
      shouldSave ? [...prev, opp.id] : prev.filter((id) => id !== opp.id)
    );
    if (firebaseUser && !isGuestMode) {
      await toggleSavedOpportunityRemote(firebaseUser, opp, shouldSave);
    }
    pushToast(
      shouldSave ? 'Opportunity saved' : 'Bookmark removed',
      opp.title,
      shouldSave ? 'success' : 'info'
    );
  };

  const handleAddOpportunityToTracker = async (opp: GlobalOpportunity) => {
    const now = new Date().toISOString();
    const newApp: OpportunityApplication = {
      id: `app-${Date.now()}`,
      ownerId: profile.uid,
      company: opp.organization,
      position: opp.title,
      applicationType: opp.category,
      deadline: opp.deadline,
      appliedDate: '',
      requiredDocs: opp.requiredDocs,
      notes: `${opp.country} · ${opp.funding}`,
      status: 'Preparing',
      opportunityId: opp.id,
      createdAt: now,
      updatedAt: now,
    };
    await handleSaveApplication(newApp, true);
    pushToast('Added to Tracker', `${opp.organization} added under Preparing.`, 'success');
  };

  const handleStartMotivationDraft = async (opp: GlobalOpportunity) => {
    const now = new Date().toISOString();
    const outline = `Dear Selection Committee,\n\nI am writing to apply for the ${opp.title} at ${opp.organization} (${opp.country}). As a ${profile.academicYear} ${profile.specialization} student at ${profile.university || '[Your University]'}, I am focused on ${opp.field}.\n\n[Add one verified academic project or engineering lab outcome relevant to ${opp.category}]\n\nDuring the ${opp.duration} program, I hope to contribute to [Specific Lab / Track] and apply these methods toward my future engineering goals.\n\nSincerely,\n${profile.fullName}`;
    const newDoc: AcademicDocument = {
      id: `doc-${Date.now()}`,
      ownerId: profile.uid,
      title: `Motivation Letter — ${opp.organization}`,
      docType: 'Motivation Letter',
      content: outline,
      status: 'Draft',
      wordCount: outline.trim().split(/\s+/).length,
      checklistCompleted: [],
      createdAt: now,
      updatedAt: now,
    };
    await handleSaveDocument(newDoc, true);
    setActiveDocId(newDoc.id);
    navigate('/academic-writing');
    pushToast('Motivation letter started', 'Opened structured draft in Academic Writing Lab.', 'success');
  };

  const handleSavePortfolioEntry = async (entry: PortfolioEntry, isNew: boolean) => {
    setPortfolio((prev) => {
      const exists = prev.some((p) => p.id === entry.id);
      if (exists) return prev.map((p) => (p.id === entry.id ? entry : p));
      return [entry, ...prev];
    });
    if (firebaseUser && !isGuestMode) {
      await savePortfolioEntry(firebaseUser, entry, isNew || entry.id.startsWith('sample-'));
    }
  };

  const handleDeletePortfolioEntry = async (id: string) => {
    setPortfolio((prev) => prev.filter((p) => p.id !== id));
    if (firebaseUser && !isGuestMode) {
      await deletePortfolioEntry(firebaseUser, id);
    }
    pushToast('Entry removed', 'Removed from your Personal Portfolio.', 'info');
  };

  const handleSaveResearch = async (updated: ResearchProject) => {
    setResearchProject(updated);
    if (firebaseUser && !isGuestMode) {
      await saveResearchProject(firebaseUser, updated, updated.id.startsWith('sample-'));
    }
  };

  const handleSaveVenture = async (updated: VentureWorkspace) => {
    setVenture(updated);
    if (firebaseUser && !isGuestMode) {
      await saveVentureWorkspace(firebaseUser, updated, true);
    }
  };

  const handleSendDraftToMentor = (
    draftText: string,
    tool: AiSupportedDocType | 'research'
  ) => {
    setAiDraftSeed({ text: draftText, tool });
    navigate('/ai-mentor');
  };

  const handleSaveAiRevisionToLab = async (
    title: string,
    docType: string,
    content: string,
    improved: string
  ) => {
    const now = new Date().toISOString();
    const newDoc: AcademicDocument = {
      id: `doc-${Date.now()}`,
      ownerId: profile.uid,
      title,
      docType,
      content: improved || content,
      improvedContent: improved,
      status: 'Polished',
      wordCount: (improved || content).trim().split(/\s+/).length,
      checklistCompleted: [],
      createdAt: now,
      updatedAt: now,
    };
    await handleSaveDocument(newDoc, true);
    setActiveDocId(newDoc.id);
    pushToast('Saved to Writing Lab', `"${title}" saved to your documents.`, 'success');
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      await logoutFirebase();
    }
    setIsGuestMode(false);
    navigate('/');
    pushToast('Signed out', 'Returned to EngiShape home.', 'info');
  };

  const handleExportAllData = () => {
    const payload = {
      profile,
      progress,
      documents,
      applications,
      savedOpportunityIds,
      portfolio,
      researchProject,
      venture,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `engishape-workspace-export.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Workspace exported', 'Downloaded complete backup JSON.', 'success');
  };

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const handleOpenDocument = useCallback(
    (docId: string) => {
      setActiveDocId(docId);
      navigate('/academic-writing');
    },
    [navigate]
  );

  if (!authReady || workspaceLoading) {
    return (
      <div className="min-h-screen bg-[#E6F1FA] dark:bg-[#0D1B2A] p-8 max-w-5xl mx-auto space-y-6">
        <SkeletonBlock className="h-14" />
        <div className="grid md:grid-cols-3 gap-6">
          <SkeletonBlock className="h-44" />
          <SkeletonBlock className="h-44" />
          <SkeletonBlock className="h-44" />
        </div>
        <SkeletonBlock className="h-64" />
      </div>
    );
  }

  const isAuthenticated = Boolean(firebaseUser) || isGuestMode;
  const emailUnverified = Boolean(firebaseUser && !firebaseUser.emailVerified);

  const shellProps: Omit<AuthenticatedShellProps, 'children'> = {
    isAuthenticated,
    pathname: location.pathname,
    onNavigate: navigateView,
    profile,
    theme,
    onToggleTheme: handleToggleTheme,
    onSignOut: handleSignOut,
    documents,
    applications,
    notifications,
    onMarkAllNotificationsRead: handleMarkAllNotificationsRead,
    onOpenDocument: handleOpenDocument,
    isGuestMode,
    emailUnverified,
  };

  return (
    <>
      <Routes>
        {/* Public Landing Page */}
        <Route
          path="/"
          element={
            <LandingPage
              theme={theme}
              onToggleTheme={handleToggleTheme}
              onStartJourney={(preset) => {
                if (preset) {
                  setProfile((prev) => ({
                    ...prev,
                    university: preset.university,
                    engineeringSchool: preset.engineeringSchool,
                    specialization: preset.specialization,
                  }));
                }
                navigate(isAuthenticated ? '/dashboard' : '/auth');
              }}
              onSignIn={() => navigate(isAuthenticated ? '/dashboard' : '/auth')}
              onExplorePreview={(preset) => enterGuestPreview(preset)}
            />
          }
        />

        {/* Auth & Onboarding */}
        <Route
          path="/auth"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthPage
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onBackToLanding={() => navigate('/')}
                onEnterGuestPreview={() => enterGuestPreview()}
                onAuthSuccess={() => {}}
                onNotify={pushToast}
              />
            )
          }
        />

        <Route
          path="/onboarding"
          element={
            !isAuthenticated ? (
              <Navigate to="/auth" replace />
            ) : (
              <OnboardingPage
                initialProfile={profile}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onSaveProfile={handleSaveProfile}
                onCancel={profile.onboardingCompleted ? () => navigate('/dashboard') : undefined}
              />
            )
          }
        />

        {/* Authenticated Application Pages (Persistent Sidebar) */}
        <Route
          path="/dashboard"
          element={
            <AuthenticatedShell {...shellProps}>
              <DashboardPage
                profile={profile}
                progress={progress}
                documents={documents}
                applications={applications}
                savedOpportunityIds={savedOpportunityIds}
                researchProject={researchProject}
                onNavigate={navigateView}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/skills"
          element={
            <AuthenticatedShell {...shellProps}>
              <DevelopmentOverviewPage progress={progress} onNavigate={navigateView} />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/skills/hard"
          element={
            <AuthenticatedShell {...shellProps}>
              <SkillDimensionPage
                key="hard"
                dimension="hard"
                profile={profile}
                progress={progress}
                onToggleStep={handleToggleStep}
                onToggleSkillComplete={handleToggleSkillComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />
        <Route
          path="/skills/hard/:skillId"
          element={
            <AuthenticatedShell {...shellProps}>
              <SkillDimensionPage
                key="hard-detail"
                dimension="hard"
                profile={profile}
                progress={progress}
                onToggleStep={handleToggleStep}
                onToggleSkillComplete={handleToggleSkillComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/skills/soft"
          element={
            <AuthenticatedShell {...shellProps}>
              <SkillDimensionPage
                key="soft"
                dimension="soft"
                profile={profile}
                progress={progress}
                onToggleStep={handleToggleStep}
                onToggleSkillComplete={handleToggleSkillComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />
        <Route
          path="/skills/soft/:skillId"
          element={
            <AuthenticatedShell {...shellProps}>
              <SkillDimensionPage
                key="soft-detail"
                dimension="soft"
                profile={profile}
                progress={progress}
                onToggleStep={handleToggleStep}
                onToggleSkillComplete={handleToggleSkillComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/skills/leadership"
          element={
            <AuthenticatedShell {...shellProps}>
              <SkillDimensionPage
                key="leadership"
                dimension="leadership"
                profile={profile}
                progress={progress}
                onToggleStep={handleToggleStep}
                onToggleSkillComplete={handleToggleSkillComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />
        <Route
          path="/skills/leadership/:skillId"
          element={
            <AuthenticatedShell {...shellProps}>
              <SkillDimensionPage
                key="leadership-detail"
                dimension="leadership"
                profile={profile}
                progress={progress}
                onToggleStep={handleToggleStep}
                onToggleSkillComplete={handleToggleSkillComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/skills/management"
          element={
            <AuthenticatedShell {...shellProps}>
              <SkillDimensionPage
                key="management"
                dimension="management"
                profile={profile}
                progress={progress}
                onToggleStep={handleToggleStep}
                onToggleSkillComplete={handleToggleSkillComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />
        <Route
          path="/skills/management/:skillId"
          element={
            <AuthenticatedShell {...shellProps}>
              <SkillDimensionPage
                key="management-detail"
                dimension="management"
                profile={profile}
                progress={progress}
                onToggleStep={handleToggleStep}
                onToggleSkillComplete={handleToggleSkillComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/problem-solving"
          element={
            <AuthenticatedShell {...shellProps}>
              <ProblemSolvingLabPage
                profile={profile}
                progress={progress}
                onMarkChallengeComplete={handleMarkChallengeComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />
        <Route
          path="/problem-solving/:challengeId"
          element={
            <AuthenticatedShell {...shellProps}>
              <ProblemSolvingLabPage
                profile={profile}
                progress={progress}
                onMarkChallengeComplete={handleMarkChallengeComplete}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/academic-writing"
          element={
            <AuthenticatedShell {...shellProps}>
              <AcademicWritingLabPage
                documents={documents}
                activeDocId={activeDocId}
                onSelectDoc={setActiveDocId}
                onSaveDoc={handleSaveDocument}
                onDeleteDoc={handleDeleteDocument}
                onSaveAiRevision={handleSaveAiRevisionToLab}
                onOpenCommunication={() => navigate('/communication')}
                onNotify={pushToast}
                ownerId={profile.uid}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/communication"
          element={
            <AuthenticatedShell {...shellProps}>
              <CommunicationPage
                onSaveAsDocument={handleSaveAiRevisionToLab}
                onSendDraftToMentor={handleSendDraftToMentor}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/research"
          element={
            <AuthenticatedShell {...shellProps}>
              <ResearchHubPage
                project={researchProject}
                onSaveProject={handleSaveResearch}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/career"
          element={
            <AuthenticatedShell {...shellProps}>
              <CareerDevelopmentPage
                progress={progress}
                onToggleStep={handleToggleStep}
                onNavigate={navigateView}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/opportunities"
          element={
            <AuthenticatedShell {...shellProps}>
              <OpportunitiesPage
                savedIds={savedOpportunityIds}
                trackedOpportunityIds={applications.map((a) => a.opportunityId || '').filter(Boolean)}
                onToggleSave={handleToggleSaveOpportunity}
                onAddToTracker={handleAddOpportunityToTracker}
                onStartMotivationDraft={handleStartMotivationDraft}
                onOpenTracker={() => navigate('/tracker')}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/tracker"
          element={
            <AuthenticatedShell {...shellProps}>
              <TrackerPage
                applications={applications}
                ownerId={profile.uid}
                onSaveApplication={handleSaveApplication}
                onDeleteApplication={handleDeleteApplication}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/entrepreneurship"
          element={
            <AuthenticatedShell {...shellProps}>
              <EntrepreneurshipPage
                venture={venture}
                onSaveVenture={handleSaveVenture}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/ai-mentor"
          element={
            <AuthenticatedShell {...shellProps}>
              <AiMentorPage
                initialDraftText={aiDraftSeed.text}
                initialTool={aiDraftSeed.tool}
                defaultCitationStyle={researchProject.citationStyle}
                onSaveAsDocument={handleSaveAiRevisionToLab}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/roadmap"
          element={
            <AuthenticatedShell {...shellProps}>
              <RoadmapPage
                profile={profile}
                progress={progress}
                onToggleStage={handleToggleRoadmapStage}
                onAddObjective={handleAddObjective}
                onRemoveObjective={handleRemoveObjective}
                onUpdatePrimaryObjective={(obj) =>
                  handleSaveProfile({ ...profile, currentObjective: obj })
                }
                onNavigate={navigateView}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/achievements"
          element={
            <AuthenticatedShell {...shellProps}>
              <AchievementsPage
                profile={profile}
                progress={progress}
                documents={documents}
                applications={applications}
                portfolio={portfolio}
                researchProject={researchProject}
                onNavigate={navigateView}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/profile"
          element={
            <AuthenticatedShell {...shellProps}>
              <ProfilePage
                profile={profile}
                entries={portfolio}
                onSaveProfile={handleSaveProfile}
                onSaveEntry={handleSavePortfolioEntry}
                onDeleteEntry={handleDeletePortfolioEntry}
                onOpenOnboarding={() => navigate('/onboarding')}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        <Route
          path="/settings"
          element={
            <AuthenticatedShell {...shellProps}>
              <SettingsPage
                initialTab="preferences"
                profile={profile}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onSaveProfile={handleSaveProfile}
                onOpenOnboarding={() => navigate('/onboarding')}
                onExportAllData={handleExportAllData}
                onNotify={pushToast}
              />
            </AuthenticatedShell>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/'} replace />} />
      </Routes>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppErrorBoundary>
        <BrowserRouter>
          <MainApp />
        </BrowserRouter>
      </AppErrorBoundary>
    </MotionConfig>
  );
}
