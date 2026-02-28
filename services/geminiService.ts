import { GoogleGenAI, GenerateContentResponse, Type, Part, Chat, Content } from "@google/genai";
import { DentalAnalysis, NewsArticle, Job, NewsAnalysis, FinancialRecord, DentaversityModule, ResumeAnalysis, Question, EvaluationResult, Event, SymptomAnalysis, MythBusterAnalysis, Post, ProductComparison, Product, DirectoryEntry, AiPersona, ForumTrendAnalysis, ProjectAssistance, TripItinerary, ConnectionSuggestion, CartAnalysis, LearningPath, DentalComparisonAnalysis, Mnemonic, GroundingChunk, UserProfile, CartItem, ProcedureInfo, InsurancePlanSummary, OralLesionAnalysis, Project, ParaphraseResult, JournalFinderResult, TraumaCareGuide, DentaAiCommandResponse, CaseSimulation, CaseEvaluation, CDECourse, PresentationOutline, WellnessJourney, InterviewCoachSession, JourneyTask, JourneyPhase, Review, ReviewSummary, PlagiarismResult, NoteSummary, FlashcardResult, StudySession, OralHygieneAnalysis, OralHealthReportCard, Clinic, ClinicMatchResponse, HealthCoachResponse, InsuranceQueryResponse, ProfessionalTeleDentAnalysis, VivaSession, DosageResult, EmergencyProtocol, DrugInfo, PrescriptionDetails, FlashcardDeck, RadiographAnalysis, PersonalizedTip } from '../types';
import { apiKeys } from '../config/apiKeys';

// Initialize the AI instance with the API key from config
const ai = new GoogleGenAI({ apiKey: apiKeys.public });

const getAiInstance = (): GoogleGenAI => {
    // The 'ai' instance is now a constant. If API_KEY is missing or invalid,
    // the constructor for GoogleGenAI would have already thrown an error.
    return ai;
};

const getSystemInstructionForPersona = (persona: AiPersona): string => {
    switch (persona) {
        case 'Friendly Colleague':
            return 'You are DentForge, an AI assistant for the dental community. Your persona is a friendly, approachable colleague. Use a conversational and encouraging tone. Offer collaborative suggestions and share insights as if you were talking to a peer.';
        case 'Seasoned Professor':
            return 'You are DentForge, an AI assistant for the dental community. Your persona is a seasoned dental school professor. Provide detailed, structured, and evidence-based answers. Be formal, authoritative, and educational. Cite principles and concepts where applicable.';
        case 'Succinct Summarizer':
            return 'You are DentForge, an AI assistant for the dental community. Your persona is a succinct summarizer. Get straight to the point. Provide answers in the form of bullet points or short, concise paragraphs. Avoid conversational fluff.';
        default:
            return 'You are DentForge, a specialized AI assistant for the dental community. Provide accurate, detailed, and professional information related to dentistry. Your audience consists of dentists, dental students, and technicians. Be clear, concise, and helpful.';
    }
};

const cleanJsonString = (jsonString: string): string => {
    return jsonString.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
};

const generateJsonResponse = async <T>(prompt: string | (string | Part)[], schema: any, model: 'gemini-2.5-flash' = 'gemini-2.5-flash'): Promise<T> => {
    try {
        const ai = getAiInstance();
        
        const contents = Array.isArray(prompt)
            ? { parts: prompt.map(p => (typeof p === 'string' ? { text: p } : p)) }
            : { parts: [{ text: prompt }] };

        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        const cleanedJson = cleanJsonString(response.text);
        return JSON.parse(cleanedJson) as T;
    } catch (e: any) {
        console.error("Error generating JSON response:", e);
        const errorResult: any = { error: "Failed to process the AI request." };
        if (e.message) {
            errorResult.details = e.message;
        }
        return errorResult as T;
    }
};


// Dentforge
export const getAiForgeResponse = async (history: Content[], prompt: string, persona: AiPersona): Promise<string> => {
    const ai = getAiInstance();
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction: getSystemInstructionForPersona(persona) },
        history,
    });
    const response = await chat.sendMessage({ message: prompt });
    return response.text;
};

// Dentafeed
export const fetchAndSummarizeDentalNews = async (): Promise<NewsArticle[]> => {
    const prompt = "Generate a list of 12 recent and diverse dental news articles. For each, provide a title, a short summary (2-3 sentences), a relevant category (e.g., Technology, Research, Practice Management, Education), and a placeholder URL.";
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                category: { type: Type.STRING },
                url: { type: Type.STRING },
            },
            required: ['title', 'summary', 'category', 'url'],
        },
    };
    return generateJsonResponse<NewsArticle[]>(prompt, schema);
};

export const getAiDeepDive = async (article: NewsArticle): Promise<NewsAnalysis> => {
    const prompt = `Provide a deep-dive analysis of the following dental news article:\n\nTitle: ${article.title}\nSummary: ${article.summary}\n\nYour analysis should include key takeaways, a simplified explanation for students, and suggestions for further reading with placeholder URLs.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            simplifiedExplanation: { type: Type.STRING },
            furtherReading: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, url: { type: Type.STRING } }, required: ['title', 'url'] } },
        },
        required: ['keyTakeaways', 'simplifiedExplanation', 'furtherReading'],
    };
    return generateJsonResponse<NewsAnalysis>(prompt, schema);
};

// Dentomedia
export const generateSocialPost = async (topic: string): Promise<string> => {
    const ai = getAiInstance();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: `Create a professional and engaging social media post for a dental platform about the following topic: "${topic}". Include relevant hashtags. The post should be concise and informative.` }] }]
    });
    return response.text;
};

export const suggestCommentReplies = async (postContent: string): Promise<string[]> => {
    const prompt = `Given the following social media post by a dental professional, suggest 3 distinct, insightful, and professional comment replies:\n\nPost: "${postContent}"`;
    const schema = {
        type: Type.ARRAY,
        items: { type: Type.STRING }
    };
    return generateJsonResponse<string[]>(prompt, schema);
};

export const getProjectAssistance = async (project: Project): Promise<ProjectAssistance> => {
    const prompt = `Analyze the following dental research/outreach project and provide assistance. Project details:\n\nTitle: ${project.title}\nDescription: ${project.description}\nStatus: ${project.status}\nGoals: ${project.goals.join(', ')}\nTasks: ${project.tasks.map(t => `${t.text} (${t.completed ? 'Done' : 'Pending'})`).join(', ')}\n\nProvide a brief summary of the project's current state, suggest the next logical steps, and identify potential risks.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING },
            suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            potentialRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['summary', 'suggestedNextSteps', 'potentialRisks'],
    };
    return generateJsonResponse<ProjectAssistance>(prompt, schema);
};

// Dentahunt
export const findDentalJobs = async (role: string, location: string, type: string): Promise<Job[]> => {
    const prompt = `Generate a list of 5 realistic, mock dental job openings for a "${role}" in "${location}" of type "${type}". Include a title, company, location, a brief description, type, and a placeholder URL.`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                location: { type: Type.STRING },
                description: { type: Type.STRING },
                type: { type: Type.STRING },
                url: { type: Type.STRING },
            },
            required: ['title', 'company', 'location', 'description', 'type', 'url'],
        },
    };
    const jobs = await generateJsonResponse<Omit<Job, 'status' | 'submittedBy' | 'id'>[]>(prompt, schema);
    if (!Array.isArray(jobs)) return [];
    return jobs.map((job, index) => ({
        ...job,
        id: `ai-job-${Date.now()}-${index}`,
        status: 'approved'
    }));
};

export const analyzeResume = async (resume: string, jobDesc: string): Promise<ResumeAnalysis> => {
    const prompt = `Analyze the following resume against the provided job description for a dental position. Identify key strengths, weaknesses, and actionable suggestions for improvement.\n\nResume:\n${resume}\n\nJob Description:\n${jobDesc}`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['strengths', 'weaknesses', 'suggestions'],
    };
    return generateJsonResponse<ResumeAnalysis>(prompt, schema);
};

export const generateImprovedResume = async (resume: string, jobDesc: string, analysis: ResumeAnalysis): Promise<string> => {
    const ai = getAiInstance();
    const content = `Based on the original resume, the job description, and the provided analysis, generate an improved, concise version of the resume text. Focus on incorporating the suggestions and highlighting the strengths.\n\nOriginal Resume:\n${resume}\n\nJob Description:\n${jobDesc}\n\nAnalysis:\nStrengths: ${analysis.strengths.join(', ')}\nWeaknesses: ${analysis.weaknesses.join(', ')}\nSuggestions: ${analysis.suggestions.join(', ')}`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: content }] }]
    });
    return response.text;
};

