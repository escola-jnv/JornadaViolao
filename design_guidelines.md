# JornadaApp Design Guidelines

## Design Approach
**Reference-Based: WhatsApp-inspired messaging interface**

The application must closely mimic WhatsApp's proven chat interface patterns, adapted for an educational guitar school platform. This familiar design reduces learning curve and provides immediate usability.

## Core Layout Structure

### Three-Column Layout
1. **Left Sidebar (280-320px fixed)**
   - Top section: User profile (photo, name, status)
   - Search bar
   - Chat list with last message preview
   - Group categories: Bate-Papo Geral, Edificação, Dúvidas, Caravanas
   - Each chat item shows: avatar, name, last message snippet, timestamp, unread badge

2. **Center Panel (flexible, min 500px)**
   - Chat header: contact/group info, avatar, status indicators
   - Message area with WhatsApp-style bubbles
   - Input area: text field, emoji picker, attachment icon, send button

3. **Right Panel (300-360px, contextual)**
   - Video player for trilhas/correções
   - Timeline feedback viewer
   - Group/user info when selected

## Typography
- **Font Stack**: 'Inter', 'Segoe UI', system-ui, -apple-system
- **Sizes**:
  - Chat names: text-base (16px), font-semibold
  - Messages: text-sm (14px), font-normal
  - Timestamps: text-xs (12px), opacity-70
  - Headers: text-lg (18px), font-semibold
  - Video titles: text-base, font-medium

## Spacing System
**Tailwind Units**: 2, 3, 4, 6, 8, 12, 16
- Message bubbles: p-3, rounded-lg
- Sidebar items: p-4, gap-3
- Input area: p-4
- Section spacing: space-y-4 to space-y-6
- Container padding: px-4 to px-6

## Component Library

### Chat Bubbles
- Sent messages: right-aligned, rounded corners (sharp on bottom-right)
- Received messages: left-aligned, rounded corners (sharp on bottom-left)
- Avatar placement: left side for received messages
- Tail indicators (subtle)
- Message metadata: timestamp, read receipts
- File attachments: preview cards with download action
- Link previews: thumbnail + title + description

### Sidebar Components
- **Chat List Item**: 
  - Avatar (48px circle)
  - Two-line layout: name + last message
  - Right-aligned: timestamp, unread count badge
  - Hover state: subtle background highlight
  - Active state: distinct background
  
- **Group Categories**: 
  - Collapsible sections
  - Icons for each group type
  - Badge count for unread messages

### Video Player Interface
- Embedded React Player with custom controls
- Timeline overlay for feedback markers
- Click-to-jump timestamp functionality
- Progress tracking bar
- Comment bubbles on timeline showing mentor feedback

### Input Area
- Text field with emoji picker integration
- Attachment icon (opens file selector)
- Voice recording button (phase 2)
- Send button (disabled when empty)
- File preview before sending
- Character counter for long messages

### Checklist UI
- Toggle switches for daily activities
- Visual completion indicators
- Points earned display
- Weekly history grid view
- Streak indicators

### Rankings/Leaderboard
- Card-based layout for top users
- Avatar + name + points display
- Position badges (1st, 2nd, 3rd with special styling)
- User's current position highlighted
- Caravana-specific rankings in tabs

### Admin Panel (Mentor)
- Multi-step forms for creating trilhas
- Drag-and-drop video ordering
- Student selection interface for recommendations
- Feedback timeline editor
- Timestamp capture from video player

## Dark Theme Palette
**Reference colors without specifying exact values**:
- Deep dark backgrounds (multiple shades for depth)
- Message bubbles: distinct contrast between sent/received
- Accent for active states and CTAs
- Muted text for secondary information
- Borders and dividers: subtle, low opacity
- Success/warning/error states clearly distinguishable
- Unread badge: high contrast alert color

## Interactive Patterns
- Smooth transitions between chat selections (150-200ms)
- Message send animation (slide up + fade)
- Real-time message appearance (gentle fade-in)
- Typing indicators (animated dots)
- Scroll-to-bottom button when viewing history
- Pull-to-refresh gesture on chat list
- Long-press for message actions menu
- Notification badges pulse on new messages

## Accessibility
- Focus indicators on all interactive elements
- Keyboard navigation through chat list
- Screen reader labels for icons
- Sufficient contrast ratios in dark theme
- Alt text for uploaded images
- ARIA labels for dynamic content updates

## Responsive Behavior
- **Desktop (>1024px)**: Full three-column layout
- **Tablet (768-1023px)**: Toggle between sidebar and chat view
- **Mobile (<768px)**: Single column, slide navigation between views

## Images
No hero images needed. This is a functional application focused on chat and video learning interfaces. All visuals are user-generated (avatars, video thumbnails) or UI icons.

**Icons**: Use Heroicons for consistent chat-style iconography (paper-airplane for send, paperclip for attach, emoji-happy for emoji picker, video-camera for video sections)

## Animation Guidelines
Minimal, purposeful animations only:
- Message send/receive transitions
- Typing indicators
- Notification badges
- Modal/overlay appearances
Use sparingly to maintain WhatsApp-like snappiness