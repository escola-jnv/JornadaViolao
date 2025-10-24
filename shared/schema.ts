import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  email: text("email").notNull().unique(),
  foto_url: text("foto_url"),
  nivel: text("nivel").notNull().default("aluno"), // aluno, lider_caravana, cva_lite, cva_pro, mentor
  caravana_id: uuid("caravana_id"),
  pontuacao_total: integer("pontuacao_total").notNull().default(0),
  supabase_user_id: uuid("supabase_user_id").unique(),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  created_at: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Groups
export const groups = pgTable("groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  tipo: text("tipo").notNull(), // geral, edificacao, duvidas, caravana, privado
  foto_url: text("foto_url"),
  caravana_id: uuid("caravana_id"),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertGroupSchema = createInsertSchema(groups).omit({
  id: true,
  created_at: true,
});

export type InsertGroup = z.infer<typeof insertGroupSchema>;
export type Group = typeof groups.$inferSelect;

// Group Members
export const groupMembers = pgTable("group_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").notNull(),
  group_id: uuid("group_id").notNull(),
  joined_at: timestamp("joined_at").defaultNow(),
});

export const insertGroupMemberSchema = createInsertSchema(groupMembers).omit({
  id: true,
  joined_at: true,
});

export type InsertGroupMember = z.infer<typeof insertGroupMemberSchema>;
export type GroupMember = typeof groupMembers.$inferSelect;

// Messages
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  group_id: uuid("group_id").notNull(),
  user_id: uuid("user_id").notNull(),
  content: text("content"),
  file_url: text("file_url"),
  file_type: text("file_type"),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  created_at: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Content Tracks (Trilhas)
export const contentTracks = pgTable("content_tracks", {
  id: uuid("id").primaryKey().defaultRandom(),
  mentor_id: uuid("mentor_id").notNull(),
  nome: text("nome").notNull(),
  descricao: text("descricao"),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertContentTrackSchema = createInsertSchema(contentTracks).omit({
  id: true,
  created_at: true,
});

export type InsertContentTrack = z.infer<typeof insertContentTrackSchema>;
export type ContentTrack = typeof contentTracks.$inferSelect;

// Track Videos
export const trackVideos = pgTable("track_videos", {
  id: uuid("id").primaryKey().defaultRandom(),
  track_id: uuid("track_id").notNull(),
  titulo: text("titulo").notNull(),
  youtube_url: text("youtube_url").notNull(),
  ordem: integer("ordem").notNull(),
  duracao: integer("duracao"), // em segundos
  created_at: timestamp("created_at").defaultNow(),
});

export const insertTrackVideoSchema = createInsertSchema(trackVideos).omit({
  id: true,
  created_at: true,
});

export type InsertTrackVideo = z.infer<typeof insertTrackVideoSchema>;
export type TrackVideo = typeof trackVideos.$inferSelect;

// Video Recommendations
export const videoRecommendations = pgTable("video_recommendations", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").notNull(),
  track_video_id: uuid("track_video_id").notNull(),
  enviado_em: timestamp("enviado_em").defaultNow(),
  status: text("status").notNull().default("pendente"), // pendente, visto, concluido
});

export const insertVideoRecommendationSchema = createInsertSchema(videoRecommendations).omit({
  id: true,
  enviado_em: true,
});

export type InsertVideoRecommendation = z.infer<typeof insertVideoRecommendationSchema>;
export type VideoRecommendation = typeof videoRecommendations.$inferSelect;

// Video Submissions
export const videoSubmissions = pgTable("video_submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").notNull(),
  youtube_url: text("youtube_url").notNull(),
  titulo: text("titulo"),
  status: text("status").notNull().default("aguardando_feedback"), // aguardando_feedback, revisado
  enviado_em: timestamp("enviado_em").defaultNow(),
});

export const insertVideoSubmissionSchema = createInsertSchema(videoSubmissions).omit({
  id: true,
  enviado_em: true,
});

export type InsertVideoSubmission = z.infer<typeof insertVideoSubmissionSchema>;
export type VideoSubmission = typeof videoSubmissions.$inferSelect;

// Video Feedback
export const videoFeedback = pgTable("video_feedback", {
  id: uuid("id").primaryKey().defaultRandom(),
  submission_id: uuid("submission_id").notNull(),
  mentor_id: uuid("mentor_id").notNull(),
  timestamp_segundos: integer("timestamp_segundos").notNull(),
  comentario: text("comentario").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertVideoFeedbackSchema = createInsertSchema(videoFeedback).omit({
  id: true,
  created_at: true,
});

export type InsertVideoFeedback = z.infer<typeof insertVideoFeedbackSchema>;
export type VideoFeedback = typeof videoFeedback.$inferSelect;

// Daily Checklist
export const dailyChecklist = pgTable("daily_checklist", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").notNull(),
  data: timestamp("data").notNull(),
  treino_acordes: integer("treino_acordes").notNull().default(0), // 0=não feito, 1=feito
  treino_ritmo: integer("treino_ritmo").notNull().default(0),
  repertorio: integer("repertorio").notNull().default(0),
  aula_gravada: integer("aula_gravada").notNull().default(0),
  tocar_igreja: integer("tocar_igreja").notNull().default(0),
  pontos_ganhos: integer("pontos_ganhos").notNull().default(0),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertDailyChecklistSchema = createInsertSchema(dailyChecklist).omit({
  id: true,
  created_at: true,
});

export type InsertDailyChecklist = z.infer<typeof insertDailyChecklistSchema>;
export type DailyChecklist = typeof dailyChecklist.$inferSelect;

// Caravanas
export const caravanas = pgTable("caravanas", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  pontuacao_total: integer("pontuacao_total").notNull().default(0),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertCaravanaSchema = createInsertSchema(caravanas).omit({
  id: true,
  created_at: true,
});

export type InsertCaravana = z.infer<typeof insertCaravanaSchema>;
export type Caravana = typeof caravanas.$inferSelect;

// Video Progress (para rastrear progresso em vídeos de trilhas)
export const videoProgress = pgTable("video_progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").notNull(),
  track_video_id: uuid("track_video_id").notNull(),
  concluido: integer("concluido").notNull().default(0), // 0=não, 1=sim
  concluido_em: timestamp("concluido_em"),
  created_at: timestamp("created_at").defaultNow(),
});

export const insertVideoProgressSchema = createInsertSchema(videoProgress).omit({
  id: true,
  created_at: true,
});

export type InsertVideoProgress = z.infer<typeof insertVideoProgressSchema>;
export type VideoProgress = typeof videoProgress.$inferSelect;
