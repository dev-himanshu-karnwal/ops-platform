import {
  Building2,
  CirclePause,
  CirclePlay,
  KeyRound,
  LogIn,
  LogOut,
  type LucideIcon,
  MonitorX,
  Pencil,
  ScrollText,
  ShieldAlert,
  ToggleLeft,
  ToggleRight,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  'tenant.created': Building2,
  'tenant.updated': Pencil,
  'tenant.suspended': CirclePause,
  'tenant.reactivated': CirclePlay,
  'module.turned_on': ToggleRight,
  'module.turned_off': ToggleLeft,
  'admin.created': UserPlus,
  'admin.enabled': UserCheck,
  'admin.disabled': UserX,
  'admin.password_changed': KeyRound,
  'login.succeeded': LogIn,
  'login.failed': ShieldAlert,
  'login.ended': LogOut,
  'login.others_ended': MonitorX,
};

/** An action we don't know gets a plain log icon. */
export const iconFor = (action: string): LucideIcon =>
  ICONS[action] ?? ScrollText;
