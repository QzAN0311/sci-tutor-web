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
      profiles: {
        Row: {
          id: string;
          full_name: string;
          role: "student" | "tutor";
          grade_level: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          role?: "student" | "tutor";
          grade_level?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          role?: "student" | "tutor";
          grade_level?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      subjects: {
        Row: {
          id: number;
          slug: string;
          title: string;
          description: string | null;
        };
        Insert: {
          id?: number;
          slug: string;
          title: string;
          description?: string | null;
        };
        Update: {
          id?: number;
          slug?: string;
          title?: string;
          description?: string | null;
        };
        Relationships: [];
      };
      tracks: {
        Row: {
          id: number;
          subject_id: number;
          slug: string;
          title: string;
          order_index: number;
        };
        Insert: {
          id?: number;
          subject_id: number;
          slug: string;
          title: string;
          order_index?: number;
        };
        Update: {
          id?: number;
          subject_id?: number;
          slug?: string;
          title?: string;
          order_index?: number;
        };
        Relationships: [
          {
            foreignKeyName: "tracks_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          id: string;
          track_id: number;
          slug: string;
          title: string;
          grade_level: string;
          order_index: number;
          mdx_slug: string;
          sheet_pdf_path: string | null;
          simulation_key: string | null;
          is_free_preview: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          track_id: number;
          slug: string;
          title: string;
          grade_level: string;
          order_index?: number;
          mdx_slug: string;
          sheet_pdf_path?: string | null;
          simulation_key?: string | null;
          is_free_preview?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          track_id?: number;
          slug?: string;
          title?: string;
          grade_level?: string;
          order_index?: number;
          mdx_slug?: string;
          sheet_pdf_path?: string | null;
          simulation_key?: string | null;
          is_free_preview?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_track_id_fkey";
            columns: ["track_id"];
            isOneToOne: false;
            referencedRelation: "tracks";
            referencedColumns: ["id"];
          },
        ];
      };
      tags: {
        Row: {
          id: number;
          slug: string;
          label: string;
          category: "grade" | "exam" | "media";
        };
        Insert: {
          id?: number;
          slug: string;
          label: string;
          category: "grade" | "exam" | "media";
        };
        Update: {
          id?: number;
          slug?: string;
          label?: string;
          category?: "grade" | "exam" | "media";
        };
        Relationships: [];
      };
      lesson_tags: {
        Row: {
          lesson_id: string;
          tag_id: number;
        };
        Insert: {
          lesson_id: string;
          tag_id: number;
        };
        Update: {
          lesson_id?: string;
          tag_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_tags_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: {
          id: string;
          lesson_id: string;
          question_mdx: string;
          options: Json;
          correct_option: string;
          solution_mdx: string;
          difficulty: "basic" | "intermediate" | "a-level" | null;
          source_exam: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          question_mdx: string;
          options: Json;
          correct_option: string;
          solution_mdx: string;
          difficulty?: "basic" | "intermediate" | "a-level" | null;
          source_exam?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          question_mdx?: string;
          options?: Json;
          correct_option?: string;
          solution_mdx?: string;
          difficulty?: "basic" | "intermediate" | "a-level" | null;
          source_exam?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "questions_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      enrollments: {
        Row: {
          id: string;
          user_id: string;
          subject_id: number;
          expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject_id: number;
          expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          subject_id?: number;
          expires_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_attempts: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          score: number;
          total_questions: number;
          answers_snapshot: Json | null;
          completed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          score: number;
          total_questions: number;
          answers_snapshot?: Json | null;
          completed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          score?: number;
          total_questions?: number;
          answers_snapshot?: Json | null;
          completed_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quiz_attempts_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_tutor: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      has_active_enrollment: {
        Args: { target_subject_id: number };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
