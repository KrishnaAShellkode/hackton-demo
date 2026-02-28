import React from 'react';
import { Chat } from "@google/genai";

export interface Comment {
  id: number;
  author: string;
  avatar: string;
  text: string;
}

export interface Post {
  id: number;
  author: string;
  avatar: string;
  time: string;
  content: string;
  image?: string;
  likes: number;
  isLiked?: boolean;
  forumId?: string;
  isPinned?: boolean;
  isSaved?: boolean;
  comments: Comment[];
}

// Dentomedia - Forums & General
export interface UserProfile {
  id: number | string;
  name: string;
  avatar: string;
  email?: string;
  role?: string;
}

export interface ForumTopic {
  id: string;
  title: string;
  description: string;
  privacy: 'public' | 'private';
  icon: React.ComponentType<any>;
  postCount?: number;
  memberCount?: number;
  members?: UserProfile[];
  isUserCreated?: boolean;
  tags?: string[];
}

// Dentomedia - Messaging
export interface ChatMessage {
    id: number;
    sender: 'You' | string; // 'You' for the current user
    avatar: string;
    text: string;
    timestamp: string;
}

export interface Conversation {
    id: number;
    participantName: string;
    participantAvatar: string;
    lastMessage: string;
    lastMessageTimestamp: string;
    messages: ChatMessage[];
}

// Dentomedia - Projects
export interface ProjectTask {
    id: number;
    text: string;
    completed: boolean;
}

export interface ProjectFile {
    id: number;
    name: string;
    type: 'document' | 'pdf' | 'image';
    size: string;
    timestamp: string;
    uploadedBy: UserProfile;
}

export interface ProjectDiscussionMessage {
    id: number;
    user: UserProfile;
    message: string;
    timestamp: string;
}

export interface Project {
    id: number;
    title: string;
    description: string;
    status: 'In Progress' | 'Completed' | 'Planning' | 'On Hold';
    privacy: 'public' | 'private';
    lead: UserProfile;
    members: UserProfile[];
    goals: string[];
    tasks: ProjectTask[];
    files: ProjectFile[];
    discussion: ProjectDiscussionMessage[];
}

// DentSync - Practice Management System
export interface Patient {
  id: number;
  name: string;
  avatar: string;
  dob: string;
  lastVisit: string;
  nextAppointment?: string;
  balance: number;
}

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  date: string;
  time: string;
  procedure: string;
  doctor: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled' | 'Scheduled' | 'No Show';
}

export interface Treatment {
  id: number;
  patientId: number;
  date: string;
  tooth?: string;
  procedure: string;
  notes: string;
  status: 'Planned' | 'In Progress' | 'Completed';
}

export interface FinancialRecord {
  id: number;
  patientId: number;
  date: string;
  description: string;
  charge: number;
  payment: number;
}


export interface NewsArticle {
  title: string;
  summary: string;
  category: string;
  url: string;
}

export interface NewsAnalysis {
    keyTakeaways: string[];
    simplifiedExplanation: string;
    furtherReading: {
        title: string;
        url: string;
    }[];
    error?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  type: string;
  url: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedBy?: string;
}

export interface Event {
  id: string; // A unique identifier, can be the URL if unique
  title: string;
  date: string; // e.g., "October 15-17, 2024"
  location: string; // "Online" or "City, Country"
  description: string;
  type: 'CDE Program' | 'Workshop' | 'Conference' | 'Webinar' | 'Other';
  url: string; // Link to the event page
  status: 'pending' | 'approved' | 'rejected';
  submittedBy?: string;
}

export interface DirectoryEntry {
  id: number;
  name: string;
  specialty: string;
  location: string;
  contact: string;
  type: 'Dentist' | 'Technician' | 'Supplier' | 'Student';
  status: 'pending' | 'approved' | 'rejected';
  submittedBy?: string;
}

// DentRadar - Public
export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  photo: string;
  bio: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  lat: number;
  lng: number;
  rating: number;
  services: string[];
  photos: string[];
  doctors: Doctor[];
  reviews: Review[];
  isOpen?: boolean;
}

