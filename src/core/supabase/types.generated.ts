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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          description: string | null
          icon_url: string | null
          id: string
          key: string
          title: string
        }
        Insert: {
          description?: string | null
          icon_url?: string | null
          id?: string
          key: string
          title: string
        }
        Update: {
          description?: string | null
          icon_url?: string | null
          id?: string
          key?: string
          title?: string
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string | null
          id: number
          metadata: Json | null
          target_id: string | null
          target_table: string | null
        }
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string | null
          id?: number
          metadata?: Json | null
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string | null
          id?: number
          metadata?: Json | null
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string | null
          note: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          note?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          archived_at: string | null
          avatar_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          invite_code: string | null
          is_public: boolean
          max_members: number
          name: string
        }
        Insert: {
          archived_at?: string | null
          avatar_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          invite_code?: string | null
          is_public?: boolean
          max_members?: number
          name: string
        }
        Update: {
          archived_at?: string | null
          avatar_url?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          invite_code?: string | null
          is_public?: boolean
          max_members?: number
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "groups_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      match_requests: {
        Row: {
          created_at: string
          expires_at: string
          group_id: string
          id: string
          loser_id: string
          loser_score: number
          match_id: string | null
          note: string | null
          opponent_id: string
          requester_id: string
          responded_at: string | null
          responded_by: string | null
          status: string
          winner_id: string
          winner_score: number
        }
        Insert: {
          created_at?: string
          expires_at?: string
          group_id: string
          id?: string
          loser_id: string
          loser_score: number
          match_id?: string | null
          note?: string | null
          opponent_id: string
          requester_id: string
          responded_at?: string | null
          responded_by?: string | null
          status?: string
          winner_id: string
          winner_score: number
        }
        Update: {
          created_at?: string
          expires_at?: string
          group_id?: string
          id?: string
          loser_id?: string
          loser_score?: number
          match_id?: string | null
          note?: string | null
          opponent_id?: string
          requester_id?: string
          responded_at?: string | null
          responded_by?: string | null
          status?: string
          winner_id?: string
          winner_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "match_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_requests_loser_id_fkey"
            columns: ["loser_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_requests_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_requests_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches_with_names"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_requests_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_requests_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_requests_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          created_at: string
          group_id: string | null
          id: string
          loser_id: string
          loser_score: number
          match_request_id: string | null
          season_id: string | null
          status: string | null
          winner_id: string
          winner_score: number
        }
        Insert: {
          created_at?: string
          group_id?: string | null
          id?: string
          loser_id: string
          loser_score: number
          match_request_id?: string | null
          season_id?: string | null
          status?: string | null
          winner_id: string
          winner_score: number
        }
        Update: {
          created_at?: string
          group_id?: string | null
          id?: string
          loser_id?: string
          loser_score?: number
          match_request_id?: string | null
          season_id?: string | null
          status?: string | null
          winner_id?: string
          winner_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "matches_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_loser_fkey"
            columns: ["loser_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_match_request_id_fkey"
            columns: ["match_request_id"]
            isOneToOne: false
            referencedRelation: "match_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_winner_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          created_at: string
          ends_at: string | null
          group_id: string
          id: string
          name: string
          starts_at: string | null
          status: string
          winner_id: string | null
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          group_id: string
          id?: string
          name: string
          starts_at?: string | null
          status?: string
          winner_id?: string | null
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          group_id?: string
          id?: string
          name?: string
          starts_at?: string | null
          status?: string
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seasons_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seasons_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          awarded_at: string
          group_id: string | null
          id: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          awarded_at?: string
          group_id?: string | null
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          awarded_at?: string
          group_id?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_notifications: {
        Row: {
          created_at: string | null
          data: Json | null
          group_id: string | null
          id: number
          is_read: boolean | null
          match_request_id: string | null
          message: string
          notification_id: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          data?: Json | null
          group_id?: string | null
          id?: number
          is_read?: boolean | null
          match_request_id?: string | null
          message: string
          notification_id: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          data?: Json | null
          group_id?: string | null
          id?: number
          is_read?: boolean | null
          match_request_id?: string | null
          message?: string
          notification_id?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_notifications_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_notifications_match_request_id_fkey"
            columns: ["match_request_id"]
            isOneToOne: false
            referencedRelation: "match_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      user_tokens: {
        Row: {
          created_at: string | null
          device_type: string | null
          id: string
          last_active: string | null
          token: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          device_type?: string | null
          id?: string
          last_active?: string | null
          token: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_type?: string | null
          id?: string
          last_active?: string | null
          token?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          age: number | null
          created_at: string
          email: string
          id: string
          name: string
          phone_number: string | null
          profile_image: string | null
        }
        Insert: {
          age?: number | null
          created_at?: string
          email: string
          id: string
          name: string
          phone_number?: string | null
          profile_image?: string | null
        }
        Update: {
          age?: number | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone_number?: string | null
          profile_image?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      matches_with_names: {
        Row: {
          created_at: string | null
          id: string | null
          loser_id: string | null
          loser_name: string | null
          loser_score: number | null
          winner_id: string | null
          winner_name: string | null
          winner_score: number | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_loser_fkey"
            columns: ["loser_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_winner_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_activity_heatmap: {
        Args: never
        Returns: {
          hour: number
          match_count: number
          weekday: number
        }[]
      }
      admin_delete_group: { Args: { p_group_id: string }; Returns: undefined }
      admin_delete_match: { Args: { p_match_id: string }; Returns: undefined }
      admin_group_size_distribution: {
        Args: never
        Returns: {
          bucket: string
          count: number
        }[]
      }
      admin_match_request_funnel: {
        Args: never
        Returns: {
          count: number
          status: string
        }[]
      }
      admin_match_status_breakdown: {
        Args: never
        Returns: {
          count: number
          status: string
        }[]
      }
      admin_matches_timeseries: {
        Args: { p_days?: number }
        Returns: {
          completed_count: number
          day: string
          disputed_count: number
          void_count: number
        }[]
      }
      admin_notification_stats_by_type: {
        Args: never
        Returns: {
          read_count: number
          read_rate_pct: number
          sent_count: number
          type: string
        }[]
      }
      admin_notification_timeseries: {
        Args: { p_days?: number }
        Returns: {
          day: string
          read_count: number
          sent_count: number
        }[]
      }
      admin_reassign_group_owner: {
        Args: { p_group_id: string; p_new_owner_user_id: string }
        Returns: undefined
      }
      admin_stats_overview: { Args: never; Returns: Json }
      admin_top_groups: {
        Args: { p_limit?: number }
        Returns: {
          group_id: string
          group_name: string
          match_count: number
        }[]
      }
      admin_top_players: {
        Args: { p_limit?: number }
        Returns: {
          losses: number
          total_matches: number
          user_id: string
          user_name: string
          wins: number
        }[]
      }
      admin_user_growth_timeseries: {
        Args: { p_days?: number }
        Returns: {
          cumulative_users: number
          day: string
          new_users: number
        }[]
      }
      approve_match_request: {
        Args: { p_request_id: string }
        Returns: {
          group_id: string
          match_id: string
        }[]
      }
      create_group: {
        Args: {
          p_description: string
          p_is_public: boolean
          p_max_members: number
          p_name: string
        }
        Returns: {
          archived_at: string | null
          avatar_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          invite_code: string | null
          is_public: boolean
          max_members: number
          name: string
        }
        SetofOptions: {
          from: "*"
          to: "groups"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      generate_invite_code: { Args: never; Returns: string }
      is_admin: { Args: { uid?: string }; Returns: boolean }
      is_group_admin: {
        Args: { p_group_id: string; p_user_id?: string }
        Returns: boolean
      }
      is_group_member: {
        Args: { p_group_id: string; p_user_id?: string }
        Returns: boolean
      }
      join_group_by_invite_code: {
        Args: { p_invite_code: string }
        Returns: {
          archived_at: string | null
          avatar_url: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          invite_code: string | null
          is_public: boolean
          max_members: number
          name: string
        }
        SetofOptions: {
          from: "*"
          to: "groups"
          isOneToOne: true
          isSetofReturn: false
        }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
