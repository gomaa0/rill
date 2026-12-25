
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "channel_subscriptions": {
                  Row: {
                    "channel_id": string,"created_at": string,"family_id": string,"id": string,"notify": string,"profile_id": string | null,"removed_at": string | null,"tracked": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "channel_id": string,"created_at"?: string,"family_id": string,"id"?: string,"notify"?: string,"profile_id"?: string | null,"removed_at"?: string | null,"tracked"?: boolean
                  }
                  Update: {
                    "channel_id"?: string,"created_at"?: string,"family_id"?: string,"id"?: string,"notify"?: string,"profile_id"?: string | null,"removed_at"?: string | null,"tracked"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "channel_subscriptions_channel_id_fkey"
      columns: ["channel_id"]
isOneToOne: false
      referencedRelation: "channels"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "channel_subscriptions_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "families"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "channel_subscriptions_profile_id_family_id_fkey"
      columns: ["profile_id","family_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","family_id"]
    }
                  ]
                },"channels": {
                  Row: {
                    "avatar_url": string | null,"fetched_at": string | null,"handle": string | null,"id": string,"title": string | null,"unavailable_at": string | null,"uploads_playlist_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"fetched_at"?: string | null,"handle"?: string | null,"id": string,"title"?: string | null,"unavailable_at"?: string | null,"uploads_playlist_id"?: string | null
                  }
                  Update: {
                    "avatar_url"?: string | null,"fetched_at"?: string | null,"handle"?: string | null,"id"?: string,"title"?: string | null,"unavailable_at"?: string | null,"uploads_playlist_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"collection_items": {
                  Row: {
                    "added_at": string,"collection_id": string,"video_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "added_at"?: string,"collection_id": string,"video_id": string
                  }
                  Update: {
                    "added_at"?: string,"collection_id"?: string,"video_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "collection_items_collection_id_fkey"
      columns: ["collection_id"]
isOneToOne: false
      referencedRelation: "collections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "collection_items_video_id_fkey"
      columns: ["video_id"]
isOneToOne: false
      referencedRelation: "videos"
      referencedColumns: ["id"]
    }
                  ]
                },"collections": {
                  Row: {
                    "created_at": string,"deleted_at": string | null,"family_id": string,"id": string,"name": string,"profile_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"deleted_at"?: string | null,"family_id": string,"id"?: string,"name": string,"profile_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"deleted_at"?: string | null,"family_id"?: string,"id"?: string,"name"?: string,"profile_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "collections_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "families"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "collections_profile_id_family_id_fkey"
      columns: ["profile_id","family_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","family_id"]
    }
                  ]
                },"families": {
                  Row: {
                    "created_at": string,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"family_invites": {
                  Row: {
                    "accepted_at": string | null,"created_at": string,"email": string,"expires_at": string,"family_id": string,"id": string,"role": string,"token_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"created_at"?: string,"email": string,"expires_at"?: string,"family_id": string,"id"?: string,"role"?: string,"token_hash": string
                  }
                  Update: {
                    "accepted_at"?: string | null,"created_at"?: string,"email"?: string,"expires_at"?: string,"family_id"?: string,"id"?: string,"role"?: string,"token_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "family_invites_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "families"
      referencedColumns: ["id"]
    }
                  ]
                },"notes": {
                  Row: {
                    "at_second": number | null,"body": string,"family_id": string,"id": string,"profile_id": string,"shared": boolean,"updated_at": string,"video_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "at_second"?: number | null,"body": string,"family_id": string,"id"?: string,"profile_id": string,"shared"?: boolean,"updated_at"?: string,"video_id": string
                  }
                  Update: {
                    "at_second"?: number | null,"body"?: string,"family_id"?: string,"id"?: string,"profile_id"?: string,"shared"?: boolean,"updated_at"?: string,"video_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notes_profile_id_family_id_fkey"
      columns: ["profile_id","family_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","family_id"]
    },{
      foreignKeyName: "notes_video_id_fkey"
      columns: ["video_id"]
isOneToOne: false
      referencedRelation: "videos"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"display_name": string,"family_id": string,"id": string,"kind": string,"last_visit_at": string | null,"locale": string,"prefs": NonNullable<Json>,"role": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name": string,"family_id": string,"id"?: string,"kind"?: string,"last_visit_at"?: string | null,"locale"?: string,"prefs"?: NonNullable<Json>,"role"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string,"family_id"?: string,"id"?: string,"kind"?: string,"last_visit_at"?: string | null,"locale"?: string,"prefs"?: NonNullable<Json>,"role"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "families"
      referencedColumns: ["id"]
    }
                  ]
                },"topic_items": {
                  Row: {
                    "channel_id": string | null,"created_at": string,"family_id": string,"id": string,"profile_id": string | null,"topic_id": string,"video_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "channel_id"?: string | null,"created_at"?: string,"family_id": string,"id"?: string,"profile_id"?: string | null,"topic_id": string,"video_id"?: string | null
                  }
                  Update: {
                    "channel_id"?: string | null,"created_at"?: string,"family_id"?: string,"id"?: string,"profile_id"?: string | null,"topic_id"?: string,"video_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "topic_items_channel_id_fkey"
      columns: ["channel_id"]
isOneToOne: false
      referencedRelation: "channels"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "topic_items_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "families"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "topic_items_profile_id_family_id_fkey"
      columns: ["profile_id","family_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","family_id"]
    },{
      foreignKeyName: "topic_items_topic_id_family_id_fkey"
      columns: ["topic_id","family_id"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["id","family_id"]
    },{
      foreignKeyName: "topic_items_video_id_fkey"
      columns: ["video_id"]
isOneToOne: false
      referencedRelation: "videos"
      referencedColumns: ["id"]
    }
                  ]
                },"topics": {
                  Row: {
                    "created_at": string,"deleted_at": string | null,"family_id": string,"id": string,"name": string,"name_ar": string | null,"parent_id": string | null,"position": number,"profile_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"deleted_at"?: string | null,"family_id": string,"id"?: string,"name": string,"name_ar"?: string | null,"parent_id"?: string | null,"position"?: number,"profile_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"deleted_at"?: string | null,"family_id"?: string,"id"?: string,"name"?: string,"name_ar"?: string | null,"parent_id"?: string | null,"position"?: number,"profile_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "topics_family_id_fkey"
      columns: ["family_id"]
isOneToOne: false
      referencedRelation: "families"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "topics_parent_id_family_id_fkey"
      columns: ["parent_id","family_id"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["id","family_id"]
    },{
      foreignKeyName: "topics_profile_id_family_id_fkey"
      columns: ["profile_id","family_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id","family_id"]
    }
                  ]
                },"video_states": {
                  Row: {
                    "dismissed_at": string | null,"favourite_at": string | null,"interested_at": string | null,"profile_id": string,"progress_s": number | null,"video_id": string,"watch_later_at": string | null,"watched_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "dismissed_at"?: string | null,"favourite_at"?: string | null,"interested_at"?: string | null,"profile_id": string,"progress_s"?: number | null,"video_id": string,"watch_later_at"?: string | null,"watched_at"?: string | null
                  }
                  Update: {
                    "dismissed_at"?: string | null,"favourite_at"?: string | null,"interested_at"?: string | null,"profile_id"?: string,"progress_s"?: number | null,"video_id"?: string,"watch_later_at"?: string | null,"watched_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "video_states_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "video_states_video_id_fkey"
      columns: ["video_id"]
isOneToOne: false
      referencedRelation: "videos"
      referencedColumns: ["id"]
    }
                  ]
                },"videos": {
                  Row: {
                    "channel_id": string,"description": string | null,"duration_s": number | null,"embeddable": boolean,"fetched_at": string,"format": string,"format_is_guess": boolean,"id": string,"made_for_kids": boolean | null,"published_at": string,"thumbnail_url": string | null,"title": string,"unavailable_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "channel_id": string,"description"?: string | null,"duration_s"?: number | null,"embeddable"?: boolean,"fetched_at"?: string,"format"?: string,"format_is_guess"?: boolean,"id": string,"made_for_kids"?: boolean | null,"published_at": string,"thumbnail_url"?: string | null,"title": string,"unavailable_at"?: string | null
                  }
                  Update: {
                    "channel_id"?: string,"description"?: string | null,"duration_s"?: number | null,"embeddable"?: boolean,"fetched_at"?: string,"format"?: string,"format_is_guess"?: boolean,"id"?: string,"made_for_kids"?: boolean | null,"published_at"?: string,"thumbnail_url"?: string | null,"title"?: string,"unavailable_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "videos_channel_id_fkey"
      columns: ["channel_id"]
isOneToOne: false
      referencedRelation: "channels"
      referencedColumns: ["id"]
    }
                  ]
                },"watch_events": {
                  Row: {
                    "id": number,"profile_id": string,"seconds": number | null,"source": string,"started_at": string,"video_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"profile_id": string,"seconds"?: number | null,"source": string,"started_at"?: string,"video_id": string
                  }
                  Update: {
                    "id"?: never,"profile_id"?: string,"seconds"?: number | null,"source"?: string,"started_at"?: string,"video_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "watch_events_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "watch_events_video_id_fkey"
      columns: ["video_id"]
isOneToOne: false
      referencedRelation: "videos"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_invite":
{ Args: { "display_name": string,"locale"?: string,"token": string }; Returns: string
                           },
"allow_action":
{ Args: { "p_key": string,"p_max": number }; Returns: boolean
                           },
"claim_channels":
{ Args: { "p_limit": number }; Returns: {
              "channel_id": string,"checked_before": boolean,"uploads_playlist_id": string
            }[]
                           },
"create_family":
{ Args: { "display_name": string,"family_name": string,"locale"?: string }; Returns: string
                           },
"delete_topic":
{ Args: { "topic": string }; Returns: string
                           },
"feed_page":
{ Args: { "p_before"?: string,"p_before_id"?: string,"p_channel"?: string,"p_from"?: string,"p_limit"?: number,"p_profile": string,"p_topic"?: string,"p_unwatched"?: boolean }; Returns: {
              "backlog": boolean,"channel_id": string,"published_at": string,"video_id": string,"watched": boolean
            }[]
                           },
"finish_channels":
{ Args: { "p_failed"?: Json,"p_ok": (string)[] }; Returns: undefined
                           },
"merge_topics":
{ Args: { "source": string,"target": string }; Returns: undefined
                           },
"my_channels":
{ Args: { "p_profile": string }; Returns: {
              "avatar_url": string,"channel_id": string,"failing": boolean,"handle": string,"last_ok_at": string,"newest_at": string,"shared": boolean,"title": string,"unavailable": boolean
            }[]
                           },
"my_profiles":
{ Args: Record<PropertyKey, never>; Returns: {
              "created_at": string,
"display_name": string,
"family_id": string,
"id": string,
"kind": string,
"last_visit_at": string | null,
"locale": string,
"prefs": NonNullable<Json>,
"role": string,
"user_id": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "profiles"
        isOneToOne: false
        isSetofReturn: true
      } },
"restore_topic":
{ Args: { "topic": string }; Returns: undefined
                           },
"set_member_role":
{ Args: { "new_role": string,"target": string }; Returns: undefined
                           },
"stale_videos":
{ Args: { "p_limit": number }; Returns: string[]
                           },
"take_quota":
{ Args: { "p_bucket": string,"p_ceiling": number,"p_units": number }; Returns: boolean
                           },
"unknown_videos":
{ Args: { "p_ids": (string)[] }; Returns: string[]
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