export interface ReviewSummary {
  overallSentiment: string;
  praises: string[];
  complaints: string[];
  whatToExpect: string;
  error?: string;
}

export interface ClinicMatch extends Clinic {
    matchReason: string;
}

export interface ClinicMatchResponse {
    matches: ClinicMatch[];
    error?: string;
}


export interface Question {
    id: string;
    questionText: string;
    modelAnswer: string; // For essays
    subject: string;
    examType: 'Internal' | 'Final University' | 'NEET MDS';
    year: number;
    college: string;
    university: string;
    contributor: string;

    // Fields for Mock Tests
    questionType: 'Essay' | 'MCQ';
    options?: string[]; // For MCQs
    answer?: string; // For MCQs, the correct option text
    
    error?: string;
}

export interface EvaluationResult {
    isCorrect: boolean;
    feedback: string;
    score: number;
    error?: string;
}

export interface StudySession {
    chat: Chat;
    initialResponse: string;
}


export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}

export interface DentalAnalysis {
  disclaimer: string;
  observations: string[];
  areasForAttention: string[];
  error?: string;
}

// --- AI Scanner New Detailed Types ---

export interface PersonalizedTip {
  category: 'Brushing' | 'Flossing' | 'Diet' | 'Professional Care' | 'Habits';
  tip: string;
}

export interface OralHealthSectionReport {
  section: string;
  plaqueScore: number; // 1-10 (10 is poor)
  gingivitisScore: number; // 1-10 (10 is severe)
  notes: string[];
  gradeExplanation: string;
}

export interface OralHealthReportCard {
  overallPlaqueScore: number;
  overallGingivitisScore: number;
  overallSummary: string;
  keyFindings: string[];
  personalizedTips: PersonalizedTip[];
  sections: OralHealthSectionReport[];
  disclaimer: string;
  error?: string;
}


export interface OralHygieneAnalysis {
  disclaimer: string;
  observations: string[]; // Specific advice for improvement
  plaqueScore: number; // Score from 1-10 (10 is excellent)
  gingivitisScore: number; // Score from 1-10 (10 is excellent)
  error?: string;
}

export interface OralLesionAnalysis {
  riskLevel: 'Low' | 'Medium' | 'High';
  observations: string[];
  recommendation: string;
  disclaimer: string;
  confidenceScore?: number; // 0-1
  targetArea?: { x: number; y: number; width: number; height: number }; // Bounding box
  error?: string;
}

export interface SavedScreening {
  id: string;
  date: string;
  imageSrc: string;
  analysis: OralLesionAnalysis;
  notes?: string;
}

export interface ParsedSearchResult {
  summary: string;
  detailedAnswer: string;
  sources: GroundingChunk[];
}

