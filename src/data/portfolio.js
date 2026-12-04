export const profile = {
    name: 'Shaik Mansoor Sadhik',
    email: 'mansoorsk115@gmail.com',
    phone: '+91 78930 05305',
    location: 'Hyderabad, India',
    github: 'https://github.com/Mansoorsk12',
    linkedin: 'https://www.linkedin.com/in/mansoorsadhik/',
    leetcode: 'https://leetcode.com/u/Mansoor12/',
    available: true,
    resume: '/Shaik_Mansoor_Sadhik_Resume.pdf',
    profileImage: '',
};

export const basicDetails = {
    eyebrowRole: 'DEVELOPER',
    headline: 'Full Stack Developer',
    technologies: 'Java · React.js · Web Development',
    heroDescription: 'I build responsive web applications and thoughtful digital experiences, combining modern frontend development with Java and problem-solving.',
    availabilityText: 'Open to Software Development Opportunities',
    aboutIntro: 'I’m Shaik Mansoor Sadhik, a Computer Science and Engineering student from Hyderabad, India. I build responsive web applications using React.js, JavaScript, and Java, turning ideas into clean, practical interfaces.',
    education: {
        period: '2023 — 2026',
        institution: 'Sri Sairam Institute of Technology',
        degree: 'B.E. Computer Science and Engineering',
        location: 'Chennai',
        grade: 'CGPA 8.10',
        summary: 'Sri Sairam Institute of Technology, Chennai (2023–2026) · CGPA 8.10.',
        timelineSummary: 'Building with React and Java, practising algorithms, and exploring AI tools.',
    },
    experienceHighlight: {
        title: 'Frontend & Web Internships',
        summary: 'Web Development Intern at Cod Tech IT Solutions (Feb–Apr 2025) and Front-End Intern at Makos Infotech (June 2024).',
    },
    careerGoal: {
        title: 'Full Stack Engineering',
        summary: 'Growing from React.js frontend interfaces into Java backend development to build reliable software.',
    },
    dsa: {
        description: 'Practising arrays, strings, hash maps, sliding windows, linked lists, trees, and dynamic programming.',
        count: '100',
        label: 'problems solved',
    },
};

