export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      alert_acks: {
        Row: {
          action: string
          at: string
          id: number
          kind: string
          ref_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          at?: string
          id?: number
          kind: string
          ref_id: number
          user_id: string
        }
        Update: {
          action?: string
          at?: string
          id?: number
          kind?: string
          ref_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_acks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      app_integrations: {
        Row: {
          data: NonNullable<Json>
          key: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "app_integrations_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "app_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      arrival_watch: {
        Row: {
          first_seen_at: string
          notified_at: string | null
          visit_id: number
        }
        ComputedFields: never
        Insert: {
          first_seen_at: string
          notified_at?: string | null
          visit_id: number
        }
        Update: {
          first_seen_at?: string
          notified_at?: string | null
          visit_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "arrival_watch_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: true
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "arrival_watch_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: true
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      attachments: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          field: string | null
          file_name: string
          id: string
          mime_type: string | null
          provider: string
          provider_folder: string | null
          provider_path: string
          record_id: number
          size_bytes: number | null
          sort_order: number
          table_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          field?: string | null
          file_name: string
          id?: string
          mime_type?: string | null
          provider?: string
          provider_folder?: string | null
          provider_path: string
          record_id: number
          size_bytes?: number | null
          sort_order?: number
          table_name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          field?: string | null
          file_name?: string
          id?: string
          mime_type?: string | null
          provider?: string
          provider_folder?: string | null
          provider_path?: string
          record_id?: number
          size_bytes?: number | null
          sort_order?: number
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "attachments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor: string | null
          at: string
          automation_status: string | null
          changes: NonNullable<Json>
          id: number
          record_id: number
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          at?: string
          automation_status?: string | null
          changes?: NonNullable<Json>
          id?: number
          record_id: number
          table_name: string
        }
        Update: {
          action?: string
          actor?: string | null
          at?: string
          automation_status?: string | null
          changes?: NonNullable<Json>
          id?: number
          record_id?: number
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_fkey"
            columns: ["actor"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_runs: {
        Row: {
          at: string
          automation_id: number
          detail: NonNullable<Json>
          event: string
          id: number
          record_id: number
          status: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          at?: string
          automation_id: number
          detail?: NonNullable<Json>
          event: string
          id?: number
          record_id: number
          status: string
          table_name: string
        }
        Update: {
          at?: string
          automation_id?: number
          detail?: NonNullable<Json>
          event?: string
          id?: number
          record_id?: number
          status?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_runs_automation_id_fkey"
            columns: ["automation_id"]
            isOneToOne: false
            referencedRelation: "automations"
            referencedColumns: ["id"]
          },
        ]
      }
      automations: {
        Row: {
          actions: NonNullable<Json>
          active: boolean
          conditions: NonNullable<Json>
          events: string[]
          id: number
          notes: string | null
          table_name: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actions: NonNullable<Json>
          active?: boolean
          conditions?: NonNullable<Json>
          events: string[]
          id: number
          notes?: string | null
          table_name: string
          title: string
          updated_at?: string
        }
        Update: {
          actions?: NonNullable<Json>
          active?: boolean
          conditions?: NonNullable<Json>
          events?: string[]
          id?: number
          notes?: string | null
          table_name?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      backup_restores: {
        Row: {
          backup_id: number
          error: string | null
          id: number
          restored_at: string
          restored_by: string | null
          rows_deleted: number
          rows_written: number
          snapshot_backup_id: number | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          backup_id: number
          error?: string | null
          id?: number
          restored_at?: string
          restored_by?: string | null
          rows_deleted?: number
          rows_written?: number
          snapshot_backup_id?: number | null
          table_name: string
        }
        Update: {
          backup_id?: number
          error?: string | null
          id?: number
          restored_at?: string
          restored_by?: string | null
          rows_deleted?: number
          rows_written?: number
          snapshot_backup_id?: number | null
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "backup_restores_backup_id_fkey"
            columns: ["backup_id"]
            isOneToOne: false
            referencedRelation: "backups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "backup_restores_restored_by_fkey"
            columns: ["restored_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "backup_restores_snapshot_backup_id_fkey"
            columns: ["snapshot_backup_id"]
            isOneToOne: false
            referencedRelation: "backups"
            referencedColumns: ["id"]
          },
        ]
      }
      backups: {
        Row: {
          bytes: number
          created_at: string
          day: string
          error: string | null
          finished_at: string | null
          folder_path: string
          id: number
          kind: string
          lease_until: string | null
          rows_total: number
          started_at: string
          started_by: string | null
          status: string
          tables: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          bytes?: number
          created_at?: string
          day: string
          error?: string | null
          finished_at?: string | null
          folder_path: string
          id?: number
          kind?: string
          lease_until?: string | null
          rows_total?: number
          started_at?: string
          started_by?: string | null
          status?: string
          tables?: NonNullable<Json>
        }
        Update: {
          bytes?: number
          created_at?: string
          day?: string
          error?: string | null
          finished_at?: string | null
          folder_path?: string
          id?: number
          kind?: string
          lease_until?: string | null
          rows_total?: number
          started_at?: string
          started_by?: string | null
          status?: string
          tables?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "backups_started_by_fkey"
            columns: ["started_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: number
          locked: boolean
          name: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          locked?: boolean
          name?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          locked?: boolean
          name?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brands_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brands_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      buildings: {
        Row: {
          address: Json | null
          admin_email: string | null
          admin_name: string | null
          admin_phone: string | null
          archived_at: string | null
          coi_expiration: string | null
          coi_status: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          details: string | null
          front_desk_contact: string | null
          front_desk_email: string | null
          front_desk_phone: string | null
          id: number
          locked: boolean
          receiving_agent: string | null
          receiving_email: string | null
          receiving_phone: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
          website: string | null
          work_hours: string | null
        }
        ComputedFields: never
        Insert: {
          address?: Json | null
          admin_email?: string | null
          admin_name?: string | null
          admin_phone?: string | null
          archived_at?: string | null
          coi_expiration?: string | null
          coi_status?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          details?: string | null
          front_desk_contact?: string | null
          front_desk_email?: string | null
          front_desk_phone?: string | null
          id?: number
          locked?: boolean
          receiving_agent?: string | null
          receiving_email?: string | null
          receiving_phone?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          website?: string | null
          work_hours?: string | null
        }
        Update: {
          address?: Json | null
          admin_email?: string | null
          admin_name?: string | null
          admin_phone?: string | null
          archived_at?: string | null
          coi_expiration?: string | null
          coi_status?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          details?: string | null
          front_desk_contact?: string | null
          front_desk_email?: string | null
          front_desk_phone?: string | null
          id?: number
          locked?: boolean
          receiving_agent?: string | null
          receiving_email?: string | null
          receiving_phone?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          website?: string | null
          work_hours?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buildings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buildings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          all_day: boolean
          calendar_id: string
          color_id: string | null
          created_at: string
          description: string | null
          ends_at: string | null
          etag: string | null
          google_updated: string | null
          id: string
          location: string | null
          match_detail: Json | null
          match_status: string
          matched_at: string | null
          raw: NonNullable<Json>
          recurring_event_id: string | null
          starts_at: string | null
          status: string | null
          summary: string | null
          updated_at: string
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          all_day?: boolean
          calendar_id: string
          color_id?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          etag?: string | null
          google_updated?: string | null
          id: string
          location?: string | null
          match_detail?: Json | null
          match_status?: string
          matched_at?: string | null
          raw?: NonNullable<Json>
          recurring_event_id?: string | null
          starts_at?: string | null
          status?: string | null
          summary?: string | null
          updated_at?: string
          visit_id?: number | null
        }
        Update: {
          all_day?: boolean
          calendar_id?: string
          color_id?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          etag?: string | null
          google_updated?: string | null
          id?: string
          location?: string | null
          match_detail?: Json | null
          match_status?: string
          matched_at?: string | null
          raw?: NonNullable<Json>
          recurring_event_id?: string | null
          starts_at?: string | null
          status?: string | null
          summary?: string | null
          updated_at?: string
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      clock_group_hours: {
        Row: {
          clock_group: string
          created_at: string
          created_by: string | null
          daily_minutes: number
          effective_from: string
          id: number
          note: string | null
          tolerance_minutes: number
        }
        ComputedFields: never
        Insert: {
          clock_group: string
          created_at?: string
          created_by?: string | null
          daily_minutes: number
          effective_from?: string
          id?: number
          note?: string | null
          tolerance_minutes?: number
        }
        Update: {
          clock_group?: string
          created_at?: string
          created_by?: string | null
          daily_minutes?: number
          effective_from?: string
          id?: number
          note?: string | null
          tolerance_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "clock_group_hours_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_documents: {
        Row: {
          archived_at: string | null
          category: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          expires_on: string | null
          id: number
          locked: boolean
          notes: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          expires_on?: string | null
          id?: number
          locked?: boolean
          notes?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          expires_on?: string | null
          id?: number
          locked?: boolean
          notes?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_documents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_documents_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_interactions: {
        Row: {
          archived_at: string | null
          contact_id: number
          created_at: string
          created_by: string | null
          date: string | null
          deleted_at: string | null
          follow_up_date: string | null
          id: number
          locked: boolean
          notes: string | null
          project_id: number | null
          result: string | null
          submitted_at: string | null
          template: string | null
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          contact_id: number
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          follow_up_date?: string | null
          id?: number
          locked?: boolean
          notes?: string | null
          project_id?: number | null
          result?: string | null
          submitted_at?: string | null
          template?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          contact_id?: number
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          follow_up_date?: string | null
          id?: number
          locked?: boolean
          notes?: string | null
          project_id?: number | null
          result?: string | null
          submitted_at?: string | null
          template?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_interactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_interactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_interactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_interactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_interactions_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_not_duplicates: {
        Row: {
          a: number
          b: number
          decided_at: string
          decided_by: string | null
        }
        ComputedFields: never
        Insert: {
          a: number
          b: number
          decided_at?: string
          decided_by?: string | null
        }
        Update: {
          a?: number
          b?: number
          decided_at?: string
          decided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_not_duplicates_a_fkey"
            columns: ["a"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_not_duplicates_b_fkey"
            columns: ["b"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_not_duplicates_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          address: Json | null
          alias_dba: string | null
          alternate_email: string | null
          alternate_intl_phone: string | null
          alternate_name: string | null
          alternate_phone: string | null
          alternate_role_title: string | null
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          email: string | null
          first_name: string | null
          has_alternate_contact: boolean
          id: number
          intl_phone: string | null
          last_name: string | null
          locked: boolean
          main_phone: string | null
          notes: string | null
          organization_id: number | null
          payment_reliability: string | null
          phone_extension: string | null
          preferred_language: string | null
          referred_by_contact_id: number | null
          referred_by_employee_id: number | null
          referred_by_organization_id: number | null
          role_position: string | null
          submitted_at: string | null
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
          was_referred: boolean
        }
        ComputedFields: never
        Insert: {
          address?: Json | null
          alias_dba?: string | null
          alternate_email?: string | null
          alternate_intl_phone?: string | null
          alternate_name?: string | null
          alternate_phone?: string | null
          alternate_role_title?: string | null
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          first_name?: string | null
          has_alternate_contact?: boolean
          id?: number
          intl_phone?: string | null
          last_name?: string | null
          locked?: boolean
          main_phone?: string | null
          notes?: string | null
          organization_id?: number | null
          payment_reliability?: string | null
          phone_extension?: string | null
          preferred_language?: string | null
          referred_by_contact_id?: number | null
          referred_by_employee_id?: number | null
          referred_by_organization_id?: number | null
          role_position?: string | null
          submitted_at?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          was_referred?: boolean
        }
        Update: {
          address?: Json | null
          alias_dba?: string | null
          alternate_email?: string | null
          alternate_intl_phone?: string | null
          alternate_name?: string | null
          alternate_phone?: string | null
          alternate_role_title?: string | null
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          first_name?: string | null
          has_alternate_contact?: boolean
          id?: number
          intl_phone?: string | null
          last_name?: string | null
          locked?: boolean
          main_phone?: string | null
          notes?: string | null
          organization_id?: number | null
          payment_reliability?: string | null
          phone_extension?: string | null
          preferred_language?: string | null
          referred_by_contact_id?: number | null
          referred_by_employee_id?: number | null
          referred_by_organization_id?: number | null
          role_position?: string | null
          submitted_at?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          was_referred?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "contacts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_referred_by_contact_id_fkey"
            columns: ["referred_by_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_referred_by_employee_id_fkey"
            columns: ["referred_by_employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_referred_by_employee_id_fkey"
            columns: ["referred_by_employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_referred_by_organization_id_fkey"
            columns: ["referred_by_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credentials: {
        Row: {
          account_number: string | null
          archived_at: string | null
          category: string | null
          contact: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          fax: string | null
          id: number
          locked: boolean
          notes: string | null
          password: string | null
          password_changed_on: string | null
          phone: string | null
          pin: string | null
          purpose: string | null
          status: string
          submitted_at: string | null
          title: string | null
          two_factor: string | null
          updated_at: string
          updated_by: string | null
          url: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          archived_at?: string | null
          category?: string | null
          contact?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          fax?: string | null
          id?: number
          locked?: boolean
          notes?: string | null
          password?: string | null
          password_changed_on?: string | null
          phone?: string | null
          pin?: string | null
          purpose?: string | null
          status?: string
          submitted_at?: string | null
          title?: string | null
          two_factor?: string | null
          updated_at?: string
          updated_by?: string | null
          url?: string | null
          username?: string | null
        }
        Update: {
          account_number?: string | null
          archived_at?: string | null
          category?: string | null
          contact?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          fax?: string | null
          id?: number
          locked?: boolean
          notes?: string | null
          password?: string | null
          password_changed_on?: string | null
          phone?: string | null
          pin?: string | null
          purpose?: string | null
          status?: string
          submitted_at?: string | null
          title?: string | null
          two_factor?: string | null
          updated_at?: string
          updated_by?: string | null
          url?: string | null
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "credentials_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credentials_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ebay_sales: {
        Row: {
          buyer_name: string | null
          buyer_username: string | null
          created_at: string
          extraction: string
          extraction_error: string | null
          id: number
          item_id: string | null
          item_title: string | null
          label_mail_id: number | null
          label_ready_at: string | null
          label_url: string | null
          notes: string | null
          order_number: string | null
          price: number | null
          quantity: number | null
          raw_label_text: string | null
          raw_sale_text: string | null
          sale_mail_id: number | null
          ship_to: string | null
          shipped_at: string | null
          shipped_by: string | null
          shipping: number | null
          sold_at: string | null
          status: string
          total: number | null
          tracking: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buyer_name?: string | null
          buyer_username?: string | null
          created_at?: string
          extraction?: string
          extraction_error?: string | null
          id?: number
          item_id?: string | null
          item_title?: string | null
          label_mail_id?: number | null
          label_ready_at?: string | null
          label_url?: string | null
          notes?: string | null
          order_number?: string | null
          price?: number | null
          quantity?: number | null
          raw_label_text?: string | null
          raw_sale_text?: string | null
          sale_mail_id?: number | null
          ship_to?: string | null
          shipped_at?: string | null
          shipped_by?: string | null
          shipping?: number | null
          sold_at?: string | null
          status?: string
          total?: number | null
          tracking?: string | null
          updated_at?: string
        }
        Update: {
          buyer_name?: string | null
          buyer_username?: string | null
          created_at?: string
          extraction?: string
          extraction_error?: string | null
          id?: number
          item_id?: string | null
          item_title?: string | null
          label_mail_id?: number | null
          label_ready_at?: string | null
          label_url?: string | null
          notes?: string | null
          order_number?: string | null
          price?: number | null
          quantity?: number | null
          raw_label_text?: string | null
          raw_sale_text?: string | null
          sale_mail_id?: number | null
          ship_to?: string | null
          shipped_at?: string | null
          shipped_by?: string | null
          shipping?: number | null
          sold_at?: string | null
          status?: string
          total?: number | null
          tracking?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ebay_sales_label_mail_id_fkey"
            columns: ["label_mail_id"]
            isOneToOne: false
            referencedRelation: "mail_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ebay_sales_sale_mail_id_fkey"
            columns: ["sale_mail_id"]
            isOneToOne: false
            referencedRelation: "mail_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ebay_sales_shipped_by_fkey"
            columns: ["shipped_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_outbox: {
        Row: {
          attachments: NonNullable<Json>
          automation_id: number | null
          bcc_addresses: string[]
          cc_addresses: string[]
          created_at: string
          error: string | null
          from_address: string
          html: string
          id: string
          provider_id: string | null
          record_id: number | null
          sent_at: string | null
          status: string
          subject: string
          table_name: string | null
          test_mode: boolean
          to_addresses: string[]
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          automation_id?: number | null
          bcc_addresses?: string[]
          cc_addresses?: string[]
          created_at?: string
          error?: string | null
          from_address: string
          html: string
          id?: string
          provider_id?: string | null
          record_id?: number | null
          sent_at?: string | null
          status?: string
          subject: string
          table_name?: string | null
          test_mode?: boolean
          to_addresses: string[]
        }
        Update: {
          attachments?: NonNullable<Json>
          automation_id?: number | null
          bcc_addresses?: string[]
          cc_addresses?: string[]
          created_at?: string
          error?: string | null
          from_address?: string
          html?: string
          id?: string
          provider_id?: string | null
          record_id?: number | null
          sent_at?: string | null
          status?: string
          subject?: string
          table_name?: string | null
          test_mode?: boolean
          to_addresses?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "email_outbox_automation_id_fkey"
            columns: ["automation_id"]
            isOneToOne: false
            referencedRelation: "automations"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_daily_hours: {
        Row: {
          created_at: string
          created_by: string | null
          daily_minutes: number
          effective_from: string
          employee_id: number
          id: number
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          daily_minutes: number
          effective_from?: string
          employee_id: number
          id?: number
          note?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          daily_minutes?: number
          effective_from?: string
          employee_id?: number
          id?: number
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_daily_hours_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_daily_hours_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_daily_hours_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_overtime_rates: {
        Row: {
          created_at: string
          created_by: string | null
          effective_from: string
          employee_id: number
          hourly_rate: number
          id: number
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          effective_from?: string
          employee_id: number
          hourly_rate: number
          id?: number
          note?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          effective_from?: string
          employee_id?: number
          hourly_rate?: number
          id?: number
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_overtime_rates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_overtime_rates_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_overtime_rates_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_pay_rates: {
        Row: {
          created_at: string
          created_by: string | null
          effective_from: string
          employee_id: number
          hourly_rate: number
          id: number
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          effective_from?: string
          employee_id: number
          hourly_rate: number
          id?: number
          note?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          effective_from?: string
          employee_id?: number
          hourly_rate?: number
          id?: number
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_pay_rates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_pay_rates_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_pay_rates_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_pay_schedules: {
        Row: {
          created_at: string
          created_by: string | null
          effective_from: string
          employee_id: number
          id: number
          note: string | null
          schedule_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          effective_from: string
          employee_id: number
          id?: number
          note?: string | null
          schedule_id?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          effective_from?: string
          employee_id?: number
          id?: number
          note?: string | null
          schedule_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_pay_schedules_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_pay_schedules_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_pay_schedules_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_pay_schedules_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "pay_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_skills: {
        Row: {
          employee_id: number
          level: string
          skill: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          employee_id: number
          level: string
          skill: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          employee_id?: number
          level?: string
          skill?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_skills_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_skills_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_skills_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          archived_at: string | null
          clock_group: string
          company_name: string | null
          created_at: string
          created_by: string | null
          date_of_birth: string | null
          deleted_at: string | null
          departments: string[]
          dl_expiration: string | null
          dl_status: string | null
          ein: string | null
          email: string | null
          employment_type: string | null
          first_name: string | null
          home_address: Json | null
          id: number
          last_name: string | null
          locked: boolean
          must_clock_in: boolean
          phone: string | null
          ssn: string | null
          start_date: string | null
          status: string | null
          submitted_at: string | null
          termination_date: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
          workers_comp_expiration: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          clock_group?: string
          company_name?: string | null
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          deleted_at?: string | null
          departments?: string[]
          dl_expiration?: string | null
          dl_status?: string | null
          ein?: string | null
          email?: string | null
          employment_type?: string | null
          first_name?: string | null
          home_address?: Json | null
          id?: number
          last_name?: string | null
          locked?: boolean
          must_clock_in?: boolean
          phone?: string | null
          ssn?: string | null
          start_date?: string | null
          status?: string | null
          submitted_at?: string | null
          termination_date?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          workers_comp_expiration?: string | null
        }
        Update: {
          archived_at?: string | null
          clock_group?: string
          company_name?: string | null
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          deleted_at?: string | null
          departments?: string[]
          dl_expiration?: string | null
          dl_status?: string | null
          ein?: string | null
          email?: string | null
          employment_type?: string | null
          first_name?: string | null
          home_address?: Json | null
          id?: number
          last_name?: string | null
          locked?: boolean
          must_clock_in?: boolean
          phone?: string | null
          ssn?: string | null
          start_date?: string | null
          status?: string | null
          submitted_at?: string | null
          termination_date?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          workers_comp_expiration?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      field_settings: {
        Row: {
          field_name: string
          help: string | null
          label: string | null
          options: Json | null
          required: boolean | null
          sort_order: number | null
          table_name: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          field_name: string
          help?: string | null
          label?: string | null
          options?: Json | null
          required?: boolean | null
          sort_order?: number | null
          table_name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          field_name?: string
          help?: string | null
          label?: string | null
          options?: Json | null
          required?: boolean | null
          sort_order?: number | null
          table_name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "field_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      field_warnings: {
        Row: {
          acknowledged_at: string | null
          closed_at: string | null
          created_at: string
          day: string
          employee_id: number
          id: number
          kind: string
          project: string | null
          user_id: string | null
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          closed_at?: string | null
          created_at?: string
          day: string
          employee_id: number
          id?: number
          kind: string
          project?: string | null
          user_id?: string | null
          visit_id?: number | null
        }
        Update: {
          acknowledged_at?: string | null
          closed_at?: string | null
          created_at?: string
          day?: string
          employee_id?: number
          id?: number
          kind?: string
          project?: string | null
          user_id?: string | null
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "field_warnings_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_warnings_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_warnings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_warnings_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_warnings_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      form_notes: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: number
          locked: boolean
          note_type: string | null
          project_id: number | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          locked?: boolean
          note_type?: string | null
          project_id?: number | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          locked?: boolean
          note_type?: string | null
          project_id?: number | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_notes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_notes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_notes_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      geocodes: {
        Row: {
          address: string
          created_at: string
          lat: number
          lng: number
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          lat: number
          lng: number
        }
        Update: {
          address?: string
          created_at?: string
          lat?: number
          lng?: number
        }
        Relationships: []
      }
      impersonations: {
        Row: {
          admin_id: string
          ended_at: string | null
          id: number
          started_at: string
          target_id: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          ended_at?: string | null
          id?: number
          started_at?: string
          target_id: string
        }
        Update: {
          admin_id?: string
          ended_at?: string | null
          id?: number
          started_at?: string
          target_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "impersonations_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "impersonations_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_checkouts: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          date: string | null
          deleted_at: string | null
          equipment: string | null
          id: number
          locked: boolean
          project_id: number | null
          source_ref: string | null
          submitted_at: string | null
          technician_id: number | null
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          equipment?: string | null
          id?: number
          locked?: boolean
          project_id?: number | null
          source_ref?: string | null
          submitted_at?: string | null
          technician_id?: number | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          equipment?: string | null
          id?: number
          locked?: boolean
          project_id?: number | null
          source_ref?: string | null
          submitted_at?: string | null
          technician_id?: number | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_checkouts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_checkouts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_checkouts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_checkouts_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_checkouts_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_checkouts_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      job_reports: {
        Row: {
          access_info: string | null
          ai_review_notes: string | null
          ai_review_status: string | null
          ai_reviewed_at: string | null
          archived_at: string | null
          bring_next: string | null
          created_at: string
          created_by: string | null
          date: string | null
          deleted_at: string | null
          has_pending: boolean
          id: number
          issue_keys: string[]
          locked: boolean
          logins_and_passwords: string | null
          maintenance_plan_service_call: boolean
          materials_used: string | null
          missing_items: string | null
          on_site: string | null
          outcome: string | null
          parking: string | null
          partial_reason: string | null
          pending_1: string | null
          pending_2: string | null
          pending_3: string | null
          pending_4: string | null
          pending_5: string | null
          people_needed: number | null
          problems: string | null
          project_id: number | null
          reality_flags: Json | null
          report: string | null
          result: string | null
          submitted_at: string | null
          tech_checked_in_at: string | null
          tech_checked_out_at: string | null
          time_needed: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
          vehicle_id: number | null
          visit_id: number | null
          waiting_on: string | null
        }
        ComputedFields: never
        Insert: {
          access_info?: string | null
          ai_review_notes?: string | null
          ai_review_status?: string | null
          ai_reviewed_at?: string | null
          archived_at?: string | null
          bring_next?: string | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          has_pending?: boolean
          id?: number
          issue_keys?: string[]
          locked?: boolean
          logins_and_passwords?: string | null
          maintenance_plan_service_call?: boolean
          materials_used?: string | null
          missing_items?: string | null
          on_site?: string | null
          outcome?: string | null
          parking?: string | null
          partial_reason?: string | null
          pending_1?: string | null
          pending_2?: string | null
          pending_3?: string | null
          pending_4?: string | null
          pending_5?: string | null
          people_needed?: number | null
          problems?: string | null
          project_id?: number | null
          reality_flags?: Json | null
          report?: string | null
          result?: string | null
          submitted_at?: string | null
          tech_checked_in_at?: string | null
          tech_checked_out_at?: string | null
          time_needed?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle_id?: number | null
          visit_id?: number | null
          waiting_on?: string | null
        }
        Update: {
          access_info?: string | null
          ai_review_notes?: string | null
          ai_review_status?: string | null
          ai_reviewed_at?: string | null
          archived_at?: string | null
          bring_next?: string | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          has_pending?: boolean
          id?: number
          issue_keys?: string[]
          locked?: boolean
          logins_and_passwords?: string | null
          maintenance_plan_service_call?: boolean
          materials_used?: string | null
          missing_items?: string | null
          on_site?: string | null
          outcome?: string | null
          parking?: string | null
          partial_reason?: string | null
          pending_1?: string | null
          pending_2?: string | null
          pending_3?: string | null
          pending_4?: string | null
          pending_5?: string | null
          people_needed?: number | null
          problems?: string | null
          project_id?: number | null
          reality_flags?: Json | null
          report?: string | null
          result?: string | null
          submitted_at?: string | null
          tech_checked_in_at?: string | null
          tech_checked_out_at?: string | null
          time_needed?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle_id?: number | null
          visit_id?: number | null
          waiting_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_reports_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicle_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      job_reports_tagged: {
        Row: {
          created_at: string
          record_id: number
          target_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          record_id: number
          target_id: number
        }
        Update: {
          created_at?: string
          record_id?: number
          target_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_reports_tagged_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_tagged_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_tagged_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      job_reports_team: {
        Row: {
          created_at: string
          record_id: number
          target_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          record_id: number
          target_id: number
        }
        Update: {
          created_at?: string
          record_id?: number
          target_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_reports_team_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_team_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_team_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      job_reports_who_can: {
        Row: {
          record_id: number
          target_id: number
        }
        ComputedFields: never
        Insert: {
          record_id: number
          target_id: number
        }
        Update: {
          record_id?: number
          target_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_reports_who_can_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_who_can_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_reports_who_can_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      mail_messages: {
        Row: {
          assigned_by: string | null
          attachments: NonNullable<Json>
          body_text: string | null
          created_at: string
          event_id: number | null
          file_error: string | null
          filed_at: string | null
          from_email: string | null
          from_name: string | null
          gmail_id: string
          gmail_label: string | null
          id: number
          inner_senders: string[]
          match_tried_at: string | null
          matched_by: string | null
          project_id: number | null
          received_at: string
          snippet: string | null
          status: string
          subject: string | null
          suggestions: NonNullable<Json>
          thread_id: string | null
          to_text: string | null
          uid: number | null
          uid_validity: number | null
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          attachments?: NonNullable<Json>
          body_text?: string | null
          created_at?: string
          event_id?: number | null
          file_error?: string | null
          filed_at?: string | null
          from_email?: string | null
          from_name?: string | null
          gmail_id: string
          gmail_label?: string | null
          id?: number
          inner_senders?: string[]
          match_tried_at?: string | null
          matched_by?: string | null
          project_id?: number | null
          received_at: string
          snippet?: string | null
          status?: string
          subject?: string | null
          suggestions?: NonNullable<Json>
          thread_id?: string | null
          to_text?: string | null
          uid?: number | null
          uid_validity?: number | null
        }
        Update: {
          assigned_by?: string | null
          attachments?: NonNullable<Json>
          body_text?: string | null
          created_at?: string
          event_id?: number | null
          file_error?: string | null
          filed_at?: string | null
          from_email?: string | null
          from_name?: string | null
          gmail_id?: string
          gmail_label?: string | null
          id?: number
          inner_senders?: string[]
          match_tried_at?: string | null
          matched_by?: string | null
          project_id?: number | null
          received_at?: string
          snippet?: string | null
          status?: string
          subject?: string | null
          suggestions?: NonNullable<Json>
          thread_id?: string | null
          to_text?: string | null
          uid?: number | null
          uid_validity?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mail_messages_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mail_messages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "project_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mail_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mail_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      onedrive_folders: {
        Row: {
          created_at: string
          item_id: string
          path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          item_id: string
          path: string
        }
        Update: {
          created_at?: string
          item_id?: string
          path?: string
        }
        Relationships: []
      }
      onedrive_uploads: {
        Row: {
          created_at: string
          field: string
          file_name: string
          id: string
          item_id: string | null
          mime_type: string | null
          size_bytes: number
          status: string
          table_name: string
          upload_url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          field: string
          file_name: string
          id?: string
          item_id?: string | null
          mime_type?: string | null
          size_bytes: number
          status?: string
          table_name: string
          upload_url: string
          user_id: string
        }
        Update: {
          created_at?: string
          field?: string
          file_name?: string
          id?: string
          item_id?: string | null
          mime_type?: string | null
          size_bytes?: number
          status?: string
          table_name?: string
          upload_url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onedrive_uploads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: Json | null
          archived_at: string | null
          coi_expiration: string | null
          created_at: string
          created_by: string | null
          dba_or_legal_name: string | null
          dealer_number: string | null
          default_commission_markup: string | null
          deleted_at: string | null
          details: string | null
          id: number
          locked: boolean
          main_email: string | null
          main_phone: string | null
          payment_reliability: string | null
          portal_login: string | null
          portal_password: string | null
          submitted_at: string | null
          tax_exempt: boolean
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: Json | null
          archived_at?: string | null
          coi_expiration?: string | null
          created_at?: string
          created_by?: string | null
          dba_or_legal_name?: string | null
          dealer_number?: string | null
          default_commission_markup?: string | null
          deleted_at?: string | null
          details?: string | null
          id?: number
          locked?: boolean
          main_email?: string | null
          main_phone?: string | null
          payment_reliability?: string | null
          portal_login?: string | null
          portal_password?: string | null
          submitted_at?: string | null
          tax_exempt?: boolean
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          website?: string | null
        }
        Update: {
          address?: Json | null
          archived_at?: string | null
          coi_expiration?: string | null
          created_at?: string
          created_by?: string | null
          dba_or_legal_name?: string | null
          dealer_number?: string | null
          default_commission_markup?: string | null
          deleted_at?: string | null
          details?: string | null
          id?: number
          locked?: boolean
          main_email?: string | null
          main_phone?: string | null
          payment_reliability?: string | null
          portal_login?: string | null
          portal_password?: string | null
          submitted_at?: string | null
          tax_exempt?: boolean
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organizations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizations_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      overtime_day_events: {
        Row: {
          action: string
          at: string
          by_user: string | null
          employee_id: number
          id: number
          minutes: number | null
          note: string | null
          overtime_day_id: number
        }
        ComputedFields: never
        Insert: {
          action: string
          at?: string
          by_user?: string | null
          employee_id: number
          id?: number
          minutes?: number | null
          note?: string | null
          overtime_day_id: number
        }
        Update: {
          action?: string
          at?: string
          by_user?: string | null
          employee_id?: number
          id?: number
          minutes?: number | null
          note?: string | null
          overtime_day_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "overtime_day_events_by_user_fkey"
            columns: ["by_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "overtime_day_events_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "overtime_day_events_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "overtime_day_events_overtime_day_id_fkey"
            columns: ["overtime_day_id"]
            isOneToOne: false
            referencedRelation: "overtime_days"
            referencedColumns: ["id"]
          },
        ]
      }
      overtime_days: {
        Row: {
          auto_refused: boolean
          created_at: string
          day: string
          decided_at: string | null
          decided_by: string | null
          decision_comment: string | null
          employee_id: number
          excess_minutes: number
          id: number
          justification: string | null
          justified_at: string | null
          justify_due_at: string | null
          status: string
          updated_at: string
          worked_minutes: number
        }
        ComputedFields: never
        Insert: {
          auto_refused?: boolean
          created_at?: string
          day: string
          decided_at?: string | null
          decided_by?: string | null
          decision_comment?: string | null
          employee_id: number
          excess_minutes: number
          id?: number
          justification?: string | null
          justified_at?: string | null
          justify_due_at?: string | null
          status?: string
          updated_at?: string
          worked_minutes: number
        }
        Update: {
          auto_refused?: boolean
          created_at?: string
          day?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_comment?: string | null
          employee_id?: number
          excess_minutes?: number
          id?: number
          justification?: string | null
          justified_at?: string | null
          justify_due_at?: string | null
          status?: string
          updated_at?: string
          worked_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "overtime_days_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "overtime_days_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "overtime_days_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      pay_period_adjustments: {
        Row: {
          applied_period_id: number | null
          created_at: string
          created_by: string | null
          delta_amount: number | null
          delta_minutes: number
          employee_id: number
          entry_id: number | null
          id: number
          period_id: number
          reason: string
        }
        ComputedFields: never
        Insert: {
          applied_period_id?: number | null
          created_at?: string
          created_by?: string | null
          delta_amount?: number | null
          delta_minutes?: number
          employee_id: number
          entry_id?: number | null
          id?: number
          period_id: number
          reason: string
        }
        Update: {
          applied_period_id?: number | null
          created_at?: string
          created_by?: string | null
          delta_amount?: number | null
          delta_minutes?: number
          employee_id?: number
          entry_id?: number | null
          id?: number
          period_id?: number
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "pay_period_adjustments_applied_period_id_fkey"
            columns: ["applied_period_id"]
            isOneToOne: false
            referencedRelation: "pay_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_period_adjustments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_period_adjustments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_period_adjustments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_period_adjustments_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "time_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_period_adjustments_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "pay_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      pay_period_lines: {
        Row: {
          absence_count: number
          absence_dates: string | null
          adjustments: number
          amount: number | null
          bank_minutes: number | null
          employee_id: number
          flagged: number
          id: number
          minutes: number
          overtime_minutes: number
          overtime_rate_text: string | null
          overtime_refused_minutes: number
          period_id: number
          premium_amount: number
          premium_overtime: number
          premium_regular: number
          pto_minutes: number
          rate_text: string | null
          regular_minutes: number
          trip_days: number
          unpaid_off_minutes: number
        }
        ComputedFields: never
        Insert: {
          absence_count?: number
          absence_dates?: string | null
          adjustments?: number
          amount?: number | null
          bank_minutes?: number | null
          employee_id: number
          flagged?: number
          id?: number
          minutes?: number
          overtime_minutes?: number
          overtime_rate_text?: string | null
          overtime_refused_minutes?: number
          period_id: number
          premium_amount?: number
          premium_overtime?: number
          premium_regular?: number
          pto_minutes?: number
          rate_text?: string | null
          regular_minutes?: number
          trip_days?: number
          unpaid_off_minutes?: number
        }
        Update: {
          absence_count?: number
          absence_dates?: string | null
          adjustments?: number
          amount?: number | null
          bank_minutes?: number | null
          employee_id?: number
          flagged?: number
          id?: number
          minutes?: number
          overtime_minutes?: number
          overtime_rate_text?: string | null
          overtime_refused_minutes?: number
          period_id?: number
          premium_amount?: number
          premium_overtime?: number
          premium_regular?: number
          pto_minutes?: number
          rate_text?: string | null
          regular_minutes?: number
          trip_days?: number
          unpaid_off_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "pay_period_lines_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_period_lines_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_period_lines_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "pay_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      pay_period_overrides: {
        Row: {
          created_at: string
          created_by: string | null
          id: number
          note: string | null
          pay_day: string
          schedule_id: number
          starts_on: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: number
          note?: string | null
          pay_day: string
          schedule_id: number
          starts_on: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: number
          note?: string | null
          pay_day?: string
          schedule_id?: number
          starts_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "pay_period_overrides_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_period_overrides_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "pay_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      pay_periods: {
        Row: {
          approved_at: string
          approved_by: string | null
          created_at: string
          ends_on: string
          frequency: string
          id: number
          note: string | null
          pay_day: string
          schedule_id: number
          starts_on: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string
          approved_by?: string | null
          created_at?: string
          ends_on: string
          frequency: string
          id?: number
          note?: string | null
          pay_day: string
          schedule_id: number
          starts_on: string
        }
        Update: {
          approved_at?: string
          approved_by?: string | null
          created_at?: string
          ends_on?: string
          frequency?: string
          id?: number
          note?: string | null
          pay_day?: string
          schedule_id?: number
          starts_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "pay_periods_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pay_periods_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "pay_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      pay_schedules: {
        Row: {
          active: boolean
          anchor_on: string
          created_at: string
          created_by: string | null
          frequency: string
          id: number
          name: string
          pay_day_rule: NonNullable<Json>
          reanchor_on: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          anchor_on: string
          created_at?: string
          created_by?: string | null
          frequency: string
          id?: number
          name: string
          pay_day_rule?: NonNullable<Json>
          reanchor_on?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          anchor_on?: string
          created_at?: string
          created_by?: string | null
          frequency?: string
          id?: number
          name?: string
          pay_day_rule?: NonNullable<Json>
          reanchor_on?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pay_schedules_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payouts: {
        Row: {
          amount: number | null
          archived_at: string | null
          check_number: number | null
          created_at: string
          created_by: string | null
          date_issued: string | null
          deleted_at: string | null
          details: string | null
          employee_id: number | null
          id: number
          locked: boolean
          payment_method: string | null
          reason: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          archived_at?: string | null
          check_number?: number | null
          created_at?: string
          created_by?: string | null
          date_issued?: string | null
          deleted_at?: string | null
          details?: string | null
          employee_id?: number | null
          id?: number
          locked?: boolean
          payment_method?: string | null
          reason?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount?: number | null
          archived_at?: string | null
          check_number?: number | null
          created_at?: string
          created_by?: string | null
          date_issued?: string | null
          deleted_at?: string | null
          details?: string | null
          employee_id?: number | null
          id?: number
          locked?: boolean
          payment_method?: string | null
          reason?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payouts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          area: string
          description: string
          key: string
          kind: string
          label: string
          module: string
          resource: string
        }
        ComputedFields: never
        Insert: {
          action: string
          area: string
          description?: string
          key: string
          kind: string
          label: string
          module: string
          resource: string
        }
        Update: {
          action?: string
          area?: string
          description?: string
          key?: string
          kind?: string
          label?: string
          module?: string
          resource?: string
        }
        Relationships: []
      }
      permits: {
        Row: {
          address: Json | null
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          el_permit_number: string | null
          expiration_date: string | null
          expiration_status: string | null
          id: number
          locked: boolean
          master_permit_number: string | null
          municipality_id: number | null
          notes: string | null
          owner_contact_id: number | null
          owner_phone: string | null
          project_id: number | null
          status: string | null
          submitted_at: string | null
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          address?: Json | null
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          el_permit_number?: string | null
          expiration_date?: string | null
          expiration_status?: string | null
          id?: number
          locked?: boolean
          master_permit_number?: string | null
          municipality_id?: number | null
          notes?: string | null
          owner_contact_id?: number | null
          owner_phone?: string | null
          project_id?: number | null
          status?: string | null
          submitted_at?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address?: Json | null
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          el_permit_number?: string | null
          expiration_date?: string | null
          expiration_status?: string | null
          id?: number
          locked?: boolean
          master_permit_number?: string | null
          municipality_id?: number | null
          notes?: string | null
          owner_contact_id?: number | null
          owner_phone?: string | null
          project_id?: number | null
          status?: string | null
          submitted_at?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "permits_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permits_municipality_id_fkey"
            columns: ["municipality_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permits_owner_contact_id_fkey"
            columns: ["owner_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permits_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_access: {
        Row: {
          contact_id: number
          created_at: string
          invited_at: string | null
          invited_by: string | null
          project_id: number
        }
        ComputedFields: never
        Insert: {
          contact_id: number
          created_at?: string
          invited_at?: string | null
          invited_by?: string | null
          project_id: number
        }
        Update: {
          contact_id?: number
          created_at?: string
          invited_at?: string | null
          invited_by?: string | null
          project_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "portal_access_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_access_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_access_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_access_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_app_projects: {
        Row: {
          app_id: number
          created_at: string
          created_by: string | null
          project_id: number
        }
        ComputedFields: never
        Insert: {
          app_id: number
          created_at?: string
          created_by?: string | null
          project_id: number
        }
        Update: {
          app_id?: number
          created_at?: string
          created_by?: string | null
          project_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "portal_app_projects_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "portal_apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_app_projects_app_id_fkey"
            columns: ["app_id"]
            isOneToOne: false
            referencedRelation: "portal_my_apps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_app_projects_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_app_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_app_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_apps: {
        Row: {
          android_url: string | null
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: number
          ios_url: string | null
          locked: boolean
          purpose: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
          web_url: string | null
        }
        ComputedFields: never
        Insert: {
          android_url?: string | null
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          ios_url?: string | null
          locked?: boolean
          purpose?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          web_url?: string | null
        }
        Update: {
          android_url?: string | null
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          ios_url?: string | null
          locked?: boolean
          purpose?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          web_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portal_apps_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_apps_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_document_projects: {
        Row: {
          created_at: string
          created_by: string | null
          document_id: number
          project_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          document_id: number
          project_id: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          document_id?: number
          project_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "portal_document_projects_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_document_projects_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "portal_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_document_projects_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "portal_my_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_document_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_document_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_documents: {
        Row: {
          archived_at: string | null
          category: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: number
          locked: boolean
          notes: string | null
          project_id: number | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          locked?: boolean
          notes?: string | null
          project_id?: number | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          locked?: boolean
          notes?: string | null
          project_id?: number | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portal_documents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_documents_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_proposals: {
        Row: {
          accepted_at: string | null
          archived: boolean
          auto_linked: boolean
          change_order_details: NonNullable<Json>
          change_orders: NonNullable<Json>
          created_at: string
          currency: string | null
          customer: Json | null
          detail: Json | null
          fetched_at: string
          financial: Json | null
          id: number
          items_count: number | null
          link_status: string
          linked_at: string | null
          linked_by: string | null
          location: Json | null
          name: string | null
          number: number | null
          payment_requests: NonNullable<Json>
          portal_created_at: string | null
          portal_modified_at: string | null
          project_id: number | null
          salesperson: Json | null
          status: string | null
          suggestions: Json | null
          synced_change_orders: Json | null
          synced_name: string | null
          synced_total: number | null
          total: number | null
          transaction_id: number | null
          tx_synced_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          archived?: boolean
          auto_linked?: boolean
          change_order_details?: NonNullable<Json>
          change_orders?: NonNullable<Json>
          created_at?: string
          currency?: string | null
          customer?: Json | null
          detail?: Json | null
          fetched_at?: string
          financial?: Json | null
          id: number
          items_count?: number | null
          link_status?: string
          linked_at?: string | null
          linked_by?: string | null
          location?: Json | null
          name?: string | null
          number?: number | null
          payment_requests?: NonNullable<Json>
          portal_created_at?: string | null
          portal_modified_at?: string | null
          project_id?: number | null
          salesperson?: Json | null
          status?: string | null
          suggestions?: Json | null
          synced_change_orders?: Json | null
          synced_name?: string | null
          synced_total?: number | null
          total?: number | null
          transaction_id?: number | null
          tx_synced_at?: string | null
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          archived?: boolean
          auto_linked?: boolean
          change_order_details?: NonNullable<Json>
          change_orders?: NonNullable<Json>
          created_at?: string
          currency?: string | null
          customer?: Json | null
          detail?: Json | null
          fetched_at?: string
          financial?: Json | null
          id?: number
          items_count?: number | null
          link_status?: string
          linked_at?: string | null
          linked_by?: string | null
          location?: Json | null
          name?: string | null
          number?: number | null
          payment_requests?: NonNullable<Json>
          portal_created_at?: string | null
          portal_modified_at?: string | null
          project_id?: number | null
          salesperson?: Json | null
          status?: string | null
          suggestions?: Json | null
          synced_change_orders?: Json | null
          synced_name?: string | null
          synced_total?: number | null
          total?: number | null
          transaction_id?: number | null
          tx_synced_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_proposals_linked_by_fkey"
            columns: ["linked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_proposals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_proposals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_proposals_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "portal_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_proposals_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          archived_at: string | null
          brand_id: number | null
          cost: number | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: number
          location: string | null
          locked: boolean
          model: string | null
          product_type: string | null
          sell_price: number | null
          sku: string | null
          source_ref: string | null
          submitted_at: string | null
          supplier_id: number | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          brand_id?: number | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          location?: string | null
          locked?: boolean
          model?: string | null
          product_type?: string | null
          sell_price?: number | null
          sku?: string | null
          source_ref?: string | null
          submitted_at?: string | null
          supplier_id?: number | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          brand_id?: number | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          location?: string | null
          locked?: boolean
          model?: string | null
          product_type?: string | null
          sell_price?: number | null
          sku?: string | null
          source_ref?: string | null
          submitted_at?: string | null
          supplier_id?: number | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          contact_id: number | null
          created_at: string
          email: string
          first_name: string | null
          id: string
          is_admin: boolean
          language: string
          last_name: string | null
          palette: string
          push_events: string[]
          schedule_view: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          contact_id?: number | null
          created_at?: string
          email: string
          first_name?: string | null
          id: string
          is_admin?: boolean
          language?: string
          last_name?: string | null
          palette?: string
          push_events?: string[]
          schedule_view?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          contact_id?: number | null
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          is_admin?: boolean
          language?: string
          last_name?: string | null
          palette?: string
          push_events?: string[]
          schedule_view?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      project_events: {
        Row: {
          actor: string | null
          actor_user: string | null
          ai_asked_by: string | null
          ai_at: string | null
          ai_deadline: string | null
          ai_error: string | null
          ai_kind: string | null
          ai_status: string | null
          ai_summary: string | null
          attachments: NonNullable<Json>
          body: string | null
          channel: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: number
          kind_set_by: string | null
          occurred_at: string
          project_id: number
          request_id: number | null
          source_id: number | null
          source_ref: string | null
          source_table: string | null
          task_id: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          actor_user?: string | null
          ai_asked_by?: string | null
          ai_at?: string | null
          ai_deadline?: string | null
          ai_error?: string | null
          ai_kind?: string | null
          ai_status?: string | null
          ai_summary?: string | null
          attachments?: NonNullable<Json>
          body?: string | null
          channel: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          kind_set_by?: string | null
          occurred_at?: string
          project_id: number
          request_id?: number | null
          source_id?: number | null
          source_ref?: string | null
          source_table?: string | null
          task_id?: number | null
          title: string
        }
        Update: {
          actor?: string | null
          actor_user?: string | null
          ai_asked_by?: string | null
          ai_at?: string | null
          ai_deadline?: string | null
          ai_error?: string | null
          ai_kind?: string | null
          ai_status?: string | null
          ai_summary?: string | null
          attachments?: NonNullable<Json>
          body?: string | null
          channel?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          kind_set_by?: string | null
          occurred_at?: string
          project_id?: number
          request_id?: number | null
          source_id?: number | null
          source_ref?: string | null
          source_table?: string | null
          task_id?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_events_actor_user_fkey"
            columns: ["actor_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_events_kind_set_by_fkey"
            columns: ["kind_set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "project_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      project_material_ignores: {
        Row: {
          created_at: string
          created_by: string | null
          id: number
          model: string | null
          product_id: number | null
          project_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: number
          model?: string | null
          product_id?: number | null
          project_id: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: number
          model?: string | null
          product_id?: number | null
          project_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_material_ignores_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_material_ignores_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_material_ignores_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_material_ignores_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_materials: {
        Row: {
          brand: string | null
          created_at: string
          created_by: string | null
          edited: boolean
          id: number
          model: string | null
          name: string | null
          notes: string | null
          product_id: number | null
          project_id: number
          proposal_item_id: number | null
          purchased_at: string | null
          quantity: number
          replaces_id: number | null
          source: string
          status: string
          unit_cost: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string
          created_by?: string | null
          edited?: boolean
          id?: number
          model?: string | null
          name?: string | null
          notes?: string | null
          product_id?: number | null
          project_id: number
          proposal_item_id?: number | null
          purchased_at?: string | null
          quantity?: number
          replaces_id?: number | null
          source?: string
          status?: string
          unit_cost?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          brand?: string | null
          created_at?: string
          created_by?: string | null
          edited?: boolean
          id?: number
          model?: string | null
          name?: string | null
          notes?: string | null
          product_id?: number | null
          project_id?: number
          proposal_item_id?: number | null
          purchased_at?: string | null
          quantity?: number
          replaces_id?: number | null
          source?: string
          status?: string
          unit_cost?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_materials_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_materials_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_materials_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_materials_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_materials_proposal_item_id_fkey"
            columns: ["proposal_item_id"]
            isOneToOne: false
            referencedRelation: "proposal_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_materials_replaces_id_fkey"
            columns: ["replaces_id"]
            isOneToOne: false
            referencedRelation: "project_materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_materials_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_merges: {
        Row: {
          from_id: number
          id: number
          into_id: number
          merged_at: string
          merged_by: string | null
          moved: NonNullable<Json>
          reason: string | null
          undone_at: string | null
          undone_by: string | null
        }
        ComputedFields: never
        Insert: {
          from_id: number
          id?: number
          into_id: number
          merged_at?: string
          merged_by?: string | null
          moved?: NonNullable<Json>
          reason?: string | null
          undone_at?: string | null
          undone_by?: string | null
        }
        Update: {
          from_id?: number
          id?: number
          into_id?: number
          merged_at?: string
          merged_by?: string | null
          moved?: NonNullable<Json>
          reason?: string | null
          undone_at?: string | null
          undone_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_merges_from_id_fkey"
            columns: ["from_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_merges_from_id_fkey"
            columns: ["from_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_merges_into_id_fkey"
            columns: ["into_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_merges_into_id_fkey"
            columns: ["into_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_merges_merged_by_fkey"
            columns: ["merged_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_merges_undone_by_fkey"
            columns: ["undone_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_not_duplicates: {
        Row: {
          a: number
          b: number
          decided_at: string
          decided_by: string | null
        }
        ComputedFields: never
        Insert: {
          a: number
          b: number
          decided_at?: string
          decided_by?: string | null
        }
        Update: {
          a?: number
          b?: number
          decided_at?: string
          decided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_not_duplicates_a_fkey"
            columns: ["a"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_not_duplicates_a_fkey"
            columns: ["a"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_not_duplicates_b_fkey"
            columns: ["b"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_not_duplicates_b_fkey"
            columns: ["b"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_not_duplicates_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_report_fact_runs: {
        Row: {
          error: string | null
          facts: number
          job_report_id: number
          model: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          facts?: number
          job_report_id: number
          model?: string | null
          status: string
          updated_at?: string
        }
        Update: {
          error?: string | null
          facts?: number
          job_report_id?: number
          model?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_report_fact_runs_job_report_id_fkey"
            columns: ["job_report_id"]
            isOneToOne: true
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      project_report_facts: {
        Row: {
          category: string
          created_at: string
          id: number
          job_report_id: number | null
          label: string
          project_id: number
          report_date: string | null
          sensitive: boolean
          superseded_at: string | null
          superseded_by: number | null
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: number
          job_report_id?: number | null
          label: string
          project_id: number
          report_date?: string | null
          sensitive?: boolean
          superseded_at?: string | null
          superseded_by?: number | null
          updated_at?: string
          value: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: number
          job_report_id?: number | null
          label?: string
          project_id?: number
          report_date?: string | null
          sensitive?: boolean
          superseded_at?: string | null
          superseded_by?: number | null
          updated_at?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_report_facts_job_report_id_fkey"
            columns: ["job_report_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_report_facts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_report_facts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_report_facts_superseded_by_fkey"
            columns: ["superseded_by"]
            isOneToOne: false
            referencedRelation: "project_report_facts"
            referencedColumns: ["id"]
          },
        ]
      }
      project_requests: {
        Row: {
          archived_at: string | null
          closed_at: string | null
          closed_by: string | null
          created_at: string
          created_by: string | null
          date: string
          deleted_at: string | null
          description: string | null
          id: number
          locked: boolean
          project_id: number
          source_event_id: number | null
          status: string
          submitted_at: string | null
          title: string | null
          type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          deleted_at?: string | null
          description?: string | null
          id?: number
          locked?: boolean
          project_id: number
          source_event_id?: number | null
          status?: string
          submitted_at?: string | null
          title?: string | null
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          deleted_at?: string | null
          description?: string | null
          id?: number
          locked?: boolean
          project_id?: number
          source_event_id?: number | null
          status?: string
          submitted_at?: string | null
          title?: string | null
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_requests_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_requests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_requests_source_event_id_fkey"
            columns: ["source_event_id"]
            isOneToOne: false
            referencedRelation: "project_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_requests_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_system_items: {
        Row: {
          address: string | null
          brand: string | null
          category: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: number
          label: string
          notes: string | null
          port: string | null
          position: number
          project_id: number
          secret: string | null
          source: string
          source_note: string | null
          updated_at: string
          updated_by: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          brand?: string | null
          category: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          label: string
          notes?: string | null
          port?: string | null
          position?: number
          project_id: number
          secret?: string | null
          source?: string
          source_note?: string | null
          updated_at?: string
          updated_by?: string | null
          username?: string | null
        }
        Update: {
          address?: string | null
          brand?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          label?: string
          notes?: string | null
          port?: string | null
          position?: number
          project_id?: number
          secret?: string | null
          source?: string
          source_note?: string | null
          updated_at?: string
          updated_by?: string | null
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_system_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_system_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_system_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_system_items_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          apartment_or_unit: string | null
          archived_at: string | null
          brief: string | null
          brief_at: string | null
          builder_developer_id: number | null
          builder_developer_notes: string | null
          building_id: number | null
          category: string | null
          commission_amount: number | null
          commission_contact_id: number | null
          commission_notes: string | null
          commission_organization_id: number | null
          commission_percent: number | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          design_firm_id: number | null
          designer_notes: string | null
          door_gate_code: string | null
          financial_status: string | null
          gc_pm_id: number | null
          general_contractor_id: number | null
          general_contractor_notes: string | null
          has_builder_developer: boolean
          has_designer: boolean
          has_general_contractor: boolean
          has_permit: boolean
          id: number
          in_building: boolean
          job_address: Json | null
          job_owner_id: number | null
          job_status: string | null
          lead_designer_id: number | null
          list_items: string | null
          locked: boolean
          maintenance_amount: number | null
          maintenance_expires_on: string | null
          maintenance_history: string | null
          maintenance_includes: string | null
          maintenance_plan: boolean
          maintenance_purchase_date: string | null
          maintenance_sales_person_id: number | null
          maintenance_status: string | null
          maintenance_type: string | null
          maintenance_visits_included: number | null
          merged_into_id: number | null
          older_reports: string | null
          owner_contact: string | null
          owner_contact_intl: string | null
          permit_id: number | null
          plans: string | null
          portal_customer_id: number | null
          referral_contact_id: number | null
          referral_organization_id: number | null
          referral_type: string | null
          salesperson_id: number | null
          site_summary: string | null
          site_summary_at: string | null
          special_orders: boolean
          start_date: string | null
          submitted_at: string | null
          survey_videos_links: string | null
          system_credentials: string | null
          systems: string[]
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
          warranty: boolean
        }
        ComputedFields: never
        Insert: {
          apartment_or_unit?: string | null
          archived_at?: string | null
          brief?: string | null
          brief_at?: string | null
          builder_developer_id?: number | null
          builder_developer_notes?: string | null
          building_id?: number | null
          category?: string | null
          commission_amount?: number | null
          commission_contact_id?: number | null
          commission_notes?: string | null
          commission_organization_id?: number | null
          commission_percent?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          design_firm_id?: number | null
          designer_notes?: string | null
          door_gate_code?: string | null
          financial_status?: string | null
          gc_pm_id?: number | null
          general_contractor_id?: number | null
          general_contractor_notes?: string | null
          has_builder_developer?: boolean
          has_designer?: boolean
          has_general_contractor?: boolean
          has_permit?: boolean
          id?: number
          in_building?: boolean
          job_address?: Json | null
          job_owner_id?: number | null
          job_status?: string | null
          lead_designer_id?: number | null
          list_items?: string | null
          locked?: boolean
          maintenance_amount?: number | null
          maintenance_expires_on?: string | null
          maintenance_history?: string | null
          maintenance_includes?: string | null
          maintenance_plan?: boolean
          maintenance_purchase_date?: string | null
          maintenance_sales_person_id?: number | null
          maintenance_status?: string | null
          maintenance_type?: string | null
          maintenance_visits_included?: number | null
          merged_into_id?: number | null
          older_reports?: string | null
          owner_contact?: string | null
          owner_contact_intl?: string | null
          permit_id?: number | null
          plans?: string | null
          portal_customer_id?: number | null
          referral_contact_id?: number | null
          referral_organization_id?: number | null
          referral_type?: string | null
          salesperson_id?: number | null
          site_summary?: string | null
          site_summary_at?: string | null
          special_orders?: boolean
          start_date?: string | null
          submitted_at?: string | null
          survey_videos_links?: string | null
          system_credentials?: string | null
          systems?: string[]
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          warranty?: boolean
        }
        Update: {
          apartment_or_unit?: string | null
          archived_at?: string | null
          brief?: string | null
          brief_at?: string | null
          builder_developer_id?: number | null
          builder_developer_notes?: string | null
          building_id?: number | null
          category?: string | null
          commission_amount?: number | null
          commission_contact_id?: number | null
          commission_notes?: string | null
          commission_organization_id?: number | null
          commission_percent?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          design_firm_id?: number | null
          designer_notes?: string | null
          door_gate_code?: string | null
          financial_status?: string | null
          gc_pm_id?: number | null
          general_contractor_id?: number | null
          general_contractor_notes?: string | null
          has_builder_developer?: boolean
          has_designer?: boolean
          has_general_contractor?: boolean
          has_permit?: boolean
          id?: number
          in_building?: boolean
          job_address?: Json | null
          job_owner_id?: number | null
          job_status?: string | null
          lead_designer_id?: number | null
          list_items?: string | null
          locked?: boolean
          maintenance_amount?: number | null
          maintenance_expires_on?: string | null
          maintenance_history?: string | null
          maintenance_includes?: string | null
          maintenance_plan?: boolean
          maintenance_purchase_date?: string | null
          maintenance_sales_person_id?: number | null
          maintenance_status?: string | null
          maintenance_type?: string | null
          maintenance_visits_included?: number | null
          merged_into_id?: number | null
          older_reports?: string | null
          owner_contact?: string | null
          owner_contact_intl?: string | null
          permit_id?: number | null
          plans?: string | null
          portal_customer_id?: number | null
          referral_contact_id?: number | null
          referral_organization_id?: number | null
          referral_type?: string | null
          salesperson_id?: number | null
          site_summary?: string | null
          site_summary_at?: string | null
          special_orders?: boolean
          start_date?: string | null
          submitted_at?: string | null
          survey_videos_links?: string | null
          system_credentials?: string | null
          systems?: string[]
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          warranty?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "projects_builder_developer_id_fkey"
            columns: ["builder_developer_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_commission_contact_id_fkey"
            columns: ["commission_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_commission_organization_id_fkey"
            columns: ["commission_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_design_firm_id_fkey"
            columns: ["design_firm_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_gc_pm_id_fkey"
            columns: ["gc_pm_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_general_contractor_id_fkey"
            columns: ["general_contractor_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_job_owner_id_fkey"
            columns: ["job_owner_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_lead_designer_id_fkey"
            columns: ["lead_designer_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_maintenance_sales_person_id_fkey"
            columns: ["maintenance_sales_person_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_maintenance_sales_person_id_fkey"
            columns: ["maintenance_sales_person_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_merged_into_id_fkey"
            columns: ["merged_into_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_merged_into_id_fkey"
            columns: ["merged_into_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_permit_id_fkey"
            columns: ["permit_id"]
            isOneToOne: false
            referencedRelation: "permits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_referral_contact_id_fkey"
            columns: ["referral_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_referral_organization_id_fkey"
            columns: ["referral_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_salesperson_id_fkey"
            columns: ["salesperson_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_salesperson_id_fkey"
            columns: ["salesperson_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_items: {
        Row: {
          brand: string | null
          cost: number | null
          created_at: string
          description: string | null
          id: number
          item_type: string | null
          model: string | null
          msrp: number | null
          name: string | null
          portal_item_id: number | null
          quantity: number | null
          sell_price: number | null
          supplier: string | null
          total: number | null
          transaction_id: number
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          cost?: number | null
          created_at?: string
          description?: string | null
          id?: number
          item_type?: string | null
          model?: string | null
          msrp?: number | null
          name?: string | null
          portal_item_id?: number | null
          quantity?: number | null
          sell_price?: number | null
          supplier?: string | null
          total?: number | null
          transaction_id: number
        }
        Update: {
          brand?: string | null
          cost?: number | null
          created_at?: string
          description?: string | null
          id?: number
          item_type?: string | null
          model?: string | null
          msrp?: number | null
          name?: string | null
          portal_item_id?: number | null
          quantity?: number | null
          sell_price?: number | null
          supplier?: string | null
          total?: number | null
          transaction_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "proposal_items_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "portal_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposal_items_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      punch_list_items: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          details: string | null
          due_date: string | null
          id: number
          locked: boolean
          priority: string | null
          project_id: number | null
          status: string | null
          submitted_at: string | null
          team_member_id: number | null
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          details?: string | null
          due_date?: string | null
          id?: number
          locked?: boolean
          priority?: string | null
          project_id?: number | null
          status?: string | null
          submitted_at?: string | null
          team_member_id?: number | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          details?: string | null
          due_date?: string | null
          id?: number
          locked?: boolean
          priority?: string | null
          project_id?: number | null
          status?: string | null
          submitted_at?: string | null
          team_member_id?: number | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "punch_list_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "punch_list_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "punch_list_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "punch_list_items_team_member_id_fkey"
            columns: ["team_member_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "punch_list_items_team_member_id_fkey"
            columns: ["team_member_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "punch_list_items_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_log: {
        Row: {
          body: string | null
          created_at: string
          error: string | null
          id: number
          kind: string
          sent_at: string | null
          title: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          error?: string | null
          id?: number
          kind: string
          sent_at?: string | null
          title: string
          url?: string | null
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          error?: string | null
          id?: number
          kind?: string
          sent_at?: string | null
          title?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          failed_at: string | null
          id: string
          last_used_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          failed_at?: string | null
          id?: string
          last_used_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          failed_at?: string | null
          id?: string
          last_used_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      record_checklist_items: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string | null
          due_date: string | null
          id: number
          item: string
          record_id: number
          source: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: number
          item: string
          record_id: number
          source?: string | null
          table_name: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: number
          item?: string
          record_id?: number
          source?: string | null
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "record_checklist_items_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "record_checklist_items_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "record_checklist_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      record_comments: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          field: string | null
          id: number
          record_id: number
          resolved_at: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by?: string | null
          field?: string | null
          id?: number
          record_id: number
          resolved_at?: string | null
          table_name: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          field?: string | null
          id?: number
          record_id?: number
          resolved_at?: string | null
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "record_comments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      record_mentions: {
        Row: {
          created_at: string
          created_by: string | null
          id: number
          note_id: number
          record_id: number
          seen_at: string | null
          table_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: number
          note_id: number
          record_id: number
          seen_at?: string | null
          table_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: number
          note_id?: number
          record_id?: number
          seen_at?: string | null
          table_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "record_mentions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "record_mentions_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "record_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "record_mentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      record_notes: {
        Row: {
          body: string
          completed_at: string | null
          created_at: string
          created_by: string | null
          follow_up_date: string | null
          id: number
          record_id: number
          table_name: string
        }
        ComputedFields: never
        Insert: {
          body: string
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          follow_up_date?: string | null
          id?: number
          record_id: number
          table_name: string
        }
        Update: {
          body?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          follow_up_date?: string | null
          id?: number
          record_id?: number
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "record_notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      record_pdfs: {
        Row: {
          folder: string
          item_id: string
          name: string
          record_id: number
          record_updated_at: string
          table_name: string
          written_at: string
        }
        ComputedFields: never
        Insert: {
          folder: string
          item_id: string
          name: string
          record_id: number
          record_updated_at: string
          table_name: string
          written_at?: string
        }
        Update: {
          folder?: string
          item_id?: string
          name?: string
          record_id?: number
          record_updated_at?: string
          table_name?: string
          written_at?: string
        }
        Relationships: []
      }
      record_workflow_state: {
        Row: {
          entered_at: string
          entered_by: string | null
          level_id: number
          record_id: number
          table_name: string
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          entered_at?: string
          entered_by?: string | null
          level_id: number
          record_id: number
          table_name: string
          workflow_id: string
        }
        Update: {
          entered_at?: string
          entered_by?: string | null
          level_id?: number
          record_id?: number
          table_name?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "record_workflow_state_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "record_workflow_state_level_id_fkey"
            columns: ["level_id"]
            isOneToOne: false
            referencedRelation: "workflow_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "record_workflow_state_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      report_deficiencies: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          date: string
          deleted_at: string | null
          employee_id: number
          excuse_reason: string | null
          excused_at: string | null
          excused_by: string | null
          id: number
          locked: boolean
          performance_id: number | null
          project_id: number | null
          report_id: number | null
          status: string
          submitted_at: string | null
          title: string | null
          type: string
          updated_at: string
          updated_by: string | null
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          date: string
          deleted_at?: string | null
          employee_id: number
          excuse_reason?: string | null
          excused_at?: string | null
          excused_by?: string | null
          id?: number
          locked?: boolean
          performance_id?: number | null
          project_id?: number | null
          report_id?: number | null
          status?: string
          submitted_at?: string | null
          title?: string | null
          type: string
          updated_at?: string
          updated_by?: string | null
          visit_id?: number | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          date?: string
          deleted_at?: string | null
          employee_id?: number
          excuse_reason?: string | null
          excused_at?: string | null
          excused_by?: string | null
          id?: number
          locked?: boolean
          performance_id?: number | null
          project_id?: number | null
          report_id?: number | null
          status?: string
          submitted_at?: string | null
          title?: string | null
          type?: string
          updated_at?: string
          updated_by?: string | null
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "report_deficiencies_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_excused_by_fkey"
            columns: ["excused_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_performance_id_fkey"
            columns: ["performance_id"]
            isOneToOne: false
            referencedRelation: "staff_performance"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_deficiencies_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      report_files: {
        Row: {
          candidates: Json | null
          client_folder: string
          created_at: string
          ext: string | null
          extracted: Json | null
          folder: string
          gc_folder: string
          id: string
          job_report_id: number | null
          layout: string | null
          modified: string | null
          name: string
          parsed: NonNullable<Json>
          project_id: number | null
          reason: string | null
          size: number | null
          status: string
          updated_at: string
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          candidates?: Json | null
          client_folder: string
          created_at?: string
          ext?: string | null
          extracted?: Json | null
          folder: string
          gc_folder: string
          id: string
          job_report_id?: number | null
          layout?: string | null
          modified?: string | null
          name: string
          parsed?: NonNullable<Json>
          project_id?: number | null
          reason?: string | null
          size?: number | null
          status?: string
          updated_at?: string
          visit_id?: number | null
        }
        Update: {
          candidates?: Json | null
          client_folder?: string
          created_at?: string
          ext?: string | null
          extracted?: Json | null
          folder?: string
          gc_folder?: string
          id?: string
          job_report_id?: number | null
          layout?: string | null
          modified?: string | null
          name?: string
          parsed?: NonNullable<Json>
          project_id?: number | null
          reason?: string | null
          size?: number | null
          status?: string
          updated_at?: string
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "report_files_job_report_id_fkey"
            columns: ["job_report_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_files_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_files_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      rmas: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          date_submitted: string | null
          deleted_at: string | null
          details: string | null
          equipment: string | null
          id: number
          locked: boolean
          manufacturer_id: number | null
          project_id: number | null
          rma_number: string | null
          serial_numbers: string | null
          status: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          date_submitted?: string | null
          deleted_at?: string | null
          details?: string | null
          equipment?: string | null
          id?: number
          locked?: boolean
          manufacturer_id?: number | null
          project_id?: number | null
          rma_number?: string | null
          serial_numbers?: string | null
          status?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          date_submitted?: string | null
          deleted_at?: string | null
          details?: string | null
          equipment?: string | null
          id?: number
          locked?: boolean
          manufacturer_id?: number | null
          project_id?: number | null
          rma_number?: string | null
          serial_numbers?: string | null
          status?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rmas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rmas_manufacturer_id_fkey"
            columns: ["manufacturer_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rmas_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rmas_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rmas_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          archived_at: string | null
          brand_id: number | null
          cost: number | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          destination_project_id: number | null
          id: number
          locked: boolean
          mac_address: string | null
          model: string | null
          product_type: string | null
          sell_price: number | null
          staff_id: number | null
          stock_item_id: number | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          brand_id?: number | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          destination_project_id?: number | null
          id?: number
          locked?: boolean
          mac_address?: string | null
          model?: string | null
          product_type?: string | null
          sell_price?: number | null
          staff_id?: number | null
          stock_item_id?: number | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          brand_id?: number | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          destination_project_id?: number | null
          id?: number
          locked?: boolean
          mac_address?: string | null
          model?: string | null
          product_type?: string | null
          sell_price?: number | null
          staff_id?: number | null
          stock_item_id?: number | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_destination_project_id_fkey"
            columns: ["destination_project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_destination_project_id_fkey"
            columns: ["destination_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_stock_item_id_fkey"
            columns: ["stock_item_id"]
            isOneToOne: false
            referencedRelation: "stock_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_runs: {
        Row: {
          finished_at: string | null
          key: string
          kind: string
          result: Json | null
          started_at: string
        }
        ComputedFields: never
        Insert: {
          finished_at?: string | null
          key: string
          kind: string
          result?: Json | null
          started_at?: string
        }
        Update: {
          finished_at?: string | null
          key?: string
          kind?: string
          result?: Json | null
          started_at?: string
        }
        Relationships: []
      }
      sensitive_reveals: {
        Row: {
          action: string
          at: string
          field: string
          id: number
          record_id: number
          table_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          at?: string
          field: string
          id?: number
          record_id: number
          table_name: string
          user_id: string
        }
        Update: {
          action?: string
          at?: string
          field?: string
          id?: number
          record_id?: number
          table_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sensitive_reveals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_requests: {
        Row: {
          archived_at: string | null
          contact_id: number | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          id: number
          kind: string | null
          locked: boolean
          office_notes: string | null
          project_id: number
          status: string
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          contact_id?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          kind?: string | null
          locked?: boolean
          office_notes?: string | null
          project_id: number
          status?: string
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          visit_id?: number | null
        }
        Update: {
          archived_at?: string | null
          contact_id?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          id?: number
          kind?: string | null
          locked?: boolean
          office_notes?: string | null
          project_id?: number
          status?: string
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      sheet_proposals: {
        Row: {
          amount: number | null
          auto_linked: boolean
          cc_fee: number | null
          change_order: number | null
          commission: boolean
          commission_amount: number | null
          created_at: string
          customer: string | null
          date: string | null
          designer: string | null
          discount: number | null
          id: number
          imported_at: string
          link_status: string
          linked_at: string | null
          linked_by: string | null
          main_number: number | null
          notes: string | null
          number: string | null
          payments: NonNullable<Json>
          probability: string | null
          project_id: number | null
          receivable: string | null
          row_key: string
          status: string | null
          suggestions: Json | null
          tip: number | null
          title: string | null
          transaction_id: number | null
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          auto_linked?: boolean
          cc_fee?: number | null
          change_order?: number | null
          commission?: boolean
          commission_amount?: number | null
          created_at?: string
          customer?: string | null
          date?: string | null
          designer?: string | null
          discount?: number | null
          id?: number
          imported_at?: string
          link_status?: string
          linked_at?: string | null
          linked_by?: string | null
          main_number?: number | null
          notes?: string | null
          number?: string | null
          payments?: NonNullable<Json>
          probability?: string | null
          project_id?: number | null
          receivable?: string | null
          row_key: string
          status?: string | null
          suggestions?: Json | null
          tip?: number | null
          title?: string | null
          transaction_id?: number | null
          updated_at?: string
          year?: number | null
        }
        Update: {
          amount?: number | null
          auto_linked?: boolean
          cc_fee?: number | null
          change_order?: number | null
          commission?: boolean
          commission_amount?: number | null
          created_at?: string
          customer?: string | null
          date?: string | null
          designer?: string | null
          discount?: number | null
          id?: number
          imported_at?: string
          link_status?: string
          linked_at?: string | null
          linked_by?: string | null
          main_number?: number | null
          notes?: string | null
          number?: string | null
          payments?: NonNullable<Json>
          probability?: string | null
          project_id?: number | null
          receivable?: string | null
          row_key?: string
          status?: string | null
          suggestions?: Json | null
          tip?: number | null
          title?: string | null
          transaction_id?: number | null
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sheet_proposals_linked_by_fkey"
            columns: ["linked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sheet_proposals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sheet_proposals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sheet_proposals_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "portal_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sheet_proposals_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_outbox: {
        Row: {
          body: string
          created_at: string
          employee_id: number | null
          error: string | null
          id: string
          kind: string
          provider_id: string | null
          sent_at: string | null
          status: string
          test_mode: boolean
          to_number: string
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          employee_id?: number | null
          error?: string | null
          id?: string
          kind?: string
          provider_id?: string | null
          sent_at?: string | null
          status?: string
          test_mode?: boolean
          to_number: string
          visit_id?: number | null
        }
        Update: {
          body?: string
          created_at?: string
          employee_id?: number | null
          error?: string | null
          id?: string
          kind?: string
          provider_id?: string | null
          sent_at?: string | null
          status?: string
          test_mode?: boolean
          to_number?: string
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sms_outbox_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_outbox_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_outbox_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_outbox_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_performance: {
        Row: {
          archived_at: string | null
          aspect: string | null
          created_at: string
          created_by: string | null
          date: string | null
          deleted_at: string | null
          description: string | null
          employee_id: number | null
          id: number
          locked: boolean
          project_id: number | null
          submitted_at: string | null
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
          visit_id: number | null
          weight: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          aspect?: string | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          description?: string | null
          employee_id?: number | null
          id?: number
          locked?: boolean
          project_id?: number | null
          submitted_at?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          visit_id?: number | null
          weight?: string | null
        }
        Update: {
          archived_at?: string | null
          aspect?: string | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          description?: string | null
          employee_id?: number | null
          id?: number
          locked?: boolean
          project_id?: number | null
          submitted_at?: string | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
          visit_id?: number | null
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_performance_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_performance_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_performance_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_performance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_performance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_performance_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_performance_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_performance_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_items: {
        Row: {
          archived_at: string | null
          brand_id: number | null
          cost: number | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          destination_project_id: number | null
          id: number
          location: string | null
          location_id: number | null
          locked: boolean
          mac_address: string | null
          model: string | null
          po_number: string | null
          product_id: number | null
          product_type: string | null
          purchased_for_project_id: number | null
          received_on: string | null
          sell_price: number | null
          serial: string | null
          source_ref: string | null
          staff_id: number | null
          status: string | null
          submitted_at: string | null
          supplier_id: number | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          brand_id?: number | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          destination_project_id?: number | null
          id?: number
          location?: string | null
          location_id?: number | null
          locked?: boolean
          mac_address?: string | null
          model?: string | null
          po_number?: string | null
          product_id?: number | null
          product_type?: string | null
          purchased_for_project_id?: number | null
          received_on?: string | null
          sell_price?: number | null
          serial?: string | null
          source_ref?: string | null
          staff_id?: number | null
          status?: string | null
          submitted_at?: string | null
          supplier_id?: number | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          brand_id?: number | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          destination_project_id?: number | null
          id?: number
          location?: string | null
          location_id?: number | null
          locked?: boolean
          mac_address?: string | null
          model?: string | null
          po_number?: string | null
          product_id?: number | null
          product_type?: string | null
          purchased_for_project_id?: number | null
          received_on?: string | null
          sell_price?: number | null
          serial?: string | null
          source_ref?: string | null
          staff_id?: number | null
          status?: string | null
          submitted_at?: string | null
          supplier_id?: number | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_items_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_destination_project_id_fkey"
            columns: ["destination_project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_destination_project_id_fkey"
            columns: ["destination_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_purchased_for_project_id_fkey"
            columns: ["purchased_for_project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_purchased_for_project_id_fkey"
            columns: ["purchased_for_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_items_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_locations: {
        Row: {
          active: boolean
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          employee_id: number | null
          id: number
          kind: string
          locked: boolean
          name: string
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          employee_id?: number | null
          id?: number
          kind?: string
          locked?: boolean
          name: string
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          active?: boolean
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          employee_id?: number | null
          id?: number
          kind?: string
          locked?: boolean
          name?: string
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_locations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_locations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_locations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_locations_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: number
          kind: string
          location: string
          moved_at: string
          notes: string | null
          po_number: string | null
          product_id: number
          quantity: number
          reference: string | null
          serial: string | null
          source_ref: string | null
          supplier_id: number | null
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: number
          kind: string
          location?: string
          moved_at?: string
          notes?: string | null
          po_number?: string | null
          product_id: number
          quantity: number
          reference?: string | null
          serial?: string | null
          source_ref?: string | null
          supplier_id?: number | null
          unit_cost?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: number
          kind?: string
          location?: string
          moved_at?: string
          notes?: string | null
          po_number?: string | null
          product_id?: number
          quantity?: number
          reference?: string | null
          serial?: string | null
          source_ref?: string | null
          supplier_id?: number | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: number
          locked: boolean
          name: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          locked?: boolean
          name?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          locked?: boolean
          name?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suppliers_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_proposals: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: number
          locked: boolean
          project_id: number | null
          submitted_at: string | null
          survey_details: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          locked?: boolean
          project_id?: number | null
          submitted_at?: string | null
          survey_details?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: number
          locked?: boolean
          project_id?: number | null
          submitted_at?: string | null
          survey_details?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "survey_proposals_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_proposals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_proposals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_proposals_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          ai_done_at: string | null
          ai_done_dismissed_at: string | null
          ai_done_quote: string | null
          ai_done_report_id: number | null
          archived_at: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          details: string | null
          due_date: string | null
          due_status: string | null
          id: number
          job_report_id: number | null
          labels: string[] | null
          locked: boolean
          member_id: number | null
          priority: string | null
          private: boolean
          project_id: number | null
          response: string | null
          source: string | null
          status: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          ai_done_at?: string | null
          ai_done_dismissed_at?: string | null
          ai_done_quote?: string | null
          ai_done_report_id?: number | null
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          details?: string | null
          due_date?: string | null
          due_status?: string | null
          id?: number
          job_report_id?: number | null
          labels?: string[] | null
          locked?: boolean
          member_id?: number | null
          priority?: string | null
          private?: boolean
          project_id?: number | null
          response?: string | null
          source?: string | null
          status?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          visit_id?: number | null
        }
        Update: {
          ai_done_at?: string | null
          ai_done_dismissed_at?: string | null
          ai_done_quote?: string | null
          ai_done_report_id?: number | null
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          details?: string | null
          due_date?: string | null
          due_status?: string | null
          id?: number
          job_report_id?: number | null
          labels?: string[] | null
          locked?: boolean
          member_id?: number | null
          priority?: string | null
          private?: boolean
          project_id?: number | null
          response?: string | null
          source?: string | null
          status?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_ai_done_report_id_fkey"
            columns: ["ai_done_report_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_job_report_id_fkey"
            columns: ["job_report_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      time_corrections: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          employee_id: number
          field: string
          id: number
          previous_at: string | null
          reason: string
          requested_at: string
          requested_by: string
          status: string
          visit_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          employee_id: number
          field: string
          id?: number
          previous_at?: string | null
          reason: string
          requested_at: string
          requested_by: string
          status?: string
          visit_id: number
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          employee_id?: number
          field?: string
          id?: number
          previous_at?: string | null
          reason?: string
          requested_at?: string
          requested_by?: string
          status?: string
          visit_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "time_corrections_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_corrections_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_corrections_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_corrections_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_corrections_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_corrections_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      time_entries: {
        Row: {
          accuracy_m: number | null
          at: string
          auto_closed: boolean
          corrected_at: string | null
          corrected_by: string | null
          created_at: string
          deleted_at: string | null
          distance_m: number | null
          employee_id: number
          id: number
          kind: string
          lat: number | null
          lng: number | null
          manager_note: string | null
          needs_adjustment: boolean
          note: string | null
          original_at: string | null
          pay_period_id: number | null
          place: string
          project_id: number | null
          reviewed_at: string | null
          reviewed_by: string | null
          user_id: string
          visit_id: number | null
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          at?: string
          auto_closed?: boolean
          corrected_at?: string | null
          corrected_by?: string | null
          created_at?: string
          deleted_at?: string | null
          distance_m?: number | null
          employee_id: number
          id?: number
          kind: string
          lat?: number | null
          lng?: number | null
          manager_note?: string | null
          needs_adjustment?: boolean
          note?: string | null
          original_at?: string | null
          pay_period_id?: number | null
          place?: string
          project_id?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          user_id: string
          visit_id?: number | null
        }
        Update: {
          accuracy_m?: number | null
          at?: string
          auto_closed?: boolean
          corrected_at?: string | null
          corrected_by?: string | null
          created_at?: string
          deleted_at?: string | null
          distance_m?: number | null
          employee_id?: number
          id?: number
          kind?: string
          lat?: number | null
          lng?: number | null
          manager_note?: string | null
          needs_adjustment?: boolean
          note?: string | null
          original_at?: string | null
          pay_period_id?: number | null
          place?: string
          project_id?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          user_id?: string
          visit_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "time_entries_corrected_by_fkey"
            columns: ["corrected_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_pay_period_id_fkey"
            columns: ["pay_period_id"]
            isOneToOne: false
            referencedRelation: "pay_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      time_off_bank_entries: {
        Row: {
          created_at: string
          created_by: string | null
          day: string
          delta_minutes: number
          employee_id: number
          id: number
          kind: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          day?: string
          delta_minutes: number
          employee_id: number
          id?: number
          kind?: string
          reason: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          day?: string
          delta_minutes?: number
          employee_id?: number
          id?: number
          kind?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_off_bank_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_bank_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_bank_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      time_off_entries: {
        Row: {
          auto: boolean
          created_at: string
          created_by: string | null
          day: string
          deleted_at: string | null
          employee_id: number
          id: number
          kind: string
          minutes: number
          note: string | null
          paid: boolean
          request_id: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auto?: boolean
          created_at?: string
          created_by?: string | null
          day: string
          deleted_at?: string | null
          employee_id: number
          id?: number
          kind: string
          minutes?: number
          note?: string | null
          paid?: boolean
          request_id?: number | null
          updated_at?: string
        }
        Update: {
          auto?: boolean
          created_at?: string
          created_by?: string | null
          day?: string
          deleted_at?: string | null
          employee_id?: number
          id?: number
          kind?: string
          minutes?: number
          note?: string | null
          paid?: boolean
          request_id?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_off_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_entries_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "time_off_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      time_off_requests: {
        Row: {
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          created_by: string | null
          decided_at: string | null
          decided_by: string | null
          decision_comment: string | null
          direct: boolean
          employee_id: number
          ends_on: string
          id: number
          minutes_per_day: number
          policy: string
          reason: string
          starts_on: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_comment?: string | null
          direct?: boolean
          employee_id: number
          ends_on: string
          id?: number
          minutes_per_day: number
          policy: string
          reason: string
          starts_on: string
          status?: string
          updated_at?: string
        }
        Update: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_comment?: string | null
          direct?: boolean
          employee_id?: number
          ends_on?: string
          id?: number
          minutes_per_day?: number
          policy?: string
          reason?: string
          starts_on?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_off_requests_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_requests_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_off_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheet_period_events: {
        Row: {
          action: string
          at: string
          by_user: string | null
          id: number
          minutes: number | null
          period_id: number
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          at?: string
          by_user?: string | null
          id?: number
          minutes?: number | null
          period_id: number
          reason?: string | null
        }
        Update: {
          action?: string
          at?: string
          by_user?: string | null
          id?: number
          minutes?: number | null
          period_id?: number
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "timesheet_period_events_by_user_fkey"
            columns: ["by_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_period_events_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "timesheet_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheet_periods: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          employee_id: number
          ends_on: string
          id: number
          minutes_at_approval: number | null
          reopen_reason: string | null
          reopened_at: string | null
          reopened_by: string | null
          schedule_id: number
          starts_on: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          employee_id: number
          ends_on: string
          id?: number
          minutes_at_approval?: number | null
          reopen_reason?: string | null
          reopened_at?: string | null
          reopened_by?: string | null
          schedule_id: number
          starts_on: string
          status: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          employee_id?: number
          ends_on?: string
          id?: number
          minutes_at_approval?: number | null
          reopen_reason?: string | null
          reopened_at?: string | null
          reopened_by?: string | null
          schedule_id?: number
          starts_on?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "timesheet_periods_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_periods_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_periods_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_periods_reopened_by_fkey"
            columns: ["reopened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_periods_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "pay_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number | null
          archived_at: string | null
          cc_fee: number | null
          contact_id: number | null
          created_at: string
          created_by: string | null
          date: string | null
          date_estimated: boolean
          deleted_at: string | null
          description: string | null
          discount: number | null
          due_date: string | null
          due_date_edited_at: string | null
          id: number
          invoice_status: string | null
          is_change_order: boolean
          locked: boolean
          method: string | null
          organization_id: number | null
          parent_transaction_id: number | null
          parts_cost: number | null
          payment_type: string | null
          portal_change_order_id: number | null
          portal_number: string | null
          portal_proposal_id: number | null
          portal_request_id: number | null
          portal_synced: Json | null
          project_id: number | null
          proposal_transaction_id: number | null
          reason: string | null
          reference: string | null
          sales_tax: number | null
          sheet_ref: string | null
          submitted_at: string | null
          superseded_by_id: number | null
          tip: number | null
          title: string | null
          type: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          archived_at?: string | null
          cc_fee?: number | null
          contact_id?: number | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          date_estimated?: boolean
          deleted_at?: string | null
          description?: string | null
          discount?: number | null
          due_date?: string | null
          due_date_edited_at?: string | null
          id?: number
          invoice_status?: string | null
          is_change_order?: boolean
          locked?: boolean
          method?: string | null
          organization_id?: number | null
          parent_transaction_id?: number | null
          parts_cost?: number | null
          payment_type?: string | null
          portal_change_order_id?: number | null
          portal_number?: string | null
          portal_proposal_id?: number | null
          portal_request_id?: number | null
          portal_synced?: Json | null
          project_id?: number | null
          proposal_transaction_id?: number | null
          reason?: string | null
          reference?: string | null
          sales_tax?: number | null
          sheet_ref?: string | null
          submitted_at?: string | null
          superseded_by_id?: number | null
          tip?: number | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          amount?: number | null
          archived_at?: string | null
          cc_fee?: number | null
          contact_id?: number | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          date_estimated?: boolean
          deleted_at?: string | null
          description?: string | null
          discount?: number | null
          due_date?: string | null
          due_date_edited_at?: string | null
          id?: number
          invoice_status?: string | null
          is_change_order?: boolean
          locked?: boolean
          method?: string | null
          organization_id?: number | null
          parent_transaction_id?: number | null
          parts_cost?: number | null
          payment_type?: string | null
          portal_change_order_id?: number | null
          portal_number?: string | null
          portal_proposal_id?: number | null
          portal_request_id?: number | null
          portal_synced?: Json | null
          project_id?: number | null
          proposal_transaction_id?: number | null
          reason?: string | null
          reference?: string | null
          sales_tax?: number | null
          sheet_ref?: string | null
          submitted_at?: string | null
          superseded_by_id?: number | null
          tip?: number | null
          title?: string | null
          type?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_parent_transaction_id_fkey"
            columns: ["parent_transaction_id"]
            isOneToOne: false
            referencedRelation: "portal_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_parent_transaction_id_fkey"
            columns: ["parent_transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_proposal_transaction_id_fkey"
            columns: ["proposal_transaction_id"]
            isOneToOne: false
            referencedRelation: "portal_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_proposal_transaction_id_fkey"
            columns: ["proposal_transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_superseded_by_id_fkey"
            columns: ["superseded_by_id"]
            isOneToOne: false
            referencedRelation: "portal_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_superseded_by_id_fkey"
            columns: ["superseded_by_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tv_installations: {
        Row: {
          archived_at: string | null
          brand_and_model: string | null
          created_at: string
          created_by: string | null
          date: string | null
          deleted_at: string | null
          email: string | null
          id: number
          locked: boolean
          project_id: number | null
          room_area: string | null
          serial_number: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
          validated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          brand_and_model?: string | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: number
          locked?: boolean
          project_id?: number | null
          room_area?: string | null
          serial_number?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          validated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          brand_and_model?: string | null
          created_at?: string
          created_by?: string | null
          date?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: number
          locked?: boolean
          project_id?: number | null
          room_area?: string | null
          serial_number?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          validated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tv_installations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tv_installations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tv_installations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tv_installations_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tv_installations_team: {
        Row: {
          created_at: string
          record_id: number
          target_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          record_id: number
          target_id: number
        }
        Update: {
          created_at?: string
          record_id?: number
          target_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "tv_installations_team_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "tv_installations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tv_installations_team_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tv_installations_team_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_days: {
        Row: {
          active_seconds: number
          day: string
          first_at: string
          last_at: string
          pages: number
          sessions: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_seconds?: number
          day: string
          first_at: string
          last_at: string
          pages?: number
          sessions?: number
          user_id: string
        }
        Update: {
          active_seconds?: number
          day?: string
          first_at?: string
          last_at?: string
          pages?: number
          sessions?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_days_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          created_at: string
          permission_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          permission_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          permission_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "user_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          archived_at: string | null
          bouncie_imei: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          driver_id: number | null
          id: number
          locked: boolean
          make_and_model: string | null
          populate_on_reports: string | null
          submitted_at: string | null
          tag_number: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
          vin: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          bouncie_imei?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          driver_id?: number | null
          id?: number
          locked?: boolean
          make_and_model?: string | null
          populate_on_reports?: string | null
          submitted_at?: string | null
          tag_number?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          vin?: string | null
          year?: number | null
        }
        Update: {
          archived_at?: string | null
          bouncie_imei?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          driver_id?: number | null
          id?: number
          locked?: boolean
          make_and_model?: string | null
          populate_on_reports?: string | null
          submitted_at?: string | null
          tag_number?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_attendance: {
        Row: {
          auto_closed_at: string | null
          auto_closed_reason: string | null
          checked_in_at: string | null
          checked_out_at: string | null
          created_at: string
          employee_id: number
          id: number
          on_way_at: string | null
          updated_at: string
          user_id: string | null
          visit_id: number
        }
        ComputedFields: never
        Insert: {
          auto_closed_at?: string | null
          auto_closed_reason?: string | null
          checked_in_at?: string | null
          checked_out_at?: string | null
          created_at?: string
          employee_id: number
          id?: number
          on_way_at?: string | null
          updated_at?: string
          user_id?: string | null
          visit_id: number
        }
        Update: {
          auto_closed_at?: string | null
          auto_closed_reason?: string | null
          checked_in_at?: string | null
          checked_out_at?: string | null
          created_at?: string
          employee_id?: number
          id?: number
          on_way_at?: string | null
          updated_at?: string
          user_id?: string | null
          visit_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "visit_attendance_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_attendance_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_attendance_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_attendance_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visits: {
        Row: {
          access_notes: string | null
          address: Json | null
          archived_at: string | null
          arrival_window: string | null
          auto_closed_at: string | null
          auto_closed_reason: string | null
          billing: string | null
          checked_in_at: string | null
          checked_out_at: string | null
          contact_email: string | null
          contact_id: number | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          duration: string | null
          google_etag: string | null
          google_event_id: string | null
          google_synced_at: string | null
          id: number
          instructions: string | null
          kind: string
          locked: boolean
          maintenance_visit: boolean
          on_way_at: string | null
          project_id: number | null
          proposed_from_report_id: number | null
          reality_flags: Json | null
          repeat: string | null
          repeat_count: number | null
          return_task_id: number | null
          series_id: string | null
          service_type: string | null
          starts_at: string | null
          status: string | null
          subject: string | null
          submitted_at: string | null
          technician_id: number | null
          title: string | null
          updated_at: string
          updated_by: string | null
          vehicle_id: number | null
        }
        ComputedFields: never
        Insert: {
          access_notes?: string | null
          address?: Json | null
          archived_at?: string | null
          arrival_window?: string | null
          auto_closed_at?: string | null
          auto_closed_reason?: string | null
          billing?: string | null
          checked_in_at?: string | null
          checked_out_at?: string | null
          contact_email?: string | null
          contact_id?: number | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          duration?: string | null
          google_etag?: string | null
          google_event_id?: string | null
          google_synced_at?: string | null
          id?: number
          instructions?: string | null
          kind?: string
          locked?: boolean
          maintenance_visit?: boolean
          on_way_at?: string | null
          project_id?: number | null
          proposed_from_report_id?: number | null
          reality_flags?: Json | null
          repeat?: string | null
          repeat_count?: number | null
          return_task_id?: number | null
          series_id?: string | null
          service_type?: string | null
          starts_at?: string | null
          status?: string | null
          subject?: string | null
          submitted_at?: string | null
          technician_id?: number | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle_id?: number | null
        }
        Update: {
          access_notes?: string | null
          address?: Json | null
          archived_at?: string | null
          arrival_window?: string | null
          auto_closed_at?: string | null
          auto_closed_reason?: string | null
          billing?: string | null
          checked_in_at?: string | null
          checked_out_at?: string | null
          contact_email?: string | null
          contact_id?: number | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          duration?: string | null
          google_etag?: string | null
          google_event_id?: string | null
          google_synced_at?: string | null
          id?: number
          instructions?: string | null
          kind?: string
          locked?: boolean
          maintenance_visit?: boolean
          on_way_at?: string | null
          project_id?: number | null
          proposed_from_report_id?: number | null
          reality_flags?: Json | null
          repeat?: string | null
          repeat_count?: number | null
          return_task_id?: number | null
          series_id?: string | null
          service_type?: string | null
          starts_at?: string | null
          status?: string | null
          subject?: string | null
          submitted_at?: string | null
          technician_id?: number | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
          vehicle_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "visits_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_proposed_from_report_id_fkey"
            columns: ["proposed_from_report_id"]
            isOneToOne: false
            referencedRelation: "job_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_return_task_id_fkey"
            columns: ["return_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicle_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      visits_team: {
        Row: {
          record_id: number
          target_id: number
        }
        ComputedFields: never
        Insert: {
          record_id: number
          target_id: number
        }
        Update: {
          record_id?: number
          target_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "visits_team_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "portal_visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_team_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_team_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_team_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_agents: {
        Row: {
          device: string
          last_message_at: string | null
          last_seen_at: string
          pending: number
          started_at: string | null
          updated_at: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          device: string
          last_message_at?: string | null
          last_seen_at?: string
          pending?: number
          started_at?: string | null
          updated_at?: string
          version?: string | null
        }
        Update: {
          device?: string
          last_message_at?: string | null
          last_seen_at?: string
          pending?: number
          started_at?: string | null
          updated_at?: string
          version?: string | null
        }
        Relationships: []
      }
      wa_conversations: {
        Row: {
          ai_at: string | null
          ai_hold: boolean
          ai_pending: boolean
          assigned_to: string | null
          category: string
          chat: string
          created_at: string
          customer: string | null
          details: string | null
          event_id: number | null
          id: number
          last_message_at: string
          message_count: number
          phone: string | null
          priority: string
          project_id: number | null
          read_through: number | null
          source: string
          started_at: string
          status: string
          status_by: string | null
          summary: string
          system: string | null
          triage: string
          triage_error: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_at?: string | null
          ai_hold?: boolean
          ai_pending?: boolean
          assigned_to?: string | null
          category?: string
          chat: string
          created_at?: string
          customer?: string | null
          details?: string | null
          event_id?: number | null
          id?: number
          last_message_at?: string
          message_count?: number
          phone?: string | null
          priority?: string
          project_id?: number | null
          read_through?: number | null
          source?: string
          started_at?: string
          status?: string
          status_by?: string | null
          summary?: string
          system?: string | null
          triage?: string
          triage_error?: string | null
          updated_at?: string
        }
        Update: {
          ai_at?: string | null
          ai_hold?: boolean
          ai_pending?: boolean
          assigned_to?: string | null
          category?: string
          chat?: string
          created_at?: string
          customer?: string | null
          details?: string | null
          event_id?: number | null
          id?: number
          last_message_at?: string
          message_count?: number
          phone?: string | null
          priority?: string
          project_id?: number | null
          read_through?: number | null
          source?: string
          started_at?: string
          status?: string
          status_by?: string | null
          summary?: string
          system?: string | null
          triage?: string
          triage_error?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wa_conversations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "project_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wa_conversations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wa_conversations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_ignore_rules: {
        Row: {
          chat: string | null
          created_at: string
          created_by: string | null
          id: number
          kind: string
          note: string | null
          pattern: string
        }
        ComputedFields: never
        Insert: {
          chat?: string | null
          created_at?: string
          created_by?: string | null
          id?: number
          kind?: string
          note?: string | null
          pattern: string
        }
        Update: {
          chat?: string | null
          created_at?: string
          created_by?: string | null
          id?: number
          kind?: string
          note?: string | null
          pattern?: string
        }
        Relationships: [
          {
            foreignKeyName: "wa_ignore_rules_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_messages: {
        Row: {
          body: string
          captured_at: string
          chat: string
          conversation_id: number | null
          created_at: string
          device: string
          direction: string
          id: number
          muted: boolean
          notif_id: number
          sender: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          body: string
          captured_at?: string
          chat: string
          conversation_id?: number | null
          created_at?: string
          device: string
          direction?: string
          id?: number
          muted?: boolean
          notif_id: number
          sender?: string | null
          source?: string
        }
        Update: {
          body?: string
          captured_at?: string
          chat?: string
          conversation_id?: number | null
          created_at?: string
          device?: string
          direction?: string
          id?: number
          muted?: boolean
          notif_id?: number
          sender?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "wa_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "wa_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_muted_chats: {
        Row: {
          chat: string
          muted_at: string
          muted_by: string | null
        }
        ComputedFields: never
        Insert: {
          chat: string
          muted_at?: string
          muted_by?: string | null
        }
        Update: {
          chat?: string
          muted_at?: string
          muted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wa_muted_chats_muted_by_fkey"
            columns: ["muted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      work_trips: {
        Row: {
          created_at: string
          created_by: string | null
          destination: string | null
          employee_id: number
          ends_on: string
          id: number
          note: string | null
          premium_pct: number
          project_id: number | null
          starts_on: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          destination?: string | null
          employee_id: number
          ends_on: string
          id?: number
          note?: string | null
          premium_pct: number
          project_id?: number | null
          starts_on: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          destination?: string | null
          employee_id?: number
          ends_on?: string
          id?: number
          note?: string | null
          premium_pct?: number
          project_id?: number | null
          starts_on?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "work_trips_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_trips_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employee_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_trips_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_trips_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_trips_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_trips_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_events: {
        Row: {
          actor: string | null
          at: string
          comment: string | null
          from_level_id: number | null
          id: number
          outcome: string
          record_id: number
          table_name: string
          to_level_id: number | null
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          at?: string
          comment?: string | null
          from_level_id?: number | null
          id?: number
          outcome: string
          record_id: number
          table_name: string
          to_level_id?: number | null
          workflow_id: string
        }
        Update: {
          actor?: string | null
          at?: string
          comment?: string | null
          from_level_id?: number | null
          id?: number
          outcome?: string
          record_id?: number
          table_name?: string
          to_level_id?: number | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_events_actor_fkey"
            columns: ["actor"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_events_from_level_id_fkey"
            columns: ["from_level_id"]
            isOneToOne: false
            referencedRelation: "workflow_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_events_to_level_id_fkey"
            columns: ["to_level_id"]
            isOneToOne: false
            referencedRelation: "workflow_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_events_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_levels: {
        Row: {
          allow_comments: boolean
          color: string | null
          field_updates: NonNullable<Json>
          id: number
          is_start: boolean
          place: number
          queue: boolean
          title: string
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          allow_comments?: boolean
          color?: string | null
          field_updates?: NonNullable<Json>
          id?: number
          is_start?: boolean
          place: number
          queue?: boolean
          title: string
          workflow_id: string
        }
        Update: {
          allow_comments?: boolean
          color?: string | null
          field_updates?: NonNullable<Json>
          id?: number
          is_start?: boolean
          place?: number
          queue?: boolean
          title?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_levels_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_outcomes: {
        Row: {
          id: number
          kind: string
          level_id: number
          place: number
          target_level_id: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          kind?: string
          level_id: number
          place: number
          target_level_id?: number | null
          title: string
        }
        Update: {
          id?: number
          kind?: string
          level_id?: number
          place?: number
          target_level_id?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_outcomes_level_id_fkey"
            columns: ["level_id"]
            isOneToOne: false
            referencedRelation: "workflow_levels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_outcomes_target_level_id_fkey"
            columns: ["target_level_id"]
            isOneToOne: false
            referencedRelation: "workflow_levels"
            referencedColumns: ["id"]
          },
        ]
      }
      workflows: {
        Row: {
          active: boolean
          id: string
          name: string
          queue: boolean
          start_on: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id: string
          name: string
          queue?: boolean
          start_on: string
          table_name: string
        }
        Update: {
          active?: boolean
          id?: string
          name?: string
          queue?: boolean
          start_on?: string
          table_name?: string
        }
        Relationships: []
      }
    }
    Views: {
      employee_names: {
        Row: {
          archived_at: string | null
          birthday_md: string | null
          clock_group: string | null
          deleted_at: string | null
          departments: string[] | null
          email: string | null
          first_name: string | null
          id: number | null
          last_name: string | null
          status: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          birthday_md?: never
          clock_group?: string | null
          deleted_at?: string | null
          departments?: string[] | null
          email?: string | null
          first_name?: string | null
          id?: number | null
          last_name?: string | null
          status?: string | null
          title?: string | null
        }
        Update: {
          archived_at?: string | null
          birthday_md?: never
          clock_group?: string | null
          deleted_at?: string | null
          departments?: string[] | null
          email?: string | null
          first_name?: string | null
          id?: number | null
          last_name?: string | null
          status?: string | null
          title?: string | null
        }
        Relationships: []
      }
      portal_files: {
        Row: {
          field: string | null
          file_name: string | null
          id: string | null
          mime_type: string | null
          provider: string | null
          provider_path: string | null
          record_id: number | null
          size_bytes: number | null
          table_name: string | null
        }
        ComputedFields: never
        Insert: {
          field?: string | null
          file_name?: string | null
          id?: string | null
          mime_type?: string | null
          provider?: string | null
          provider_path?: string | null
          record_id?: number | null
          size_bytes?: number | null
          table_name?: string | null
        }
        Update: {
          field?: string | null
          file_name?: string | null
          id?: string | null
          mime_type?: string | null
          provider?: string | null
          provider_path?: string | null
          record_id?: number | null
          size_bytes?: number | null
          table_name?: string | null
        }
        Relationships: []
      }
      portal_my_apps: {
        Row: {
          android_url: string | null
          id: number | null
          ios_url: string | null
          project_id: number | null
          purpose: string | null
          title: string | null
          web_url: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "portal_app_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portal_app_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_my_documents: {
        Row: {
          category: string | null
          created_at: string | null
          id: number | null
          notes: string | null
          project_id: number | null
          title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      portal_projects: {
        Row: {
          apartment_or_unit: string | null
          approved_amount: number | null
          id: number | null
          invoiced_amount: number | null
          job_address: Json | null
          job_status: string | null
          maintenance_amount: number | null
          maintenance_expires_on: string | null
          maintenance_includes: string | null
          maintenance_plan: boolean | null
          maintenance_purchase_date: string | null
          maintenance_status: string | null
          maintenance_type: string | null
          maintenance_visits_included: number | null
          maintenance_visits_used: number | null
          paid_amount: number | null
          start_date: string | null
          system_credentials: string | null
          systems: string[] | null
          title: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          apartment_or_unit?: string | null
          approved_amount?: never
          id?: number | null
          invoiced_amount?: never
          job_address?: Json | null
          job_status?: string | null
          maintenance_amount?: number | null
          maintenance_expires_on?: string | null
          maintenance_includes?: string | null
          maintenance_plan?: boolean | null
          maintenance_purchase_date?: string | null
          maintenance_status?: string | null
          maintenance_type?: string | null
          maintenance_visits_included?: number | null
          maintenance_visits_used?: never
          paid_amount?: never
          start_date?: string | null
          system_credentials?: string | null
          systems?: string[] | null
          title?: string | null
          type?: string | null
        }
        Update: {
          apartment_or_unit?: string | null
          approved_amount?: never
          id?: number | null
          invoiced_amount?: never
          job_address?: Json | null
          job_status?: string | null
          maintenance_amount?: number | null
          maintenance_expires_on?: string | null
          maintenance_includes?: string | null
          maintenance_plan?: boolean | null
          maintenance_purchase_date?: string | null
          maintenance_status?: string | null
          maintenance_type?: string | null
          maintenance_visits_included?: number | null
          maintenance_visits_used?: never
          paid_amount?: never
          start_date?: string | null
          system_credentials?: string | null
          systems?: string[] | null
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      portal_transactions: {
        Row: {
          amount: number | null
          date: string | null
          description: string | null
          id: number | null
          portal_number: string | null
          project_id: number | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          date?: string | null
          description?: string | null
          id?: number | null
          portal_number?: string | null
          project_id?: number | null
          type?: string | null
        }
        Update: {
          amount?: number | null
          date?: string | null
          description?: string | null
          id?: number | null
          portal_number?: string | null
          project_id?: number | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_visits: {
        Row: {
          arrival_window: string | null
          billing: string | null
          checked_in_at: string | null
          checked_out_at: string | null
          duration: string | null
          id: number | null
          maintenance_visit: boolean | null
          on_way_at: string | null
          project_id: number | null
          service_type: string | null
          starts_at: string | null
          status: string | null
          technician_first_name: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "visits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "portal_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_levels: {
        Row: {
          last_moved_at: string | null
          location: string | null
          on_hand: number | null
          product_id: number | null
          serials: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_names: {
        Row: {
          archived_at: string | null
          deleted_at: string | null
          id: number | null
          populate_on_reports: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          deleted_at?: string | null
          id?: number | null
          populate_on_reports?: string | null
          title?: string | null
        }
        Update: {
          archived_at?: string | null
          deleted_at?: string | null
          id?: number | null
          populate_on_reports?: string | null
          title?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      backup_tables: {
        Args: Record<PropertyKey, never>
        Returns: {
          pk: string
          table_name: string
        }[]
      }
      close_my_open_visits: {
        Args: { p_except: number; p_reason: string }
        Returns: number
      }
      google_dirty_visits: { Args: { p_limit?: number }; Returns: number[] }
      google_mark_synced: {
        Args: { p_etags?: string[]; p_event_ids?: string[]; p_ids: number[] }
        Returns: undefined
      }
      job_report_has_pending: {
        Args: { p_missing: string; p_report_id: number; p_result: string }
        Returns: boolean
      }
      merge_project: {
        Args: { p_from: number; p_into: number; p_reason: string }
        Returns: number
      }
      merge_records: {
        Args: { p_keep: number; p_merge: number[]; p_table: string }
        Returns: number
      }
      my_employee_on_visit: { Args: { p_id: number }; Returns: number }
      my_permissions: { Args: Record<PropertyKey, never>; Returns: string[] }
      my_workflow_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          entered_at: string
          level_color: string
          level_id: number
          level_title: string
          record_id: number
          table_name: string
          workflow_id: string
        }[]
      }
      orphan_uploads: {
        Args: { p_hours: number }
        Returns: {
          name: string
        }[]
      }
      project_financials: {
        Args: { p_project_ids: number[] }
        Returns: {
          approved_amount: number
          category: string
          cc_fee_amount: number
          commission_amount: number
          commission_percent: number
          discount_amount: number
          invoiced_amount: number
          job_status: string
          open_invoice_dues: string[]
          paid_amount: number
          parts_cost: number
          project_id: number
          sales_tax: number
          tip_amount: number
        }[]
      }
      project_materials_list: {
        Args: { p_project_id?: number; p_statuses?: string[]; p_year?: number }
        Returns: {
          brand: string
          edited: boolean
          id: number
          item_type: string
          job_status: string
          locations: string
          model: string
          msrp: number
          name: string
          notes: string
          on_hand: number
          product: string
          product_id: number
          project: string
          project_id: number
          proposal_item_id: number
          proposal_number: string
          purchased_at: string
          quantity: number
          replaces_id: number
          sell_price: number
          source: string
          status: string
          supplier: string
          unit_cost: number
        }[]
      }
      project_visit_days: {
        Args: { p_project_ids: number[] }
        Returns: {
          project_id: number
          visit_days: number
        }[]
      }
      purchasing_items: {
        Args: { p_statuses: string[]; p_year?: number }
        Returns: {
          brand: string
          cost: number
          id: number
          item_type: string
          job_status: string
          model: string
          msrp: number
          name: string
          project: string
          project_id: number
          quantity: number
          sell_price: number
          supplier: string
          total: number
        }[]
      }
      report_facts_pending: {
        Args: { p_limit?: number }
        Returns: {
          id: number
          project_id: number
        }[]
      }
      restore_delete_missing: {
        Args: { p_ids: number[]; p_table: string }
        Returns: number
      }
      restore_fix_sequence: { Args: { p_table: string }; Returns: undefined }
      restore_rows: { Args: { p_rows: Json; p_table: string }; Returns: number }
      sync_project_materials: {
        Args: { p_project_id?: number }
        Returns: number
      }
      system_left_job_add: {
        Args: {
          p_at: string
          p_employee: number
          p_note: string
          p_user: string
          p_visit: number
        }
        Returns: number
      }
      system_left_job_move: {
        Args: { p_at: string; p_id: number; p_note: string }
        Returns: boolean
      }
      timesheet_period_approved: {
        Args: { p_at: string; p_employee: number }
        Returns: boolean
      }
      unmerge_project: { Args: { p_merge_id: number }; Returns: undefined }
      user_last_sign_in: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          last_sign_in_at: string
        }[]
      }
      visit_recompute: {
        Args: { p_id: number }
        Returns: {
          access_notes: string | null
          address: Json | null
          archived_at: string | null
          arrival_window: string | null
          auto_closed_at: string | null
          auto_closed_reason: string | null
          billing: string | null
          checked_in_at: string | null
          checked_out_at: string | null
          contact_email: string | null
          contact_id: number | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          duration: string | null
          google_etag: string | null
          google_event_id: string | null
          google_synced_at: string | null
          id: number
          instructions: string | null
          kind: string
          locked: boolean
          maintenance_visit: boolean
          on_way_at: string | null
          project_id: number | null
          proposed_from_report_id: number | null
          reality_flags: Json | null
          repeat: string | null
          repeat_count: number | null
          return_task_id: number | null
          series_id: string | null
          service_type: string | null
          starts_at: string | null
          status: string | null
          subject: string | null
          submitted_at: string | null
          technician_id: number | null
          title: string | null
          updated_at: string
          updated_by: string | null
          vehicle_id: number | null
        }
        SetofOptions: {
          from: "*"
          to: "visits"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      visit_step: {
        Args: { p_id: number; p_step: string }
        Returns: {
          access_notes: string | null
          address: Json | null
          archived_at: string | null
          arrival_window: string | null
          auto_closed_at: string | null
          auto_closed_reason: string | null
          billing: string | null
          checked_in_at: string | null
          checked_out_at: string | null
          contact_email: string | null
          contact_id: number | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          duration: string | null
          google_etag: string | null
          google_event_id: string | null
          google_synced_at: string | null
          id: number
          instructions: string | null
          kind: string
          locked: boolean
          maintenance_visit: boolean
          on_way_at: string | null
          project_id: number | null
          proposed_from_report_id: number | null
          reality_flags: Json | null
          repeat: string | null
          repeat_count: number | null
          return_task_id: number | null
          series_id: string | null
          service_type: string | null
          starts_at: string | null
          status: string | null
          subject: string | null
          submitted_at: string | null
          technician_id: number | null
          title: string | null
          updated_at: string
          updated_by: string | null
          vehicle_id: number | null
        }
        SetofOptions: {
          from: "*"
          to: "visits"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      visit_undo_step: {
        Args: { p_id: number }
        Returns: {
          access_notes: string | null
          address: Json | null
          archived_at: string | null
          arrival_window: string | null
          auto_closed_at: string | null
          auto_closed_reason: string | null
          billing: string | null
          checked_in_at: string | null
          checked_out_at: string | null
          contact_email: string | null
          contact_id: number | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          duration: string | null
          google_etag: string | null
          google_event_id: string | null
          google_synced_at: string | null
          id: number
          instructions: string | null
          kind: string
          locked: boolean
          maintenance_visit: boolean
          on_way_at: string | null
          project_id: number | null
          proposed_from_report_id: number | null
          reality_flags: Json | null
          repeat: string | null
          repeat_count: number | null
          return_task_id: number | null
          series_id: string | null
          service_type: string | null
          starts_at: string | null
          status: string | null
          subject: string | null
          submitted_at: string | null
          technician_id: number | null
          title: string | null
          updated_at: string
          updated_by: string | null
          vehicle_id: number | null
        }
        SetofOptions: {
          from: "*"
          to: "visits"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      workflow_board: { Args: { p_table: string }; Returns: Json }
      workflow_move: {
        Args: {
          p_comment?: string
          p_id: number
          p_outcome: number
          p_table: string
          p_target?: number
        }
        Returns: undefined
      }
      workflow_panel: { Args: { p_id: number; p_table: string }; Returns: Json }
      workflow_start: {
        Args: { p_id: number; p_table: string; p_trigger?: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
