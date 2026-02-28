import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Star } from 'lucide-react';

interface TeamMemberCardProps {
  name: string;
  role: string;
  description: string;
  avatarColor: string;
  spotlightColor: string;
  animationDelay: string;
  isFounder?: boolean;
}

const TeamMemberCard: React.FC<TeamMemberCardProps> = ({ name, role, description, avatarColor, spotlightColor, animationDelay, isFounder = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameId = useRef<number>(0);
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const card = containerRef.current;
    if (!card) return;

    const updateStyles = () => {
      if (!card) return;
      
      const rect = card.getBoundingClientRect();
      const { x, y } = mousePos.current;
      
      card.style.setProperty('--mouse-x', `${x - rect.left}px`);
      card.style.setProperty('--mouse-y', `${y - rect.top}px`);
      
      const tiltX = (y - rect.top - rect.height / 2) / 20;
      const tiltY = (x - rect.left - rect.width / 2) / -20;
      
      const tiltElement = card.querySelector('.card-tilt') as HTMLElement;
      if (tiltElement) {
          tiltElement.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
      }

      animationFrameId.current = requestAnimationFrame(updateStyles);
    };

    const handleMouseMove = (e: MouseEvent) => {
        mousePos.current = { x: e.clientX, y: e.clientY };
    };
    
    const handleMouseEnter = () => {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = requestAnimationFrame(updateStyles);
    };

    const handleMouseLeave = () => {
        cancelAnimationFrame(animationFrameId.current);
        const tiltElement = card.querySelector('.card-tilt') as HTMLElement;
        if (tiltElement) {
            tiltElement.style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
        }
    };

    card.addEventListener('mouseenter', handleMouseEnter);
    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);
    
    return () => {
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
        card.removeEventListener('mouseenter', handleMouseEnter);
        card.removeEventListener('mousemove', handleMouseMove);
        card.removeEventListener('mouseleave', handleMouseLeave);
    };

  }, []);

  return (
    <div
      className="card-spotlight-container group"
      ref={containerRef}
      style={{ animationDelay, '--spotlight-color': spotlightColor } as React.CSSProperties}
    >
      <div className="card-spotlight"></div>
      <div
        className={`card-tilt bg-surface-dark/50 backdrop-blur-md p-6 rounded-2xl border flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10 transition-all duration-300 ease-in-out aurora-border-glow group-hover:py-8 ${isFounder ? 'founder-card' : ''}`}
      >
        {isFounder && (
          <div className="absolute top-4 right-4 px-3 py-1 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1 z-20">
            <Star size={12} /> FOUNDER
          </div>
        )}
        <div className={`w-28 h-28 rounded-full flex-shrink-0 ${avatarColor} flex items-center justify-center text-5xl font-bold text-white shadow-lg`}>
          {name.split(' ').map(n => n[0]).join('')}
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h3 className="text-2xl font-bold text-text-primary-dark">{name}</h3>
          <p className="text-md font-semibold text-brand-primary">{role}</p>
          <div className="overflow-hidden transition-all duration-500 ease-in-out max-h-0 group-hover:max-h-96">
             <div className="w-16 h-px bg-border-dark/50 my-3 mx-auto sm:mx-0 transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
             <p className="text-text-secondary-dark opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200">{description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};


const coreTeam = [
  {
    name: 'Jaiganesh Murugan',
    role: 'Founder, Creator & Driving Force',
    description: "As the founder and chief architect, Jaiganesh is the visionary force behind DentAssist. Merging his deep expertise in dental science with a mastery of full-stack development and AI integration, he single-handedly conceptualized, designed, and coded the entire platform from the ground up. Every line of code, every pixel-perfect UI element, and every intelligent feature reflects his unwavering commitment to creating a revolutionary tool for the dental community. His leadership continues to drive the app's evolution and innovation.",
    avatarColor: 'bg-gradient-to-br from-purple-500 to-indigo-600',
    spotlightColor: 'rgba(168, 85, 247, 0.2)',
    animationDelay: '0.3s',
  },
  {
    name: 'Suria Prakash',
    role: 'Co-Founder (Concept Development)',
    description: "A key collaborator during the app's formative stages, Suria Prakash was instrumental in the initial brainstorming and concept validation. His insights into the needs of dental students and professionals helped shape the core value proposition of DentAssist. By contributing to early-stage market analysis and feature ideation, he helped lay the strategic groundwork that guided the app's initial direction and purpose.",
    avatarColor: 'bg-gradient-to-br from-teal-500 to-cyan-600',
    spotlightColor: 'rgba(20, 184, 166, 0.2)',
    animationDelay: '0.4s',
  },
  {
    name: 'Manoj Shiyam',
    role: 'Co-Founder & Development Strategist',
    description: "Manoj Shiyam provided critical strategic oversight throughout the development lifecycle. As a co-founder, he played a pivotal role in roadmap planning, defining technical architecture, and ensuring the project remained on track. His expertise in agile methodologies and development strategy was crucial for translating the ambitious vision into a tangible, scalable, and market-ready product, ensuring every development sprint aligned with the long-term goals of DentAssist.",
    avatarColor: 'bg-gradient-to-br from-sky-500 to-blue-600',
    spotlightColor: 'rgba(56, 189, 248, 0.2)',
    animationDelay: '0.5s',
  },
  {
    name: 'Damian',
    role: 'Lead Technical Developer',
    description: "Damian led the charge on the front lines of development, transforming complex requirements into robust, functional code. His expertise was vital in implementing core features, tackling challenging technical hurdles, and ensuring the application's performance and stability. Damian’s hands-on coding and problem-solving skills were fundamental to bringing the intricate functionalities of DentAssist to life.",
    avatarColor: 'bg-gradient-to-br from-green-500 to-emerald-600',
    spotlightColor: 'rgba(34, 197, 94, 0.2)',
    animationDelay: '0.6s',
  },
  {
    name: 'Rahul',
    role: 'Systems & Integration Specialist',
    description: "Rahul was the master of connectivity, responsible for weaving together the app's diverse modules into a seamless, cohesive system. He managed critical integrations with third-party APIs, optimized data flow between the frontend and backend, and maintained the integrity of the overall system architecture. His focus on performance and technical consistency ensured that all features work in harmony, delivering a smooth and reliable user experience.",
    avatarColor: 'bg-gradient-to-br from-yellow-500 to-orange-600',
    spotlightColor: 'rgba(245, 158, 11, 0.2)',
    animationDelay: '0.7s',
  },
  {
    name: 'Krishna Kumar',
    role: 'Cloud Deployment Specialist',
    description: "Krishna Kumar is the guardian of DentAssist's cloud infrastructure, ensuring the app is secure, scalable, and always available to users worldwide. He expertly manages the deployment pipeline, oversees cloud security protocols, and optimizes the infrastructure for high performance and reliability. His work behind the scenes is critical for providing a fast, stable, and trustworthy platform for the entire dental community.",
    avatarColor: 'bg-gradient-to-br from-rose-500 to-red-600',
    spotlightColor: 'rgba(244, 63, 94, 0.2)',
    animationDelay: '0.8s',
  },
];

export const MeetTheTeam: React.FC = () => {
  return (
    <div className="min-h-screen bg-background-dark text-text-primary-dark p-4 sm:p-8 relative overflow-hidden">
        <Link to="/" className="absolute top-6 left-6 flex items-center gap-2 text-text-secondary-dark hover:text-white transition-colors z-20">
            <ArrowLeft size={18} />
            Back to Home
        </Link>
        
        <div className="max-w-5xl mx-auto py-16 animate-fade-in relative z-10">
            <header className="text-center mb-12">
                <h1 className="team-header text-4xl md:text-6xl font-extrabold tracking-tight animate-slide-in-up">
                    The Architects of Innovation
                </h1>
                <p className="mt-4 text-lg text-text-secondary-dark max-w-3xl mx-auto animate-slide-in-up" style={{ animationDelay: '0.1s' }}>
                    A symphony of expertise, passion, and dedication. Meet the core team that transformed a bold vision into DentAssist, led by the singular drive of its founder.
                </p>
            </header>
            
            <div className="my-16 animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
              <svg width="100%" height="20" viewBox="0 0 1200 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 10H1200" stroke="url(#line-gradient)" strokeWidth="2" strokeDasharray="5 5"/>
                <defs>
                  <linearGradient id="line-gradient" x1="0" y1="10" x2="1200" y2="10" gradientUnits="userSpaceOnUse">
                    <stop stopColor="var(--aurora-border)" stopOpacity="0"/>
                    <stop offset="0.5" stopColor="var(--aurora-border)" stopOpacity="1"/>
                    <stop offset="1" stopColor="var(--aurora-border)" stopOpacity="0"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <section>
                <h2 className="text-3xl font-bold text-center mb-10 animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
                    🚀 Core Team
                </h2>
                <div className="space-y-8 stagger-children">
                    {coreTeam.map(member => (
                        <TeamMemberCard 
                            key={member.name} 
                            {...member} 
                            isFounder={member.name === 'Jaiganesh Murugan'} 
                        />
                    ))}
                </div>
            </section>
        </div>
    </div>
  );
};