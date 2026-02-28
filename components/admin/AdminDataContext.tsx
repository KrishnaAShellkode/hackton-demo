import React, { createContext, useReducer, useContext, ReactNode } from 'react';
import { AdminUser, Post, Product, AdminOrder, CartItem, Job, Event, DirectoryEntry } from '../../types';

// --- MOCK DATA ---
const mockUsers: AdminUser[] = [
    { id: 'u1', name: 'Aarav Sharma', email: 'aarav.s@example.com', avatar: 'https://i.pravatar.cc/150?u=u1', role: 'student', status: 'active', joinedDate: '2024-07-15', postsCount: 2, ordersCount: 1 },
    { id: 'u2', name: 'Dr. Priya Verma', email: 'priya.v@example.com', avatar: 'https://i.pravatar.cc/150?u=u2', role: 'professional', status: 'active', joinedDate: '2024-06-20', postsCount: 5, ordersCount: 3 },
    { id: 'u3', name: 'Rohan Gupta', email: 'rohan.g@example.com', avatar: 'https://i.pravatar.cc/150?u=u3', role: 'public', status: 'active', joinedDate: '2024-07-28', postsCount: 0, ordersCount: 0 },
    { id: 'u4', name: 'Admin User', email: 'admin@demo.com', avatar: 'https://i.pravatar.cc/150?u=u4', role: 'admin', status: 'active', joinedDate: '2024-01-01', postsCount: 0, ordersCount: 0 },
    { id: 'u5', name: 'Suspended Student', email: 'suspended@example.com', avatar: 'https://i.pravatar.cc/150?u=u5', role: 'student', status: 'suspended', joinedDate: '2024-05-10', postsCount: 1, ordersCount: 0 },
];

const mockPosts: Post[] = [
    { id: 1, author: 'Dr. Priya Verma', avatar: 'https://i.pravatar.cc/150?u=u2', time: '2h ago', content: 'Just completed a fascinating case involving a full mouth reconstruction with zirconia crowns.', image: 'https://picsum.photos/seed/dental1/600/400', likes: 128, comments: [], forumId: 'Clinical Cases' },
    { id: 2, author: 'Aarav Sharma', avatar: 'https://i.pravatar.cc/150?u=u1', time: '5h ago', content: 'Struggling with the anatomy of the pterygomandibular space. Any good resources?', likes: 15, comments: [], forumId: 'Student Lounge' },
];

const mockProducts: Product[] = [
    { id: 1, name: 'Composite Finishing Kit', description: 'A comprehensive kit for finishing and polishing composite restorations.', price: 150.00, image: 'https://picsum.photos/seed/p1/400/400', category: 'Instruments', brand: 'DentPro', rating: 4.5, stock: 50 },
    { id: 2, name: 'LED Curing Light', description: 'High-intensity LED curing light with multiple modes.', price: 450.00, image: 'https://picsum.photos/seed/p2/400/400', category: 'Equipment', brand: 'CureFast', rating: 4.8, stock: 20 },
    { id: 3, name: 'Dental Impression Material', description: 'VPS material for precise dental impressions.', price: 85.50, image: 'https://picsum.photos/seed/p3/400/400', category: 'Consumables', brand: 'Imprex', rating: 4.3, stock: 100 },
];

const mockOrders: AdminOrder[] = [
    { id: 'ORD-001', date: '2024-07-15', customerName: 'Dr. Priya Verma', items: [{...mockProducts[1], quantity: 1}], total: 450.00, status: 'Delivered' },
    { id: 'ORD-002', date: '2024-07-28', customerName: 'Aarav Sharma', items: [{...mockProducts[2], quantity: 2}], total: 171.00, status: 'Shipped' },
    { id: 'ORD-003', date: '2024-08-01', customerName: 'Dr. Priya Verma', items: [{...mockProducts[0], quantity: 1}], total: 150.00, status: 'Processing' },
];

const mockJobs: Job[] = [
    { id: 'job-1', title: 'Associate Dentist', company: 'SmileWell Clinic', location: 'Mumbai', description: '...', type: 'Full-time', url: '#', status: 'approved' },
    { id: 'job-pending-1', title: 'Dental Hygienist', company: 'Bright Smiles Dental', location: 'Delhi', description: 'Part-time hygienist needed for our busy clinic. 2 years experience preferred.', type: 'Part-time', url: '#', status: 'pending', submittedBy: 'Dr. Priya Verma' },
    { id: 'job-pending-2', title: 'Dental Assistant Intern', company: 'Modern Dental Care', location: 'Bangalore', description: 'Internship opportunity for final year students. Great learning environment.', type: 'Internship', url: '#', status: 'pending', submittedBy: 'Aarav Sharma' },
];
const mockEvents: Event[] = [
    { id: 'event-1', title: 'National Prosthodontics Conference', date: '2024-10-15', location: 'Online', description: '...', type: 'Conference', url: '#', status: 'approved' },
    { id: 'event-pending-1', title: 'Local Study Club Meetup', date: '2024-09-15', location: 'Mumbai, MH', description: 'Monthly meeting for local dentists to discuss cases.', type: 'Other', url: '#', status: 'pending', submittedBy: 'Dr. Priya Verma' }
];
const mockDirectoryEntries: DirectoryEntry[] = [
    { id: 1, name: 'Dr. Rohan Sharma', specialty: 'General Dentist', location: 'Mumbai, MH', contact: '+91 98765 43210', type: 'Dentist', status: 'approved' },
    { id: 99, name: 'Smile Labs', specialty: 'Aesthetic Crowns', location: 'Pune', contact: 'smile@labs.com', type: 'Technician', status: 'pending', submittedBy: 'Dr. Priya Verma' }
];


