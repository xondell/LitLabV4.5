export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      books: {
        Row: {
          author: string
          cover_url: string | null
          created_at: string
          created_by: string | null
          desc_en: string | null
          desc_fr: string | null
          desc_ro: string | null
          desc_ru: string | null
          id: string
          is_public: boolean
          original_language: string | null
          plot_summary: string | null
          published_year: number | null
          qr_code_id: string | null
          title: string
        }
        Insert: {
          author: string
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          desc_en?: string | null
          desc_fr?: string | null
          desc_ro?: string | null
          desc_ru?: string | null
          id?: string
          is_public?: boolean
          original_language?: string | null
          plot_summary?: string | null
          published_year?: number | null
          qr_code_id?: string | null
          title: string
        }
        Update: {
          author?: string
          cover_url?: string | null
          created_at?: string
          created_by?: string | null
          desc_en?: string | null
          desc_fr?: string | null
          desc_ro?: string | null
          desc_ru?: string | null
          id?: string
          is_public?: boolean
          original_language?: string | null
          plot_summary?: string | null
          published_year?: number | null
          qr_code_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "books_created_by_fkey"
            columns: ["created_by"]
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      characters: {
        Row: {
          avatar_url: string | null
          book_id: string | null
          description: string | null
          id: string
          name: string
          role: string | null
        }
        Insert: {
          avatar_url?: string | null
          book_id?: string | null
          description?: string | null
          id?: string
          name: string
          role?: string | null
        }
        Update: {
          avatar_url?: string | null
          book_id?: string | null
          description?: string | null
          id?: string
          name?: string
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "characters_book_id_fkey"
            columns: ["book_id"]
            referencedRelation: "books"
            referencedColumns: ["id"]
          }
        ]
      }
      media: {
        Row: {
          author: string | null
          book_id: string | null
          duration: string | null
          id: string
          title: string
          type: string
          url: string
        }
        Insert: {
          author?: string | null
          book_id?: string | null
          duration?: string | null
          id?: string
          title: string
          type: string
          url: string
        }
        Update: {
          author?: string | null
          book_id?: string | null
          duration?: string | null
          id?: string
          title?: string
          type?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_book_id_fkey"
            columns: ["book_id"]
            referencedRelation: "books"
            referencedColumns: ["id"]
          }
        ]
      }
      interactive_quests: {
        Row: {
          book_id: string
          created_at: string
          questions: Json
          subtitle: Json
          title: Json
        }
        Insert: {
          book_id: string
          created_at?: string
          questions: Json
          subtitle: Json
          title: Json
        }
        Update: {
          book_id?: string
          created_at?: string
          questions?: Json
          subtitle?: Json
          title?: Json
        }
        Relationships: [
          {
            foreignKeyName: "interactive_quests_book_id_fkey"
            columns: ["book_id"]
            referencedRelation: "books"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          role: string
          stripe_customer_id: string | null
          subscribed: boolean
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          role?: string
          stripe_customer_id?: string | null
          subscribed?: boolean
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          role?: string
          stripe_customer_id?: string | null
          subscribed?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      stripe_events: {
        Row: {
          customer_id: string | null
          data: Json | null
          event_id: string
          id: string
          processed_at: string
          type: string
        }
        Insert: {
          customer_id?: string | null
          data?: Json | null
          event_id: string
          id?: string
          processed_at?: string
          type: string
        }
        Update: {
          customer_id?: string | null
          data?: Json | null
          event_id?: string
          id?: string
          processed_at?: string
          type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