export const projects = [
    { id: 'explorer', name: 'GitHub Repo Explorer', category: 'Developer Tools', filters: ['React & JavaScript', 'Web Applications', 'Developer Tools'], tags: ['React.js', 'JavaScript', 'GitHub REST API'], description: 'A clearer window into open source. Discover repositories and explore their details, activity, and analytics through the GitHub REST API.', repo: 'github-repo-explorer', demo: 'https://github-repo-explorer-eta-six.vercel.app/', image: '', number: '01' },
    { id: 'commerce', name: 'MansoorMart', category: 'Full Stack · E-commerce', filters: ['React & JavaScript', 'Web Applications', 'Java / Backend'], tags: ['React', 'Spring Boot', 'Java', 'MySQL profile'], description: 'A full-stack e-commerce application with a searchable product catalog, category filters, cart quantity controls, and a checkout flow. The repository includes a Java REST API, H2 demo database, and MySQL configuration. Payments and order persistence are listed as future work.', repo: 'Ecommerce-App', demo: 'https://ecommerce-app-khaki-zeta-36.vercel.app/', image: '', number: '02' },
    { id: 'jobs', name: 'Job Portal', category: 'Web Application', filters: ['React & JavaScript', 'Web Applications'], tags: ['Frontend', 'Responsive UI', 'JavaScript'], description: 'A job portal focused on presenting job-related information through a responsive, user-friendly web interface.', repo: 'job-portal', demo: 'https://v0-job-portal-for-31.vercel.app/', image: '', number: '03' },
    { id: 'tasks', name: 'TaskFlow', category: 'Productivity · Frontend', filters: ['React & JavaScript', 'Web Applications'], tags: ['React', 'JavaScript', 'Vite'], description: 'An early task dashboard built with React and Vite. It displays total, completed, and pending task counters, with actions to increment tasks and completions. A learning project exploring component-based interfaces and local React state.', repo: 'TaskFlow', demo: '', image: '', number: '04' },
    { id: 'chair', name: 'Smart Assistive Chair', category: 'IoT · Academic Project', filters: ['IoT & Academic Projects'], tags: ['IoT', 'Sensor monitoring', 'Assistive technology'], description: 'An academic hardware/software concept supporting safety and independence. Sensors monitor movement and activity, identify abnormal conditions, and trigger caregiver alerts through a simple monitoring interface.', repo: 'Smart-assistive-chair', demo: '', image: '', number: '05' }
];
export const skillGroups = { 'All skills': [], 'Languages': ['Java', 'JavaScript', 'Python'], 'Frontend': ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Tailwind CSS'], 'Backend': ['Core Java', 'MySQL', 'Java backend · Learning'], 'Tools': ['Git', 'GitHub', 'VS Code'], 'Beyond code': ['DSA', 'Problem Solving', 'Prompt Engineering', 'AI & Generative AI'] };
export const achievements = [
    {
        number: '01',
        kicker: 'Selected to explore further.',
        title: 'NPTEL Summer Internship 2026',
        description: 'Selected at IIT Kharagpur under Prof. Sudip Misra.',
        org: 'NPTEL',
        date: '2026',
        // Add certificate image paths in public/certificates/ (e.g. '/certificates/nptel-internship.png')
        certificateImage: '',
        proofLabel: 'View Certificate',
        // Place certificate files in public/certificates/ (e.g. '/certificates/nptel-internship.pdf') or add an external URL
        proofLink: '',
    },
    {
        number: '02',
        kicker: 'A stronger Java foundation.',
        title: 'Core Java – Full Stack Foundation',
        description: 'Completed the Core Java certification.',
        org: 'L&T EduTech',
        date: '',
        certificateImage: '',
        proofLabel: 'View Certificate',
        proofLink: '',
    },
    {
        number: '03',
        kicker: 'Learning the full picture.',
        title: 'Java Full Stack',
        description: 'Completed a Java Full Stack certification.',
        org: 'Wipro',
        date: '',
        certificateImage: '',
        proofLabel: 'View Certificate',
        proofLink: '',
    },
    {
        number: '04',
        kicker: 'Thinking in queries.',
        title: '3-Star SQL badge',
        description: 'Earned a 3-Star SQL badge on HackerRank, as listed in the resume.',
        org: 'HackerRank',
        date: '',
        certificateImage: '',
        proofLabel: 'View Proof',
        proofLink: '',
    },
    {
        number: '05',
        kicker: 'Always a student.',
        title: 'Java Full Stack with React.js & AI',
        description: 'Participated in the National Level Short Term Training Program – 2K24, organized by Sri Sairam Engineering College with Brainovision Solutions.',
        org: 'Technical training',
        date: '2024',
        certificateImage: '',
        proofLabel: 'View Certificate',
        proofLink: '',
    },
];
export const experiences = [
    { date: 'FEB — APR 2025', company: 'Cod Tech IT Solutions', companySuffix: 'Private Limited', role: 'Web Development Intern · Virtual', period: '25 February – 25 April 2025', points: ['Worked on web application improvements with HTML, CSS, and JavaScript.', 'Designed and deployed a personal portfolio website.', 'Practised collaboration and software development workflows.'] },
    { date: 'JUNE 2024', company: 'Makos Infotech', companySuffix: 'Private Limited', role: 'Front-End Development Intern', period: '03 June – 26 June 2024', points: ['Developed a responsive job portal with HTML, CSS, and JavaScript.', 'Implemented structured layouts, form validation, and interactive components.', 'Practised usability and accessible frontend implementation.'] }
];

export function getDefaultPortfolioData() {
    return {
        profile: { ...profile },
        basicDetails: {
            ...basicDetails,
            education: { ...basicDetails.education },
            experienceHighlight: { ...basicDetails.experienceHighlight },
            careerGoal: { ...basicDetails.careerGoal },
            dsa: { ...basicDetails.dsa },
        },
        projects: projects.map((p) => ({
            ...p,
            filters: [...(p.filters || [])],
            tags: [...(p.tags || [])],
        })),
        skillGroups: Object.fromEntries(
            Object.entries(skillGroups).map(([key, list]) => [key, [...list]])
        ),
        experiences: experiences.map((exp) => ({
            ...exp,
            points: [...(exp.points || [])],
        })),
        achievements: achievements.map((item) => ({ ...item })),
    };
}

export function mergePortfolioData(remote) {
    const defaults = getDefaultPortfolioData();
    if (!remote || typeof remote !== 'object') return defaults;

    return {
        profile: { ...defaults.profile, ...(remote.profile || {}) },
        basicDetails: {
            ...defaults.basicDetails,
            ...(remote.basicDetails || {}),
            education: {
                ...defaults.basicDetails.education,
                ...(remote.basicDetails?.education || {}),
            },
            experienceHighlight: {
                ...defaults.basicDetails.experienceHighlight,
                ...(remote.basicDetails?.experienceHighlight || {}),
            },
            careerGoal: {
                ...defaults.basicDetails.careerGoal,
                ...(remote.basicDetails?.careerGoal || {}),
            },
            dsa: {
                ...defaults.basicDetails.dsa,
                ...(remote.basicDetails?.dsa || {}),
            },
        },
        projects: Array.isArray(remote.projects)
            ? remote.projects
            : defaults.projects,
        skillGroups:
            remote.skillGroups && typeof remote.skillGroups === 'object'
                ? { 'All skills': [], ...remote.skillGroups }
                : defaults.skillGroups,
        experiences: Array.isArray(remote.experiences)
            ? remote.experiences
            : defaults.experiences,
        achievements: Array.isArray(remote.achievements)
            ? remote.achievements
            : defaults.achievements,
    };
}
