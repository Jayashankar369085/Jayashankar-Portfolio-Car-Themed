/* =============================================================
   CONTENT SOURCE
   The static dataset below is the source of truth when Supabase is
   unreachable or unconfigured. fetchPublished() is the only network
   call the public site makes; js/remote-content.js maps the rows
   back onto this shape.
   ============================================================= */

export const PROFILE = {
  name: 'Jayashankar',
  fullName: 'Jayashankar P',
  role: 'Software Developer',
  email: 'jayashankaryt14@gmail.com',
  location: 'Bengaluru, Karnataka',
  education: 'B.E. Computer Science & Engineering',
  cgpa: '9.32',
  resume: 'assets/resume/Jayashankar_resume.pdf',
  availability: 'Open to internships & graduate roles'
};

export const SKILLS = [
  {
    name: 'Frontend',
    mode: 'Touring',
    blurb: 'Interfaces that stay legible, fast and honest at every viewport.',
    items: ['HTML', 'CSS', 'JavaScript', 'Bootstrap 5', 'React', 'Responsive Design']
  },
  {
    name: 'Programming',
    mode: 'Track',
    blurb: 'The fundamentals I keep coming back to: data structures, algorithms, clean control flow.',
    items: ['Java', 'Python', 'C', 'C++', 'JavaScript', 'Dart']
  },
  {
    name: 'Backend & APIs',
    mode: 'Sport',
    blurb: 'Services and endpoints that hold up when real clients start calling them.',
    items: ['Node.js', 'Express.js', 'PHP', 'FastAPI', 'REST APIs']
  },
  {
    name: 'Database & Cloud',
    mode: 'All-terrain',
    blurb: 'Relational and document storage, hosted where the application actually runs.',
    items: ['MySQL', 'MongoDB', 'MongoDB Atlas', 'Firebase', 'Firestore']
  },
  {
    name: 'Mobile',
    mode: 'Off-road',
    blurb: 'Cross-platform builds with native-feeling navigation and offline-aware state.',
    items: ['Flutter', 'Dart', 'Firebase Integration', 'REST API Integration']
  },
  {
    name: 'AI/ML & Tools',
    mode: 'Boost',
    blurb: 'Models, computer vision and the tooling that keeps the work reproducible.',
    items: ['Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'MediaPipe', 'Git', 'GitHub']
  }
];

export const PROJECTS = [
  {
    slug: 'mediassist',
    name: 'MediAssist',
    subtitle: 'AI-Powered Smart Medication Management System',
    status: 'In production',
    statusKind: 'building',
    featured: true,
    tech: ['Flutter', 'Dart', 'Firebase', 'Firestore', 'Python', 'FastAPI', 'Scikit-learn', 'Machine Learning', 'REST APIs'],
    short: 'Medication tracking, symptom analysis and doctor appointments in one Flutter application, backed by a FastAPI machine-learning service.',
    overview: [
      'MediAssist is an ongoing Flutter-based healthcare application that combines medication management, artificial intelligence, prescription processing, medical report assistance and doctor appointment services in one mobile application.',
      'The system pairs a Flutter frontend with Firebase services and a Python FastAPI backend. A machine-learning symptom-prediction model analyses selected symptoms and returns a predicted condition, confidence score, description, precautions, medications, diet suggestions and workout recommendations.'
    ],
    problem: 'Medication tracking, symptom analysis and doctor appointments usually live in separate tools and paperwork. MediAssist brings them together in one intelligent mobile application.',
    features: [
      'AI-powered symptom analysis',
      'Machine-learning condition prediction',
      'Prescription OCR processing',
      'Medication reminder system',
      'Medical report interpretation',
      'Doctor discovery and appointment booking',
      'Firebase authentication and Firestore storage',
      'Flutter and REST API integration'
    ],
    contribution: [
      'Leading the four-member development team',
      'Flutter application development and UI implementation',
      'Firebase and authentication integration',
      'Medication reminder module',
      'AI symptom analyser and FastAPI integration',
      'OCR module integration and system testing'
    ],
    cover: 'assets/images/mediassist.jpeg',
    shots: ['assets/images/mediassist-1.jpeg', 'assets/images/mediassist-2.jpeg', 'assets/images/mediassist-3.jpeg'],
    live: null,
    github: 'https://github.com/Jayashankar369085/MediAssist',
    repo: 'https://github.com/Jayashankar369085/MediAssist',
    firstCommit: '2026-07-28',
    firstSha: '52c7621'
  },
  {
    slug: 'intervue',
    name: 'InterVue AI',
    subtitle: 'AI-Powered Voice Interview Platform',
    status: 'Live',
    statusKind: 'live',
    featured: true,
    tech: ['Next.js', 'AI', 'Voice', 'AssemblyAI', 'AWS'],
    short: 'An AI interviewer that runs full mock interviews by voice, asks follow-ups and scores every answer.',
    overview: [
      'InterVue AI is an AI-powered voice interview platform — practice interviews with an AI interviewer that listens, asks follow-ups, and scores your answers.',
      'Built for the month-long AssemblyAI Voice Agent Hackathon, then deployed on AWS Amplify.'
    ],
    problem: 'Interview practice usually needs a partner or static question banks. InterVue AI replaces both with a voice-driven interviewer that responds and follows up like a real one.',
    features: ['Voice-driven mock interviews', 'AI interviewer with follow-up questions', 'Automated answer scoring'],
    contribution: ['Designed and built the full platform', 'Voice interaction and AI interview flow', 'Deployment on AWS Amplify'],
    cover: 'assets/images/intervue.webp',
    shots: [],
    live: 'https://main.dhoxch7krfvdk.amplifyapp.com/',
    github: 'https://github.com/Jayashankar369085/InterVue_AI',
    repo: 'https://github.com/Jayashankar369085/InterVue_AI',
    firstCommit: '2026-09-15',
    firstSha: '2c26254'
  },
  {
    slug: 'verifyi',
    name: 'VeriFYI',
    subtitle: 'Internship & Job Scam Detector for Students',
    status: 'Live',
    statusKind: 'live',
    featured: false,
    tech: ['AI', 'Web', 'Student Safety'],
    short: 'Helps students check whether an internship or job offer is genuine before they apply.',
    overview: [
      'VeriFYI is an AI-powered platform that helps students identify whether internship and job opportunities are genuine or potentially fraudulent.',
      'Built at the WeMakeDevs × AWS Hackathon and deployed on AWS Amplify.'
    ],
    problem: 'Students are frequent targets of fake internship and job offers. VeriFYI gives them a fast way to check an opportunity before they commit personal data, time or money.',
    features: ['AI analysis of internship and job offers', 'Genuine vs potentially fraudulent classification', 'Built specifically for student safety'],
    contribution: ['Designed and built the full platform', 'AI verification flow and interface', 'Deployment on AWS Amplify'],
    cover: 'assets/images/verifyi.webp',
    shots: [],
    live: 'https://main.d1o8jaoxaet2sg.amplifyapp.com/',
    github: 'https://github.com/Jayashankar369085/VeriFYI',
    repo: 'https://github.com/Jayashankar369085/VeriFYI',
    firstCommit: '2026-09-20',
    firstSha: '512f625'
  },
  {
    slug: 'imperial',
    name: 'Imperial Wheels',
    subtitle: 'Luxury Car & Bike Rental Platform',
    status: 'Live',
    statusKind: 'live',
    featured: false,
    tech: ['MongoDB', 'MongoDB Atlas', 'Express.js', 'React', 'Node.js', 'REST APIs', 'Nodemailer'],
    short: 'A MERN rental platform: vehicle discovery and booking for users, approval workflows for administrators.',
    overview: [
      'Imperial Wheels is a MERN-stack luxury car and bike rental platform: a modern vehicle discovery and booking experience for users, with administrative tools for managing vehicles and rental requests.',
      'React interfaces sit on Node.js and Express REST APIs, with MongoDB Atlas for cloud storage and Nodemailer for booking notifications.'
    ],
    problem: 'Browsing and booking luxury rentals usually means calls and paperwork. Imperial Wheels turns discovery, booking and approval into one clean online workflow.',
    features: [
      'Luxury car and motorcycle listings',
      'Detailed vehicle information and galleries',
      'Rental booking workflow',
      'Administrative dashboard',
      'Booking approval and rejection',
      'Email notifications',
      'MongoDB Atlas integration'
    ],
    contribution: [
      'React component architecture',
      'Responsive interfaces',
      'Node.js and Express backend',
      'REST API communication',
      'MongoDB models and Atlas hosting',
      'Administrative booking workflows'
    ],
    cover: 'assets/images/imperial-wheels.jpg',
    shots: ['assets/images/imperial-wheels-1.png', 'assets/images/imperial-wheels-2.png', 'assets/images/imperial-wheels-3.png'],
    live: 'http://imperial-wheels-henna.vercel.app/',
    github: 'https://github.com/Jayashankar369085/imperial-wheels',
    repo: 'https://github.com/Jayashankar369085/imperial-wheels',
    firstCommit: '2026-03-14',
    firstSha: 'f105331'
  }
];

PROJECTS.push(
  {
    slug: 'metro',
    name: 'Bengaluru Metro Route Finder',
    subtitle: 'Graph-Based Metro Route Discovery Application',
    status: 'Completed',
    statusKind: 'done',
    featured: false,
    tech: ['Java', 'Java Swing', 'Graphs', 'DFS', 'HashMap', 'Recursion'],
    short: 'A Java desktop application that finds routes across the Bengaluru metro network using graph traversal.',
    overview: [
      'Bengaluru Metro Route Finder models metro stations and their connections as a graph, then uses Depth First Search with recursion and backtracking to discover routes between stations.',
      'The Java Swing interface reports the route, station count, interchange count and calculated fare.'
    ],
    problem: 'Finding a valid route, interchange count and fare across a metro network is a classic graph problem — this application solves it interactively.',
    features: [
      'Source and destination station selection',
      'Graph-based metro network representation',
      'DFS route discovery with backtracking',
      'Station counting',
      'Interchange detection and counting',
      'Fare calculation'
    ],
    contribution: [
      'HashMap-based graph representation',
      'Depth First Search and recursion',
      'Java Swing GUI and event handling'
    ],
    cover: 'assets/images/metro.png',
    shots: ['assets/images/metro-1.jpg', 'assets/images/metro-2.png', 'assets/images/metro-3.png'],
    live: null,
    github: null
  },
  {
    slug: 'cruzelab',
    name: 'CruzeLab',
    subtitle: 'Interactive Car Customization Platform',
    status: 'Completed',
    statusKind: 'done',
    featured: false,
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap 5', 'PHP', 'MySQL', 'XAMPP'],
    short: 'A web platform for exploring and configuring cars, backed by PHP and MySQL.',
    overview: [
      'CruzeLab is an interactive web application centred on vehicle exploration and customisation through a responsive interface.',
      'It combines HTML, CSS, Bootstrap and JavaScript on the front end with PHP and MySQL behind it.'
    ],
    problem: 'Exploring and customising vehicles online is usually a static catalogue experience — CruzeLab makes it an interactive workflow backed by a real database.',
    features: [
      'Vehicle exploration interface',
      'Interactive customisation workflows',
      'Responsive layouts',
      'PHP backend functionality',
      'MySQL database integration'
    ],
    contribution: ['Front-end interface and interaction', 'PHP backend', 'MySQL schema and queries'],
    cover: 'assets/images/cruzelab.png',
    shots: ['assets/images/cruzelab-1.png', 'assets/images/cruzelab-2.png', 'assets/images/cruzelab-3.png'],
    live: null,
    github: 'https://github.com/Jayashankar369085/cruzelab',
    repo: 'https://github.com/Jayashankar369085/cruzelab',
    firstCommit: '2025-07-26',
    firstSha: '39bb1bb'
  },
  {
    slug: 'gesture',
    name: 'Gestura',
    subtitle: 'Gesture-Controlled Automotive Infotainment',
    status: 'Prototype',
    statusKind: 'done',
    featured: true,
    tech: ['Python', 'MediaPipe', 'Computer Vision', 'JavaScript'],
    short: 'A computer-vision prototype that lets you drive a car infotainment system with hand gestures.',
    overview: [
      'Gesture-Controlled Car Infotainment explores touch-free interaction with automotive infotainment systems.',
      'Python and MediaPipe perform real-time hand-landmark detection; recognised gestures are mapped to music, navigation and communication controls.'
    ],
    problem: 'Touching dashboard controls while driving splits attention — this prototype explores controlling the interface with hand gestures instead.',
    features: [
      'Real-time hand tracking',
      'Gesture recognition',
      'Touch-free interface interaction',
      'Music, navigation and communication controls'
    ],
    contribution: ['Hand-landmark detection pipeline', 'Gesture-to-control mapping', 'Web interface'],
    cover: 'assets/images/gesture.png',
    shots: ['assets/images/gesture-1.png', 'assets/images/gesture-2.png', 'assets/images/gesture-3.png'],
    live: null,
    github: 'https://github.com/Jayashankar369085/Gesture_App',
    repo: 'https://github.com/Jayashankar369085/Gesture_App',
    firstCommit: '2026-03-12',
    firstSha: '7e2f77b'
  }
);

/* Extra case-study detail kept out of the card so the grid stays quiet.
   Merged onto the project objects before the featured sort. */
const PROJECT_DETAIL = {
  mediassist: {
    role: 'Team lead · mobile, Firebase, FastAPI integration',
    year: '2026',
    metrics: [
      { value: '4', label: 'Person team led' },
      { value: '6', label: 'Modules shipped' },
      { value: '3', label: 'ML outputs per prediction' }
    ],
    impact: 'Medication tracking, symptom analysis, prescriptions and appointments stopped living in four different places. The symptom model returns a predicted condition with confidence plus precautions, medication and diet guidance, so the app answers a question a search engine answers badly. Firebase keeps the record in sync across reinstalls, and the FastAPI service is kept separate so the model can be retrained without shipping a new build.'
  },
  intervue: {
    role: 'Solo build · product, voice pipeline, deployment',
    year: '2026',
    metrics: [
      { value: '3', label: 'Questions per round' },
      { value: '100', label: 'Point scoring scale' },
      { value: '1', label: 'Month hackathon' }
    ],
    impact: 'Replaced the practice partner with a voice agent that listens, follows up and scores. Every answer is transcribed, graded against structure and specificity, and turned into a short readout — the same loop a real interview gives you, available at 2 a.m. Deployed on AWS Amplify so the demo runs from a link rather than a laptop.'
  },
  verifyi: {
    role: 'Solo build · AI verification flow',
    year: '2026',
    metrics: [
      { value: '2', label: 'Verdicts: genuine or suspect' },
      { value: '24h', label: 'Hackathon build window' },
      { value: '1', label: 'Paste to answer' }
    ],
    impact: 'Students are the most common target for fake internship offers, and the tell is usually in the wording — an upfront fee, a personal inbox, an interview that never happens. VeriFYI reads the offer and returns a verdict with the reasons, so the decision is made before any personal data or money changes hands.'
  },
  imperial: {
    role: 'Full-stack · React, Node, MongoDB Atlas',
    year: '2026',
    metrics: [
      { value: '2', label: 'Sides: customer and admin' },
      { value: '7', label: 'Booking states handled' },
      { value: '1', label: 'Atlas cluster' }
    ],
    impact: 'Turned a phone-and-paperwork rental desk into a browsable catalogue with a real booking lifecycle: request, approve, reject, notify. Nodemailer closes the loop by email so the customer is never guessing whether the car is theirs, and the admin dashboard keeps the fleet and the requests in one place.'
  },
  metro: {
    role: 'Solo build · algorithms and desktop UI',
    year: '2025',
    metrics: [
      { value: 'DFS', label: 'Route discovery' },
      { value: '2', label: 'Outputs: route and fare' },
      { value: '0', label: 'External dependencies' }
    ],
    impact: 'A metro network is a graph, so the project treats it like one: stations are nodes, lines are edges, and Depth First Search with backtracking finds a connected route. The interface reports the station count, the interchanges and a calculated fare, which is the part a map screenshot cannot give you.'
  },
  cruzelab: {
    role: 'Solo build · front end, PHP, MySQL',
    year: '2025',
    metrics: [
      { value: '3', label: 'Customisation steps' },
      { value: '7', label: 'Tables in the schema' },
      { value: '1', label: 'Responsive layout' }
    ],
    impact: 'Most car catalogues are static galleries. CruzeLab makes the configuration the interaction — pick a model, change the parts, see the result — and stores the configuration in MySQL through a PHP layer, so the choice survives the page reload.'
  },
  gesture: {
    role: 'Solo build · computer vision and interface',
    year: '2026',
    metrics: [
      { value: '21', label: 'Hand landmarks tracked' },
      { value: '3', label: 'Gesture families' },
      { value: '0', label: 'Touches required' }
    ],
    impact: 'Every dashboard control you touch takes your eyes off the road for a moment. Gestura maps a small vocabulary of hand poses — pinch for volume, swipe for the next track, a lateral move to change panels — onto the infotainment surface, using MediaPipe landmarks in real time. The demo on this page runs the same state machine with simulated tracking, so you can try the gestures without granting a camera.'
  }
};

PROJECTS.forEach((project) => {
  if (PROJECT_DETAIL[project.slug]) Object.assign(project, PROJECT_DETAIL[project.slug]);
});

/* The first three cards are the interactive showcase: InterVue AI,
   MediAssist and Gestura, in that fixed order. Everything else keeps
   its original order in the compact grid. */
const FEATURED_ORDER = ['intervue', 'mediassist', 'gesture'];
PROJECTS.sort((a, b) => {
  const ai = FEATURED_ORDER.indexOf(a.slug);
  const bi = FEATURED_ORDER.indexOf(b.slug);
  return (ai === -1 ? FEATURED_ORDER.length : ai) - (bi === -1 ? FEATURED_ORDER.length : bi);
});

/* Real employment first, then job simulations. The two are kept in
   separate categories on the page and never presented as the same
   thing: only Eduinx is professional experience. */
export const EXPERIENCES = [
  {
    kind: 'professional',
    role: 'Software Engineer Intern',
    org: 'Eduinx Pvt Ltd',
    logo: 'assets/images/logos/eduinx.webp',
    start: '17 Nov 2026',
    end: 'Present',
    expected: '16 May 2027',
    duration: '6 months',
    location: 'Bengaluru, Karnataka',
    current: true,
    description: 'Six-month software engineering internship at Eduinx Pvt Ltd, running from 17 November 2026 to 16 May 2027.'
  },
  {
    kind: 'virtual',
    title: 'Data Analytics Job Simulation',
    org: 'Deloitte',
    program: 'Forage',
    logo: 'assets/images/logos/deloitte.webp',
    date: '30 Aug 2026',
    description: 'Data analysis and forensic technology tasks, working from raw data to business insight.',
    certificate: 'assets/certificates/deloitte-job-simulation.pdf',
    certificateName: 'deloitte-job-simulation.pdf'
  },
  {
    kind: 'virtual',
    title: 'Explore Engineering Job Simulation',
    org: 'GE Aerospace',
    program: 'Forage',
    logo: 'assets/images/logos/ge-aerospace.webp',
    date: '30 Aug 2026',
    description: 'Engineering job simulation worked through with the GE Aerospace team.',
    certificate: 'assets/certificates/ge-aerospace-job-simulation.pdf',
    certificateName: 'ge-aerospace-job-simulation.pdf'
  }
];

export const CERTIFICATIONS = [
  {
    kind: 'Certification',
    title: 'SAP Certification',
    issuer: 'SAP',
    date: '2026',
    description: 'Enterprise software fundamentals and core business processes.',
    detail: 'The SAP certification path covers enterprise resource planning end to end: how a sales order becomes a delivery and an invoice, how finance postings and inventory movements are recorded, and why master data has to be clean before any of it works. The assessment is scenario-based rather than multiple choice, so it tests whether you can trace a business process through the modules instead of reciting definitions. It is the reason I can read an ERP screen and say which module owns which record.',
    skills: ['ERP', 'Business Process', 'Master Data', 'Finance & Sales Flow'],
    certificate: 'assets/certificates/sap-certification.pdf',
    url: null
  },
  {
    kind: 'Certification',
    title: 'AWS Certification',
    issuer: 'Amazon Web Services',
    date: '2026',
    description: 'Cloud foundations and core AWS services for deploying and running applications.',
    detail: 'Cloud foundations on AWS: compute, storage, networking, identity and the shared-responsibility model, then the practical half — putting a small application behind a managed load balancer, storing uploads in object storage, keeping secrets out of the repository and watching the bill. The certification covers the service catalogue and the decision-making behind it, which is what I keep using when a project outgrows a single server.',
    skills: ['EC2', 'S3', 'IAM', 'Lambda', 'Cloud Architecture'],
    certificate: 'assets/certificates/aws-certification.pdf',
    url: null
  },
  {
    kind: 'Certification',
    title: 'Google Cloud Computing Foundations',
    issuer: 'Google Cloud',
    date: '2025',
    description: 'Cloud computing basics, big data and machine-learning concepts on Google Cloud.',
    detail: 'A four-course foundation path: cloud models and economics, virtual machines and containers, storage classes and data pipelines, then the machine-learning services built on top of that infrastructure. The labs are where it stuck — provisioning a VM, breaking it, rebuilding it from a startup script, and moving a dataset into a managed warehouse. It gave me the vocabulary I later used in the AI projects on this site.',
    skills: ['Compute Engine', 'Cloud Storage', 'BigQuery', 'Containers', 'ML APIs'],
    certificate: 'assets/certificates/gccf-certification.pdf',
    url: null
  }
];

/* Things I took part in — hackathons, competitions, builds shown publicly.
   These are not awards, so they live in their own section. */
export const HIGHLIGHTS = [
  {
    kind: 'Kaggle competition',
    title: 'Kaggriculture — Autonomous Farming Agent',
    issuer: 'Kaggle',
    date: '2026',
    description: 'Built an autonomous agent that manages a virtual farm — deciding what to plant, harvest and sell every turn against thousands of rival agents.',
    role: 'Solo build · strategy and agent loop',
    stack: ['Python', 'Simulation', 'Strategy'],
    outcome: 'The agent runs a full season without intervention, choosing crops by expected yield against market price instead of a fixed script.',
    metric: 'Multi-agent simulation',
    certificate: null,
    url: 'https://www.kaggle.com/jayashankar369085'
  },
  {
    kind: 'Hackathon',
    title: 'AssemblyAI Voice Agent Hackathon',
    issuer: 'lablab.ai',
    date: '2026',
    description: 'Built InterVue AI, a voice AI interviewer that runs mock interviews and scores every answer.',
    role: 'Solo build · product, voice flow, deployment',
    stack: ['Next.js', 'AssemblyAI', 'Voice AI', 'AWS Amplify'],
    outcome: 'Shipped a working voice interviewer inside the hackathon window and deployed it publicly on AWS Amplify.',
    metric: 'Voice agent build',
    certificate: 'assets/certificates/assemblyai-voice-agent-hackathon.pdf',
    url: 'https://main.dhoxch7krfvdk.amplifyapp.com/'
  },
  {
    kind: 'Hackathon',
    title: 'WeMakeDevs × AWS Hackathon',
    issuer: 'Polaris School of Institution',
    date: '2026',
    description: 'Built VeriFYI, an AI tool that checks internship and job offers and flags the ones that look like scams.',
    role: 'Solo build · verification flow and interface',
    stack: ['AI', 'Web', 'Trust & Safety', 'AWS Amplify'],
    outcome: 'A student can paste an offer and get a genuine-or-suspicious read with the reasoning, instead of guessing from the email.',
    metric: 'Trust & safety build',
    certificate: 'assets/certificates/wemakedevs-aws-hackathon.pdf',
    url: 'https://main.d1o8jaoxaet2sg.amplifyapp.com/'
  }
];

export const ACHIEVEMENTS = [
  {
    title: 'Outstanding Student',
    range: '1st → 3rd year · ongoing',
    description: 'Recognised as an Outstanding Student in each academic year so far, and the recognition carries the college merit scholarship.',
    more: 'Awarded by the department at the end of every academic year to students who combine academic standing with work outside the classroom. I have received it in the first, second and third year — three consecutive years — and it runs alongside a 9.32 CGPA while I build and ship the projects on this site. The award is tied to my college scholarship, which is why it matters more to me than a one-off prize.',
    tag: 'Scholarship-linked',
    featured: true
  },
  {
    title: 'WebXellence — 2nd Prize',
    range: '2025',
    description: 'Second place for web development, interface design and problem solving.',
    tag: null,
    featured: false
  },
  {
    title: 'WebXellence — 3rd Prize',
    range: '2024',
    description: 'Third place for building and presenting a web-based software solution.',
    tag: null,
    featured: false
  },
  {
    title: 'JPL Cricket — Runner-Up',
    range: '2025',
    description: 'Runner-up in the JPL Cricket Tournament.',
    tag: null,
    featured: false
  },
  {
    title: 'JPL Cricket — Runner-up',
    range: '2026',
    description: 'Back-to-back finals in the JPL Cricket Tournament.',
    tag: null,
    featured: false
  },
  {
    title: 'CSI Coding Challenge',
    range: 'Coding',
    description: 'Consolation prize for programming and algorithmic problem solving.',
    tag: null,
    featured: false
  }
];

export const SOCIAL = [
  { platform: 'github', label: 'GitHub', url: 'https://github.com/Jayashankar369085' },
  { platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/jayashankar-p-a67315293' },
  { platform: 'kaggle', label: 'Kaggle', url: 'https://www.kaggle.com/jayashankar369085' },
  { platform: 'leetcode', label: 'LeetCode', url: 'https://leetcode.com/u/Jayashankar-P/' }
];

export const FALLBACK = {
  profile: PROFILE,
  skills: SKILLS,
  projects: PROJECTS,
  experiences: EXPERIENCES,
  certifications: CERTIFICATIONS,
  highlights: HIGHLIGHTS,
  achievements: ACHIEVEMENTS,
  social: SOCIAL
};

/* ------------------------------------------------------------
   Remote fetch — one request per table, one abortable batch
   ------------------------------------------------------------ */
const TABLES = {
  projects: 'select=*&is_published=eq.true&order=sort_order.asc',
  experiences: 'select=*&is_published=eq.true&order=sort_order.asc',
  highlights: 'select=*&is_published=eq.true&order=sort_order.asc',
  achievements: 'select=*&is_published=eq.true&order=sort_order.asc',
  skills: 'select=*&is_published=eq.true&order=sort_order.asc',
  social_links: 'select=*&is_published=eq.true&order=sort_order.asc',
  site_settings: 'select=*'
};

export function isConfigured() {
  const env = window.SITE_ENV || {};
  return Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY && !/^PASTE_/i.test(env.SUPABASE_ANON_KEY));
}

export async function fetchPublished() {
  if (!isConfigured()) return null;

  const env = window.SITE_ENV;
  const base = String(env.SUPABASE_URL).replace(/\/+$/, '') + '/rest/v1/';
  const headers = {
    apikey: env.SUPABASE_ANON_KEY,
    Authorization: 'Bearer ' + env.SUPABASE_ANON_KEY,
    Accept: 'application/json'
  };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.CONTENT_TIMEOUT_MS || 5000);

  try {
    const rows = await Promise.all(
      Object.entries(TABLES).map(async ([table, params]) => {
        const res = await fetch(base + table + '?' + params, {
          headers,
          signal: controller.signal,
          cache: 'no-store'
        });
        if (!res.ok) throw new Error(table + ' responded ' + res.status);
        return [table, await res.json()];
      })
    );
    return Object.fromEntries(rows);
  } catch (error) {
    console.warn('[portfolio] Supabase content unavailable, keeping static content —', error.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

