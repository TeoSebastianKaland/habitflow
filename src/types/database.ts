export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      habits: {
        Row: {
          id: string
          user_id: string
          parent_habit_id: string | null
          routine_type: "morning" | "night" | null
          position: number
          title: string
          description: string | null
          color: string | null
          icon: string | null
          frequency: "daily" | "weekly"
          schedule_days: number[] | null
          reminder_time: string | null
          archived: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          parent_habit_id?: string | null
          routine_type?: "morning" | "night" | null
          position?: number
          title: string
          description?: string | null
          color?: string | null
          icon?: string | null
          frequency?: "daily" | "weekly"
          schedule_days?: number[] | null
          reminder_time?: string | null
          archived?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          parent_habit_id?: string | null
          routine_type?: "morning" | "night" | null
          position?: number
          title?: string
          description?: string | null
          color?: string | null
          icon?: string | null
          frequency?: "daily" | "weekly"
          schedule_days?: number[] | null
          reminder_time?: string | null
          archived?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "habits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "habits_parent_habit_id_fkey"
            columns: ["parent_habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_completions: {
        Row: {
          id: string
          habit_id: string
          completed_on: string
          completed_at: string
          created_at: string
        }
        Insert: {
          id?: string
          habit_id: string
          completed_on: string
          completed_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          habit_id?: string
          completed_on?: string
          completed_at?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_completions_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      progression_state: {
        Row: {
          user_id: string
          last_seen_level: number
          equipped_cosmetic: string | null
          updated_at: string
        }
        Insert: {
          user_id: string
          last_seen_level?: number
          equipped_cosmetic?: string | null
          updated_at?: string
        }
        Update: {
          user_id?: string
          last_seen_level?: number
          equipped_cosmetic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "progression_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_claims: {
        Row: {
          id: string
          user_id: string
          level: number
          claimed_at: string
        }
        Insert: {
          id?: string
          user_id: string
          level: number
          claimed_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          level?: number
          claimed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      habit_frequency: "daily" | "weekly"
      routine_type: "morning" | "night"
    }
    CompositeTypes: Record<string, never>
  }
}
