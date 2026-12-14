export type BookKey = "domestic" | "intl";
export type StaffRole = "SUPER" | "ADMIN" | "RH" | "RM";
export type Role = StaffRole | "INVESTOR";
export type AccessLevel = "edit" | "view" | "masked" | "hidden";
export type CellValue = string | number | undefined;
export type SheetRow = (CellValue | boolean | null)[];
export type Sheet = [name: string, rows: SheetRow[]];
export type SheetDescription = [name: string, rows: SheetRow[], description: string, key: string];

export interface User {
  id: string;
  name: string;
  role: Role;
  title: string;
  region: string;
  email: string;
  login: string;
  initials: string;
  reportsTo?: string;
  mobile?: string;
  scope?: string;
  isNew?: boolean;
}

export interface InvestorRow {
  [key: string]: CellValue;
  id: string;
  sno: number;
  company: string;
  name: string;
  email: string;
  region: string;
  status: string;
  rm1: string;
  rm2: string;
  lastUpdate: string;
  lastUpdateDays: number;
  first?: string;
  last?: string;
  title?: string;
  location?: string;
  city?: string;
  note?: string;
  products?: string;
  commitment?: number;
}

export interface Column {
  key: string;
  label: string;
  w: number;
  type: "text" | "yn" | "num" | "date" | "select" | "user";
  access: Partial<Record<Role, AccessLevel>>;
  grants?: Record<string, AccessLevel>;
  options?: string[];
  note?: string;
  owner?: string;
  scope?: string;
  created?: string;
  campaign?: string;
  confidential?: boolean;
  sticky?: boolean;
  system?: boolean;
  link?: boolean;
}

export interface Book {
  key: BookKey;
  label: string;
  short: string;
  file: string;
  rows: InvestorRow[];
  cols: Column[];
}

export interface SavedView {
  id: string;
  ds: BookKey;
  name: string;
  owner: string;
  filters: Record<string, string[]>;
  special?: string | null;
}

export interface Task {
  id: string;
  ds: BookKey;
  rowId: string;
  title: string;
  by: string;
  to: string;
  due: string;
  status: string;
  product: string;
  created: string;
}

export interface Interaction {
  date: string;
  by: string;
  type: string;
  text: string;
  attendees?: string[];
  system?: boolean;
  voice?: boolean;
  vis?: string;
}

export interface AuditEntry {
  ts: string;
  user: string;
  action: string;
  target: string;
  detail: string;
  old: string;
  new: string;
  ip: string;
}

export interface Campaign {
  id: string;
  name: string;
  ds: BookKey;
  col: string | null;
  owner: string;
  criteria: string;
  window: string;
  status: string;
  watermark?: boolean;
  email: {
    subject: string;
    sent: number;
    opened: number;
    replied: number;
    bounced: number;
    rsvp: number;
  };
}

export interface UploadRights {
  on: boolean;
  add: boolean;
  cols: "all" | "nonconf" | "edit";
  rows: string;
  colText: string;
  max: number;
  fixed?: boolean;
}

export interface ImportRecord {
  id: string;
  when: string;
  by: string;
  ds: BookKey;
  file: string;
  read: number;
  changed: number;
  added: number;
  rejected: number;
  note: string;
  undo?: { cells: [string, string, CellValue][]; added: string[] };
  undone?: boolean;
}

export interface PortalQuery {
  id: string;
  date: string;
  text: string;
  status: string;
  answer?: string;
  by: string;
}
