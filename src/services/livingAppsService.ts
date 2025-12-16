// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { StartupVerwaltung, ScoutingAktivitaeten, Loesungen, StartupErfassung, Marktsegmente } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- STARTUP_VERWALTUNG ---
  static async getStartupVerwaltung(): Promise<StartupVerwaltung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.STARTUP_VERWALTUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getStartupVerwaltungEntry(id: string): Promise<StartupVerwaltung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.STARTUP_VERWALTUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createStartupVerwaltungEntry(fields: StartupVerwaltung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.STARTUP_VERWALTUNG}/records`, { fields });
  }
  static async updateStartupVerwaltungEntry(id: string, fields: Partial<StartupVerwaltung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.STARTUP_VERWALTUNG}/records/${id}`, { fields });
  }
  static async deleteStartupVerwaltungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.STARTUP_VERWALTUNG}/records/${id}`);
  }

  // --- SCOUTING_AKTIVITAETEN ---
  static async getScoutingAktivitaeten(): Promise<ScoutingAktivitaeten[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCOUTING_AKTIVITAETEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getScoutingAktivitaetenEntry(id: string): Promise<ScoutingAktivitaeten | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCOUTING_AKTIVITAETEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createScoutingAktivitaetenEntry(fields: ScoutingAktivitaeten['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SCOUTING_AKTIVITAETEN}/records`, { fields });
  }
  static async updateScoutingAktivitaetenEntry(id: string, fields: Partial<ScoutingAktivitaeten['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SCOUTING_AKTIVITAETEN}/records/${id}`, { fields });
  }
  static async deleteScoutingAktivitaetenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SCOUTING_AKTIVITAETEN}/records/${id}`);
  }

  // --- LOESUNGEN ---
  static async getLoesungen(): Promise<Loesungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.LOESUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getLoesungenEntry(id: string): Promise<Loesungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.LOESUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createLoesungenEntry(fields: Loesungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.LOESUNGEN}/records`, { fields });
  }
  static async updateLoesungenEntry(id: string, fields: Partial<Loesungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.LOESUNGEN}/records/${id}`, { fields });
  }
  static async deleteLoesungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.LOESUNGEN}/records/${id}`);
  }

  // --- STARTUP_ERFASSUNG ---
  static async getStartupErfassung(): Promise<StartupErfassung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.STARTUP_ERFASSUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getStartupErfassungEntry(id: string): Promise<StartupErfassung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.STARTUP_ERFASSUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createStartupErfassungEntry(fields: StartupErfassung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.STARTUP_ERFASSUNG}/records`, { fields });
  }
  static async updateStartupErfassungEntry(id: string, fields: Partial<StartupErfassung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.STARTUP_ERFASSUNG}/records/${id}`, { fields });
  }
  static async deleteStartupErfassungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.STARTUP_ERFASSUNG}/records/${id}`);
  }

  // --- MARKTSEGMENTE ---
  static async getMarktsegmente(): Promise<Marktsegmente[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.MARKTSEGMENTE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getMarktsegmenteEntry(id: string): Promise<Marktsegmente | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.MARKTSEGMENTE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createMarktsegmenteEntry(fields: Marktsegmente['fields']) {
    return callApi('POST', `/apps/${APP_IDS.MARKTSEGMENTE}/records`, { fields });
  }
  static async updateMarktsegmenteEntry(id: string, fields: Partial<Marktsegmente['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.MARKTSEGMENTE}/records/${id}`, { fields });
  }
  static async deleteMarktsegmenteEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.MARKTSEGMENTE}/records/${id}`);
  }

}