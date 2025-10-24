import type { Express } from "express";
import { createServer, type Server } from "http";
import { supabaseAdmin } from "./supabase";
import { getUncachableGoogleCalendarClient } from "./google-calendar";
import { authenticateUser, requireRole, type AuthRequest } from "./middleware/auth";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Public routes (no authentication required)
  
  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Protected routes (require authentication)
  // Note: Frontend uses Supabase client directly for most operations
  // These routes are for admin/mentor operations that require elevated privileges

  // Content Tracks (Trilhas) - Mentor only can create
  app.post("/api/tracks", authenticateUser, requireRole('mentor'), async (req: AuthRequest, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from('content_tracks')
        .insert({
          ...req.body,
          mentor_id: req.user!.id
        })
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Track Videos - Mentor only can create
  app.post("/api/track-videos", authenticateUser, requireRole('mentor'), async (req: AuthRequest, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from('track_videos')
        .insert(req.body)
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Video Feedback - Mentor only
  app.post("/api/video-feedback", authenticateUser, requireRole('mentor'), async (req: AuthRequest, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from('video_feedback')
        .insert({
          ...req.body,
          mentor_id: req.user!.id
        })
        .select()
        .single();

      if (error) throw error;

      // Update submission status to 'revisado'
      await supabaseAdmin
        .from('video_submissions')
        .update({ status: 'revisado' })
        .eq('id', req.body.submission_id);

      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Video Recommendations - Mentor only
  app.post("/api/video-recommendations", authenticateUser, requireRole('mentor'), async (req: AuthRequest, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from('video_recommendations')
        .insert(req.body)
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Groups - Mentor only can create (excluding default groups)
  app.post("/api/groups", authenticateUser, requireRole('mentor', 'lider_caravana'), async (req: AuthRequest, res) => {
    try {
      // Lider de caravana can only create caravana groups
      if (req.user!.nivel === 'lider_caravana' && req.body.tipo !== 'caravana') {
        return res.status(403).json({ error: 'Líderes de caravana só podem criar grupos de caravana' });
      }

      const { data, error } = await supabaseAdmin
        .from('groups')
        .insert(req.body)
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Add user to group - Mentor only (users join groups via Supabase client with RLS)
  app.post("/api/group-members", authenticateUser, requireRole('mentor'), async (req: AuthRequest, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from('group_members')
        .insert(req.body)
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Google Calendar Integration - Mentor only
  app.get("/api/calendar/events", authenticateUser, requireRole('mentor'), async (req: AuthRequest, res) => {
    try {
      const calendar = await getUncachableGoogleCalendarClient();
      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: new Date().toISOString(),
        maxResults: 10,
        singleEvents: true,
        orderBy: 'startTime',
      });

      res.json(response.data.items);
    } catch (error: any) {
      console.error('Google Calendar error:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch calendar events' });
    }
  });

  app.post("/api/calendar/events", authenticateUser, requireRole('mentor'), async (req: AuthRequest, res) => {
    try {
      const calendar = await getUncachableGoogleCalendarClient();
      const event = {
        summary: req.body.summary,
        description: req.body.description,
        start: {
          dateTime: req.body.startDateTime,
          timeZone: 'America/Sao_Paulo',
        },
        end: {
          dateTime: req.body.endDateTime,
          timeZone: 'America/Sao_Paulo',
        },
      };

      const response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
      });

      res.json(response.data);
    } catch (error: any) {
      console.error('Google Calendar error:', error);
      res.status(500).json({ error: error.message || 'Failed to create calendar event' });
    }
  });

  return httpServer;
}
