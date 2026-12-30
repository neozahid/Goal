import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SEED_DATA } from '../data/seedData';
import type {
  ActivityLog,
  CurrentUser,
  Language,
  OnlineAdmissionConfig,
  PortalState,
  PrintJob,
  SchoolSettings,
  UserRole,
} from '../types/portal';

const STORAGE_KEY = 'gcc_panki_tuition_state_v2';

type ArrayCollectionKey = {
  [K in keyof PortalState]: PortalState[K] extends Array<unknown> ? K : never;
}[keyof PortalState];

type ArrayItem<K extends ArrayCollectionKey> = PortalState[K] extends Array<infer U>
  ? U
  : never;

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface PortalContextValue {
  state: PortalState;
  language: Language;
  setLanguage: (lang: Language) => void;
  currentUser: CurrentUser | null;
  activeDashTab: string;
  setActiveDashTab: (tab: string) => void;
  loginModalOpen: boolean;
  loginDefaultRole: UserRole;
  openLoginModal: (role?: UserRole) => void;
  closeLoginModal: () => void;
  enquiryModalOpen: boolean;
  enquiryDefaultCourse: string;
  openEnquiryModal: (courseTitle?: string) => void;
  closeEnquiryModal: () => void;
  loginUser: (user: CurrentUser, initialTab?: string) => void;
  logoutUser: () => void;
  saveItem: <K extends ArrayCollectionKey>(
    collection: K,
    item: ArrayItem<K>,
  ) => void;
  deleteItem: (collection: ArrayCollectionKey, id: string) => void;
  updateSettings: (partial: Partial<SchoolSettings>) => void;
  updateAdmissionConfig: (partial: Partial<OnlineAdmissionConfig>) => void;
  logActivity: (action: string, module: string, details: string) => void;
  resetDemoData: () => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'success' | 'error' | 'info') => void;
  printJob: PrintJob | null;
  triggerPrint: (job: PrintJob) => void;
  clearPrint: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function formatLogTimestamp(): string {
  const d = new Date();
  const date = d.toISOString().slice(0, 10);
  const time = d.toTimeString().slice(0, 5);
  return `${date} ${time}`;
}

function mergeWithSeed(parsed: Partial<PortalState>): PortalState {
  return {
    ...SEED_DATA,
    ...parsed,
    faculty:
      Array.isArray(parsed.faculty) && parsed.faculty.length > 0
        ? parsed.faculty.map((f) =>
            f.id === 'f1' && f.phone === '9876543210'
              ? { ...f, phone: '9162943499' }
              : f,
          )
        : SEED_DATA.faculty,
    timetable:
      Array.isArray(parsed.timetable) && parsed.timetable.length > 0
        ? parsed.timetable
        : SEED_DATA.timetable,
    expenses:
      Array.isArray(parsed.expenses) && parsed.expenses.length > 0
        ? parsed.expenses
        : SEED_DATA.expenses,
    syllabus:
      Array.isArray(parsed.syllabus) && parsed.syllabus.length > 0
        ? parsed.syllabus
        : SEED_DATA.syllabus,
    settings: {
      ...SEED_DATA.settings,
      ...(parsed.settings || {}),
      phone:
        !parsed.settings?.phone || parsed.settings.phone === '9876543210'
          ? '9162943499'
          : parsed.settings.phone,
    },
    adminAccounts:
      Array.isArray(parsed.adminAccounts) && parsed.adminAccounts.length > 0
        ? parsed.adminAccounts
        : SEED_DATA.adminAccounts,
    classes:
      Array.isArray(parsed.classes) && parsed.classes.length > 0
        ? parsed.classes
        : SEED_DATA.classes,
    examinations:
      Array.isArray(parsed.examinations) && parsed.examinations.length > 0
        ? parsed.examinations
        : SEED_DATA.examinations,
    reportCards:
      Array.isArray(parsed.reportCards) && parsed.reportCards.length > 0
        ? parsed.reportCards
        : SEED_DATA.reportCards,
    attendanceRegisters: Array.isArray(parsed.attendanceRegisters)
      ? parsed.attendanceRegisters
      : SEED_DATA.attendanceRegisters,
    activityLogs:
      Array.isArray(parsed.activityLogs) && parsed.activityLogs.length > 0
        ? parsed.activityLogs
        : SEED_DATA.activityLogs,
    onlineAdmissions: Array.isArray(parsed.onlineAdmissions)
      ? parsed.onlineAdmissions
      : SEED_DATA.onlineAdmissions,
    onlineAdmissionConfig: {
      ...SEED_DATA.onlineAdmissionConfig,
      ...(parsed.onlineAdmissionConfig || {}),
    },
  };
}