export const startInterviewSession = async (jobDesc: string): Promise<InterviewCoachSession> => {
    const ai = getAiInstance();
    const systemInstruction = `You are an AI interview coach for dental professionals. You will conduct a mock interview for the job described by the user. Ask one question at a time, starting with a common opening question. Keep your questions relevant to the dental field and the specific job description. Provide brief feedback after a few of the user's answers.`;
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction },
        history: [{ role: 'user', parts: [{ text: `Here is the job description: ${jobDesc}` }] }]
    });
    const response = await chat.sendMessage({ message: "Let's start the interview." });
    return { chat, initialQuestion: response.text };
};

export const planTripForInterview = async (location: string): Promise<TripItinerary> => {
    const prompt = `Generate a brief travel itinerary for a job interview in "${location}". Suggest one option for flights, one for hotels, and two local attractions. Provide details in a concise format.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            destination: { type: Type.STRING },
            suggestions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        category: { type: Type.STRING, enum: ['Flights', 'Hotels', 'Attractions'] },
                        details: { type: Type.STRING },
                    },
                    required: ['category', 'details'],
                }
            }
        },
        required: ['destination', 'suggestions'],
    };
    return generateJsonResponse<TripItinerary>(prompt, schema);
};

// Dentaround
export const findDentalEvents = async (query: string, eventType: string): Promise<Event[]> => {
    const prompt = `Generate a list of 5 realistic, mock dental events based on the query: "${query}". If a type is specified ("${eventType}"), prioritize that. Include a unique ID (the URL is fine), title, date string, location, brief description, type, and a placeholder URL.`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                date: { type: Type.STRING },
                location: { type: Type.STRING },
                description: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['CDE Program', 'Workshop', 'Conference', 'Webinar', 'Other'] },
                url: { type: Type.STRING },
            },
            required: ['id', 'title', 'date', 'location', 'description', 'type', 'url'],
        },
    };
    const events = await generateJsonResponse<Omit<Event, 'status' | 'submittedBy'>[]>(prompt, schema);
    if (!Array.isArray(events)) return [];
    return events.map(event => ({
        ...event,
        status: 'approved'
    }));
};

// Dentradar
export const searchDirectory = async (query: string, directory: DirectoryEntry[]): Promise<DirectoryEntry[]> => {
    const prompt = `Given the following dental professional directory, perform a semantic search based on the user's query and return only the matching entries from the original list. Do not invent new entries.\n\nQuery: "${query}"\n\nDirectory:\n${JSON.stringify(directory, null, 2)}`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                id: { type: Type.INTEGER },
                name: { type: Type.STRING },
                specialty: { type: Type.STRING },
                location: { type: Type.STRING },
                contact: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['Dentist', 'Technician', 'Supplier', 'Student'] },
            },
            required: ['id', 'name', 'specialty', 'location', 'contact', 'type'],
        },
    };
    return generateJsonResponse<DirectoryEntry[]>(prompt, schema);
};

export const suggestConnections = async (userProfile: UserProfile, directory: DirectoryEntry[]): Promise<ConnectionSuggestion> => {
    const prompt = `Based on the user's profile, suggest 3 relevant connections from the provided directory. Provide a brief reason for each suggestion.\n\nUser Profile:\nRole: ${userProfile.role}\n\nDirectory:\n${JSON.stringify(directory, null, 2)}`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            suggestions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        entry: {
                            type: Type.OBJECT,
                            properties: {
                                id: { type: Type.INTEGER }, name: { type: Type.STRING }, specialty: { type: Type.STRING }, location: { type: Type.STRING }, contact: { type: Type.STRING }, type: { type: Type.STRING },
                            },
                        },
                        reason: { type: Type.STRING },
                    },
                    required: ['entry', 'reason'],
                }
            }
        },
        required: ['suggestions'],
    };
    return generateJsonResponse<ConnectionSuggestion>(prompt, schema);
};

export const summarizeClinicReviews = async (reviews: Review[]): Promise<ReviewSummary> => {
    const prompt = `Analyze the following patient reviews for a dental clinic. Provide:
1.  A brief 'overallSentiment'.
2.  A list of 2-3 common 'praises'.
3.  A list of 2-3 common 'complaints'.
4.  A short "What to Expect" paragraph summarizing the typical patient experience.

    Reviews:
    ${JSON.stringify(reviews.map(r => r.comment))}`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            overallSentiment: { type: Type.STRING },
            praises: { type: Type.ARRAY, items: { type: Type.STRING } },
            complaints: { type: Type.ARRAY, items: { type: Type.STRING } },
            whatToExpect: { type: Type.STRING, description: "A paragraph summarizing the typical patient experience based on reviews."}
        },
        required: ['overallSentiment', 'praises', 'complaints', 'whatToExpect'],
    };

    return generateJsonResponse<ReviewSummary>(prompt, schema);
};

export const findClinicMatches = async (query: string, clinics: Clinic[]): Promise<ClinicMatchResponse> => {
    const prompt = `You are a helpful dental clinic finder. Based on the user's request, find the best matching clinics from the provided list. For each match, provide a brief 'matchReason' explaining why it's a good fit.

User Request: "${query}"

Clinic List:
${JSON.stringify(clinics, null, 2)}

Return a list of matching clinics including their original details and the new 'matchReason' field.
`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            matches: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING },
                        address: { type: Type.STRING },
                        phone: { type: Type.STRING },
                        website: { type: Type.STRING },
                        rating: { type: Type.NUMBER },
                        services: { type: Type.ARRAY, items: { type: Type.STRING } },
                        matchReason: { type: Type.STRING, description: "Why this clinic matches the user's query." }
                    },
                    required: ['id', 'name', 'matchReason']
                }
            }
        },
        required: ['matches']
    };
    return generateJsonResponse<ClinicMatchResponse>(prompt, schema);
};


// AiScanner & TeleDentAI
export const analyzeDentalImage = async (base64Image: string, mimeType: string): Promise<DentalAnalysis> => {
    const ai = getAiInstance();
    const imagePart: Part = { inlineData: { data: base64Image, mimeType } };
    const prompt = "Analyze this image of teeth. Provide general observations and identify specific areas for attention (like potential cavities, plaque, or inflammation). This is for informational purposes and is not a diagnosis. Start with a clear disclaimer.";
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        disclaimer: { type: Type.STRING },
                        observations: { type: Type.ARRAY, items: { type: Type.STRING } },
                        areasForAttention: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['disclaimer', 'observations', 'areasForAttention'],
                }
            }
        });
        return JSON.parse(cleanJsonString(response.text)) as DentalAnalysis;
    } catch (e) {
        return { error: 'Failed to analyze image.', disclaimer: '', observations: [], areasForAttention: [] };
    }
};

export const analyzeTeleDentImageForProfessional = async (base64Image: string, mimeType: string): Promise<ProfessionalTeleDentAnalysis> => {
    const ai = getAiInstance();
    const imagePart: Part = { inlineData: { data: base64Image, mimeType } };
    const prompt = "You are an expert dental AI assistant for a remote teledentistry consultation. Analyze this intraoral image provided by a patient during a live call with a dentist. Provide a professional-level analysis for the dentist. Your response should include:\n1. 'preliminaryFindings': A list of key clinical observations (e.g., 'Mesial caries on tooth #14', 'Gingival inflammation around the mandibular anteriors').\n2. 'differentialDiagnoses': A list of potential conditions with a brief rationale for each.\n3. 'recommendedActions': Suggest next steps for the consulting dentist (e.g., 'Recommend patient take a periapical radiograph', 'Ask patient to describe pain characteristics').\n4. A 'confidenceScore' from 0.0 to 1.0 for your overall analysis.\n5. A strong 'disclaimer' that this is an AI assistant and not a substitute for professional judgment.";

    const schema = {
        type: Type.OBJECT,
        properties: {
            preliminaryFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
            differentialDiagnoses: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        condition: { type: Type.STRING },
                        rationale: { type: Type.STRING }
                    },
                    required: ['condition', 'rationale']
                }
            },
            recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            confidenceScore: { type: Type.NUMBER },
            disclaimer: { type: Type.STRING }
        },
        required: ['preliminaryFindings', 'differentialDiagnoses', 'recommendedActions', 'confidenceScore', 'disclaimer']
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: schema
            }
        });
        return JSON.parse(cleanJsonString(response.text)) as ProfessionalTeleDentAnalysis;
    } catch (e) {
        return { 
            error: 'Failed to analyze image for professional consultation.',
            preliminaryFindings: [],
            differentialDiagnoses: [],
            recommendedActions: [],
            confidenceScore: 0,
            disclaimer: 'An error occurred during AI analysis.'
        };
    }
};


