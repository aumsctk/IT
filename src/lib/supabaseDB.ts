/**
 * supabaseDB — offline data layer.
 * Kept under this file name so existing imports across the app don't
 * need to change. All reads/writes go to localStorage via localDB.ts;
 * async signatures are preserved for API compatibility with callers.
 */
import * as local from "@/lib/localDB";
import type {
  Asset, Ticket, Employee, TicketComment, AuditSession, AuditItem,
} from "@/lib/localDB";

// ── ASSETS ──────────────────────────────────────────────────────
export const assetDB = {
  async getAll(): Promise<Asset[]> { return local.assetDB.getAll(); },
  async getById(id: string): Promise<Asset | null> { return local.assetDB.getById(id); },
  async create(d: Omit<Asset, "id" | "created_at" | "updated_at">): Promise<Asset> { return local.assetDB.create(d); },
  async update(id: string, d: Partial<Asset>): Promise<Asset | null> { return local.assetDB.update(id, d); },
  async delete(id: string): Promise<void> { return local.assetDB.delete(id); },
  async filter(f?: { search?: string; status?: string; category?: string; branch_id?: string }): Promise<Asset[]> {
    return local.assetDB.filter(f);
  },
};

// ── TICKETS ──────────────────────────────────────────────────────
export const ticketDB = {
  async getAll(): Promise<Ticket[]> { return local.ticketDB.getAll(); },
  async getById(id: string): Promise<Ticket | null> { return local.ticketDB.getById(id); },
  async create(d: Omit<Ticket, "id" | "ticket_number" | "created_at" | "updated_at">): Promise<Ticket> {
    return local.ticketDB.create(d);
  },
  async update(id: string, d: Partial<Ticket>): Promise<Ticket> { return local.ticketDB.update(id, d); },
  async filter(f?: { search?: string; status?: string; type?: string; priority?: string }): Promise<Ticket[]> {
    return local.ticketDB.filter(f);
  },
  async getComments(ticketId: string): Promise<TicketComment[]> { return local.ticketDB.getComments(ticketId); },
  async addComment(ticketId: string, body: string, isInternal: boolean, authorName: string): Promise<TicketComment> {
    return local.ticketDB.addComment(ticketId, body, isInternal, authorName);
  },
};

// ── EMPLOYEES ────────────────────────────────────────────────────
export const employeeDB = {
  async getAll(): Promise<Employee[]> { return local.employeeDB.getAll(); },
  async getById(id: string): Promise<Employee | null> { return local.employeeDB.getById(id); },
  async create(d: Omit<Employee, "id">): Promise<Employee> { return local.employeeDB.create(d); },
  async update(id: string, d: Partial<Employee>): Promise<Employee> { return local.employeeDB.update(id, d); },
  async remove(id: string): Promise<void> { return local.employeeDB.remove(id); },
  async filter(f?: { search?: string; department?: string; branch?: string; status?: string }): Promise<Employee[]> {
    return local.employeeDB.filter(f);
  },
};

// ── AUDIT ─────────────────────────────────────────────────────────
export const auditDB = {
  async getSessions(): Promise<AuditSession[]> { return local.auditDB.getSessions(); },
  async getSession(id: string): Promise<AuditSession | null> { return local.auditDB.getSession(id); },
  async createSession(name: string, notes = ""): Promise<AuditSession> { return local.auditDB.createSession(name, notes); },
  async completeSession(id: string, summary: AuditSession["summary_json"]): Promise<AuditSession> {
    return local.auditDB.completeSession(id, summary);
  },
  async deleteSession(id: string): Promise<void> { return local.auditDB.deleteSession(id); },
  async getItems(sessionId: string): Promise<AuditItem[]> { return local.auditDB.getItems(sessionId); },
  async addItem(sessionId: string, assetTagScanned: string, assetId: string | null,
    finding: AuditItem["finding"], notes: string | null = null): Promise<AuditItem> {
    return local.auditDB.addItem(sessionId, assetTagScanned, assetId, finding, notes);
  },
  async addMissingItems(sessionId: string, assets: { id: string; asset_tag: string }[]): Promise<void> {
    return local.auditDB.addMissingItems(sessionId, assets);
  },
};

// ── FLOOR PLAN ────────────────────────────────────────────────────
// Single localStorage blob mirroring the shape the floor-plan page expects.
const FLOORPLAN_KEY = "itam_floorplan_v1";
export const floorplanDB = {
  async getAll(): Promise<{ floors: { id: string; label: string }[]; data: Record<string, { zones: unknown[]; seats: unknown[] }> } | null> {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(FLOORPLAN_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  async saveAll(
    floors: { id: string; label: string }[],
    data: Record<string, { zones: unknown[]; seats: unknown[] }>
  ): Promise<void> {
    if (typeof window === "undefined") return;
    localStorage.setItem(FLOORPLAN_KEY, JSON.stringify({ floors, data }));
  },
};

// ── SURVEY ROUNDS (รอบสำรวจผู้ถือครอง) ──────────────────────────
export type SurveyRoundRow = {
  id: string; no: number;
  started_at: string; closed_at: string | null;
  results: Record<string, unknown>; items: unknown[] | null;
};
const SURVEY_KEY = "itam_survey_rounds";
export const surveyDB = {
  async getAll(): Promise<SurveyRoundRow[]> {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(SURVEY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },
  async saveAll(rounds: SurveyRoundRow[]): Promise<void> {
    if (typeof window === "undefined") return;
    localStorage.setItem(SURVEY_KEY, JSON.stringify(rounds));
  },
};

// ── DASHBOARD STATS ───────────────────────────────────────────────
export async function getDashboardStats() {
  return local.getDashboardStats();
}

// ── UTILITIES ─────────────────────────────────────────────────────
export async function removeAssetTagFromFloorPlan(assetTag: string): Promise<void> {
  return local.removeAssetTagFromFloorPlan(assetTag);
}

// Re-export types from localDB so consumers can import from supabaseDB
export type { Asset, Ticket, Employee, TicketComment, AuditSession, AuditItem } from "@/lib/localDB";
