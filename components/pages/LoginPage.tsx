import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Briefcase, Users, UserCog, ArrowLeft, Mail, Lock } from 'lucide-react';
import { useApiKey } from '../../contexts/ApiKeyContext';
import type { ApiKeyRole } from '../../config/apiKeys';


const roleConfig = {
    student: {
        title: 'Student Portal Login',
        icon: <GraduationCap size={32} />,
        dashboardPath: '/student/dashboard',
        demoUser: 'student@demo.com',
    },
    professional: {
        title: 'Professional Portal Login',
        icon: <Briefcase size={32} />,
        dashboardPath: '/professional/dashboard',
        demoUser: 'prof@demo.com',
    },
    public: {
        title: 'Public Portal Login',
        icon: <Users size={32} />,
        dashboardPath: '/public/dashboard',
        demoUser: 'public@demo.com',
    },
    admin: {
        title: 'Admin Control Panel',
        icon: <UserCog size={32} />,
        dashboardPath: '/admin',
        demoUser: 'admin@demo.com',
    },
    default: {
        title: 'Login',
        icon: <Lock size={32} />,
        dashboardPath: '/',
        demoUser: '',
    }
};

type Role = keyof typeof roleConfig;

export const LoginPage: React.FC = () => {
    const { role } = useParams<{ role: string }>();
    const navigate = useNavigate();
    const { setApiKeyForRole } = useApiKey();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const currentRole = role && role in roleConfig ? role as Role : 'default';
    const { title, icon, dashboardPath, demoUser } = roleConfig[currentRole];

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!email.trim() || !password.trim()) {
            setError('Please enter both email and password.');
            return;
        }
        
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            // On success, set the API key for the role and navigate
            if (currentRole !== 'default') {
                setApiKeyForRole(currentRole as ApiKeyRole);
            }
            navigate(dashboardPath);
        }, 1000);
    };
    
    useEffect(() => {
        if(currentRole === 'default' && role) {
             navigate('/', {replace: true});
        }
    }, [currentRole, role, navigate]);


    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background-dark text-text-primary-dark p-4">
            <Link to="/" className="absolute top-6 left-6 flex items-center gap-2 text-text-secondary-dark hover:text-white transition-colors">
                <ArrowLeft size={18} />
                Back to Role Selection
            </Link>
            
            <div className="w-full max-w-md animate-slide-in-up">
                <div className="bg-surface-dark/60 backdrop-blur-lg border border-border-dark rounded-xl shadow-2xl p-8 aurora-border-glow">
                    <div className="flex items-center justify-center gap-4 mb-6">
                        <span className="text-brand-primary">{icon}</span>
                        <h1 className="text-2xl font-bold text-center text-white">{title}</h1>
                    </div>
                    
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary-dark" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Email Address"
                                className="w-full bg-background-dark border border-border-dark rounded-lg p-3 pl-10 text-text-primary-dark placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
                                required
                            />
                        </div>
                        <div className="relative">
                             <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary-dark" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Password"
                                className="w-full bg-background-dark border border-border-dark rounded-lg p-3 pl-10 text-text-primary-dark placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
                                required
                            />
                        </div>

                        {error && <p className="text-sm text-red-400 text-center">{error}</p>}

                        <div className="flex items-center justify-between">
                            <a href="#" className="text-sm text-text-secondary-dark hover:text-brand-primary transition-colors">Forgot Password?</a>
                        </div>
                        
                        <button 
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-brand-primary text-white font-bold py-3 rounded-lg hover:bg-teal-500 transition-colors disabled:bg-teal-800 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {isLoading ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            ) : (
                                'Login'
                            )}
                        </button>
                    </form>
                </div>
                 {demoUser && (
                    <div className="mt-4 text-center text-xs text-text-secondary-dark p-3 bg-surface-dark/50 rounded-lg border border-border-dark">
                        <p className="font-bold">Demo Credentials:</p>
                        <p>Email: <code className="bg-background-dark px-1 rounded">{demoUser}</code></p>
                        <p>Password: <code className="bg-background-dark px-1 rounded">password</code></p>
                    </div>
                 )}
            </div>
        </div>
    );
};