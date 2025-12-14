export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      stakes: {
        Row: {
          id: string;
          name: string;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      wards: {
        Row: {
          id: string;
          name: string;
          stake_id: string;
          contact_cadence_days: number;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          stake_id: string;
          contact_cadence_days?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          stake_id?: string;
          contact_cadence_days?: number;
          created_at?: string;
        };
      };
      user_profiles: {
        Row: {
          id: string;
          full_name: string;
          role: "stake_leader" | "ward_leader" | "viewer";
          stake_id: string | null;
          ward_id: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id: string;
          full_name: string;
          role: "stake_leader" | "ward_leader" | "viewer";
          stake_id?: string | null;
          ward_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          role?: "stake_leader" | "ward_leader" | "viewer";
          stake_id?: string | null;
          ward_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      members: {
        Row: {
          id: string;
          first_name: string;
          last_name: string;
          phone: string | null;
          email: string | null;
          address_line1: string | null;
          address_line2: string | null;
          city: string | null;
          state: string | null;
          postal_code: string | null;
          country: string | null;
          latitude: number | null;
          longitude: number | null;
          ward_id: string;
          stake_id: string;
          age_group: "18-24" | "25-36";
          status:
            | "active"
            | "less_active"
            | "needs_visit"
            | "visit_scheduled"
            | "moved"
            | "do_not_contact";
          last_contact_at: string | null;
          next_contact_due_at: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          first_name: string;
          last_name: string;
          phone?: string | null;
          email?: string | null;
          address_line1?: string | null;
          address_line2?: string | null;
          city?: string | null;
          state?: string | null;
          postal_code?: string | null;
          country?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          ward_id: string;
          stake_id: string;
          age_group: "18-24" | "25-36";
          status?:
            | "active"
            | "less_active"
            | "needs_visit"
            | "visit_scheduled"
            | "moved"
            | "do_not_contact";
          last_contact_at?: string | null;
          next_contact_due_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["members"]["Row"]>;
      };
      visits: {
        Row: {
          id: string;
          member_id: string;
          scheduled_for: string | null;
          completed_at: string | null;
          assigned_to: string | null;
          visit_type: string | null;
          outcome: "successful" | "no_answer" | "rescheduled" | "cancelled" | null;
          notes: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          member_id: string;
          scheduled_for?: string | null;
          completed_at?: string | null;
          assigned_to?: string | null;
          visit_type?: string | null;
          outcome?: "successful" | "no_answer" | "rescheduled" | "cancelled" | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["visits"]["Row"]>;
      };
      interactions: {
        Row: {
          id: string;
          member_id: string;
          actor_id: string | null;
          interaction_type: "visit" | "call" | "text" | "message" | "note";
          summary: string | null;
          occurred_at: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          member_id: string;
          actor_id?: string | null;
          interaction_type: "visit" | "call" | "text" | "message" | "note";
          summary?: string | null;
          occurred_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["interactions"]["Row"]>;
      };
      audit_log: {
        Row: {
          id: string;
          actor_id: string | null;
          entity_type: string;
          entity_id: string;
          action: "create" | "update" | "delete" | "read";
          changed_fields: Json | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          entity_type: string;
          entity_id: string;
          action: "create" | "update" | "delete" | "read";
          changed_fields?: Json | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["audit_log"]["Row"]>;
      };
      leader_notifications: {
        Row: {
          id: string;
          member_id: string;
          stake_id: string;
          ward_id: string;
          notification_type: "status_change" | "visit_due";
          payload: Json | null;
          created_at: string | null;
          read_at: string | null;
        };
        Insert: {
          id?: string;
          member_id: string;
          stake_id: string;
          ward_id: string;
          notification_type: "status_change" | "visit_due";
          payload?: Json | null;
          created_at?: string;
          read_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["leader_notifications"]["Row"]>;
      };
    };
    Views: {
      member_last_contact: {
        Row: {
          member_id: string | null;
          last_contact_at: string | null;
        };
      };
      v_ward_engagement: {
        Row: {
          ward_id: string | null;
          ward_name: string | null;
          member_count: number | null;
          contacted_30d: number | null;
          engagement_score_pct: number | null;
        };
      };
      v_members_needing_contact: {
        Row: Database["public"]["Tables"]["members"]["Row"];
      };
      v_visit_completion_rate: {
        Row: {
          completed_this_month: number | null;
          scheduled_this_month: number | null;
          completion_rate_pct: number | null;
        };
      };
      v_move_in_out: {
        Row: {
          month: string | null;
          moved_count: number | null;
          active_count: number | null;
        };
      };
    };
  };
}

export type Tables = Database["public"]["Tables"];
export type Views = Database["public"]["Views"];

export type MemberRow = Tables["members"]["Row"];
export type VisitRow = Tables["visits"]["Row"];
export type InteractionRow = Tables["interactions"]["Row"];
export type UserProfileRow = Tables["user_profiles"]["Row"];

