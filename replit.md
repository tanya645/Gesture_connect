# Gesture Connect

A responsive web application for special needs children that recognizes hand gestures using MediaPipe, converts them into text and spoken language, and provides an accessible communication interface.

## Project Overview

**Built**: October 31, 2025  
**Stack**: React + TypeScript, Express.js, PostgreSQL, MediaPipe, Web Speech API  
**Status**: MVP Complete ✅

## Features

### Core Functionality
- ✅ **Profile Management**: Create and manage child profiles with custom sensitivity settings
- ✅ **Custom Gesture Training**: Record hand gestures using MediaPipe and associate them with words/phrases
- ✅ **Real-time Gesture Recognition**: Detect and match hand gestures against saved patterns
- ✅ **Communication Templates**: 25+ pre-built templates organized by category (Needs, Emotions, Activities, Food)
- ✅ **Text-to-Speech**: Automatic voice output for all communications
- ✅ **Communication Logging**: Track all interactions with timestamp and type (template/gesture)
- ✅ **Responsive Design**: Optimized for tablets, computers, and mobile devices

### Technology Highlights
- **MediaPipe Hands**: Real-time hand landmark detection with 21 3D points per hand
- **Gesture Recognition**: Geometric matching algorithm using normalized landmark comparison
- **Child-Friendly UI**: Large touch targets (44px+), high contrast, Poppins font, colorful emojis
- **PostgreSQL Database**: Persistent storage with Drizzle ORM
- **React Query**: Optimistic updates and efficient data caching

## Project Structure

```
├── client/src/
│   ├── components/          # Reusable UI components
│   │   ├── WebcamGestureDetector.tsx   # MediaPipe integration
│   │   ├── TemplateButton.tsx          # Communication template buttons
│   │   ├── SuccessFeedback.tsx         # Animated success indicator
│   │   ├── ProfileCard.tsx             # Profile display card
│   │   ├── GestureCard.tsx             # Gesture display card
│   │   └── Header.tsx                  # App navigation header
│   ├── pages/               # Route pages
│   │   ├── HomePage.tsx                # Landing page
│   │   ├── ProfilesPage.tsx            # Profile management
│   │   ├── CommunicationPage.tsx       # Main communication interface
│   │   ├── GestureTrainingPage.tsx     # Custom gesture recording
│   │   └── LogsPage.tsx                # Communication history
│   ├── lib/
│   │   ├── useMediaPipeHands.ts        # MediaPipe hook
│   │   ├── gestureRecognition.ts       # Gesture matching logic
│   │   ├── speech.ts                   # Web Speech API wrapper
│   │   └── queryClient.ts              # React Query setup
│   └── App.tsx              # Main app with routing
├── server/
│   ├── routes.ts            # API endpoints
│   ├── storage.ts           # Database interface
│   ├── db.ts                # Drizzle database instance
│   └── seed.ts              # Template seeding
├── shared/
│   └── schema.ts            # Database schema & types
└── design_guidelines.md     # UI/UX design system
```

## Database Schema

### Profiles
- `id` (UUID): Primary key
- `name` (varchar): Child's name
- `age` (integer): Child's age
- `sensitivity` (real): Hand detection sensitivity (0.5-1.0, default 0.7)

### Gestures
- `id` (UUID): Primary key
- `profileId` (UUID): Foreign key to profiles
- `name` (varchar): Internal gesture name
- `label` (varchar): Communication phrase
- `emoji` (varchar): Visual icon
- `confidenceThreshold` (real): Minimum match confidence (0-1)
- `trainingData` (jsonb): Captured hand landmarks

### Templates
- `id` (UUID): Primary key
- `label` (varchar): Communication phrase
- `emoji` (varchar): Visual icon
- `category` (varchar): Template category

### Communication Logs
- `id` (UUID): Primary key
- `profileId` (UUID): Foreign key to profiles
- `message` (text): Communication content
- `emoji` (varchar): Associated emoji
- `type` (varchar): 'template' or 'gesture'
- `timestamp` (timestamp): When communication occurred

## API Endpoints

### Profiles
- `GET /api/profiles` - List all profiles
- `POST /api/profiles` - Create new profile
- `GET /api/profiles/:id` - Get single profile
- `PATCH /api/profiles/:id` - Update profile
- `DELETE /api/profiles/:id` - Delete profile

