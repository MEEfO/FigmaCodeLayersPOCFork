import { Injectable, computed, signal } from '@angular/core';

export const gp = { name: 'Dr Priya Shah', surgery: 'Willow Lane Surgery', phone: '020 7946 0123' };
export interface Visit {
  id: string;
  date: string;
  time: string;
}
const clinicians = {
  gp: { name: gp.name, role: 'GP', location: gp.surgery },
  assistant: { name: 'Ella Morgan', role: 'GP assistant', location: gp.surgery },
  cardiology: {
    name: 'Dr Daniel Chen',
    role: 'Cardiology referral',
    location: 'Oakfield Health Centre',
  },
  dermatology: {
    name: 'Dr Maya Patel',
    role: 'Dermatology referral',
    location: 'Riverside Health Centre',
  },
};
type PastVisit = (typeof clinicians)[keyof typeof clinicians] & { date: string };
interface Medicine {
  name: string;
  requested: boolean;
}
interface Thread {
  id: string;
  title: string;
  unread: boolean;
  messages: { sender: string; text: string }[];
}

// Work with London calendar days rather than adding 24 hours across DST changes.
export function schedule(now: Date) {
  const day = new Date(
    new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/London',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now) + 'T12:00:00Z',
  );
  const fmt = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  function visit(time: string): Visit {
    return { id: day.toISOString().slice(0, 10) + time, date: fmt.format(day), time };
  }
  function advance(n: number) {
    day.setUTCDate(day.getUTCDate() + n);
  }
  const today = day.getTime();
  const historyDate = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const history: [number, keyof typeof clinicians][] = [
    [10, 'gp'],
    [24, 'assistant'],
    [43, 'cardiology'],
    [59, 'gp'],
    [87, 'assistant'],
    [113, 'dermatology'],
    [142, 'gp'],
    [174, 'assistant'],
    [206, 'cardiology'],
    [237, 'gp'],
    [282, 'assistant'],
    [326, 'gp'],
  ];
  const past = history.map(([daysAgo, clinician]) => {
    day.setTime(today);
    advance(-daysAgo);
    while (day.getUTCDay() % 6 === 0) advance(-1);
    return { ...clinicians[clinician], date: historyDate.format(day) };
  });
  day.setTime(today);
  const slots: Visit[] = [];
  for (let i = 0; i < 4; i++) {
    do {
      advance(1);
    } while (day.getUTCDay() % 6 === 0);
    if (i < 3) slots.push(visit('09:15'), visit('14:30'));
  }
  return { past, slots, next: visit('10:00') };
}

@Injectable({ providedIn: 'root' })
export class Portal {
  patient = { name: 'Alex Taylor', initials: 'AT' };
  slots = signal<Visit[]>([]);
  visits = signal<Visit[]>([]);
  past = signal<PastVisit[]>([]);
  initialise(now: Date) {
    const { past, slots, next } = schedule(now);
    this.past.set(past);
    this.slots.set(slots);
    this.visits.set([next]);
  }
  book(id: string) {
    const slot = this.slots().find((s) => s.id === id);
    if (!slot) return false;
    this.slots.update((list) => list.filter((s) => s.id !== id));
    this.visits.update((list) => [...list, slot].sort((a, b) => a.id.localeCompare(b.id)));
    return true;
  }
  medicines = signal<Medicine[]>([
    { name: 'Cetirizine 10 mg', requested: false },
    { name: 'Amlodipine 5 mg', requested: false },
    { name: 'Omeprazole 20 mg', requested: true },
  ]);
  available = computed(() => this.medicines().filter((m) => !m.requested).length);
  request(name: string) {
    if (!this.medicines().some((m) => m.name === name && !m.requested)) return false;
    this.medicines.update((list) =>
      list.map((m) => (m.name === name ? { ...m, requested: true } : m)),
    );
    return true;
  }
  threads = signal<Thread[]>([
    {
      id: 'review',
      title: 'Annual review',
      unread: true,
      messages: [
        {
          sender: gp.name,
          text: 'Hello Alex, your annual review is due. Please book a convenient appointment through the portal.',
        },
      ],
    },
    {
      id: 'form',
      title: 'Registration form',
      unread: false,
      messages: [
        { sender: 'You', text: 'Has my registration form arrived?' },
        { sender: gp.name, text: 'Yes, thank you. We have received your form.' },
      ],
    },
  ]);
  unread = computed(() => this.threads().filter((t) => t.unread).length);
  drafts: Record<string, string> = {};
  read(id: string) {
    this.threads.update((list) => list.map((t) => (t.id === id ? { ...t, unread: false } : t)));
  }
  send(key: string) {
    const text = this.drafts[key]?.trim();
    if (!text) return;
    const thread: Thread | undefined =
      key === 'new'
        ? {
            id: String(this.threads().length),
            title: text.split('\n')[0].slice(0, 80),
            unread: false,
            messages: [],
          }
        : this.threads().find((t) => t.id === key);
    if (!thread) return;
    const updated = { ...thread, messages: [...thread.messages, { sender: 'You', text }] };
    this.threads.update((list) => [updated, ...list.filter((t) => t.id !== key)]);
    delete this.drafts[key];
    return thread.id;
  }
}
