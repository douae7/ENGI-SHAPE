import { initializeApp } from 'firebase/app';
import {
  Auth,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  FirestoreSettings,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  AcademicDocument,
  DevelopmentProgress,
  OpportunityApplication,
  PortfolioEntry,
  ResearchProject,
  StudentProfile,
  VentureWorkspace,
} from '../types/elevate';

const app = initializeApp(firebaseConfig);
function createFirestoreClient() {
  const settings: FirestoreSettings & { useFetchStreams?: boolean } = {
    experimentalForceLongPolling: true,
    experimentalLongPollingOptions: { timeoutSeconds: 8 },
    useFetchStreams: false,
  };
  try {
    return initializeFirestore(app, settings, firebaseConfig.firestoreDatabaseId);
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}
export const db = createFirestoreClient();
export const auth: Auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      try {
        const restUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/test/connection?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
        const resp = await fetch(restUrl, { method: 'GET' });
        if (resp.status === 200 || resp.status === 403 || resp.status === 404) {
          console.warn('Firestore WebChannel stream timed out; REST endpoint is reachable.');
          return true;
        }
      } catch {
        // Network or config unreachable
      }
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function registerWithEmail(fullName: string, email: string, password: string): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: fullName });
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // Non-fatal if rate-limited
  }
  return cred.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function resetPasswordEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function logoutFirebase(): Promise<void> {
  await signOut(auth);
}

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function canWriteFirestore(user: User | null): boolean {
  return Boolean(user && user.emailVerified);
}