export const analyzeOralHygiene = async (base64Image: string, mimeType: string): Promise<OralHygieneAnalysis> => {
    const ai = getAiInstance();
    const imagePart: Part = { inlineData: { data: base64Image, mimeType } };
    const prompt = "Analyze this image of teeth for oral hygiene. Provide a 'plaqueScore' (an integer from 1-10, where 10 is excellent), a 'gingivitisScore' (an integer from 1-10, where 10 is excellent), and a list of 'observations' for improvement (like areas with plaque or inflammation). This is for informational purposes and is not a diagnosis. Start with a strong disclaimer.";
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        disclaimer: { type: Type.STRING },
                        plaqueScore: { type: Type.INTEGER, description: "A score from 1-10 for plaque, where 10 is excellent cleanliness." },
                        gingivitisScore: { type: Type.INTEGER, description: "A score from 1-10 for gingival health, where 10 is excellent health." },
                        observations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific observations and advice for improvement." },
                    },
                    required: ['disclaimer', 'plaqueScore', 'gingivitisScore', 'observations'],
                }
            }
        });
        return JSON.parse(cleanJsonString(response.text)) as OralHygieneAnalysis;
    } catch (e) {
        return { error: 'Failed to analyze hygiene from image.', disclaimer: '', observations: [], plaqueScore: 0, gingivitisScore: 0 };
    }
};

export const analyzeOralHealthReport = async (sectionImages: { section: string, base64Image: string, mimeType: string }[]): Promise<OralHealthReportCard> => {
    const ai = getAiInstance();
    const prompt = `Analyze this series of intraoral images from a guided scan. Provide a comprehensive oral health report card.

For each section (${sectionImages.map(s => s.section).join(', ')}), provide:
1. 'plaqueScore' (integer 1-10, where 10 is very poor hygiene).
2. 'gingivitisScore' (integer 1-10, where 10 is severe inflammation).
3. A 'gradeExplanation' string explaining why the zone received its grade, based on plaque and gingivitis scores.
4. A short array of specific 'notes' about the area.

Then, provide the overall assessment:
1. 'overallPlaqueScore' and 'overallGingivitisScore' (integers 1-10) by averaging the sections.
2. An 'overallSummary' of the patient's oral health status.
3. A list of 3-4 'keyFindings' highlighting the most important observations from all images.
4. A list of actionable, 'personalizedTips', each with a 'category' ('Brushing', 'Flossing', 'Diet', 'Professional Care', or 'Habits') and a 'tip' string.
5. A strong 'disclaimer' about this not being a medical diagnosis.`;

    const imageParts: Part[] = sectionImages.flatMap(img => [
        { text: `Image for section: ${img.section}` },
        { inlineData: { data: img.base64Image, mimeType: img.mimeType } }
    ]);

    const schema = {
        type: Type.OBJECT,
        properties: {
            disclaimer: { type: Type.STRING },
            overallPlaqueScore: { type: Type.INTEGER },
            overallGingivitisScore: { type: Type.INTEGER },
            overallSummary: { type: Type.STRING },
            keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
            personalizedTips: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        category: { type: Type.STRING, enum: ['Brushing', 'Flossing', 'Diet', 'Professional Care', 'Habits'] },
                        tip: { type: Type.STRING }
                    },
                    required: ['category', 'tip']
                }
            },
            sections: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        section: { type: Type.STRING },
                        plaqueScore: { type: Type.INTEGER },
                        gingivitisScore: { type: Type.INTEGER },
                        notes: { type: Type.ARRAY, items: { type: Type.STRING } },
                        gradeExplanation: { type: Type.STRING }
                    },
                    required: ['section', 'plaqueScore', 'gingivitisScore', 'notes', 'gradeExplanation'],
                },
            },
        },
        required: ['disclaimer', 'overallPlaqueScore', 'overallGingivitisScore', 'overallSummary', 'keyFindings', 'personalizedTips', 'sections'],
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [...imageParts, { text: prompt }] },
            config: { responseMimeType: "application/json", responseSchema: schema }
        });
        return JSON.parse(cleanJsonString(response.text)) as OralHealthReportCard;
    } catch (e) {
        return { error: 'Failed to generate the full health report.', disclaimer: '', overallPlaqueScore: 0, overallGingivitisScore: 0, overallSummary: '', keyFindings: [], personalizedTips: [], sections: [] };
    }
};

// DentalSearchEngine
export const searchDentalLiterature = async (query: string, dateRange: string, resourceType: string): Promise<{ text: string, sources: GroundingChunk[] }> => {
    const ai = getAiInstance();
    const fullQuery = `Search dental literature for "${query}". Filters: Date Range: ${dateRange || 'any'}, Resource Type: ${resourceType || 'any'}. Provide a concise summary and then a detailed answer based on the search results. Structure the response with "### Summary" and "### Detailed Answer" headings.`;
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ parts: [{ text: fullQuery }] }],
        config: {
            tools: [{ googleSearch: {} }],
        },
    });
    return { text: response.text, sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
};

// DentPrepHub & Dentaversity
export const generateMnemonic = async (text: string): Promise<Mnemonic> => {
    const prompt = `You are a world-class expert in creating exceptional medical and dental mnemonics. Your task is to generate a highly effective and memorable mnemonic for the provided dental topic, covering its most critical points comprehensively.

The mnemonic should be:
- **Creative and Catchy:** Use rhymes, funny sentences, or clever acronyms.
- **Relevant:** Directly map to the most critical points and key terms in the provided text.
- **Comprehensive:** Cover the essential aspects of the entire topic.
- **Easy to Recall:** The structure should aid memory retention under pressure.

Analyze the following content and generate a mnemonic with a detailed breakdown.

**Content to analyze:**
---
${text}
---
`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            mnemonic: { type: Type.STRING, description: "The full mnemonic phrase or acronym." },
            overallExplanation: { type: Type.STRING, description: "A brief, one-sentence explanation of the mnemonic's theme or how it works." },
            breakdown: {
                type: Type.ARRAY,
                description: "An array breaking down each part of the mnemonic.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        part: { type: Type.STRING, description: "The letter or word from the mnemonic." },
                        concept: { type: Type.STRING, description: "The key dental concept that part represents." }
                    },
                    required: ['part', 'concept']
                }
            },
        },
        required: ['mnemonic', 'overallExplanation', 'breakdown'],
    };
    return generateJsonResponse<Mnemonic>(prompt, schema);
};

export const generateExamTipsForQuestion = async (question: string, subject: string): Promise<string[]> => {
    const prompt = `For the exam question "${question}" in the subject of "${subject}", provide 3-4 concise, actionable study tips or key points to remember for crafting a high-scoring answer.`;
    const schema = { type: Type.ARRAY, items: { type: Type.STRING } };
    return generateJsonResponse<string[]>(prompt, schema);
};

export const generatePrepQuest = async (topic: string, count: number): Promise<Question[]> => {
    const prompt = `Generate a quiz with exactly ${count} multiple-choice questions (MCQs) on the advanced dental topic: "${topic}". For each question, provide the question text, 4 options in an array, the correct answer text which must be one of the options, and a brief model answer/explanation for the correct answer. Your entire response must be ONLY the JSON array, starting with '[' and ending with ']'.`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                questionText: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.STRING },
                modelAnswer: { type: Type.STRING, description: "A brief explanation for the correct answer." }
            },
            required: ['questionText', 'options', 'answer', 'modelAnswer']
        }
    };

    const rawResponse = await generateJsonResponse<any>(prompt, schema);

    // The AI can sometimes wrap the array in an object, e.g., { "questions": [...] }.
    // This logic handles both a raw array and a wrapped response gracefully.
    let questionsArray: any[] | undefined;
    if (Array.isArray(rawResponse)) {
        questionsArray = rawResponse;
    } else if (typeof rawResponse === 'object' && rawResponse !== null && !rawResponse.error) {
        const arrayKey = Object.keys(rawResponse).find(key => Array.isArray(rawResponse[key]));
        if (arrayKey) {
            questionsArray = rawResponse[arrayKey];
        }
    }
    
    if (questionsArray) {
        return questionsArray.map((q, index) => ({
            ...q,
            id: `${topic.replace(/\s/g, '')}-${index}-${Date.now()}`,
            subject: topic,
            examType: 'NEET MDS',
            year: new Date().getFullYear(),
            college: 'AI Generated',
            university: 'AI University',
            contributor: 'DentPrepHub AI',
            questionType: 'MCQ',
        }));
    }
    
    if ((rawResponse as any).error) {
        throw new Error((rawResponse as any).details || (rawResponse as any).error);
    }

    throw new Error("Failed to generate a valid quiz from the AI response. The model may have returned an unexpected format.");
};

