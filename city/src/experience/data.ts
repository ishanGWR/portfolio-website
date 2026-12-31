import { Crown, Lightbulb, Code2, Users, Settings, Wrench, Sparkles, Rocket, BookOpen } from 'lucide-react'

// "learnings" are drafts: edit them so they are in your own words
export const EXPERIENCE = [
  { Icon: Crown, badge: 'Leadership', role: 'Tech Head', org: 'KUSGC', color: '#f5c451',
    tasks: ['Led technical operations and technology-related activities.', 'Managed technical infrastructure for events.', 'Coordinated with team members to execute technical requirements.', 'Handled technical planning and troubleshooting.', 'Worked with the organizing team to ensure smooth event execution.'],
    learnings: ['Planning ahead makes problems easier to solve.', 'Clear coordination keeps an event running.'] },
  { Icon: Lightbulb, badge: 'Live production', role: 'Event Technology & Lighting Operations', org: 'Live events', color: '#b36bff',
    tasks: ['Worked with professional event lighting equipment and DMX controllers.', 'Used moving-head beam lights, RGBW PAR lights and laser lighting.', 'Programmed DMX and controlled lighting with a Pearl 1024B.', 'Troubleshot lighting fixtures and configured lighting effects.', 'Developed practical knowledge of live-event technical operations.'],
    learnings: ['Test fixtures and effects before the show.', 'Stay calm and troubleshoot step by step.'] },
  { Icon: Code2, badge: 'Development', role: 'Web Development & Personal Projects', org: 'Independent and KUSGC', color: '#3da5ff',
    tasks: ['Designed and developed interactive web experiences.', 'Worked with HTML, CSS, JavaScript and modern web technologies.', 'Built projects with futuristic UI, animations and responsive layouts.', 'Developed Moodify, an AI-based facial emotion music player.', 'Created and worked on the KUSGC website (kusgc.com).'],
    learnings: ['Building real projects is how new tools stick.', 'Design has to work on every screen size.'] },
]
export const HIGHLIGHTS = [
  [Users, 'Leadership and team coordination'], [Settings, 'Event technical management'], [Wrench, 'Real-world troubleshooting'],
  [Sparkles, 'Creative problem-solving'], [Rocket, 'Project development'], [BookOpen, 'Learning and adapting to new technologies'],
] as const