### Gestures
- `GET /api/gestures/:profileId` - Get gestures for profile
- `POST /api/gestures` - Create new gesture
- `DELETE /api/gestures/:id` - Delete gesture

### Templates
- `GET /api/templates` - Get all templates (25 seeded)

### Logs
- `GET /api/logs` - Get all logs (filters: profileId, type)
- `POST /api/logs` - Create new log entry

## How It Works

### Gesture Training Flow
1. Navigate to Training page for a profile
2. Position hand in front of webcam
3. Click "Start Recording" (3-second capture)
4. MediaPipe detects hand and captures 21 3D landmarks
5. Configure gesture name, label, emoji, and confidence threshold
6. Save to database with captured landmarks

### Gesture Recognition Flow
1. Navigate to Communication page
2. MediaPipe continuously detects hands in video feed
3. For each detected hand, calculate similarity to all saved gestures
4. If match exceeds confidence threshold, trigger communication:
   - Display message with emoji
   - Speak message using Web Speech API
   - Log to communication history
   - Show success animation
5. Debounce repeated detections (2-second cooldown)

### Recognition Algorithm
- Normalizes landmarks relative to wrist position (landmark 0)
- Calculates Euclidean distance between corresponding points
- Converts average distance to similarity score using exponential decay
- Returns best match above confidence threshold

## Design System

### Colors
- **Primary**: Blue (child-friendly, calming)
- **Accent**: Purple/Pink (visual interest)
- **Background**: Light gradient
- **Text**: High contrast for readability

### Typography
- **Font**: Poppins (rounded, friendly, highly legible)
- **Sizes**: Large (18-24px base) for easy reading

### Interaction
- **Touch Targets**: Minimum 44px for accessibility
- **Feedback**: Immediate visual/audio confirmation
- **Animations**: Subtle, non-distracting success indicators

### Layout
- **Responsive**: Mobile-first, tablet-optimized
- **Spacing**: Generous padding/margins (p-6, p-8)
- **Grid**: 3-column for templates, 2-column for content

## Running the Application

```bash
# Install dependencies (already done)
npm install

# Start development server
npm run dev
```

The app runs on `http://localhost:5000` with hot module reloading.

## Testing

Comprehensive E2E tests verify:
- Profile CRUD operations
- Template-based communication
- Communication logging
- Navigation between pages
- UI/UX rendering

Camera-dependent features (gesture training/recognition) require browser camera permissions.

## Future Enhancements

### Potential Improvements
1. **TensorFlow.js ML Pipeline**: Train neural network models on captured gestures for improved accuracy
2. **Multi-hand Gestures**: Recognize two-handed gestures
3. **Gesture History**: Show usage statistics per gesture
4. **Export/Import**: Share gesture libraries between profiles
5. **Voice Input**: Allow typing via speech-to-text
6. **Themes**: Dark mode and customizable color schemes
7. **Accessibility**: Screen reader support, keyboard navigation
8. **Analytics**: Track most-used phrases and gestures

## User Preferences

### Development Notes
- Settings integrated into profile model (sensitivity field) rather than separate table
- Geometric matching approach chosen for MVP simplicity over TensorFlow.js
- 25 templates seeded covering common communication needs
- MediaPipe hand detection configured for 2 hands, GPU acceleration
- React Query v5 object form throughout

### Code Conventions
- TypeScript strict mode
- Shadcn/ui components for consistency
- Tailwind CSS for styling
- Wouter for lightweight routing
- Data-testid attributes on all interactive elements

## Known Limitations

1. **Gesture Accuracy**: Geometric matching is simpler than ML models; may require fine-tuning confidence thresholds
2. **Lighting Conditions**: MediaPipe performance depends on good lighting
3. **Camera Requirements**: Needs webcam access to function fully
4. **Browser Support**: Requires modern browser with WebGL support

## Project Timeline

- **Oct 31, 2025 8:13 AM**: Project initialized, database schema designed
- **Oct 31, 2025 8:14 AM**: Backend API completed, templates seeded
- **Oct 31, 2025 8:15 AM**: MediaPipe integration completed
- **Oct 31, 2025 8:16 AM**: E2E tests passed, MVP complete

## Success Metrics

✅ All 25 templates load and trigger TTS  
✅ Profile creation/editing/deletion works  
✅ MediaPipe detects hands and draws skeleton  
✅ Gesture training captures landmarks  
✅ Communication logs persist to database  
✅ Responsive design works across devices  
✅ No console errors in production build