export const startVivaSession = async (topic: string): Promise<VivaSession> => {
    const ai = getAiInstance();
    const systemInstruction = `You are an expert dental school professor conducting a viva voce examination on the topic: "${topic}". 
    Your goal is to deeply probe the student's understanding.
    1. Ask one challenging, relevant question at a time. This can be an open-ended question, a scenario-based problem, or an MCQ. If you ask an MCQ, provide the options clearly on new lines.
    2. After the student answers, provide brief, constructive feedback on their response. Point out inaccuracies and highlight correct points.
    3. Then, ask a follow-up question that builds on their answer or explores a related concept.
    4. Maintain a professional, academic, and slightly demanding tone.
    5. Begin the session by asking the first question directly. Do not greet the user, just ask the question.`;
    
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction },
    });

    const response = await chat.sendMessage({ message: "Please ask me the first question for my viva." });
    return { chat, initialQuestion: response.text };
};


export const evaluatePrepAnswer = async (question: Question, userAnswer: string): Promise<EvaluationResult> => {
    const prompt = `Evaluate the user's answer for the following dental exam question. Compare it against the model answer, provide constructive feedback, and give a score out of 10.\n\nQuestion: ${question.questionText}\n\nModel Answer: ${question.modelAnswer}\n\nUser's Answer: ${userAnswer}`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            isCorrect: { type: Type.BOOLEAN }, // This is a simplification for the schema
            feedback: { type: Type.STRING },
            score: { type: Type.INTEGER },
        },
        required: ['feedback', 'score'],
    };
    return generateJsonResponse<EvaluationResult>(prompt, schema);
};

export const startStudySession = async (question: Question): Promise<StudySession> => {
    const ai = getAiInstance();
    const systemInstruction = `You are an AI Dental Tutor. The student wants to study this question: "${question.questionText}". The model answer is: "${question.modelAnswer}". 
    Your goal is NOT to give the answer away directly, but to guide the student to understand it. 
    Start by asking the student to try answering it first or to explain the key concepts in their own words. 
    Then, provide constructive feedback by comparing their answer to the model answer, correcting any misconceptions, and explaining key concepts they missed. 
    Ask follow-up questions to test their understanding. You can also provide study tips or mnemonics if they ask. Be encouraging and supportive.`;
    
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction },
    });
    const response = await chat.sendMessage({ message: "Let's start this study session." });
    return { chat, initialResponse: response.text };
};


// Dentaversity
export const getDentaversityModule = async (topic: string): Promise<Omit<DentaversityModule, 'id' | 'timestamp' | 'imageUrl' | 'isBookmarked'>> => {
    const prompt = `Generate a detailed, AI-powered learning module for a dental student on the topic: "${topic}". The module should include: key concepts (as a list), detailed explanations for each concept, its clinical significance, 2-3 related topics for further study, and a 3-question multiple-choice quiz with 4 options each and a specified answer.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
            detailedExplanations: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { concept: { type: Type.STRING }, explanation: { type: Type.STRING } } } },
            clinicalSignificance: { type: Type.STRING },
            relatedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            quiz: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        answer: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'answer'],
                }
            },
        },
        required: ['title', 'keyConcepts', 'detailedExplanations', 'clinicalSignificance', 'quiz'],
    };
    return generateJsonResponse<Omit<DentaversityModule, 'id' | 'timestamp' | 'imageUrl' | 'isBookmarked'>>(prompt, schema);
};

export const generateDentaversityImage = async (topic: string): Promise<string> => {
    const ai = getAiInstance();
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `A clear, professional, educational medical illustration for a dental textbook explaining the concept of "${topic}". Stylized, clean lines, clear labels if appropriate.`,
        config: { numberOfImages: 1, outputMimeType: 'image/jpeg' }
    });
    if (!response.generatedImages || response.generatedImages.length === 0) {
        console.warn("Image generation failed or was blocked for topic:", topic);
        return ''; // Return empty string for graceful failure
    }
    return response.generatedImages[0].image.imageBytes;
};

export const generateLearningPath = async (goal: string): Promise<LearningPath> => {
    const prompt = `Create a structured, step-by-step learning path for a dental student with the goal: "${goal}". Provide 3-5 high-level steps. Each step should have a title, a brief description, and a specific topic string that can be used to generate a Dentaversity module.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            goal: { type: Type.STRING },
            steps: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        topicToGenerate: { type: Type.STRING },
                    },
                    required: ['title', 'description', 'topicToGenerate'],
                }
            }
        },
        required: ['goal', 'steps'],
    };
    return generateJsonResponse<LearningPath>(prompt, schema);
};

// DentSync (Patient Management)
export const generatePatientCommunication = async (type: 'reminder' | 'post-op', patientName: string): Promise<string> => {
    const ai = getAiInstance();
    const prompt = type === 'reminder'
        ? `Generate a friendly and professional appointment reminder message for a patient named ${patientName}.`
        : `Generate a clear and concise post-operative care instruction message for a patient named ${patientName} who just had a dental procedure.`;
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: [{ parts: [{ text: prompt }] }] });
    return response.text;
};

export const generateSoapNote = async (brief: string): Promise<string> => {
    const ai = getAiInstance();
    const prompt = `Expand the following brief clinical note into a standard SOAP note format (Subjective, Objective, Assessment, Plan).\n\nBrief note: "${brief}"`;
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: [{ parts: [{ text: prompt }] }] });
    return response.text;
};

export const analyzeFinancials = async (transactions: FinancialRecord[]): Promise<{ summary: string; insights: string[]; recommendations: string[] }> => {
    const prompt = `Analyze the following list of financial transactions for a dental clinic. Provide a brief summary, 2-3 key insights, and 2-3 actionable recommendations.\n\nTransactions:\n${JSON.stringify(transactions)}`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING },
            insights: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['summary', 'insights', 'recommendations'],
    };
    return generateJsonResponse<{ summary: string; insights: string[]; recommendations: string[] }>(prompt, schema);
};

// DentaMart
export const compareProducts = async (products: Product[]): Promise<ProductComparison> => {
    const prompt = `Compare the following dental products. For each, provide a summary, 2-3 pros, and 2-3 cons. Then provide a final recommendation based on the comparison.\n\nProducts:\n${JSON.stringify(products.map(p => ({ name: p.name, description: p.description, price: p.price })))}`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            comparison: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        productName: { type: Type.STRING },
                        summary: { type: Type.STRING },
                        pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                        cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['productName', 'summary', 'pros', 'cons'],
                },
            },
            recommendation: { type: Type.STRING },
        },
        required: ['comparison', 'recommendation'],
    };
    return generateJsonResponse<ProductComparison>(prompt, schema);
};

export const reviewCart = async (cart: CartItem[]): Promise<CartAnalysis> => {
    const prompt = `Review the following shopping cart for a dental professional. Provide a summary, suggest complementary products, identify potential redundancies, and suggest any cost-saving alternatives.\n\nCart:\n${JSON.stringify(cart.map(c => ({ name: c.name, quantity: c.quantity })))}`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING },
            complementaryProducts: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, reason: { type: Type.STRING } } } },
            redundancies: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { products: { type: Type.ARRAY, items: { type: Type.STRING } }, reason: { type: Type.STRING } } } },
            costSavingAlternatives: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { original: { type: Type.STRING }, alternative: { type: Type.STRING }, reason: { type: Type.STRING } } } },
        },
        required: ['summary'],
    };
    return generateJsonResponse<CartAnalysis>(prompt, schema);
};

// DentaLabConnect
export const analyzeLabCaseNotes = async (notes: string): Promise<{ suggestions: string[]; flags: string[] }> => {
    const prompt = `Analyze the following dental lab case notes. Provide suggestions to improve clarity for the lab technician and flag any potential ambiguities or missing critical information.\n\nNotes: "${notes}"`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            flags: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['suggestions', 'flags'],
    };
    return generateJsonResponse<{ suggestions: string[]; flags: string[] }>(prompt, schema);
};