export interface BookmarkedSearch {
  id: string;
  timestamp: string;
  query: string;
  result: ParsedSearchResult;
  notes: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'Consumables' | 'Equipment' | 'Instruments' | 'Restoratives';
  brand: string;
  rating: number;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ProductComparison {
    comparison: {
        productName: string;
        summary: string;
        pros: string[];
        cons: string[];
    }[];
    recommendation: string;
    error?: string;
}


// Denta-versity AI Learning Hub
export interface DentaversityQuizQuestion {
  question: string;
  options: string[];
  answer: string;
}
export interface DentaversityModule {
  id: string;
  timestamp: string;
  title: string;
  keyConcepts: string[];
  detailedExplanations: {
    concept: string;
    explanation: string;
  }[];
  clinicalSignificance: string;
  quiz: DentaversityQuizQuestion[];
  imageUrl?: string;
  isBookmarked?: boolean;
  relatedTopics?: string[];
  error?: string;
}

// DentaHunt AI Resume Helper
export interface ResumeAnalysis {
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  error?: string;
}

// Clinical Diary
export interface DiaryEntry {
  id: number;
  date: string;
  title: string;
  notes: string;
  image?: string;
}

// DentaLab Connect - Dental Lab Integration
export interface DentalLab {
  id: string;
  name: string;
  address: string;
  contactPerson: string;
  phone: string;
}

export interface LabFile {
  id: string;
  name: string;
  type: string;
  size: number;
  fileObject?: File; // To hold the file for upload simulation
}

export type CaseStatus = 'Submitted' | 'Pickup Scheduled' | 'In Transit' | 'In Lab' | 'Shipped' | 'Completed' | 'On Hold';

export interface CaseTrackingEvent {
  status: CaseStatus;
  date: string;
  notes?: string;
}

export interface LabCase {
  id: string;
  patientName: string;
  caseType: string;
  shade: string;
  dueDate: string;
  labId: string;
  labName: string; // denormalized for easy display
  status: CaseStatus;
  trackingHistory: CaseTrackingEvent[];
  notes: string;
  files: LabFile[];
  createdAt: string;
}


// --- NEXT LEVEL FEATURES ---

// Global Notifications
export interface Notification {
  id: number;
  type: 'new_message' | 'project_update' | 'forum_reply' | 'system_alert';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

// DentaMart Order History
export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
}

// AI Symptom Checker
export interface SymptomAnalysis {
  possibleConditions: { name: string; description: string; }[];
  recommendedActions: string[];
  urgency: 'Non-urgent' | 'See a dentist soon' | 'Urgent dental care recommended';
  disclaimer: string;
  followUpQuestion?: string;
  isComplete?: boolean;
  error?: string;
  symptomLocation?: {
      area: string; // e.g., 'upper-right-molars'
      toothId?: string; // e.g., '16'
  };
}

// Dental Myth Busters
export interface MythBusterAnalysis {
    verdict: 'Fact' | 'Fiction' | 'It\'s Complicated';
    explanation: string;
    myth: string;
    sources?: GroundingChunk[];
    error?: string;
}

// ProcedurePedia
export interface ProcedureInfo {
    title: string;
    description: string;
    procedureSteps: { step: string, illustrationPrompt: string }[];
    postOpCare: string[];
    commonQuestions: { question: string; answer: string; }[];
    costEstimate?: {
        min: number;
        max: number;
        currency: string;
        location: string;
        disclaimer: string;
    };
    error?: string;
}

// Insurance Decoder
export interface InsuranceBenefit {
    category: 'Preventative' | 'Basic' | 'Major' | 'Orthodontics' | 'Other';
    coveragePercentage: number;
    notes?: string;
}
export interface InsurancePlanSummary {
    planName: string;
    annualMaximum: number;
    deductible: number;
    benefits: InsuranceBenefit[];
    disclaimer: string;
    error?: string;
}

export interface InsuranceQueryResponse {
    answer: string;
    confidence: 'High' | 'Medium' | 'Low';
    explanation: string;
    error?: string;
}

// DentaScribe - Manuscript Writer
export interface ManuscriptSection {
  title: string;
  content: string;
}

export interface Manuscript {
  title: string;
  topic: string;
  sections: Record<string, ManuscriptSection>;
}

export interface ParaphraseResult {
  paraphrasedText: string;
  error?: string;
}

export interface JournalSuggestion {
  journalName: string;
  scope: string;
  relevance: string;
  impactFactor: string;
  url: string;
}

export interface JournalFinderResult {
  suggestions: JournalSuggestion[];
  error?: string;
}

// DentaScribe - Plagiarism Checker
export interface PlagiarizedPassage {
  text: string;
  source: string;
  sourceTitle: string;
}

export interface PlagiarismResult {
  plagiarismScore: number;
  summary: string;
  plagiarizedPassages: PlagiarizedPassage[];
  error?: string;
}

// DentaVault - My Study Hub
export type VaultItemType = 'folder' | 'note' | 'file' | 'link';

export type VaultItem = VaultFolder | VaultNote | VaultFile | VaultLink;

export interface VaultBase {
    id: string;
    name: string;
    type: VaultItemType;
    parentId: string; // 'root' or another folder's ID
    tags?: string[];
}

export interface VaultFolder extends VaultBase {
    type: 'folder';
    children: string[]; // Array of item IDs
}

export interface VaultNote extends VaultBase {
    type: 'note';
    content: string;
    lastModified: string;
}

export interface VaultFile extends VaultBase {
    type: 'file';
    fileType: string; // e.g., 'application/pdf'
    size: number; // in bytes
    previewUrl?: string; // For images, this will be a base64 data URL
    downloadUrl?: string; // For all files, a base64 data URL for downloading
    lastModified: string;
}

export interface VaultLink extends VaultBase {
    type: 'link';
    url: string;
}

export interface NoteSummary {
    summary: string;
    keyPoints: string[];
    quizQuestions: {
        question: string;
        options: string[];
        answer: string;
    }[];
    error?: string;
}

export interface Flashcard {
    question: string;
    answer: string;
}

export interface FlashcardResult {
    flashcards: Flashcard[];
    error?: string;
}

export interface FlashcardDeck {
    title: string;
    flashcards: Flashcard[];
    error?: string;
}


// Trauma Care Companion
export interface TraumaCareGuide {
  triageStep: 'initial' | 'question' | 'final';
  responseText: string;
  followUpQuestions?: string[];
  urgency?: 'Low' | 'Moderate' | 'High';
  firstAidSteps?: string[];
  whatToAvoid?: string[];
  whenToSeeDentist?: string;
  isComplete: boolean;
  error?: string;
}


// --- WOW FACTOR FEATURES ---
export type AiPersona = 'Friendly Colleague' | 'Seasoned Professor' | 'Succinct Summarizer' | 'Default';

export interface ForumTrendAnalysis {
    trendingTopics: {
        topic: string;
        reason: string;
    }[];
    sentiment: {
        overall: string;
        details: string;
    };
    error?: string;
}

export interface ProjectAssistance {
    suggestedNextSteps: string[];
    potentialRisks: string[];
    summary: string;
    error?: string;
}

export interface InterviewCoachSession {
    chat: Chat;
    initialQuestion: string;
}

export interface VivaSession {
    chat: Chat;
    initialQuestion: string;
}

export interface TripItinerary {
    destination: string;
    suggestions: {
        category: 'Flights' | 'Hotels' | 'Attractions';
        details: string;
    }[];
    error?: string;
}

export interface ConnectionSuggestion {
    suggestions: {
        entry: DirectoryEntry;
        reason: string;
    }[];
    error?: string;
}

export interface CartAnalysis {
    complementaryProducts: { name: string; reason: string }[];
    redundancies: { products: string[]; reason: string }[];
    costSavingAlternatives: { original: string; alternative: string; reason: string }[];
    summary: string;
    error?: string;
}

export interface LearningPath {
  goal: string;
  steps: {
    title: string;
    description: string;
    topicToGenerate: string; // The topic to pass to Dentaversity
  }[];
  error?: string;
}

export interface Mnemonic {
    mnemonic: string;
    overallExplanation: string;
    breakdown: {
        part: string;
        concept: string;
    }[];
    error?: string;
}

export interface DentalComparisonAnalysis {
  disclaimer: string;
  changes: {
    area: string;
    observation: string;
  }[];
  recommendation: string;
  error?: string;
}

// DentaAI Voice Assistant
export interface DentaAiCommandResponse {
    responseText: string;
    action?: 'navigate' | 'summarize' | 'inform' | 'update_memory';
    target?: string;
    error?: string;
}

// Patient Companion App
export interface BrushingLogEntry {
  date: string; // 'YYYY-MM-DD'
  morning: boolean;
  night: boolean;
}

export interface PatientReminder {
  id: string;
  title: string;
  time: string;
  type: 'appointment' | 'medication' | 'custom';
  completed: boolean;
}

export interface HealthReport {
  id: string;
  title: string;
  date: string;
  url: string;
}

export interface HealthCoachResponse {
    responseText: string;
    isComplete: boolean;
    error?: string;
}

// --- ENTIRELY NEW FEATURES ---

// DentaSim - AI Tutor & Case Simulator
export interface CaseSimulation {
    patientHistory: string;
    symptoms: string[];
    radiographicFindings: string;
    error?: string;
}

export interface CaseEvaluation {
    positiveFeedback: string[];
    areasForImprovement: string[];
    suggestedPlan: string;
    finalAssessment: string;
    error?: string;
}

// CDE-AI - CDE Planner & Content Generator
export interface CDECourse {
    id: string;
    title: string;
    provider: string;
    credits: number;
    url: string;
    date: string;
}

export interface CdeCreditLog {
    id: string;
    courseTitle: string;
    creditsEarned: number;
    completionDate: string;
}

export interface PresentationSlide {
    title: string;
    points: string[];
    imageUrl?: string;
    presenterNotes?: string;
}

export interface PresentationOutline {
    mainTitle: string;
    slides: PresentationSlide[];
    error?: string;
}

// DentaJourney - My Dental Wellness Journey
export interface JourneyTask {
    id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    relatedFeature?: {
        name: 'AI Scanner' | 'Symptom Checker' | 'ProcedurePedia';
        path: string; // e.g., /public/ai-scanner
    };
}

export interface JourneyBadge {
    name: string;
    icon: string; // emoji or icon name
    description: string;
}

export interface JourneyPhase {
    title: string;
    duration: string; // e.g., "Week 1"
    focus: string;
    tasks: JourneyTask[];
}

export interface WellnessJourney {
    id: string;
    goal: string;
    introductoryMessage: string;
    phases: JourneyPhase[];
    finalMessage: string;
    badges: JourneyBadge[];
    error?: string;
}

// --- ADMIN DASHBOARD TYPES ---
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'student' | 'professional' | 'public' | 'admin';
  status: 'active' | 'suspended';
  joinedDate: string;
  postsCount: number;
  ordersCount: number;
}

