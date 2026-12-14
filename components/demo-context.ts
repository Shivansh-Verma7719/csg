import type { MouseEvent, ReactElement, ReactNode } from "react";
import type { DemoData } from "../lib/data";
import type {
  AccessLevel,
  BookKey,
  CellValue,
  Column,
  InvestorRow,
  Role,
  Sheet,
  SheetRow,
  StaffRole,
  User,
} from "../lib/models";
import type { Snapshot } from "../lib/snapshot";

export interface DemoView {
  revision?: number;
  screen?: ReactNode;
  modal?: ReactNode;
  popover?: ReactNode;
  toast?: ReactNode;
  bulk?: { target: HTMLElement; content: ReactElement } | null;
}

interface ImportCell {
  c: Column;
  old: string;
  val: CellValue;
  show: string;
}

export interface DryRun {
  changes: (ImportCell & { xl: number; row: InvestorRow })[];
  adds: { xl: number; email: string; cells: ImportCell[] }[];
  rejects: { xl: number; who: string; why: string }[];
  skipped: Record<string, { n: number; why: string }>;
  unchanged: number;
  rowsChanged: number;
}

export interface ImportState {
  step: 1 | 2 | 3;
  ds: BookKey;
  tab: string;
  err?: string;
  file?: string;
  heads: string[];
  map: (Column | null)[];
  body: SheetRow[];
  rowNumbers: number[];
  dry?: DryRun;
  last?: string;
  fileRequest?: symbol;
  restoreRequest?: symbol;
  restoreError?: string;
  backup?: { name: string; saved: Snapshot };
}

export interface SpeechRecorder {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: { results: Iterable<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  start(): void;
  stop(): void;
}

export interface DemoState {
  user: User | null;
  ds: BookKey;
  filters: Record<string, Set<string>>;
  sort: { key: string; dir: "asc" | "desc" } | null;
  q: string;
  sel: Set<string>;
  view: string | null;
  pop: string | null;
  edit: { rowId: string; key: string } | null;
  tab: Record<string, string>;
  portal: string;
  otp: string;
  rec: boolean;
  special: string | null;
  book: boolean;
  persona?: string;
  imp?: ImportState | null;
  fu?: {
    key?: string;
    label: string;
    ids: string[];
    script: string;
    at: string;
    lines: Record<string, string>;
    bounced: number;
  } | null;
  rsvp?: string;
  callOk?: boolean;
  parg?: string | number;
  lastHash?: string;
  voiceUsed?: boolean;
  recT?: ReturnType<typeof setInterval>;
  recS: number;
  sr?: SpeechRecorder | null;
  srText?: string;
  colFor?: string;
}

export interface DemoActions extends StaffActions, WorkbookActions, PortalActions {
  switchUser(id: string): void;
  login(id: string): void;
  pickPersona(id: string): void;
  toggleBook(): void;
  setDs(ds: BookKey): void;
  setQ(value: string): void;
  setView(id: string): void;
  saveView(): void;
  hdrMenu(event: MouseEvent<HTMLElement>, key: string): void;
  popSearch(query: string): void;
  popAll(on: boolean): void;
  popOk(key: string): void;
  sort(key: string, dir: "asc" | "desc"): void;
  clearFilter(key: string): void;
  clearAll(): void;
  selRow(id: string, on: boolean): void;
  selAll(on: boolean): void;
  clearSel(): void;
  editCell(rowId: string, key: string): void;
  commitCell(rowId: string, key: string, value: string | number): void;
  cancelEdit(): void;
  bulkSet(): void;
  bulkOpts(): void;
  bulkApply(): void;
  emailSel(campaignId?: string): void;
  emailTpl(id: string): void;
  emailSend(count: number, campaignId: string): void;
  taskSel(): void;
  addCol(): void;
  radio(element: HTMLElement, value: string): void;
  colFor(value: string): void;
  shareCol(key: string): void;
  addColOk(): void;
  removeCol(key: string): void;
  colAccess(key: string, ds?: BookKey): void;
  cycleAcc(
    ds: BookKey,
    key: string,
    role: StaffRole | null,
    uid: string | null,
    element: HTMLElement,
  ): void;
  exportGrid(): void;
  exportOk(): void;
  openCampaignInGrid(id: string): void;
  gotoRow(ds: BookKey, id: string): void;
}

export interface StaffActions {
  newTask(rowIds?: string[], ds?: BookKey): void;
  newTaskOk(ds: BookKey, ids: string): void;
  taskStatus(id: string, status: string): void;
  tab(key: string, value: string): void;
  mic(rowId: string): void;
  chip(element: HTMLElement): void;
  saveMeeting(ds: BookKey, rowId: string): void;
  portalQueryReply(id: string): void;
  addUser(): void;
  addUserOk(): void;
  setScope(uid: string, rule: string): void;
  docOpen(id: string): void;
  activateConf(ds: BookKey, key: string, role: StaffRole): void;
  approveUnmask(): void;
}

export interface WorkbookActions {
  setPersonal(role: StaffRole): void;
  setUpload(role: StaffRole, key: "on" | "add"): void;
  impTab(tab: string): void;
  impDs(ds: BookKey): void;
  impBack(): void;
  impUseSample(): void;
  impFile(input: HTMLInputElement): Promise<void>;
  impTemplate(): void;
  impCommit(): void;
  impUndo(id: string): void;
  fullExport(): void;
  loadRestore(input: HTMLInputElement): Promise<void>;
  restoreWorkbook(): void;
  followUp(key?: string): void;
  fuMerge(row: InvestorRow): { subject: string; body: string };
  fuShow(): void;
  fuAt(id: string): void;
  fuLine(id: string, value: string): void;
  fuScript(id: string): void;
  fuSend(): void;
}

export interface PortalActions {
  p(screen: string, argument?: string | number): void;
  otpKey(key: string): void;
  pDoc(index: number): void;
  pInterest(product: string): void;
  pQuery(): void;
  pRsvp(value: string): void;
  pConfirmCall(): void;
}

export interface DemoContext {
  $: <T extends HTMLElement = HTMLInputElement>(selector: string) => T;
  A: DemoActions;
  PAGES: Record<string, (...parts: string[]) => ReactNode>;
  S: DemoData;
  canExport(): boolean;
  cap(value?: string): string;
  cellText(row: Record<string, CellValue>, col: Column): string;
  closeModal(): void;
  colLevel(col: Column | undefined, user?: User): AccessLevel;
  esc(value: unknown): string;
  isoToday(): string;
  logAudit(
    action: string,
    target: string,
    detail?: string,
    oldValue?: unknown,
    newValue?: unknown,
  ): void;
  me(): User;
  mh(title: string, subtitle?: string): ReactNode;
  modal(content: ReactNode, options?: { wide?: boolean }): void;
  money(amount?: CellValue): string;
  nowStamp(): string;
  otherSuper(): string;
  page(active: string, body: ReactNode, full?: boolean): ReactNode;
  persist(): void;
  render(): void;
  role(): Role;
  rowName(row: InvestorRow): string;
  saveBook(sheets: Sheet[], filename: string): void;
  scopeRows(ds: string, user?: User): InvestorRow[];
  setUser(id: string): void;
  state: DemoState;
  toast(content: ReactNode, ms?: number): void;
  uname(id?: string): string;
  visibleCols(ds: BookKey, user?: User): Column[];
}