// --- STATE MANAGEMENT ---
interface AdminState {
    users: AdminUser[];
    posts: Post[];
    products: Product[];
    orders: AdminOrder[];
    jobs: Job[];
    events: Event[];
    directoryEntries: DirectoryEntry[];
}

export enum AdminActionType {
    UPDATE_USER, DELETE_USER,
    DELETE_POST,
    ADD_PRODUCT, UPDATE_PRODUCT, DELETE_PRODUCT,
    UPDATE_ORDER,
    UPDATE_SUBMISSION,
    DELETE_SUBMISSION,
}

type AdminAction =
    | { type: AdminActionType.UPDATE_USER; payload: AdminUser }
    | { type: AdminActionType.DELETE_POST; payload: { id: number } }
    | { type: AdminActionType.ADD_PRODUCT; payload: Product }
    | { type: AdminActionType.UPDATE_PRODUCT; payload: Product }
    | { type: AdminActionType.DELETE_PRODUCT; payload: { id: number } }
    | { type: AdminActionType.UPDATE_ORDER; payload: AdminOrder }
    | { type: AdminActionType.UPDATE_SUBMISSION; payload: { itemType: 'job' | 'event' | 'directory'; id: string | number; status: 'approved' | 'rejected' } }
    | { type: AdminActionType.DELETE_SUBMISSION; payload: { itemType: 'job' | 'event' | 'directory'; id: string | number } };


const initialState: AdminState = {
    users: mockUsers,
    posts: mockPosts,
    products: mockProducts,
    orders: mockOrders,
    jobs: mockJobs,
    events: mockEvents,
    directoryEntries: mockDirectoryEntries,
};

const adminReducer = (state: AdminState, action: AdminAction): AdminState => {
    switch (action.type) {
        case AdminActionType.UPDATE_USER:
            return { ...state, users: state.users.map(u => u.id === action.payload.id ? action.payload : u) };
        case AdminActionType.DELETE_POST:
            return { ...state, posts: state.posts.filter(p => p.id !== action.payload.id) };
        case AdminActionType.ADD_PRODUCT:
            return { ...state, products: [action.payload, ...state.products] };
        case AdminActionType.UPDATE_PRODUCT:
            return { ...state, products: state.products.map(p => p.id === action.payload.id ? action.payload : p) };
        case AdminActionType.DELETE_PRODUCT:
            return { ...state, products: state.products.filter(p => p.id !== action.payload.id) };
        case AdminActionType.UPDATE_ORDER:
             return { ...state, orders: state.orders.map(o => o.id === action.payload.id ? action.payload : o) };
        case AdminActionType.UPDATE_SUBMISSION: {
            const { itemType, id, status } = action.payload;
            switch (itemType) {
                case 'job': return { ...state, jobs: state.jobs.map(j => j.id === id ? { ...j, status } : j) };
                case 'event': return { ...state, events: state.events.map(e => e.id === id ? { ...e, status } : e) };
                case 'directory': return { ...state, directoryEntries: state.directoryEntries.map(d => d.id === id ? { ...d, status } : d) };
                default: return state;
            }
        }
        case AdminActionType.DELETE_SUBMISSION: {
            const { itemType, id } = action.payload;
             switch (itemType) {
                case 'job': return { ...state, jobs: state.jobs.filter(j => j.id !== id) };
                case 'event': return { ...state, events: state.events.filter(e => e.id !== id) };
                case 'directory': return { ...state, directoryEntries: state.directoryEntries.filter(d => d.id !== id) };
                default: return state;
            }
        }
        default:
            return state;
    }
};

const AdminDataContext = createContext<{
    state: AdminState;
    dispatch: React.Dispatch<AdminAction>;
} | undefined>(undefined);

export const AdminDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(adminReducer, initialState);
    return (
        <AdminDataContext.Provider value={{ state, dispatch }}>
            {children}
        </AdminDataContext.Provider>
    );
};

export const useAdminData = () => {
    const context = useContext(AdminDataContext);
    if (!context) {
        throw new Error('useAdminData must be used within an AdminDataProvider');
    }
    return context;
};