export interface AdminOrder extends Order {
    customerName: string;
}

// Tele-Dent AI Professional Analysis
export interface ProfessionalTeleDentAnalysis {
  preliminaryFindings: string[];
  differentialDiagnoses: {
    condition: string;
    rationale: string;
  }[];
  recommendedActions: string[]; // e.g., "Recommend periapical radiograph of tooth #16", "Intraoral palpation of the buccal vestibule"
  confidenceScore: number; // 0-1
  disclaimer: string;
  error?: string;
}

// DentaDose - Drug Dosage Calculator
export interface DosageResult {
  disclaimer: string;
  drugName: string;
  maxRecommendedDose: string; // e.g., "300 mg (or 4.4 mg/kg)"
  calculatedDose: string; // e.g., "150 mg per appointment"
  administrationNotes: string; // e.g., "For a 2% solution with 1:100,000 epinephrine"
  maxCartridges?: string; // e.g., "4.1 cartridges (1.8mL)"
  warnings: string[];
  error?: string;
}

// DentaGuard - Emergency Management
export interface EmergencyProtocolStep {
    title: string;
    description: string;
    isCritical: boolean;
}

export interface EmergencyDrug {
    name: string;
    dosage: string;
    route: string;
}

export interface EmergencyProtocol {
    title: string;
    summary: string;
    steps: EmergencyProtocolStep[];
    drugs: EmergencyDrug[];
    disclaimer: string;
    error?: string;
}

// PharmaDex - Drug & Prescription Guide
export interface DrugInfo {
    name: string;
    class: string;
    mechanism: string;
    dentalIndications: string[];
    contraindications: string[];
    sideEffects: string[];
    adultDosage: string;
    pediatricDosage: string;
    brandNames: string[];
    disclaimer: string;
    error?: string;
}

export interface PrescriptionDetails {
    drugName: string;
    dosage: string;
    frequency: string;
    duration: string;
    advice: string[];
    error?: string;
}

// Radix AI - Radiograph Analyzer
export interface RadiographFinding {
    area: string; // e.g., "Tooth #14 Distal", "Mandibular Right Quadrant"
    observation: string; // e.g., "Radiolucency consistent with dental caries"
    confidenceScore: number; // 0-1
}

export interface RadiographAnalysis {
    disclaimer: string;
    overallImpression: string;
    findings: RadiographFinding[];
    incidentalFindings: string[];
    aiOpinion: string;
    error?: string;
}