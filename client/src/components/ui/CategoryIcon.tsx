import {
  BookOpen, CalendarCheck, ClipboardList, Compass, FileCheck, FlaskConical, Laptop, LifeBuoy, type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';

const ICONS: Record<string, ComponentType<LucideProps>> = {
  'book-open': BookOpen,
  'calendar-check': CalendarCheck,
  'flask-conical': FlaskConical,
  laptop: Laptop,
  'clipboard-list': ClipboardList,
  'file-check': FileCheck,
  'life-buoy': LifeBuoy,
  compass: Compass,
};

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name] ?? Compass;
  return <Icon aria-hidden strokeWidth={1.75} {...props} />;
}
