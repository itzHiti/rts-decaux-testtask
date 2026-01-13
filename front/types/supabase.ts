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
      profiles: {
        Row: {
          id: string
          role: 'user' | 'admin'
          full_name: string | null
          email: string | null
          created_at: string
        }
        Insert: {
          id: string
          role?: 'user' | 'admin'
          full_name?: string | null
          email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          role?: 'user' | 'admin'
          full_name?: string | null
          email?: string | null
          created_at?: string
        }
      }
      tickets: {
        Row: {
          id: string
          title: string
          description: string | null
          status: 'open' | 'in_progress' | 'done'
          priority: 'low' | 'medium' | 'high' | null
          created_by: string
          assigned_to: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          status?: 'open' | 'in_progress' | 'done'
          priority?: 'low' | 'medium' | 'high' | null
          created_by: string
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          status?: 'open' | 'in_progress' | 'done'
          priority?: 'low' | 'medium' | 'high' | null
          created_by?: string
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          ticket_id: string
          author_id: string
          body: string
          created_at: string
        }
        Insert: {
          id?: string
          ticket_id: string
          author_id: string
          body: string
          created_at?: string
        }
        Update: {
          id?: string
          ticket_id?: string
          author_id?: string
          body?: string
          created_at?: string
        }
      }
      ticket_attachments: {
        Row: {
          id: string
          ticket_id: string
          storage_path: string
          uploaded_by: string
          file_name: string
          created_at: string
        }
        Insert: {
          id?: string
          ticket_id: string
          storage_path: string
          uploaded_by: string
          file_name: string
          created_at?: string
        }
        Update: {
          id?: string
          ticket_id?: string
          storage_path?: string
          uploaded_by?: string
          file_name?: string
          created_at?: string
        }
      }
    }
  }
}
