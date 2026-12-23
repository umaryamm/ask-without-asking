import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CategorySlug } from '../../lib/types';
import type { Answers } from './questions';

export type MessageLength = 'standard' | 'short';

export interface Draft {
  subject: string;
  body: string;
  /** True once the student has typed in the editor. */
  edited: boolean;
}

export interface Signature {
  name: string;
  classSection: string;
}

/** A contact the student picked in the directory before answering the questions. */
export interface PreferredContact {
  id: string;
  name: string;
  courses: string[];
  categories: CategorySlug[];
}

export interface GuideSession {
  category: CategorySlug | null;
  answers: Answers;
  /** Furthest step the student has reached (0-4) — used to allow jumping back. */
  furthestStep: number;
  contactId: string | null;
  preferredContact: PreferredContact | null;
  /** null = use the freshly generated message; set once the student edits. */
  draft: Draft | null;
  length: MessageLength;
  signature: Signature;
  updatedAt: number;
}

const EMPTY: GuideSession = {
  category: null,
  answers: {},
  furthestStep: 0,
  contactId: null,
  preferredContact: null,
  draft: null,
  length: 'standard',
  signature: { name: '', classSection: '' },
  updatedAt: 0,
};

/**
 * sessionStorage (not localStorage): the draft survives refreshes and back/forward
 * navigation, but disappears when the tab is closed. Nothing is sent anywhere.
 */
const KEY = 'awa:guide-session';

function load(): GuideSession {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<GuideSession>;
    return { ...EMPTY, ...parsed, signature: { ...EMPTY.signature, ...parsed.signature } };
  } catch {
    return EMPTY;
  }
}

interface GuideApi {
  session: GuideSession;
  hasProgress: boolean;
  start: (category: CategorySlug) => void;
  startForContact: (category: CategorySlug, contact: PreferredContact) => void;
  clearPreferredContact: () => void;
  setAnswers: (patch: Answers, reachedStep?: number) => void;
  chooseContact: (id: string) => void;
  setDraft: (draft: Draft | null) => void;
  setSignature: (s: Signature) => void;
  setLength: (l: MessageLength) => void;
  reset: () => void;
}

const GuideContext = createContext<GuideApi | null>(null);

export function GuideProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<GuideSession>(load);

  useEffect(() => {
    try {
      if (session === EMPTY) sessionStorage.removeItem(KEY);
      else sessionStorage.setItem(KEY, JSON.stringify(session));
    } catch {
      /* storage unavailable (private mode) — the app still works for this visit */
    }
  }, [session]);

  const update = useCallback((fn: (s: GuideSession) => GuideSession) => {
    setSession((s) => ({ ...fn(s), updatedAt: Date.now() }));
  }, []);

  const api = useMemo<GuideApi>(
    () => ({
      session,
      hasProgress: session.category !== null && Object.keys(session.answers).length > 0,
      start: (category) =>
        update((s) =>
          s.category === category
            ? s
            : {
                ...EMPTY,
                category,
                signature: s.signature,
                preferredContact: s.preferredContact?.categories.includes(category) ? s.preferredContact : null,
              },
        ),
      startForContact: (category, contact) =>
        update((s) => {
          const base = s.category === category ? s : { ...EMPTY, category, signature: s.signature };
          // A contact who teaches one course tells us the course already.
          const answers = contact.courses.length === 1 ? { ...base.answers, courseCode: contact.courses[0] } : base.answers;
          return { ...base, answers, preferredContact: contact, draft: base.draft?.edited ? base.draft : null };
        }),
      clearPreferredContact: () => update((s) => ({ ...s, preferredContact: null })),
      setAnswers: (patch, reachedStep) =>
        update((s) => ({
          ...s,
          answers: { ...s.answers, ...patch },
          furthestStep: Math.max(s.furthestStep, reachedStep ?? 0),
          // Answers changed, so a generated (unedited) draft is stale.
          draft: s.draft?.edited ? s.draft : null,
        })),
      chooseContact: (id) => update((s) => ({ ...s, contactId: id, draft: s.contactId === id ? s.draft : s.draft?.edited ? s.draft : null })),
      setDraft: (draft) => update((s) => ({ ...s, draft })),
      setSignature: (signature) => update((s) => ({ ...s, signature })),
      setLength: (length) => update((s) => ({ ...s, length })),
      reset: () => setSession(EMPTY),
    }),
    [session, update],
  );

  return <GuideContext.Provider value={api}>{children}</GuideContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGuide(): GuideApi {
  const ctx = useContext(GuideContext);
  if (!ctx) throw new Error('useGuide must be used inside <GuideProvider>');
  return ctx;
}
