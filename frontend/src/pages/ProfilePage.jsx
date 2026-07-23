import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../api/config';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User,
    GraduationCap,
    Briefcase,
    Code,
    FileText,
    Save,
    Plus,
    X,
    ChevronRight,
    Sparkles,
    CheckCircle2,
    Trash2
} from 'lucide-react';

const ProfilePage = ({ user, setUser, showToast }) => {
    const navigate = useNavigate();

    // Form States
    // Form States
    const [formData, setFormData] = useState({
        name: user?.name || '',
        age: user?.age || '',
        degree: user?.degree || '',
        university: user?.university || '',
        role: user?.role || '',
        years: user?.years || '',
        summary: user?.bio || ''
    });

    const [skills, setSkills] = useState(user?.skills || []);
    const [newSkill, setNewSkill] = useState('');
    const [extractedResumeText, setExtractedResumeText] = useState('');

    // Sync local state with user prop when it changes (e.g. on navigation back)
    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                age: user.age || '',
                degree: user.education?.split(' from ')[0] || '',
                university: user.education?.split(' from ')[1] || '',
                role: user.experience?.split(' as ')[1] || '',
                years: user.experience?.split(' years')[0] || '',
                summary: user.bio || ''
            });
            setSkills(user.skills || []);
            setExtractedResumeText(user.resume_text || '');
            if (user.resume_filename) {
                setSelectedFile({ name: user.resume_filename });
            } else {
                setSelectedFile(null);
            }
        }
    }, [user]);

    // Initialize selectedFile state with a mock file object if resumeName exists
    const [selectedFile, setSelectedFile] = useState(null);
    const fileInputRef = useRef(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddSkill = (e) => {
        if (e.key === 'Enter' && newSkill.trim()) {
            e.preventDefault();
            if (!skills.includes(newSkill.trim())) {
                setSkills([...skills, newSkill.trim()]);
            }
            setNewSkill('');
        }
    };

    const removeSkill = (skillToRemove) => {
        setSkills(skills.filter(skill => skill !== skillToRemove));
    };

    const handleFileChange = async (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);

            // Upload and parse
            const formData = new FormData();
            formData.append('file', file);

            setLoading(true);
            try {
                showToast('Uploading and analyzing resume...', 'info');
                const res = await axios.post(API_ENDPOINTS.AUTH.RESUME_UPLOAD, formData);

                const { extracted_text, parsed_data } = res.data;
                setExtractedResumeText(extracted_text);

                // Auto-fill form
                if (parsed_data) {
                    setFormData(prev => ({
                        ...prev,
                        name: parsed_data.name || prev.name,
                        age: parsed_data.age || prev.age,
                        // Try to parse education string "Degree from University"
                        degree: parsed_data.education?.split(' from ')[0] || parsed_data.education || prev.degree,
                        university: parsed_data.education?.split(' from ')[1] || prev.university,
                        // Try to parse experience string "X years as Role"
                        role: parsed_data.experience?.split(' as ')[1] || parsed_data.experience || prev.role,
                        years: parsed_data.experience?.split(' years')[0] || prev.years,
                        summary: parsed_data.bio || prev.summary
                    }));

                    if (parsed_data.skills && Array.isArray(parsed_data.skills)) {
                        setSkills(prev => [...new Set([...prev, ...parsed_data.skills])]);
                    }

                    showToast('Resume parsed! Please review the auto-filled details.', 'success');
                }
            } catch (err) {
                console.error('Resume upload failed:', err);
                showToast('Failed to parse resume. You can still fill details manually.', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current.click();
    };

    const handleRemoveResume = async (e) => {
        e.stopPropagation(); // prevent triggering the file input click
        setSelectedFile(null);
        setExtractedResumeText('');
        setSkills([]);
        setFormData(prev => ({
            ...prev,
            degree: '',
            university: '',
            role: '',
            years: '',
            summary: ''
        }));
        if (fileInputRef.current) fileInputRef.current.value = '';
        
        // Immediately update global state so the UI reflects it instantly everywhere
        if (user) {
            const updatedUser = {
                ...user,
                resume_filename: null,
                resume_text: '', // EXPLICITLY clear this so it doesn't leak into the interview!
                education: '',
                experience: '',
                skills: [],
                bio: ''
            };
            setUser(updatedUser);
            
            // Instant backend sync
            try {
                await axios.post(API_ENDPOINTS.AUTH.SIGNUP, {
                    ...updatedUser,
                    password: '' // Empty string so it doesn't overwrite
                });
            } catch (err) {
                console.error("Instant DB sync failed", err);
            }
        }
        
        showToast('Resume removed successfully.', 'success');
    };

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Combine manual summary with full extracted text for maximum context
        // If extractedResumeText already contains the "Full Resume Content" block, we don't want to double-wrap it
        let resumeContent = extractedResumeText;
        if (extractedResumeText.includes('Full Resume Content:')) {
            resumeContent = extractedResumeText.split('Full Resume Content:')[1].trim();
        }

        const finalResumeText = `Candidate Name: ${formData.name}\nRole: ${formData.role}\nExperience: ${formData.years} years\nEducation: ${formData.degree} from ${formData.university}\nSkills: ${skills.join(', ')}\nSummary: ${formData.summary}\n\nFull Resume Content:\n${resumeContent}`;

        const profileData = {
            email: user?.email,
            name: formData.name,
            age: parseInt(formData.age) || 0,
            education: `${formData.degree} from ${formData.university}`,
            experience: `${formData.years} years as ${formData.role}`,
            skills: skills,
            bio: formData.summary,
            resume_text: finalResumeText,
            resume_filename: selectedFile?.name || null
        };

        try {
            await axios.post(API_ENDPOINTS.AUTH.SIGNUP, profileData);

            const updatedUser = {
                ...user,
                ...formData,
                skills,
                bio: formData.summary,
                education: profileData.education,
                experience: profileData.experience,
                resume_filename: selectedFile?.name || null,
                resume_text: profileData.resume_text
            };

            setUser(updatedUser);
            console.log('Profile saved to DB:', updatedUser);
            showToast('Profile saved successfully!', 'success');
        } catch (err) {
            console.error(err);
            showToast(`Failed to save profile: ${err.response?.data?.detail || err.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="center-container" style={{ padding: '4rem 2rem', maxWidth: '64rem' }}>
            <div style={{ marginBottom: '4rem', textAlign: 'center' }}>
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: 'var(--primary-light)',
                    borderRadius: '2rem',
                    marginBottom: '1.5rem',
                    color: 'var(--primary-pastel)',
                    fontWeight: 'bold',
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    border: '2px solid var(--border-pastel)'
                }}>
                    <Sparkles size={16} />
                    <span>Personalize Your Experience</span>
                </div>
                <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Complete Your Profile</h1>
                <p style={{ color: 'var(--text-muted)', fontWeight: '500', fontSize: '1.125rem' }}>This information helps INTERA tailor the interview to your background.</p>
            </div>

            <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div className="grid-responsive">
                    {/* Basic Info */}
                    <section className="block-container" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', justifyContent: 'center' }}>
                            <div style={{ width: '3rem', height: '3rem', background: 'var(--primary-light)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-pastel)' }}>
                                <User size={24} />
                            </div>
                            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Basic Information</h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '0.25rem' }}>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Alex Chen"
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '0.25rem' }}>Age</label>
                                <input
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleInputChange}
                                    placeholder="25"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Education */}
                    <section className="block-container" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', justifyContent: 'center' }}>
                            <div style={{ width: '3rem', height: '3rem', background: 'var(--secondary-pastel)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                <GraduationCap size={24} />
                            </div>
                            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Education</h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '0.25rem' }}>Highest Degree</label>
                                <input
                                    type="text"
                                    name="degree"
                                    value={formData.degree}
                                    onChange={handleInputChange}
                                    placeholder="B.S. in Computer Science"
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '0.25rem' }}>University</label>
                                <input
                                    type="text"
                                    name="university"
                                    value={formData.university}
                                    onChange={handleInputChange}
                                    placeholder="Stanford University"
                                />
                            </div>
                        </div>
                    </section>
                </div>

                {/* Experience */}
                <section className="block-container" style={{ maxWidth: 'none', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', justifyContent: 'center' }}>
                        <div style={{ width: '3rem', height: '3rem', background: 'var(--accent-pastel)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                            <Briefcase size={24} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Professional Experience</h3>
                    </div>
                    <div className="grid-responsive">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '0.25rem' }}>Current/Last Role</label>
                            <input
                                type="text"
                                name="role"
                                value={formData.role}
                                onChange={handleInputChange}
                                placeholder="Software Engineer"
                            />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '0.25rem' }}>Years of Experience</label>
                            <input
                                type="number"
                                name="years"
                                value={formData.years}
                                onChange={handleInputChange}
                                placeholder="3"
                            />
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginLeft: '0.25rem' }}>Experience Summary</label>
                        <textarea
                            name="summary"
                            value={formData.summary}
                            onChange={handleInputChange}
                            style={{ height: '10rem', resize: 'none' }}
                            placeholder="Briefly describe your work history and key achievements..."
                        ></textarea>
                    </div>
                </section>

                {/* Skills */}
                <section className="block-container" style={{ maxWidth: 'none', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', justifyContent: 'center' }}>
                        <div style={{ width: '3rem', height: '3rem', background: 'var(--success-pastel)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-main)' }}>
                            <Code size={24} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Technical Skills</h3>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem', justifyContent: 'center' }}>
                        <AnimatePresence>
                            {skills.map(skill => (
                                <motion.span
                                    key={skill}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    style={{
                                        padding: '0.5rem 1.25rem',
                                        background: 'var(--bg-pastel)',
                                        borderRadius: '0.75rem',
                                        fontSize: '0.875rem',
                                        fontWeight: 'bold',
                                        color: 'var(--text-main)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.75rem',
                                        border: '2px solid var(--border-pastel)'
                                    }}
                                >
                                    {skill}
                                    <button type="button" onClick={() => removeSkill(skill)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                        <X size={16} />
                                    </button>
                                </motion.span>
                            ))}
                        </AnimatePresence>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', maxWidth: '28rem', margin: '0 auto', width: '100%' }}>
                        <input
                            type="text"
                            value={newSkill}
                            onChange={(e) => setNewSkill(e.target.value)}
                            placeholder="Add a skill (e.g. AWS, Docker)"
                        />
                        <button type="button" onClick={handleAddSkill} className="btn btn-secondary" style={{ padding: '0 1.5rem' }}>
                            <Plus size={24} />
                        </button>
                    </div>
                </section>

                {/* Resume Upload */}
                <section
                    className="block-container"
                    onClick={triggerFileInput}
                    style={{
                        maxWidth: 'none',
                        borderStyle: 'dashed',
                        borderWidth: '4px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        cursor: 'pointer',
                        background: selectedFile ? 'var(--primary-light)' : 'rgba(248, 250, 255, 0.3)',
                        padding: '4rem',
                        transition: 'all 0.3s ease',
                        borderColor: selectedFile ? 'var(--primary-pastel)' : 'var(--border-pastel)'
                    }}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                        accept=".pdf,.docx,.txt"
                    />
                    <div style={{
                        width: '5rem',
                        height: '5rem',
                        background: 'var(--bg-pastel)',
                        borderRadius: '1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '2rem',
                        boxShadow: 'var(--shadow-soft)',
                        border: '2px solid var(--border-pastel)',
                        color: selectedFile ? 'var(--primary-pastel)' : 'var(--text-muted)'
                    }}>
                        {selectedFile ? <CheckCircle2 size={40} /> : <FileText size={40} />}
                    </div>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>
                        {selectedFile ? 'Resume Selected' : 'Upload Resume'}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '24rem', fontSize: '1.125rem' }}>
                        {selectedFile ? `File: ${selectedFile.name}` : 'Drag and drop your resume here, or click to browse files'}
                    </p>
                    
                    {selectedFile && (
                        <button 
                            type="button" 
                            onClick={handleRemoveResume}
                            className="btn btn-secondary"
                            style={{ 
                                marginBottom: '2rem', 
                                color: '#ef4444', 
                                borderColor: '#fca5a5',
                                background: '#fef2f2',
                                zIndex: 10
                            }}
                        >
                            <Trash2 size={18} />
                            Remove Resume
                        </button>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
                        <span>PDF</span>
                        <div style={{ width: '6px', height: '6px', background: 'var(--border-pastel)', borderRadius: '50%' }} />
                        <span>DOCX</span>
                        <div style={{ width: '6px', height: '6px', background: 'var(--border-pastel)', borderRadius: '50%' }} />
                        <span>TXT</span>
                        <div style={{ width: '6px', height: '6px', background: 'var(--border-pastel)', borderRadius: '50%' }} />
                        <span>MAX 5MB</span>
                    </div>
                </section>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center', paddingTop: '2rem' }}>
                    <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '1.25rem 4rem', fontSize: '1.125rem' }}>
                        <Save size={24} />
                        {loading ? 'Saving Profile...' : 'Save Profile'}
                        <ChevronRight size={24} />
                    </button>
                    <button type="button" onClick={() => navigate('/interview')} className="btn btn-secondary" style={{ border: 'none', color: 'var(--text-muted)' }}>
                        Skip for now
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProfilePage;