export async function loadStudentProfile(user: User): Promise<StudentProfile | null> {
  const path = `users/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: user.uid,
      fullName: data.fullName || user.displayName || 'Engineering Student',
      email: data.email || user.email || '',
      country: data.country || '',
      university: data.university || '',
      engineeringSchool: data.engineeringSchool || '',
      specialization: data.specialization || '',
      academicLevel: data.academicLevel || '',
      academicYear: data.academicYear || '',
      graduationYear: data.graduationYear || '',
      preferredLanguage: data.preferredLanguage || 'English',
      technicalSkills: Array.isArray(data.technicalSkills) ? data.technicalSkills : [],
      softSkills: Array.isArray(data.softSkills) ? data.softSkills : [],
      managerialSkills: Array.isArray(data.managerialSkills) ? data.managerialSkills : [],
      skillProficiencies:
        data.skillProficiencies && typeof data.skillProficiencies === 'object' ? data.skillProficiencies : {},
      interests: Array.isArray(data.interests) ? data.interests : [],
      desiredIndustry: data.desiredIndustry || '',
      careerGoals: Array.isArray(data.careerGoals) ? data.careerGoals : [],
      skillsToImprove: Array.isArray(data.skillsToImprove) ? data.skillsToImprove : [],
      currentObjective: data.currentObjective || '',
      theme: data.theme === 'dark' ? 'dark' : 'light',
      onboardingCompleted: Boolean(data.onboardingCompleted),
      headline: data.headline || '',
      bio: data.bio || '',
      location: data.location || '',
      github: data.github || '',
      linkedin: data.linkedin || '',
      website: data.website || '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStudentProfile(user: User, profile: StudentProfile, isNew: boolean): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}`;
  const payload = {
    uid: user.uid,
    fullName: profile.fullName.slice(0, 120) || 'Engineering Student',
    email: (profile.email || user.email || '').slice(0, 200),
    country: (profile.country || '').slice(0, 100),
    university: (profile.university || '').slice(0, 160),
    engineeringSchool: (profile.engineeringSchool || '').slice(0, 160),
    specialization: (profile.specialization || '').slice(0, 120),
    academicLevel: (profile.academicLevel || '').slice(0, 80),
    academicYear: (profile.academicYear || '').slice(0, 60),
    graduationYear: (profile.graduationYear || '').slice(0, 20),
    preferredLanguage: (profile.preferredLanguage || 'English').slice(0, 40),
    technicalSkills: (profile.technicalSkills || []).slice(0, 25),
    softSkills: (profile.softSkills || []).slice(0, 20),
    managerialSkills: (profile.managerialSkills || []).slice(0, 20),
    skillProficiencies: profile.skillProficiencies || {},
    interests: (profile.interests || []).slice(0, 20),
    desiredIndustry: (profile.desiredIndustry || '').slice(0, 120),
    careerGoals: (profile.careerGoals || []).slice(0, 15),
    skillsToImprove: (profile.skillsToImprove || []).slice(0, 20),
    currentObjective: (profile.currentObjective || '').slice(0, 300),
    theme: profile.theme === 'dark' ? 'dark' : 'light',
    onboardingCompleted: Boolean(profile.onboardingCompleted),
    headline: (profile.headline || '').slice(0, 200),
    bio: (profile.bio || '').slice(0, 2000),
    location: (profile.location || '').slice(0, 120),
    github: (profile.github || '').slice(0, 300),
    linkedin: (profile.linkedin || '').slice(0, 300),
    website: (profile.website || '').slice(0, 300),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', user.uid), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', user.uid), payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function loadDevelopmentProgress(uid: string): Promise<DevelopmentProgress | null> {
  const path = `users/${uid}/progress/main`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'progress', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      completedSkillIds: Array.isArray(data.completedSkillIds) ? data.completedSkillIds : [],
      completedStepKeys: Array.isArray(data.completedStepKeys) ? data.completedStepKeys : [],
      completedChallengeIds: Array.isArray(data.completedChallengeIds) ? data.completedChallengeIds : [],
      completedRoadmapStages: Array.isArray(data.completedRoadmapStages) ? data.completedRoadmapStages : [],
      customObjectives: Array.isArray(data.customObjectives) ? data.customObjectives : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveDevelopmentProgress(
  user: User,
  progress: DevelopmentProgress,
  isNew: boolean
): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/progress/main`;
  const payload = {
    ownerId: user.uid,
    completedSkillIds: progress.completedSkillIds.slice(0, 50),
    completedStepKeys: progress.completedStepKeys.slice(0, 120),
    completedChallengeIds: progress.completedChallengeIds.slice(0, 50),
    completedRoadmapStages: progress.completedRoadmapStages.slice(0, 20),
    customObjectives: progress.customObjectives.slice(0, 30),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', user.uid, 'progress', 'main'), payload);
    } else {
      await updateDoc(doc(db, 'users', user.uid, 'progress', 'main'), payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function loadUserDocuments(uid: string): Promise<AcademicDocument[]> {
  const path = `users/${uid}/documents`;
  try {
    const q = query(collection(db, 'users', uid, 'documents'), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: data.ownerId,
        title: data.title,
        docType: data.docType,
        content: data.content,
        improvedContent: data.improvedContent || '',
        status: data.status || 'Draft',
        wordCount: typeof data.wordCount === 'number' ? data.wordCount : 0,
        checklistCompleted: Array.isArray(data.checklistCompleted) ? data.checklistCompleted : [],
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserDocument(user: User, docItem: AcademicDocument, isNew: boolean): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/documents/${docItem.id}`;
  const base = {
    ownerId: user.uid,
    title: docItem.title.slice(0, 200) || 'Untitled Document',
    docType: docItem.docType.slice(0, 80) || 'Technical Report',
    content: docItem.content.slice(0, 60000),
    improvedContent: (docItem.improvedContent || '').slice(0, 60000),
    status: docItem.status,
    wordCount: Math.max(0, Math.min(50000, docItem.wordCount)),
    checklistCompleted: (docItem.checklistCompleted || []).slice(0, 30),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', user.uid, 'documents', docItem.id), {
        ...base,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', user.uid, 'documents', docItem.id), base);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteUserDocument(user: User, docId: string): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/documents/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'documents', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadUserApplications(uid: string): Promise<OpportunityApplication[]> {
  const path = `users/${uid}/applications`;
  try {
    const q = query(collection(db, 'users', uid, 'applications'), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: data.ownerId,
        company: data.company,
        position: data.position,
        applicationType: data.applicationType,
        deadline: data.deadline || '',
        appliedDate: data.appliedDate || '',
        requiredDocs: Array.isArray(data.requiredDocs) ? data.requiredDocs : [],
        notes: data.notes || '',
        status: data.status || 'Interested',
        opportunityId: data.opportunityId || '',
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserApplication(user: User, appItem: OpportunityApplication, isNew: boolean): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/applications/${appItem.id}`;
  const base = {
    ownerId: user.uid,
    company: appItem.company.slice(0, 160),
    position: appItem.position.slice(0, 160),
    applicationType: appItem.applicationType.slice(0, 80),
    deadline: (appItem.deadline || '').slice(0, 40),
    appliedDate: (appItem.appliedDate || '').slice(0, 40),
    requiredDocs: (appItem.requiredDocs || []).slice(0, 20),
    notes: (appItem.notes || '').slice(0, 4000),
    status: appItem.status,
    opportunityId: (appItem.opportunityId || '').slice(0, 128),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', user.uid, 'applications', appItem.id), {
        ...base,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', user.uid, 'applications', appItem.id), base);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteUserApplication(user: User, appId: string): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/applications/${appId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'applications', appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadSavedOpportunityIds(uid: string): Promise<string[]> {
  const path = `users/${uid}/savedOpportunities`;
  try {
    const q = query(collection(db, 'users', uid, 'savedOpportunities'), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data().opportunityId || d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleSavedOpportunityRemote(
  user: User,
  opp: { id: string; title: string; organization: string; category: string; deadline: string },
  shouldSave: boolean
): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/savedOpportunities/${opp.id}`;
  try {
    if (shouldSave) {
      await setDoc(doc(db, 'users', user.uid, 'savedOpportunities', opp.id), {
        ownerId: user.uid,
        opportunityId: opp.id.slice(0, 128),
        title: opp.title.slice(0, 200),
        organization: opp.organization.slice(0, 160),
        category: opp.category.slice(0, 80),
        deadline: opp.deadline.slice(0, 40),
        savedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'users', user.uid, 'savedOpportunities', opp.id));
    }
  } catch (error) {
    handleFirestoreError(error, shouldSave ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function loadUserPortfolio(uid: string): Promise<PortfolioEntry[]> {
  const path = `users/${uid}/portfolio`;
  try {
    const q = query(collection(db, 'users', uid, 'portfolio'), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: data.ownerId,
        kind: data.kind,
        title: data.title,
        organization: data.organization || '',
        period: data.period || '',
        description: data.description || '',
        tags: Array.isArray(data.tags) ? data.tags : [],
        link: data.link || '',
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePortfolioEntry(user: User, entry: PortfolioEntry, isNew: boolean): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/portfolio/${entry.id}`;
  const base = {
    ownerId: user.uid,
    kind: entry.kind,
    title: entry.title.slice(0, 160),
    organization: (entry.organization || '').slice(0, 160),
    period: (entry.period || '').slice(0, 80),
    description: (entry.description || '').slice(0, 2500),
    tags: (entry.tags || []).slice(0, 15),
    link: (entry.link || '').slice(0, 300),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', user.uid, 'portfolio', entry.id), {
        ...base,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', user.uid, 'portfolio', entry.id), base);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deletePortfolioEntry(user: User, entryId: string): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/portfolio/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'portfolio', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadResearchProject(uid: string): Promise<ResearchProject | null> {
  const path = `users/${uid}/researchProjects`;
  try {
    const q = query(collection(db, 'users', uid, 'researchProjects'), where('ownerId', '==', uid), limit(5));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    const data = d.data();
    return {
      id: d.id,
      ownerId: data.ownerId,
      title: data.title,
      topic: data.topic || '',
      problemStatement: data.problemStatement || '',
      researchQuestion: data.researchQuestion || '',
      hypothesis: data.hypothesis || '',
      methodology: data.methodology || '',
      citationStyle: data.citationStyle === 'APA' ? 'APA' : 'IEEE',
      completedLessons: Array.isArray(data.completedLessons) ? data.completedLessons : [],
      createdAt: tsToIso(data.createdAt),
      updatedAt: tsToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveResearchProject(user: User, proj: ResearchProject, isNew: boolean): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/researchProjects/${proj.id}`;
  const base = {
    ownerId: user.uid,
    title: proj.title.slice(0, 200) || 'Research Project',
    topic: (proj.topic || '').slice(0, 500),
    problemStatement: (proj.problemStatement || '').slice(0, 4000),
    researchQuestion: (proj.researchQuestion || '').slice(0, 2000),
    hypothesis: (proj.hypothesis || '').slice(0, 3000),
    methodology: (proj.methodology || '').slice(0, 4000),
    citationStyle: proj.citationStyle === 'APA' ? 'APA' : 'IEEE',
    completedLessons: (proj.completedLessons || []).slice(0, 20),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'users', user.uid, 'researchProjects', proj.id), {
        ...base,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', user.uid, 'researchProjects', proj.id), base);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function loadVentureWorkspace(uid: string): Promise<VentureWorkspace | null> {
  const path = `users/${uid}/ventures`;
  try {
    const q = query(collection(db, 'users', uid, 'ventures'), where('ownerId', '==', uid), limit(3));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    const data = d.data();
    return {
      id: d.id,
      ownerId: data.ownerId,
      ventureName: data.ventureName,
      problemStatement: data.problemStatement || '',
      canvas: data.canvas,
      validationChecklist: Array.isArray(data.validationChecklist) ? data.validationChecklist : [],
      updatedAt: tsToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveVentureWorkspace(user: User, venture: VentureWorkspace, isNew: boolean): Promise<void> {
  if (!canWriteFirestore(user)) return;
  const path = `users/${user.uid}/ventures/${venture.id}`;
  const base = {
    ownerId: user.uid,
    ventureName: venture.ventureName.slice(0, 160) || 'Engineering Venture',
    problemStatement: (venture.problemStatement || '').slice(0, 2000),
    canvas: venture.canvas,
    validationChecklist: (venture.validationChecklist || []).slice(0, 30),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', user.uid, 'ventures', venture.id), base);
    } else {
      await updateDoc(doc(db, 'users', user.uid, 'ventures', venture.id), base);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}