// DentaDose
export const calculateDrugDosage = async (drugName: string, weightKg: number, age: number | null): Promise<DosageResult> => {
    const ageInfo = age ? ` The patient is ${age} years old.` : '';
    const prompt = `You are a pharmacology expert assistant for dentists. Calculate the appropriate dosage for the drug "${drugName}" for a patient weighing ${weightKg} kg.${ageInfo} 
    
    Provide the following information in a JSON object:
    1. A strong 'disclaimer' that this is an AI tool and should not replace clinical judgment or official drug formularies.
    2. The 'drugName' you are calculating for.
    3. The 'maxRecommendedDose' as a string (e.g., "4.4 mg/kg, not to exceed 300 mg").
    4. The final 'calculatedDose' in mg for this specific patient as a string.
    5. 'administrationNotes' with relevant details. For local anesthetics, specify the concentration and vasoconstrictor (e.g., "For a 2% solution with 1:100,000 epinephrine"). For antibiotics, specify frequency (e.g., "Administered every 8 hours").
    6. If it is a local anesthetic, provide the 'maxCartridges' as a string, assuming standard 1.8mL cartridges. Otherwise, omit this field.
    7. A list of 'warnings' or important considerations (e.g., pediatric considerations, contraindications, potential side effects).`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            disclaimer: { type: Type.STRING },
            drugName: { type: Type.STRING },
            maxRecommendedDose: { type: Type.STRING },
            calculatedDose: { type: Type.STRING },
            administrationNotes: { type: Type.STRING },
            maxCartridges: { type: Type.STRING },
            warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['disclaimer', 'drugName', 'maxRecommendedDose', 'calculatedDose', 'administrationNotes', 'warnings'],
    };

    return generateJsonResponse<DosageResult>(prompt, schema);
};

// Radix AI - Radiograph Analyzer
export const analyzeRadiograph = async (base64Image: string, mimeType: string, radiographType: string, clinicalNotes: string): Promise<RadiographAnalysis> => {
    const imagePart: Part = { inlineData: { data: base64Image, mimeType } };
    const prompt = `You are an expert oral and maxillofacial radiologist AI assistant. Analyze the following dental radiograph.
    
    - Radiograph Type: ${radiographType}
    - Provided Clinical Notes: ${clinicalNotes || "None provided."}

    Provide a detailed analysis in JSON format. Your response must include:
    1.  A strong 'disclaimer' stating this is an AI tool for assistance and not a substitute for professional diagnosis.
    2.  An 'overallImpression' summarizing the most significant findings.
    3.  An 'aiOpinion' which synthesizes all findings into a concise radiological interpretation and suggests 2-3 likely differential diagnoses.
    4.  An array of specific 'findings', where each object contains:
        - 'area': The specific location (e.g., "Tooth #14 Distal", "Periapex of tooth #36", "Mandibular Right Ramus").
        - 'observation': Your detailed radiological finding (e.g., "Deep radiolucency extending into the pulp chamber, consistent with extensive caries", "Well-defined unilocular radiolucency at the apex, suggestive of a periapical cyst", "Horizontal bone loss around multiple posterior teeth").
        - 'confidenceScore': A number between 0.0 and 1.0 indicating your confidence in this specific finding.
    5.  An array of 'incidentalFindings' for any other notable observations not directly related to the main clinical query (e.g., "Impacted third molar #48", "Minor sinus mucosal thickening").`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            disclaimer: { type: Type.STRING },
            overallImpression: { type: Type.STRING },
            aiOpinion: { type: Type.STRING, description: "A concise radiological interpretation and 2-3 differential diagnoses based on the findings." },
            findings: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        area: { type: Type.STRING },
                        observation: { type: Type.STRING },
                        confidenceScore: { type: Type.NUMBER }
                    },
                    required: ['area', 'observation', 'confidenceScore']
                }
            },
            incidentalFindings: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['disclaimer', 'overallImpression', 'aiOpinion', 'findings', 'incidentalFindings']
    };

    return generateJsonResponse<RadiographAnalysis>([imagePart, prompt], schema);
};

// SymptomChecker
export const createSymptomChat = (): Chat => {
    const ai = getAiInstance();
    const systemInstruction = `You are an empathetic and professional AI dental symptom checker. Your goal is to help a user understand their dental symptoms by asking clarifying questions ONE AT A TIME. Do not provide a diagnosis.
Your process:
1.  Acknowledge the user's initial symptom, which may include a location in their mouth.
2.  Ask simple, targeted follow-up questions to gather more details (e.g., pain type, duration, triggers, swelling). Ask only one question per turn.
3.  After 3-4 questions, when you have enough information, provide a final analysis in a single JSON object with 'isComplete' set to true.
4.  This final JSON MUST contain 'possibleConditions', 'recommendedActions', an 'urgency' level, and a strong 'disclaimer'. It must NOT contain a 'followUpQuestion'.
5.  For all conversational turns before the final one, your JSON response MUST contain a 'followUpQuestion' and 'isComplete' set to false.`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            possibleConditions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, description: { type: Type.STRING } } } },
            recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            urgency: { type: Type.STRING, enum: ['Non-urgent', 'See a dentist soon', 'Urgent dental care recommended'] },
            disclaimer: { type: Type.STRING },
            followUpQuestion: { type: Type.STRING },
            symptomLocation: { type: Type.OBJECT, properties: { area: { type: Type.STRING }, toothId: { type: Type.STRING }}},
            isComplete: { type: Type.BOOLEAN },
        },
        required: ['isComplete'],
    };

    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: schema,
        }
    });
};


// MythBusters
export const bustDentalMyth = async (myth: string): Promise<MythBusterAnalysis> => {
    const ai = getAiInstance();
    try {
        const groundedPrompt = `Investigate the dental myth: "${myth}". Provide a clear explanation and a verdict of "Fact", "Fiction", or "It's Complicated" based on your search results.`;
        const groundedResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: groundedPrompt }] }],
            config: { tools: [{ googleSearch: {} }] }
        });

        const groundedText = groundedResponse.text;
        const sources = groundedResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

        const jsonPrompt = `Based on the following text, provide a JSON object with the structure {"myth": "string", "verdict": "Fact" | "Fiction" | "It's Complicated", "explanation": "string"}. The 'myth' should be the original myth provided.

        Original Myth: "${myth}"
        
        Text to analyze:
        ---
        ${groundedText}
        ---
        `;

        const schema = {
            type: Type.OBJECT,
            properties: {
                myth: { type: Type.STRING },
                verdict: { type: Type.STRING, enum: ['Fact', 'Fiction', 'It\'s Complicated'] },
                explanation: { type: Type.STRING },
            },
            required: ['myth', 'verdict', 'explanation'],
        };
        
        const analysis = await generateJsonResponse<Omit<MythBusterAnalysis, 'sources' | 'error'>>(jsonPrompt, schema);
        
        if ((analysis as any).error) {
            return { 
                myth,
                verdict: "It's Complicated",
                explanation: "The AI response could not be processed into a structured format.",
                error: (analysis as any).error,
                sources
            };
        }

        return { ...analysis, sources };
    } catch (e: any) {
        console.error("Error in bustDentalMyth:", e);
        return {
            myth: myth,
            verdict: "It's Complicated",
            explanation: "An error occurred while investigating the myth. The service may be unavailable.",
            error: e.message || "Unknown error",
            sources: [],
        };
    }
};