function loadInitialState(): PortalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PortalState>;
      if (parsed && Array.isArray(parsed.students) && parsed.students.length > 0) {
        return mergeWithSeed(parsed);
      }
    }
  } catch {
    // Fallback to SEED_DATA
  }
  return SEED_DATA;
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortalState>(loadInitialState);
  const [language, setLanguage] = useState<Language>('en');
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [activeDashTab, setActiveDashTab] = useState<string>('overview');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginDefaultRole, setLoginDefaultRole] = useState<UserRole>('student');
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [enquiryDefaultCourse, setEnquiryDefaultCourse] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [printJob, setPrintJob] = useState<PrintJob | null>(null);

  const hydratedFromServer = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const currentUserRef = useRef<CurrentUser | null>(null);
  currentUserRef.current = currentUser;

  // Hydrate from server JSON store if present
  useEffect(() => {
    let cancelled = false;
    fetch('/api/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { state?: PortalState | null } | null) => {
        if (cancelled) return;
        hydratedFromServer.current = true;
        if (data?.state && Array.isArray(data.state.students) && data.state.students.length > 0) {
          setState(mergeWithSeed(data.state));
        }
      })
      .catch(() => {
        hydratedFromServer.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist to localStorage & server
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }

    if (!hydratedFromServer.current) return;
    const timer = window.setTimeout(() => {
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state }),
      }).catch(() => {});
    }, 350);

    return () => window.clearTimeout(timer);
  }, [state]);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'error' | 'info' = 'success') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    [],
  );

  const openLoginModal = useCallback((role: UserRole = 'student') => {
    setLoginDefaultRole(role);
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
  }, []);

  const openEnquiryModal = useCallback((courseTitle = '') => {
    setEnquiryDefaultCourse(courseTitle);
    setEnquiryModalOpen(true);
  }, []);

  const closeEnquiryModal = useCallback(() => {
    setEnquiryModalOpen(false);
  }, []);

  const loginUser = useCallback((user: CurrentUser, initialTab = 'overview') => {
    setCurrentUser(user);
    setActiveDashTab(initialTab);
    setLoginModalOpen(false);
  }, []);

  const logoutUser = useCallback(() => {
    setCurrentUser(null);
    setActiveDashTab('overview');
  }, []);

  const logActivity = useCallback((action: string, module: string, details: string) => {
    const entry: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorName: currentUserRef.current?.name || 'Public Visitor',
      action,
      module,
      details,
      createdAt: formatLogTimestamp(),
    };
    setState((prev) => ({
      ...prev,
      activityLogs: [entry, ...(prev.activityLogs || [])].slice(0, 250),
    }));
  }, []);

  const saveItem = useCallback(
    <K extends ArrayCollectionKey>(collection: K, item: ArrayItem<K>) => {
      setState((prev) => {
        const list = prev[collection] as Array<{ id: string }>;
        const target = item as { id: string; name?: string; title?: string; studentName?: string };
        const exists = list.some((entry) => entry.id === target.id);
        const nextList = exists
          ? list.map((entry) => (entry.id === target.id ? target : entry))
          : [target, ...list];

        const shouldAutoLog = collection !== 'activityLogs';
        let nextLogs = prev.activityLogs || [];
        if (shouldAutoLog) {
          const label = target.name || target.studentName || target.title || target.id;
          const entry: ActivityLog = {
            id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            actorName: currentUserRef.current?.name || 'Public Visitor',
            action: exists ? `Updated ${collection}` : `Created ${collection}`,
            module: String(collection),
            details: `${exists ? 'Modified' : 'Added'} record: ${label}`,
            createdAt: formatLogTimestamp(),
          };
          nextLogs = [entry, ...nextLogs].slice(0, 250);
        }

        return {
          ...prev,
          [collection]: nextList,
          activityLogs: nextLogs,
        };
      });
    },
    [],
  );

  const deleteItem = useCallback((collection: ArrayCollectionKey, id: string) => {
    setState((prev) => {
      const list = prev[collection] as Array<{ id: string; name?: string; title?: string; studentName?: string }>;
      const target = list.find((entry) => entry.id === id);
      let nextLogs = prev.activityLogs || [];
      if (collection !== 'activityLogs' && target) {
        const label = target.name || target.studentName || target.title || id;
        const entry: ActivityLog = {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          actorName: currentUserRef.current?.name || 'Admin',
          action: `Deleted ${collection}`,
          module: String(collection),
          details: `Removed record: ${label}`,
          createdAt: formatLogTimestamp(),
        };
        nextLogs = [entry, ...nextLogs].slice(0, 250);
      }
      return {
        ...prev,
        [collection]: list.filter((entry) => entry.id !== id),
        activityLogs: nextLogs,
      };
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<SchoolSettings>) => {
    setState((prev) => {
      const entry: ActivityLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actorName: currentUserRef.current?.name || 'Admin',
        action: 'Updated Institute Settings',
        module: 'Settings',
        details: `Updated fields: ${Object.keys(partial).join(', ')}`,
        createdAt: formatLogTimestamp(),
      };
      return {
        ...prev,
        settings: { ...prev.settings, ...partial },
        activityLogs: [entry, ...(prev.activityLogs || [])].slice(0, 250),
      };
    });
  }, []);

  const updateAdmissionConfig = useCallback((partial: Partial<OnlineAdmissionConfig>) => {
    setState((prev) => {
      const entry: ActivityLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actorName: currentUserRef.current?.name || 'Admin',
        action: 'Updated Online Admissions',
        module: 'Admissions',
        details: `Admission portal settings updated (${Object.keys(partial).join(', ')})`,
        createdAt: formatLogTimestamp(),
      };
      return {
        ...prev,
        onlineAdmissionConfig: { ...prev.onlineAdmissionConfig, ...partial },
        activityLogs: [entry, ...(prev.activityLogs || [])].slice(0, 250),
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    setState(SEED_DATA);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    } catch {
      // Ignore
    }
    fetch('/api/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: SEED_DATA }),
    }).catch(() => {});
    showToast('Portal data restored to default GCC records.', 'info');
  }, [showToast]);

  const triggerPrint = useCallback((job: PrintJob) => {
    setPrintJob(job);
    window.setTimeout(() => {
      window.print();
    }, 180);
  }, []);

  const clearPrint = useCallback(() => {
    setPrintJob(null);
  }, []);

  const value = useMemo<PortalContextValue>(
    () => ({
      state,
      language,
      setLanguage,
      currentUser,
      activeDashTab,
      setActiveDashTab,
      loginModalOpen,
      loginDefaultRole,
      openLoginModal,
      closeLoginModal,
      enquiryModalOpen,
      enquiryDefaultCourse,
      openEnquiryModal,
      closeEnquiryModal,
      loginUser,
      logoutUser,
      saveItem,
      deleteItem,
      updateSettings,
      updateAdmissionConfig,
      logActivity,
      resetDemoData,
      toast,
      showToast,
      printJob,
      triggerPrint,
      clearPrint,
    }),
    [
      state,
      language,
      currentUser,
      activeDashTab,
      loginModalOpen,
      loginDefaultRole,
      openLoginModal,
      closeLoginModal,
      enquiryModalOpen,
      enquiryDefaultCourse,
      openEnquiryModal,
      closeEnquiryModal,
      loginUser,
      logoutUser,
      saveItem,
      deleteItem,
      updateSettings,
      updateAdmissionConfig,
      logActivity,
      resetDemoData,
      toast,
      showToast,
      printJob,
      triggerPrint,
      clearPrint,
    ],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
