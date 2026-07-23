import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BrainCircuit,
    ArrowRight,
    ShieldCheck,
    Zap,
    Sparkles,
    Star,
    Users,
    Globe,
    CheckCircle2,
    PlayCircle,
    MessageSquare,
    BarChart3,
    Cpu,
    Layout,
    Shield,
    UserCircle,
    Video
} from 'lucide-react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';

const LandingPage = ({ setIsGuest, isAuthenticated }) => {
    const navigate = useNavigate();

    useEffect(() => {
        document.body.classList.add('landing-page');
        if (isAuthenticated) {
            navigate('/dashboard');
        }
        return () => {
            document.body.classList.remove('landing-page');
        };
    }, [isAuthenticated, navigate]);

    const handleGuest = () => {
        setIsGuest(true);
        setTimeout(() => navigate('/practice'), 10);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="hero-pattern" style={{ minHeight: '100vh', backgroundAttachment: 'fixed' }}>
            <Navbar isAuthenticated={isAuthenticated} />

            {/* Hero Section */}
            <section className="center-container" style={{ paddingTop: '10rem', paddingBottom: '6rem' }}>
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-center"
                    style={{ width: '100%' }}
                >
                    <motion.div variants={itemVariants} style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1.25rem',
                        background: 'var(--primary-light)',
                        borderRadius: '2rem',
                        marginBottom: '2rem',
                        color: 'var(--primary-pastel)',
                        fontWeight: 'bold',
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        border: '2px solid var(--border-pastel)'
                    }}>
                        <Sparkles size={16} />
                        <span>The Future of Interview Prep is Here</span>
                    </motion.div>

                    <motion.h1 variants={itemVariants} style={{ fontSize: 'clamp(2.5rem, 8vw, 5rem)', marginBottom: '1.5rem', lineHeight: 1, fontFamily: 'Outfit' }}>
                        Crush your next <br />
                        <span className="gradient-text">job Interview</span>
                    </motion.h1>

                    <motion.p variants={itemVariants} style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '42rem', margin: '0 auto 3rem', fontWeight: '500' }}>
                        INTERA is a real-time AI to simulate high-stakes interviews tailored to your resume and any job role.
                    </motion.p>

                    <motion.div variants={itemVariants} style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'center', marginBottom: '6rem' }}>
                        <button
                            onClick={() => navigate('/auth', { state: { mode: 'signup' } })}
                            className="btn btn-primary"
                            style={{ padding: '1.25rem 3rem', fontSize: '1.125rem', boxShadow: '0 10px 20px -10px var(--primary-pastel)' }}
                        >
                            Start Practicing Free
                            <ArrowRight size={24} />
                        </button>
                        <button
                            onClick={handleGuest}
                            className="btn btn-secondary"
                            style={{ padding: '1.25rem 3rem', fontSize: '1.125rem' }}
                        >
                            Try Demo
                            <PlayCircle size={24} />
                        </button>
                    </motion.div>

                    {/* Floating Preview Card */}
                    <motion.div
                        variants={itemVariants}
                        className="glass-card floating"
                        style={{
                            maxWidth: '900px',
                            margin: '0 auto',
                            borderRadius: '2rem',
                            padding: '1rem',
                            border: '4px solid var(--border-pastel)',
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{ background: 'var(--bg-pastel)', borderRadius: '1.5rem', padding: '2rem', textAlign: 'left' }}>
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff5f56' }} />
                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ffbd2e' }} />
                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#27c93f' }} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div style={{ background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '1rem', border: '2px solid var(--border-pastel)', maxWidth: '80%' }}>
                                    <p style={{ margin: 0, fontWeight: 'bold', color: 'var(--primary-pastel)', fontSize: '0.75rem', marginBottom: '0.5rem' }}>INTERA AI</p>
                                    <p style={{ margin: 0, fontSize: '1rem' }}>"I see you used Redis for caching in your last project. Why did you choose it over Memcached for that specific use case?"</p>
                                </div>
                                <div style={{ background: 'var(--primary-pastel)', padding: '1.5rem', borderRadius: '1rem', color: 'white', maxWidth: '80%', alignSelf: 'flex-end' }}>
                                    <p style={{ margin: 0, fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '0.5rem', opacity: 0.8 }}>YOU</p>
                                    <p style={{ margin: 0, fontSize: '1rem' }}>"We needed persistence and built-in data structures like Sets and Sorted Sets, which Redis provides natively..."</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </section>

            {/* Features Section */}
            <section id="features" style={{ padding: '8rem 2rem', background: 'transparent' }}>
                <div className="center-container">
                    <div className="text-center" style={{ marginBottom: '5rem' }}>
                        <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>Everything you need to <span className="gradient-text">get hired</span></h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '36rem', margin: '0 auto' }}>
                            Powerful tools designed to simulate real-world interview conditions and provide actionable insights.
                        </p>
                    </div>

                    <div className="grid-responsive">
                        <FeatureCard
                            icon={<Cpu size={32} />}
                            title="Resume-Powered Context"
                            description="Our AI reads your resume and job descriptions to ask hyper-personalized questions that actually matter."
                            color="#0369a1"
                        />
                        <FeatureCard
                            icon={<MessageSquare size={32} />}
                            title="Conversational AI"
                            description="Natural, fluid dialogue that feels like a real human interviewer, not a rigid questionnaire."
                            color="#f472b6"
                        />
                        <FeatureCard
                            icon={<BarChart3 size={32} />}
                            title="Real-time Analytics"
                            description="Get instant scores on accuracy, communication, and confidence as you speak."
                            color="#34d399"
                        />
                    </div>
                </div>
            </section>

            {/* How it Works */}
            <section id="how-it-works" style={{ padding: '8rem 2rem' }}>
                <div className="center-container">
                    <div className="text-center" style={{ marginBottom: '6rem' }}>
                        <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>How it Works</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem' }}>Three simple steps to interview mastery.</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '4rem', width: '100%' }}>
                        <StepCard
                            number="01"
                            title="Upload Resume"
                            description="Upload your resume and the AI will analyze your experience and skills automatically."
                        />
                        <StepCard
                            number="02"
                            title="Choose Topic"
                            description="Select from technical or behavioral topics. INTERA adapts its persona to match the role."
                        />
                        <StepCard
                            number="03"
                            title="Practice & Improve"
                            description="Receive real-time feedback and a detailed performance report after every session."
                        />
                    </div>
                </div>
            </section>

            {/* Social Proof */}
            <section style={{ padding: '6rem 2rem', background: 'transparent' }}>
                <div className="center-container">
                    <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--primary-pastel)', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '4rem' }}>Join 10,000+ candidates from</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4rem', opacity: 0.6 }}>
                        <BrandLogo icon={<Globe size={28} />} name="Google" />
                        <BrandLogo icon={<Users size={28} />} name="Meta" />
                        <BrandLogo icon={<Star size={28} />} name="Amazon" />
                        <BrandLogo icon={<ShieldCheck size={28} />} name="Microsoft" />
                    </div>
                </div>
            </section>



            {/* CTA Section */}
            <section style={{ padding: '10rem 2rem' }}>
                <div className="center-container">
                    <div className="glass-card" style={{
                        padding: '5rem',
                        borderRadius: '3rem',
                        textAlign: 'center',
                        background: 'linear-gradient(135deg, var(--primary-pastel) 0%, #075985 100%)',
                        color: 'white',
                        width: '100%'
                    }}>
                        <h2 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', color: 'white' }}>Ready to land your dream job?</h2>
                        <p style={{ fontSize: '1.25rem', marginBottom: '3rem', opacity: 0.9, maxWidth: '32rem', margin: '0 auto 3rem' }}>
                            Join thousands of candidates who have used INTERA to ace their interviews at top tech companies.
                        </p>
                        <button
                            onClick={() => navigate('/auth', { state: { mode: 'signup' } })}
                            className="btn btn-secondary"
                            style={{ padding: '1.5rem 4rem', fontSize: '1.25rem', border: 'none', background: 'var(--bg-pastel)', color: 'var(--primary-pastel)' }}
                        >
                            Get Started for Free
                            <ArrowRight size={24} />
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: '4rem 2rem', borderTop: '2px solid var(--border-pastel)', background: 'transparent' }}>
                <div className="center-container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '3rem' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                                <div style={{ width: '2.5rem', height: '2.5rem', background: 'var(--primary-pastel)', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                    <BrainCircuit size={20} />
                                </div>
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', fontFamily: 'Outfit' }}>INTERA</span>
                            </div>
                            <p style={{ color: 'var(--text-muted)', maxWidth: '20rem' }}>
                                Empowering candidates with AI-driven interview preparation and real-time feedback.
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '4rem' }}>
                            <FooterLinkGroup title="Product" links={['Features', 'How it Works', 'Pricing']} />
                            <FooterLinkGroup title="Company" links={['About', 'Blog', 'Careers']} />
                            <FooterLinkGroup title="Legal" links={['Privacy', 'Terms', 'Cookies']} />
                        </div>
                    </div>
                    <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--border-pastel)', width: '100%', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        © 2024 INTERA AI. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon, title, description, color }) => (
    <motion.div
        whileHover={{ y: -10 }}
        className="block-container"
        style={{ margin: 0, textAlign: 'center', padding: '3rem' }}
    >
        <div style={{
            width: '5rem',
            height: '5rem',
            background: 'var(--bg-pastel)',
            borderRadius: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 2rem',
            color: color,
            border: `2px solid ${color}20`
        }}>
            {icon}
        </div>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{title}</h3>
        <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{description}</p>
    </motion.div>
);

const StepCard = ({ number, title, description }) => (
    <div style={{ textAlign: 'center' }}>
        <div style={{
            fontSize: '4rem',
            fontWeight: '900',
            color: 'var(--primary-pastel)',
            opacity: 0.25,
            fontFamily: 'Outfit',
            lineHeight: 1,
            marginBottom: '1rem'
        }}>
            {number}
        </div>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>{description}</p>
    </div>
);

const BrandLogo = ({ icon, name }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--text-main)' }}>
        {icon} {name}
    </div>
);

const FooterLinkGroup = ({ title, links }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h4 style={{ fontSize: '1rem', textAlign: 'left', marginBottom: '0.5rem' }}>{title}</h4>
        {links.map(link => (
            <a key={link} href={`#${link.toLowerCase().replace(/\s/g, '-')}`} style={{ textDecoration: 'none', color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>{link}</a>
        ))}
    </div>
);

export default LandingPage;