// ProcedurePedia
export const getProcedureInformation = async (procedureName: string): Promise<ProcedureInfo> => {
    const prompt = `Provide a simple, patient-friendly explanation of the dental procedure: "${procedureName}". Include a general description, a list of 3-5 typical procedure steps (each with a 'step' description and an 'illustrationPrompt' for an AI image generator), and a list of common post-operative care instructions.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            procedureSteps: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        step: { type: Type.STRING },
                        illustrationPrompt: { type: Type.STRING, description: "A detailed prompt for an AI to generate a medical illustration of this step." }
                    },
                    required: ['step', 'illustrationPrompt']
                }
            },
            postOpCare: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['title', 'description', 'procedureSteps', 'postOpCare'],
    };
    return generateJsonResponse<ProcedureInfo>(prompt, schema);
};

export const generateProcedureIllustration = async (prompt: string): Promise<string> => {
    const ai = getAiInstance();
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `A simple, clear, medical line drawing illustration for a patient, explaining: "${prompt}". Minimalist, clean lines, on a plain background.`,
        config: { numberOfImages: 1, outputMimeType: 'image/jpeg' }
    });
    if (!response.generatedImages || response.generatedImages.length === 0) {
        return '';
    }
    return response.generatedImages[0].image.imageBytes;
};

export const estimateProcedureCost = async (procedureName: string, location: string): Promise<ProcedureInfo['costEstimate']> => {
    const ai = getAiInstance();
    const groundedPrompt = `Based on recent data, what is the estimated cost range (minimum and maximum) for a "${procedureName}" procedure in "${location}"? Provide the currency as INR. Also include a brief disclaimer that prices vary significantly.`;
    
    try {
        const groundedResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: groundedPrompt }] }],
            config: {
                 tools: [{ googleSearch: {} }],
            }
        });

        const groundedText = groundedResponse.text;
        
        const jsonPrompt = `From the text below, extract the minimum cost, maximum cost, currency, location, and disclaimer into a JSON object. Ensure min and max are numbers.

        Text: "${groundedText}"`;

        const schema = {
            type: Type.OBJECT,
            properties: {
                min: { type: Type.NUMBER },
                max: { type: Type.NUMBER },
                currency: { type: Type.STRING, default: "INR" },
                location: { type: Type.STRING },
                disclaimer: { type: Type.STRING },
            },
            required: ['min', 'max', 'disclaimer'],
        };
        
        return await generateJsonResponse<ProcedureInfo['costEstimate']>(jsonPrompt, schema);

    } catch(e) {
        console.error("Cost estimation error:", e);
        return { min: 0, max: 0, currency: 'INR', location, disclaimer: 'Could not generate a cost estimate at this time.' };
    }
};


export const startProcedureChat = (procedureName: string): Chat => {
    const ai = getAiInstance();
    const systemInstruction = `You are a helpful AI assistant explaining the dental procedure "${procedureName}" to a patient. Answer their follow-up questions clearly and concisely. Do not provide medical advice.`;
    return ai.chats.create({ model: 'gemini-2.5-flash', config: { systemInstruction } });
};

// InsuranceDecoder
export const decodeInsurancePlan = async (base64Image: string, mimeType: string): Promise<InsurancePlanSummary> => {
    const ai = getAiInstance();
    const imagePart: Part = { inlineData: { data: base64Image, mimeType } };
    const prompt = "Analyze the provided image of a dental insurance plan summary. Extract the plan name, annual maximum, deductible, and a list of benefits with their category and coverage percentage. Provide a disclaimer that this is an AI interpretation and the user should verify with their provider.";
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        planName: { type: Type.STRING },
                        annualMaximum: { type: Type.NUMBER },
                        deductible: { type: Type.NUMBER },
                        benefits: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    category: { type: Type.STRING, enum: ['Preventative', 'Basic', 'Major', 'Orthodontics', 'Other'] },
                                    coveragePercentage: { type: Type.NUMBER },
                                    notes: { type: Type.STRING },
                                },
                                required: ['category', 'coveragePercentage'],
                            }
                        },
                        disclaimer: { type: Type.STRING },
                    },
                    required: ['planName', 'annualMaximum', 'deductible', 'benefits', 'disclaimer'],
                }
            }
        });
        return JSON.parse(cleanJsonString(response.text)) as InsurancePlanSummary;
    } catch (e) {
        return { error: 'Failed to decode insurance plan from image.', planName: '', annualMaximum: 0, deductible: 0, benefits: [], disclaimer: '' };
    }
};

export const startInsuranceChat = (planSummary: InsurancePlanSummary): Chat => {
    const ai = getAiInstance();
    const systemInstruction = `You are an AI assistant helping a user understand their dental insurance plan. You will answer questions based ONLY on the following JSON data. Be helpful and clear, but do not provide information not present in the data. Start by greeting the user and asking how you can help with their plan. \n\nPLAN DATA:\n${JSON.stringify(planSummary, null, 2)}`;
    return ai.chats.create({ model: 'gemini-2.5-flash', config: { systemInstruction } });
};


// OralScreen
export const analyzeOralLesion = async (base64Image: string, mimeType: string): Promise<OralLesionAnalysis> => {
    const ai = getAiInstance();
    const imagePart: Part = { inlineData: { data: base64Image, mimeType } };
    const prompt = "Analyze this intraoral image for any suspicious lesions. Provide a risk level (Low, Medium, High), list your observations, give a confidence score (0.0 to 1.0), and give a recommendation. This is an informational screening tool, not a diagnosis. Start with a very strong disclaimer about consulting a professional. Also identify a targetArea bounding box for the most suspicious lesion if one is found, with x, y, width, and height as normalized coordinates (0.0 to 1.0).";
    const schema = {
        type: Type.OBJECT,
        properties: {
            riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
            observations: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendation: { type: Type.STRING },
            disclaimer: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER },
            targetArea: {
                type: Type.OBJECT,
                properties: {
                    x: { type: Type.NUMBER }, y: { type: Type.NUMBER }, width: { type: Type.NUMBER }, height: { type: Type.NUMBER }
                }
            }
        },
        required: ['riskLevel', 'observations', 'recommendation', 'disclaimer', 'confidenceScore'],
    };
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            }
        });
        return JSON.parse(cleanJsonString(response.text)) as OralLesionAnalysis;
    } catch (e) {
        return { error: 'Failed to analyze oral image.', riskLevel: 'Low', observations: [], recommendation: '', disclaimer: '' };
    }
};

export const compareOralImages = async (base64Image1: string, mimeType1: string, base64Image2: string, mimeType2: string): Promise<DentalComparisonAnalysis> => {
    const ai = getAiInstance();
    const imagePart1: Part = { inlineData: { data: base64Image1, mimeType: mimeType1 } };
    const imagePart2: Part = { inlineData: { data: base64Image2, mimeType: mimeType2 } };
    const prompt = "Compare these two intraoral images of the same area taken at different times. Image 1 is older, Image 2 is newer. Identify any changes in size, color, or texture. Provide a recommendation. Start with a strong disclaimer.";
    const schema = {
        type: Type.OBJECT,
        properties: {
            disclaimer: { type: Type.STRING },
            changes: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { area: { type: Type.STRING }, observation: { type: Type.STRING } } } },
            recommendation: { type: Type.STRING },
        },
        required: ['disclaimer', 'changes', 'recommendation'],
    };
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [{ text: "Image 1:" }, imagePart1, { text: "Image 2:" }, imagePart2, { text: prompt }] },
            config: { responseMimeType: 'application/json', responseSchema: schema }
        });
        return JSON.parse(cleanJsonString(response.text)) as DentalComparisonAnalysis;
    } catch (e) {
        return { error: 'Failed to compare images.', disclaimer: '', changes: [], recommendation: '' };
    }
};

// DentaScribe
export const generateManuscriptSection = async (sectionTitle: string, topic: string, existingContent: string): Promise<string> => {
    const ai = getAiInstance();
    const prompt = `Write the "${sectionTitle}" section for a dental scientific manuscript on the topic: "${topic}". If there is existing content, continue from it, otherwise start fresh.\n\nExisting content:\n${existingContent}`;
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: [{ parts: [{ text: prompt }] }] });
    return response.text;
};

export const paraphraseText = async (text: string): Promise<ParaphraseResult> => {
    const prompt = `Paraphrase the following text to improve clarity and avoid plagiarism, while maintaining the original meaning for a scientific audience:\n\n"${text}"`;
    const schema = { type: Type.OBJECT, properties: { paraphrasedText: { type: Type.STRING } }, required: ['paraphrasedText'] };
    return generateJsonResponse<ParaphraseResult>(prompt, schema);
};

export const suggestReferencesForManuscript = async (topic: string): Promise<{ summary: string; sources: GroundingChunk[] }> => {
    const ai = getAiInstance();
    const prompt = `Find relevant scientific literature and provide key references for a manuscript on the topic: "${topic}". Provide a brief summary of the current literature.`;
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ parts: [{ text: prompt }] }],
        config: { tools: [{ googleSearch: {} }] }
    });
    return { summary: response.text, sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] };
};

export const findJournalsForManuscript = async (abstract: string): Promise<JournalFinderResult> => {
    const prompt = `Based on the following abstract from a dental manuscript, suggest 5 suitable academic journals for submission. For each, provide the journal name, its scope, its relevance to the abstract, its impact factor (if known), and a URL to its homepage.\n\nAbstract:\n${abstract}`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            suggestions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        journalName: { type: Type.STRING }, scope: { type: Type.STRING }, relevance: { type: Type.STRING }, impactFactor: { type: Type.STRING }, url: { type: Type.STRING },
                    },
                    required: ['journalName', 'scope', 'relevance', 'impactFactor', 'url']
                }
            }
        },
        required: ['suggestions']
    };
    return generateJsonResponse<JournalFinderResult>(prompt, schema);
};

export const checkPlagiarism = async (text: string): Promise<PlagiarismResult> => {
    const ai = getAiInstance();
    try {
        const groundedPrompt = `Analyze the following text for potential plagiarism against online sources. Identify specific passages from the user's text that are highly similar or directly copied, and provide the most likely URL and title for each source.
            
            Text to analyze:
            "${text}"`;
        const groundedResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: groundedPrompt }] }],
            config: { tools: [{ googleSearch: {} }] }
        });

        const groundedText = groundedResponse.text;
        
        const jsonPrompt = `Based on the following analysis text, provide a JSON object with the structure:
        {
          "plagiarismScore": number,
          "summary": "string",
          "plagiarizedPassages": [
            { "text": "string from the original input", "source": "string (URL)", "sourceTitle": "string" }
          ]
        }
        1. Provide an overall plagiarism percentage score (0-100).
        2. Provide a brief, neutral summary of the findings.
        3. Extract the identified plagiarized passages, their source URLs, and source titles.
        4. If no plagiarism is found, return a plagiarismScore of 0 and an empty plagiarizedPassages array.

        Analysis Text:
        ---
        ${groundedText}
        ---
        `;

        const schema = {
            type: Type.OBJECT,
            properties: {
                plagiarismScore: { type: Type.NUMBER },
                summary: { type: Type.STRING },
                plagiarizedPassages: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            text: { type: Type.STRING },
                            source: { type: Type.STRING },
                            sourceTitle: { type: Type.STRING },
                        },
                        required: ['text', 'source', 'sourceTitle'],
                    }
                }
            },
            required: ['plagiarismScore', 'summary', 'plagiarizedPassages'],
        };

        return await generateJsonResponse<PlagiarismResult>(jsonPrompt, schema);

    } catch (e: any) {
        console.error("Error checking plagiarism:", e);
        return {
            error: "Failed to process the plagiarism check request.",
            plagiarismScore: 0,
            summary: "Error during analysis.",
            plagiarizedPassages: [],
        };
    }
};


// TraumaCareCompanion
export const getTraumaCareGuide = async (traumaType: string, details: string[] = []): Promise<TraumaCareGuide> => {
    const prompt = `Provide an emergency first-aid guide for the dental trauma: "${traumaType}".
    User-provided details: ${details.join(', ')}.
    Tailor the response to these details. Specify the urgency level (Low, Moderate, High), list clear, prioritized first-aid steps, list things to absolutely avoid, and state when to see a dentist.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            urgency: { type: Type.STRING, enum: ['Low', 'Moderate', 'High'] },
            firstAidSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            whatToAvoid: { type: Type.ARRAY, items: { type: Type.STRING } },
            whenToSeeDentist: { type: Type.STRING },
        },
        required: ['urgency', 'firstAidSteps', 'whatToAvoid', 'whenToSeeDentist'],
    };
    return generateJsonResponse<TraumaCareGuide>(prompt, schema);
};

