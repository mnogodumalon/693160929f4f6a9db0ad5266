// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface StartupVerwaltung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    company_name?: string;
    founding_year?: number;
    country?: string;
    city?: string;
    website?: string;
    contact_email?: string;
    contact_phone?: string;
    company_stage?: string;
    employee_count?: string;
    funding_status?: string;
    company_description?: string;
  };
}

export interface ScoutingAktivitaeten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    activity_date?: string; // Format: YYYY-MM-DD oder ISO String
    scout_firstname?: string;
    scout_lastname?: string;
    startup_scouted?: string;
    interaction_type?: string;
    evaluation_notes?: string;
    innovation_score?: string;
    market_fit_assessment?: string;
    follow_up_actions?: string;
    priority_level?: string;
  };
}

export interface Loesungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    startup_reference?: string;
    solution_name?: string;
    solution_description?: string;
    target_market?: string;
    value_proposition?: string;
    technology_used?: string;
    maturity_level?: string;
    market_segments?: string;
  };
}

export interface StartupErfassung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    new_company_name?: string;
    new_website?: string;
    new_country?: string;
    new_city?: string;
    new_company_stage?: string;
    new_company_description?: string;
    new_solution_name?: string;
    new_solution_description?: string;
    new_value_proposition?: string;
    new_market_segments?: string;
    discovery_date?: string; // Format: YYYY-MM-DD oder ISO String
    discovered_by_firstname?: string;
    discovered_by_lastname?: string;
  };
}

export interface Marktsegmente {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    segment_name?: string;
    industry_category?: string;
    segment_description?: string;
    technology_focus?: string;
  };
}

export const APP_IDS = {
  STARTUP_VERWALTUNG: '6931606d415f5d471b393888',
  SCOUTING_AKTIVITAETEN: '6931606ee0b0ef4c591f915c',
  LOESUNGEN: '6931606e800b36a42d8738ef',
  STARTUP_ERFASSUNG: '6931606fdcc2e78a686df832',
  MARKTSEGMENTE: '69316066e0b18bdfa5255892',
} as const;

// Helper Types for creating new records
export type CreateStartupVerwaltung = StartupVerwaltung['fields'];
export type CreateScoutingAktivitaeten = ScoutingAktivitaeten['fields'];
export type CreateLoesungen = Loesungen['fields'];
export type CreateStartupErfassung = StartupErfassung['fields'];
export type CreateMarktsegmente = Marktsegmente['fields'];