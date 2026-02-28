import { Bot, Users, Newspaper, Briefcase, Calendar, Compass, Store, BrainCircuit, Feather, GraduationCap, Search, Settings, LayoutDashboard, ClipboardList, RefreshCw, FlaskConical, LineChart, BookOpen, Video, Award, UserRound, HeartPulse, Camera, ZoomIn, Ghost, Shield, LifeBuoy, Route, Archive, Presentation, Pill, ShieldAlert, BookHeart, BookCopy, ScanSearch } from 'lucide-react';

export const studentSidebarConfig = [
    {
      title: "Primary Features",
      items: [
        { path: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard', subLabel: 'Your central hub' },
        { path: '/student/dentforge', icon: Bot, label: 'DentForge', subLabel: 'Dental Gen AI' },
        { path: '/student/dentomedia', icon: Users, label: 'DentoMedia', subLabel: 'Social Hub' },
        { path: '/student/dentafeed', icon: Newspaper, label: 'DentaFeed', subLabel: 'News Briefs' },
        { path: '/student/dentahunt', icon: Briefcase, label: 'DentaHunt', subLabel: 'Job Recruitment' },
        { path: '/student/dentaround', icon: Calendar, label: 'DentAround', subLabel: 'Events & CDE' },
        { path: '/student/dentradar', icon: Compass, label: 'DentRadar', subLabel: 'Digital Directory' },
        { path: '/student/dentamart', icon: Store, label: 'DentaMart', subLabel: 'E-Commerce' },
      ],
    },
    {
      title: "Student Tools",
      items: [
        { path: '/student/dentaversity', icon: BrainCircuit, label: 'Denta-versity', subLabel: 'AI Learning Hub' },
        { path: '/student/dentavault', icon: Archive, label: 'DentaVault', subLabel: 'My Study Hub' },
        { path: '/student/dentascribe', icon: Feather, label: 'DentaScribe', subLabel: 'AI Manuscript Writer' },
        { path: '/student/dentaslides', icon: Presentation, label: 'DentaSlides', subLabel: 'AI Presentation Maker' },
        { path: '/student/flashcard-generator', icon: BookCopy, label: 'Flashcard Generator', subLabel: 'AI Study Aids' },
        { path: '/student/prep-hub', icon: GraduationCap, label: 'Dent Prep Hub', subLabel: 'Question Bank' },
        { path: '/student/search-engine', icon: Search, label: 'Search Engine', subLabel: 'Literature Search' },
        { path: '/student/dentasim', icon: ClipboardList, label: 'DentaSim', subLabel: 'AI Case Simulator' },
        { path: '/student/dentaguard', icon: ShieldAlert, label: 'DentaGuard', subLabel: 'Emergency Protocols' },
        { path: '/student/pharmadex', icon: BookHeart, label: 'PharmaDex', subLabel: 'Drug & Dosage AI' },
        { path: '/student/settings', icon: Settings, label: 'App Preferences' },
      ],
    },
];

export const professionalSidebarConfig = [
    {
        title: "Primary Features",
        items: [
            { path: '/professional/dashboard', icon: LayoutDashboard, label: 'Dashboard', subLabel: 'Your central hub' },
            { path: '/professional/dentforge', icon: Bot, label: 'DentForge', subLabel: 'Dental Gen AI' },
            { path: '/professional/dentomedia', icon: Users, label: 'DentoMedia', subLabel: 'Social Hub' },
            { path: '/professional/dentafeed', icon: Newspaper, label: 'DentaFeed', subLabel: 'News Briefs' },
            { path: '/professional/dentahunt', icon: Briefcase, label: 'DentaHunt', subLabel: 'Job Recruitment' },
            { path: '/professional/dentaround', icon: Calendar, label: 'DentAround', subLabel: 'Events & CDE' },
            { path: '/professional/dentradar', icon: Compass, label: 'DentRadar', subLabel: 'Digital Directory' },
            { path: '/professional/dentamart', icon: Store, label: 'DentaMart', subLabel: 'E-Commerce' },
        ]
    },
    {
        title: "Professional Tools",
        items: [
            { path: '/professional/dentsync', icon: RefreshCw, label: 'DentSync', subLabel: 'Practice Management' },
            { path: '/professional/dentalab-connect', icon: FlaskConical, label: 'DentaLab Connect', subLabel: 'Lab Integration' },
            { path: '/professional/dentstats', icon: LineChart, label: 'DentStats', subLabel: 'Performance Analytics' },
            { path: '/professional/dental-diary', icon: BookOpen, label: 'Clinical Diary', subLabel: 'Personal Case Log' },
            { path: '/professional/dentaguard', icon: ShieldAlert, label: 'DentaGuard', subLabel: 'Emergency Protocols' },
            { path: '/professional/pharmadex', icon: BookHeart, label: 'PharmaDex', subLabel: 'Drug & Prescription AI' },
            { path: '/professional/dentadose', icon: Pill, label: 'DentaDose', subLabel: 'AI Dosage Calculator' },
            { path: '/professional/radix-ai', icon: ScanSearch, label: 'Radix AI', subLabel: 'Radiograph Analyzer' },
            { path: '/professional/teledent-ai', icon: Video, label: 'Tele-Dent AI', subLabel: 'Live AI Consult' },
            { path: '/professional/cde-ai', icon: Award, label: 'CDE-AI', subLabel: 'Planner & Generator' },
            { path: '/professional/settings', icon: Settings, label: 'Settings', subLabel: 'App Preferences' },
        ]
    }
];

export const publicSidebarConfig = [
    {
        title: "Public & Patient",
        items: [
            { path: '/public/dashboard', icon: LayoutDashboard, label: 'Dashboard', subLabel: 'Your health overview' },
            { path: '/public/patient-companion', icon: UserRound, label: 'Patient Companion', subLabel: 'Your Health Hub' },
            { path: '/public/dentajourney', icon: Route, label: 'DentaJourney', subLabel: 'Wellness Planner' },
            { path: '/public/symptom-checker', icon: HeartPulse, label: 'Symptom Checker', subLabel: 'AI Patient Guide' },
            { path: '/public/ai-scanner', icon: Camera, label: 'AI Scanner', subLabel: 'Still & Live Analysis' },
            { path: '/public/oralscreen', icon: ZoomIn, label: 'OralScreen AI', subLabel: 'Oral Cancer Screener' },
            { path: '/public/procedure-pedia', icon: ClipboardList, label: 'ProcedurePedia', subLabel: 'AI Explainer' },
            { path: '/public/myth-busters', icon: Ghost, label: 'Myth Busters', subLabel: 'Dental Fact vs. Fiction' },
            { path: '/public/insurance-decoder', icon: Shield, label: 'Insurance Decoder', subLabel: 'AI Benefits Reader' },
            { path: '/public/trauma-care', icon: LifeBuoy, label: 'Trauma Care Companion', subLabel: 'Home First-Aid Guide' },
            { path: '/public/settings', icon: Settings, label: 'Settings', subLabel: 'App Preferences' },
        ]
    }
];