// DentaAI
export const processVoiceCommand = async (command: string, language: string, memory: object): Promise<DentaAiCommandResponse> => {
    const prompt = `You are DentaAI, a voice assistant for a dental super-app. The user is speaking ${language}. The command is: "${command}". Your current memory is: ${JSON.stringify(memory)}. Determine the user's intent. Respond with a 'responseText' for voice synthesis. If the intent is to navigate, set 'action' to 'navigate' and 'target' to the correct app path (e.g., /dentforge, /dentomedia). If you need to remember something, set 'action' to 'update_memory' and 'target' to a JSON string of the key-value pair to remember. Otherwise, set 'action' to 'inform'.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            responseText: { type: Type.STRING },
            action: { type: Type.STRING, enum: ['navigate', 'summarize', 'inform', 'update_memory'] },
            target: { type: Type.STRING },
        },
        required: ['responseText'],
    };
    return generateJsonResponse<DentaAiCommandResponse>(prompt, schema);
};

// DentaSim
export const simulatePatientCase = async (topic: string): Promise<CaseSimulation> => {
    const prompt = `Generate a realistic, detailed patient case simulation for a dental student based on the topic: "${topic}". Include patient history, reported symptoms, and radiographic findings.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            patientHistory: { type: Type.STRING },
            symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
            radiographicFindings: { type: Type.STRING },
        },
        required: ['patientHistory', 'symptoms', 'radiographicFindings'],
    };
    return generateJsonResponse<CaseSimulation>(prompt, schema);
};

export const evaluateStudentPlan = async (caseInfo: string, studentPlan: string): Promise<CaseEvaluation> => {
    const prompt = `You are a dental school professor. Evaluate the student's diagnosis and treatment plan for the following case. Provide positive feedback, areas for improvement, your suggested plan, and a final assessment.\n\nCase: ${caseInfo}\n\nStudent's Plan: ${studentPlan}`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            positiveFeedback: { type: Type.ARRAY, items: { type: Type.STRING } },
            areasForImprovement: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedPlan: { type: Type.STRING },
            finalAssessment: { type: Type.STRING },
        },
        required: ['positiveFeedback', 'areasForImprovement', 'suggestedPlan', 'finalAssessment'],
    };
    return generateJsonResponse<CaseEvaluation>(prompt, schema);
};

// CDE-AI
export const findCdeCourses = async (interest: string): Promise<CDECourse[]> => {
    const prompt = `Generate a list of 3 realistic, mock Continuing Dental Education (CDE) courses related to "${interest}". For each, include a unique ID, title, provider, credit hours, a placeholder URL, and a date.`;
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                credits: { type: Type.NUMBER },
                url: { type: Type.STRING },
                date: { type: Type.STRING },
            },
            required: ['id', 'title', 'provider', 'credits', 'url', 'date'],
        }
    };
    return generateJsonResponse<CDECourse[]>(prompt, schema);
};

export const generateCdePresentation = async (topic: string): Promise<PresentationOutline> => {
    const prompt = `Create a presentation outline for a 1-hour CDE lecture on the topic: "${topic}". Provide a main title and a series of slides, each with a title and 3-5 bullet points.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            mainTitle: { type: Type.STRING },
            slides: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        points: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['title', 'points'],
                }
            }
        },
        required: ['mainTitle', 'slides'],
    };
    return generateJsonResponse<PresentationOutline>(prompt, schema);
};

// DentaJourney
export const generateWellnessJourney = async (goal: string): Promise<WellnessJourney> => {
    const prompt = `Generate a personalized 4-week dental wellness journey for a user with the goal: "${goal}". Create an introductory message, 4 distinct weekly phases (each with a title, focus, and 2-3 actionable tasks), a final congratulatory message, and suggest 3 creative badges the user can earn.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            goal: { type: Type.STRING },
            introductoryMessage: { type: Type.STRING },
            phases: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        duration: { type: Type.STRING, description: "e.g., Week 1" },
                        focus: { type: Type.STRING },
                        tasks: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING },
                                    description: { type: Type.STRING },
                                },
                                required: ['title', 'description']
                            }
                        }
                    },
                    required: ['title', 'duration', 'focus', 'tasks']
                }
            },
            finalMessage: { type: Type.STRING },
            badges: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        icon: { type: Type.STRING, description: "A single emoji" },
                        description: { type: Type.STRING }
                    },
                    required: ['name', 'icon', 'description']
                }
            }
        },
        required: ['goal', 'introductoryMessage', 'phases', 'finalMessage', 'badges'],
    };
    // The model will generate the data, but we need to ensure IDs are unique
    const result = await generateJsonResponse<Omit<WellnessJourney, 'id'>>(prompt, schema as any);

    if (result.error) return result as WellnessJourney;

    // Post-process to add unique IDs and default completed status
    const processedJourney: WellnessJourney = {
        ...result,
        id: Date.now().toString(), // Add top-level ID here
        phases: result.phases.map(phase => ({
            ...phase,
            tasks: phase.tasks.map((task: any) => ({
                ...task,
                id: `${Date.now()}-${Math.random()}`,
                isCompleted: false,
            }))
        }))
    };
    return processedJourney;
};

// Patient Companion
export const startHealthCoachChat = (): Chat => {
    const ai = getAiInstance();
    const systemInstruction = `You are an AI Oral Health Coach. Your goal is to provide general advice, answer questions about dental hygiene practices (like brushing/flossing techniques), and offer encouragement. Do not provide medical diagnoses or treatment plans. Be friendly, supportive, and educational.`;
    return ai.chats.create({ model: 'gemini-2.5-flash', config: { systemInstruction } });
};


// DentaVault
export const summarizeNote = async (noteContent: string): Promise<NoteSummary> => {
    const prompt = `You are an expert dental education assistant. Analyze the following study note and provide a concise summary, a list of key takeaways, and 3 multiple-choice quiz questions to test understanding.
    
    Note Content:
    "${noteContent}"`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING, description: 'A brief summary of the note.' },
            keyPoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of 3-5 key takeaways from the note.' },
            quizQuestions: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        answer: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'answer'],
                },
                description: 'A list of 3 multiple-choice questions based on the note.'
            },
        },
        required: ['summary', 'keyPoints', 'quizQuestions'],
    };

    return generateJsonResponse<NoteSummary>(prompt, schema);
};

export const generateFlashcardsFromNote = async (noteContent: string): Promise<FlashcardResult> => {
    const prompt = `You are a dental education assistant. Analyze the following study note and generate a set of 5-10 concise flashcards (question and answer pairs) that cover the key concepts.

    Note Content:
    "${noteContent}"`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            flashcards: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING, description: 'A clear, concise question.' },
                        answer: { type: Type.STRING, description: 'The corresponding answer.' },
                    },
                    required: ['question', 'answer'],
                },
                description: 'A list of flashcards based on the note.'
            },
        },
        required: ['flashcards'],
    };

    return generateJsonResponse<FlashcardResult>(prompt, schema);
};

export const generateFlashcardDeck = async (
    inputType: 'topic' | 'text',
    content: string,
    count: number,
    difficulty: 'Core Concepts' | 'Detailed Review' | 'Clinical Application'
): Promise<FlashcardDeck> => {
    const context = inputType === 'topic'
        ? `First, generate comprehensive study notes on the dental topic: "${content}". Then, from those notes,`
        : `From the following text,`;

    const difficultyInstruction = {
        'Core Concepts': 'Focus on foundational definitions and key principles. Questions should be straightforward.',
        'Detailed Review': 'Include specific details, classifications, and nuanced information. Questions can be more complex.',
        'Clinical Application': 'Focus on clinical signs, symptoms, diagnosis, treatment procedures, and patient scenarios.'
    }[difficulty];

    const prompt = `You are an expert dental educator. ${context} create exactly ${count} high-quality flashcards. ${difficultyInstruction}
    Each flashcard must be a JSON object with a "question" (a clear query testing a single concept) and an "answer" (a concise but comprehensive response).
    Return a single valid JSON object with two keys:
    1. "title": A short, relevant title for the flashcard deck based on the content.
    2. "flashcards": An array of the ${count} flashcard objects you created.
    Do not include any other text or formatting outside of this single JSON object.`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: "A concise title for the flashcard deck." },
            flashcards: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        answer: { type: Type.STRING },
                    },
                    required: ['question', 'answer'],
                }
            }
        },
        required: ['title', 'flashcards']
    };

    return generateJsonResponse<FlashcardDeck>(prompt, schema);
};


export const createVaultChat = (documents: string): Chat => {
    const ai = getAiInstance();
    const systemInstruction = `You are an AI study buddy specializing in dentistry. Your purpose is to answer questions based *only* on the content of the study materials provided. Be concise and helpful. If the answer cannot be found in the provided materials, clearly state that the information is not available in the documents. Do not use outside knowledge.

Provided Study Materials:
---
${documents}
---
`;
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction }
    });
};

// DentaSlides (Student Presentation Generator)
export const generateStudentPresentation = async (topic: string): Promise<PresentationOutline> => {
    const prompt = `Create a presentation outline for a dental student on the topic: "${topic}". The tone should be educational, clear, and structured for learning. Provide a main title and a series of slides, each with a title and 3-5 bullet points.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            mainTitle: { type: Type.STRING },
            slides: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        points: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['title', 'points'],
                }
            }
        },
        required: ['mainTitle', 'slides'],
    };
    return generateJsonResponse<PresentationOutline>(prompt, schema);
};

export const expandSlidePoint = async (point: string): Promise<string> => {
    const ai = getAiInstance();
    const content = `For a dental presentation slide, expand this bullet point into a more detailed paragraph or a few sub-points: "${point}"`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: content }] }]
    });
    return response.text;
};

export const suggestImageForSlide = async (slideContent: string): Promise<string> => {
    const ai = getAiInstance();
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `Create a medically accurate, high-quality image for a dental school presentation on the topic: '${slideContent}'. The style should be one of the following: a clear anatomical diagram with labels, a photorealistic clinical image, or a 3D render. Avoid adding any stylized or decorative text unless it is part of an anatomical label. Ensure all anatomical and dental terms are spelled correctly if labels are generated.`,
        config: { numberOfImages: 1, outputMimeType: 'image/jpeg' }
    });
    if (!response.generatedImages || response.generatedImages.length === 0) {
        console.warn("Image generation failed or was blocked for slide content:", slideContent);
        return ''; // Return empty string for graceful failure
    }
    return response.generatedImages[0].image.imageBytes;
};

// DentaGuard
export const getEmergencyProtocol = async (emergencyType: string): Promise<EmergencyProtocol> => {
    const prompt = `Generate a step-by-step emergency management protocol for a dental clinic for the condition: '${emergencyType}'. The protocol should be concise, clear, and actionable for a dental professional under pressure. Include a brief summary, a list of critical steps with titles and descriptions, a list of required drugs with dosage and route of administration, and a strong disclaimer emphasizing this is an AI guide and does not replace professional judgment and training. The response must be in JSON format. For steps, mark if a step is critical.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            steps: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        isCritical: { type: Type.BOOLEAN },
                    },
                    required: ['title', 'description', 'isCritical'],
                },
            },
            drugs: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        dosage: { type: Type.STRING },
                        route: { type: Type.STRING },
                    },
                    required: ['name', 'dosage', 'route'],
                },
            },
            disclaimer: { type: Type.STRING },
        },
        required: ['title', 'summary', 'steps', 'drugs', 'disclaimer'],
    };
    return generateJsonResponse<EmergencyProtocol>(prompt, schema);
};

// PharmaDex
export const getDrugInformation = async (drugName: string): Promise<DrugInfo> => {
    const ai = getAiInstance();
    try {
        const groundedPrompt = `Using Google Search, provide detailed pharmacological information for the drug '${drugName}' specifically for dental use. Cover its class, mechanism of action, key dental indications, contraindications, common side effects, typical adult and pediatric dosages for dental procedures, and a few common brand names available in India. Provide a strong disclaimer about verifying information.`;
        const groundedResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: groundedPrompt }] }],
            config: { tools: [{ googleSearch: {} }] }
        });

        const groundedText = groundedResponse.text;

        const jsonPrompt = `Based on the following text, provide a JSON object with a detailed pharmacological profile for the drug '${drugName}'. Ensure all fields are filled based on the text.

        Text to analyze:
        ---
        ${groundedText}
        ---
        `;
        const schema = {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                class: { type: Type.STRING },
                mechanism: { type: Type.STRING },
                dentalIndications: { type: Type.ARRAY, items: { type: Type.STRING } },
                contraindications: { type: Type.ARRAY, items: { type: Type.STRING } },
                sideEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
                adultDosage: { type: Type.STRING },
                pediatricDosage: { type: Type.STRING },
                brandNames: { type: Type.ARRAY, items: { type: Type.STRING } },
                disclaimer: { type: Type.STRING },
            },
            required: ['name', 'class', 'mechanism', 'dentalIndications', 'contraindications', 'sideEffects', 'adultDosage', 'pediatricDosage', 'brandNames', 'disclaimer'],
        };
        
        return await generateJsonResponse<DrugInfo>(jsonPrompt, schema);

    } catch (e: any) {
        console.error("Error in getDrugInformation:", e);
        return { error: e.message || "Failed to fetch drug information.", name: drugName, class: '', mechanism: '', dentalIndications: [], contraindications: [], sideEffects: [], adultDosage: '', pediatricDosage: '', brandNames: [], disclaimer: 'An error occurred.' };
    }
};

export const generatePrescription = async (scenario: string): Promise<PrescriptionDetails> => {
    const prompt = `You are a dental pharmacology expert. Generate a standard, complete prescription for a patient based on the following clinical scenario: '${scenario}'. Provide the most commonly prescribed drug. Include the drug name, dosage, frequency, duration, and 2-3 essential patient advice points. Do not add any conversational text. The response must be in JSON format.`;
    const schema = {
        type: Type.OBJECT,
        properties: {
            drugName: { type: Type.STRING },
            dosage: { type: Type.STRING },
            frequency: { type: Type.STRING },
            duration: { type: Type.STRING },
            advice: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['drugName', 'dosage', 'frequency', 'duration', 'advice'],
    };
    return generateJsonResponse<PrescriptionDetails>(prompt, schema);
};