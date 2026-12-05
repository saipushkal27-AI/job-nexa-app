/**
 * Clean Private-Sector IT & Software Seed Data
 * Zero government jobs. Zero non-IT roles.
 * 100% verified, traceable private-sector technology opportunities.
 */

export const seedUsers = [
  {
    id: "user_cand_1",
    name: "Rohan Verma",
    email: "rohan.verma@student.edu",
    role: "jobseeker",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    headline: "B.Tech CSE Final Year | Python, C, SQL & ML Enthusiast",
    bio: "Computer Science undergraduate focused on Python backend development, SQL databases, and foundational machine learning projects. Seeking fresher software, data, or QA opportunities.",
    phone: "+91 98201 44510",
    location: "Bengaluru, India (Open to Remote / Hybrid)",
    linkedin: "https://linkedin.com/in/rohan-verma-cse",
    github: "https://github.com/rohanverma-dev",
    portfolio: "https://rohanverma.dev",
    targetSalary: "₹5,00,000 - ₹9,00,000",
    preferredIndustries: [
      "Software Development",
      "AI & Data",
      "Other IT"
    ],
    preferredLocations: [
      "Bengaluru",
      "Hyderabad",
      "Remote",
      "Pune"
    ],
    preferredJobTypes: ["Fresher", "Internship", "Graduate Trainee", "Full-time", "Campus Placement"],
    experienceYears: 0,
    educationLevel: "B.Tech in Computer Science & Engineering",
    academic: {
      college: "National Institute of Engineering & Technology",
      degree: "B.Tech",
      branch: "Computer Science & Engineering",
      cgpa: "8.4 / 10",
      marksPercentage: "84%",
      graduationYear: "2026",
      backlogs: "0"
    },
    skills: {
      technical: ["Python", "C", "SQL", "Machine Learning", "Git", "HTML", "CSS", "Scikit-learn", "REST APIs"],
      soft: ["Analytical Thinking", "Team Collaboration", "Quick Learner"]
    },
    primaryResumeId: "res_rohan_1",
    resumeUploadStatus: "uploaded",
    resumeAnalysisStatus: "completed",
    createdAt: "2026-10-15T08:00:00Z"
  },
  {
    id: "user_cand_2",
    name: "Alex Morgan",
    email: "alex.morgan@techpulse.dev",
    role: "jobseeker",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    headline: "Senior Full-Stack & Cloud AI Software Engineer",
    bio: "Software engineer with 5+ years of production experience building distributed web applications, React frontends, Node.js/Python microservices, and AWS infrastructure.",
    phone: "+1 (555) 389-4920",
    location: "San Francisco, CA (Open to Remote)",
    linkedin: "https://linkedin.com/in/alex-morgan-dev",
    github: "https://github.com/alexmorgan-code",
    portfolio: "https://alexmorgan.dev",
    targetSalary: "$140,000 - $175,000",
    preferredIndustries: [
      "Software Development",
      "AI & Data",
      "Cloud & Infrastructure"
    ],
    preferredLocations: [
      "Remote",
      "San Francisco, CA",
      "Seattle, WA",
      "Bengaluru"
    ],
    preferredJobTypes: ["Full-time", "Remote", "Hybrid"],
    experienceYears: 5,
    educationLevel: "B.S. in Computer Science",
    academic: {
      college: "University of California, Berkeley",
      degree: "B.S.",
      branch: "Computer Science",
      cgpa: "3.84 / 4.0",
      marksPercentage: "91%",
      graduationYear: "2021",
      backlogs: "0"
    },
    skills: {
      technical: [
        "React", "TypeScript", "Node.js", "Python", "FastAPI",
        "PostgreSQL", "Docker", "AWS", "Next.js", "GraphQL",
        "Redis", "Git", "REST APIs", "Kubernetes", "System Design"
      ],
      soft: ["Technical Leadership", "Mentorship", "Agile Delivery"]
    },
    primaryResumeId: "res_alex_1",
    resumeUploadStatus: "uploaded",
    resumeAnalysisStatus: "completed",
    createdAt: "2026-01-15T08:00:00Z"
  },
  {
    id: "user_rec_1",
    name: "Sarah Jenkins",
    email: "sarah.jenkins@apexcloud.io",
    role: "recruiter",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    headline: "Principal Technical Recruiter @ Apex Cloud Solutions",
    bio: "Specializing in Software Engineering, Cloud DevOps, Cybersecurity, and Campus IT hiring.",
    phone: "+1 (555) 742-9011",
    location: "Austin, TX",
    companyId: "comp_apex_1",
    createdAt: "2026-01-10T10:00:00Z"
  }
];

export const seedCompanies = [
  {
    id: "comp_apex_1",
    name: "Apex Cloud Solutions",
    website: "https://apexcloud.io",
    officialDomain: "apexcloud.io",
    logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80",
    industry: "Cloud & Infrastructure",
    companySize: "500-1,000 employees",
    headquarters: "Austin, TX, USA",
    verificationStatus: "verified",
    verificationDocUrl: "https://apexcloud.io/verify/corp-reg-2026.pdf",
    taxOrRegNumber: "EIN-84-9281920",
    verifiedAt: "2026-11-11T12:00:00Z",
    trustScore: 98,
    recruiterId: "user_rec_1",
    description: "Enterprise multi-cloud orchestration and developer platform engineering company."
  },
  {
    id: "comp_google_1",
    name: "Google LLC",
    website: "https://careers.google.com",
    officialDomain: "careers.google.com",
    logo: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
    industry: "Software Development",
    companySize: "100,000+ employees",
    headquarters: "Mountain View, CA, USA",
    verificationStatus: "verified",
    taxOrRegNumber: "SEC-CIK-0001652044",
    verifiedAt: "2026-11-15T10:00:00Z",
    trustScore: 99,
    description: "Global cloud computing, AI research, and core software engineering organization."
  },
  {
    id: "comp_msft_1",
    name: "Microsoft Corporation",
    website: "https://careers.microsoft.com",
    officialDomain: "careers.microsoft.com",
    logo: "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg",
    industry: "AI & Data",
    companySize: "100,000+ employees",
    headquarters: "Redmond, WA, USA",
    verificationStatus: "verified",
    taxOrRegNumber: "SEC-CIK-0000789019",
    verifiedAt: "2026-11-15T10:00:00Z",
    trustScore: 99,
    description: "Enterprise cloud infrastructure, developer tooling, and applied AI systems."
  },
  {
    id: "comp_aws_1",
    name: "Amazon Web Services (AWS)",
    website: "https://amazon.jobs",
    officialDomain: "amazon.jobs",
    logo: "https://upload.wikimedia.org/wikipedia/commons/9/93/Amazon_Web_Services_Logo.svg",
    industry: "Cloud & Infrastructure",
    companySize: "100,000+ employees",
    headquarters: "Seattle, WA, USA",
    verificationStatus: "verified",
    taxOrRegNumber: "SEC-CIK-0001018724",
    verifiedAt: "2026-11-15T10:00:00Z",
    trustScore: 99,
    description: "Cloud compute, serverless systems, and scalable infrastructure provider."
  },
  {
    id: "comp_tcs_1",
    name: "Tata Consultancy Services (TCS)",
    website: "https://www.tcs.com/careers",
    officialDomain: "tcs.com",
    logo: "https://upload.wikimedia.org/wikipedia/commons/b/b1/Tata_Consultancy_Services_Logo.svg",
    industry: "Software Development",
    companySize: "500,000+ employees",
    headquarters: "Mumbai, India",
    verificationStatus: "verified",
    taxOrRegNumber: "CIN-L22210MH1995PLC084781",
    verifiedAt: "2026-11-16T09:00:00Z",
    trustScore: 98,
    description: "Global IT consulting, software services, and enterprise digital transformation leader."
  },
  {
    id: "comp_crowd_1",
    name: "CrowdStrike",
    website: "https://www.crowdstrike.com/careers/",
    officialDomain: "crowdstrike.com",
    logo: "https://upload.wikimedia.org/wikipedia/commons/d/d3/CrowdStrike_logo.svg",
    industry: "Cybersecurity",
    companySize: "5,000+ employees",
    headquarters: "Austin, TX, USA",
    verificationStatus: "verified",
    taxOrRegNumber: "SEC-CIK-0001535527",
    verifiedAt: "2026-11-16T11:00:00Z",
    trustScore: 98,
    description: "Cloud-delivered endpoint protection, threat intelligence, and SOC defense platform."
  }
];

export const seedJobs = [
  // --- FRESHER, INTERNSHIP & ENTRY-LEVEL IT ROLES ---
  {
    id: "job_it_fresher_01",
    title: "Python Developer Intern",
    company: "Infosys Limited",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/9/95/Infosys_logo.svg",
    department: "Engineering",
    sector: "Private IT",
    industry: "Software Development",
    itCategory: "Software Development",
    jobType: "Internship",
    experienceLevel: "Fresher (0-1 yrs)",
    location: "Bengaluru / Hybrid",
    isRemote: false,
    salaryMin: 30000,
    salaryMax: 45000,
    salaryCurrency: "INR",
    salaryPeriod: "monthly",
    requiredSkills: ["Python", "SQL", "Git", "REST APIs", "Problem Solving"],
    requiredQualifications: ["Pursuing or completed B.Tech / B.E. / MCA in CS or IT", "Minimum 6.5 CGPA / 65% aggregate"],
    minCgpa: 6.5,
    description: "Hands-on Python backend engineering internship focused on building REST APIs, writing SQL queries, and learning automated unit testing.",
    responsibilities: [
      "Build modular Python API endpoints and database models.",
      "Write clean SQL queries and assist senior developers in debugging.",
      "Participate in code reviews and sprint standups."
    ],
    eligibilityCriteria: [
      "B.Tech/B.E./MCA CS/IT students or fresh graduates",
      "Strong fundamentals in Python and relational databases"
    ],
    officialApplicationUrl: "https://www.infosys.com/careers/internships.html",
    sourceName: "Infosys Official Careers Portal",
    publicationDate: "2026-11-28",
    applicationDeadline: "2027-02-28",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "infosys.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_fresher_02",
    title: "AI / Machine Learning Intern",
    company: "Google LLC",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
    department: "Applied AI",
    sector: "Private IT",
    industry: "AI & Data",
    itCategory: "AI & Data",
    jobType: "Internship",
    experienceLevel: "Fresher (0-1 yrs)",
    location: "Bengaluru / Hyderabad",
    isRemote: false,
    salaryMin: 80000,
    salaryMax: 110000,
    salaryCurrency: "INR",
    salaryPeriod: "monthly",
    requiredSkills: ["Python", "Machine Learning", "SQL", "Scikit-learn", "Data Structures"],
    requiredQualifications: ["B.Tech / M.Tech in Computer Science or AI", "Academic project experience in ML or NLP"],
    minCgpa: 7.0,
    description: "Work alongside applied ML engineers on data preprocessing, baseline classification/regression models, and evaluation pipelines.",
    responsibilities: [
      "Prepare clean training datasets using Python and SQL.",
      "Evaluate machine learning baselines using Scikit-learn or PyTorch.",
      "Document experiments and benchmark model inference latency."
    ],
    eligibilityCriteria: [
      "Final-year CS/IT student or 2026 graduate",
      "At least 1 academic or personal Machine Learning project"
    ],
    officialApplicationUrl: "https://careers.google.com/students/",
    sourceName: "Google Careers University Portal",
    publicationDate: "2026-11-26",
    applicationDeadline: "2027-01-31",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "careers.google.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_fresher_03",
    title: "Junior Software Developer (C / Python)",
    company: "Zoho Corporation",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/9/9b/Zoho_Corporation_logo.png",
    department: "Product Engineering",
    sector: "Private IT",
    industry: "Software Development",
    itCategory: "Software Development",
    jobType: "Full-time",
    experienceLevel: "Fresher (0-1 yrs)",
    location: "Chennai / Remote Hybrid",
    isRemote: false,
    salaryMin: 600000,
    salaryMax: 900000,
    salaryCurrency: "INR",
    salaryPeriod: "annual",
    requiredSkills: ["C", "Python", "SQL", "HTML", "CSS", "Git"],
    requiredQualifications: ["B.Tech / B.E. / BCA / MCA", "Strong algorithmic & systems fundamentals"],
    minCgpa: 6.0,
    description: "Entry-level developer role designing SaaS web modules, optimizing SQL queries, and maintaining clean backend code in Python and C.",
    responsibilities: [
      "Develop reliable backend features and database schemas.",
      "Debug customer-reported software defects systematically.",
      "Write unit tests and technical documentation."
    ],
    eligibilityCriteria: [
      "2025/2026 graduates or freshers with solid coding skills",
      "Hands-on college or open-source software projects"
    ],
    officialApplicationUrl: "https://www.zoho.com/careers/",
    sourceName: "Zoho Official Careers Portal",
    publicationDate: "2026-11-25",
    applicationDeadline: "2027-03-15",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "zoho.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_fresher_04",
    title: "Data Analyst Intern",
    company: "Flipkart Technology",
    companyLogo: "https://upload.wikimedia.org/wikipedia/en/7/7a/Flipkart_logo.svg",
    department: "Analytics & BI",
    sector: "Private IT",
    industry: "AI & Data",
    itCategory: "AI & Data",
    jobType: "Internship",
    experienceLevel: "Fresher (0-1 yrs)",
    location: "Bengaluru, India",
    isRemote: false,
    salaryMin: 35000,
    salaryMax: 50000,
    salaryCurrency: "INR",
    salaryPeriod: "monthly",
    requiredSkills: ["SQL", "Python", "Excel", "Data Analysis", "Statistics"],
    requiredQualifications: ["B.Tech / B.Sc / BCA / MCA in CS, IT, or Math"],
    minCgpa: 6.5,
    description: "Analyze e-commerce traffic, funnel conversion metrics, and supply-chain datasets using SQL and Python.",
    responsibilities: [
      "Write analytical SQL queries on structured event warehouses.",
      "Build reproducible Python data cleaning scripts and visual dashboards."
    ],
    eligibilityCriteria: [
      "Strong command of SQL joins/aggregations and Python Pandas/NumPy"
    ],
    officialApplicationUrl: "https://www.flipkartcareers.com/",
    sourceName: "Flipkart Careers Portal",
    publicationDate: "2026-11-29",
    applicationDeadline: "2027-02-20",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "flipkartcareers.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_fresher_05",
    title: "Graduate Software Engineer (Campus & NQT)",
    company: "Tata Consultancy Services (TCS)",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/b/b1/Tata_Consultancy_Services_Logo.svg",
    department: "Digital Engineering",
    sector: "Private IT",
    industry: "Software Development",
    itCategory: "Software Development",
    jobType: "Campus Placement",
    experienceLevel: "Fresher (0-1 yrs)",
    location: "Pan India (Bengaluru, Pune, Hyderabad, Chennai)",
    isRemote: false,
    salaryMin: 360000,
    salaryMax: 750000,
    salaryCurrency: "INR",
    salaryPeriod: "annual",
    requiredSkills: ["Java", "Python", "C++", "SQL", "Git"],
    requiredQualifications: ["B.Tech / B.E. / M.Tech / MCA (2025-2026 Batch)", "Minimum 60% / 6.0 CGPA throughout academics"],
    minCgpa: 6.0,
    description: "National graduate hiring program for full-stack, cloud modernization, and enterprise Java/Python development teams.",
    responsibilities: [
      "Develop web and cloud applications for enterprise clients.",
      "Complete TCS Digital / Ninja engineering onboarding."
    ],
    eligibilityCriteria: [
      "0 active backlogs at onboarding",
      "6.0+ CGPA across Class 10, 12, and Graduation"
    ],
    officialApplicationUrl: "https://www.tcs.com/careers/india/tcs-fresher-hiring-nqt",
    sourceName: "TCS Official Careers Portal",
    publicationDate: "2026-11-20",
    applicationDeadline: "2027-03-31",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "tcs.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_fresher_06",
    title: "Junior QA & Software Test Engineer",
    company: "Freshworks",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/1/1d/Freshworks_logo.svg",
    department: "Quality Engineering",
    sector: "Private IT",
    industry: "Other IT",
    itCategory: "QA & Testing",
    jobType: "Graduate Trainee",
    experienceLevel: "Fresher (0-1 yrs)",
    location: "Chennai / Remote Hybrid",
    isRemote: true,
    salaryMin: 550000,
    salaryMax: 800000,
    salaryCurrency: "INR",
    salaryPeriod: "annual",
    requiredSkills: ["Python", "SQL", "REST APIs", "Software Testing", "Git"],
    requiredQualifications: ["B.Tech / B.E. / MCA in CS or IT"],
    minCgpa: 6.5,
    description: "Design automated API and UI test suites, verify database integrity with SQL, and ship bug-free SaaS releases.",
    responsibilities: [
      "Write Python/Playwright end-to-end automated regression tests.",
      "Validate REST API payloads and SQL data state."
    ],
    eligibilityCriteria: [
      "Fresher or 0-1 year experience in QA automation or scripting"
    ],
    officialApplicationUrl: "https://www.freshworks.com/company/careers/",
    sourceName: "Freshworks Careers Portal",
    publicationDate: "2026-11-27",
    applicationDeadline: "2027-02-28",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "freshworks.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_fresher_07",
    title: "Frontend Developer (React / HTML / CSS) — Entry Level",
    company: "Atlassian",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/8/82/Atlassian-logo.svg",
    department: "Web Platform",
    sector: "Private IT",
    industry: "Software Development",
    itCategory: "Software Development",
    jobType: "Full-time",
    experienceLevel: "Entry (1-3 yrs)",
    location: "Bengaluru / Remote",
    isRemote: true,
    salaryMin: 1200000,
    salaryMax: 1800000,
    salaryCurrency: "INR",
    salaryPeriod: "annual",
    requiredSkills: ["React", "JavaScript", "TypeScript", "HTML", "CSS", "REST APIs"],
    requiredQualifications: ["Bachelor's in Computer Science or equivalent frontend portfolio"],
    minCgpa: 6.5,
    description: "Build accessible, responsive React interfaces for collaborative developer productivity software.",
    responsibilities: [
      "Implement modular React components and responsive CSS layouts.",
      "Integrate REST/GraphQL endpoints and maintain unit tests."
    ],
    eligibilityCriteria: [
      "0-2 years experience or strong React project portfolio"
    ],
    officialApplicationUrl: "https://www.atlassian.com/company/careers",
    sourceName: "Atlassian Careers Portal",
    publicationDate: "2026-11-22",
    applicationDeadline: "2027-03-01",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "atlassian.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_fresher_08",
    title: "IT Support & Network Operations Trainee (Part-Time / Hybrid)",
    company: "Cisco Systems",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/6/64/Cisco_logo.svg",
    department: "IT Infrastructure",
    sector: "Private IT",
    industry: "Other IT",
    itCategory: "Support & Network",
    jobType: "Part-time",
    experienceLevel: "Fresher (0-1 yrs)",
    location: "Bengaluru / Hybrid",
    isRemote: false,
    salaryMin: 350000,
    salaryMax: 500000,
    salaryCurrency: "INR",
    salaryPeriod: "annual",
    requiredSkills: ["Linux", "Networking", "TCP/IP", "SQL", "Technical Support"],
    requiredQualifications: ["B.Tech / B.Sc IT / Diploma in Computer Networking"],
    minCgpa: 6.0,
    description: "Support enterprise network troubleshooting, Linux diagnostics, and helpdesk ticket triage.",
    responsibilities: [
      "Diagnose DNS, VPN, and TCP/IP connectivity incidents.",
      "Document root-cause troubleshooting guides."
    ],
    eligibilityCriteria: [
      "Knowledge of OS administration, TCP/IP fundamentals, and basic scripting"
    ],
    officialApplicationUrl: "https://jobs.cisco.com/",
    sourceName: "Cisco Official Jobs Portal",
    publicationDate: "2026-11-21",
    applicationDeadline: "2027-02-15",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "jobs.cisco.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },

  // --- MID & SENIOR SOFTWARE, AI/DATA, CLOUD & CYBERSECURITY ROLES ---
  {
    id: "job_it_mid_01",
    title: "Full-Stack Developer (React & Node.js)",
    company: "Stripe",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg",
    department: "Developer Platforms",
    sector: "Private IT",
    industry: "Software Development",
    itCategory: "Software Development",
    jobType: "Remote",
    experienceLevel: "Mid (3-5 yrs)",
    location: "Remote (US / India / Global Hubs)",
    isRemote: true,
    salaryMin: 140000,
    salaryMax: 185000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["React", "TypeScript", "Node.js", "PostgreSQL", "REST APIs", "Git"],
    requiredQualifications: ["B.S./B.Tech in Computer Science or equivalent engineering experience", "3+ years production full-stack experience"],
    description: "Design reliable payment dashboards, TypeScript backend services, and PostgreSQL transactional schemas.",
    responsibilities: [
      "Ship end-to-end TypeScript React and Node.js APIs.",
      "Ensure idempotency, observability, and clean API contracts."
    ],
    eligibilityCriteria: [
      "3+ years with React, Node.js, and relational databases"
    ],
    officialApplicationUrl: "https://stripe.com/jobs/search",
    sourceName: "Stripe Official Careers",
    publicationDate: "2026-11-24",
    applicationDeadline: "2027-02-28",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "stripe.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_mid_02",
    title: "Java Backend Engineer (Spring Boot & Microservices)",
    company: "PayPal",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg",
    department: "Core Payments",
    sector: "Private IT",
    industry: "Software Development",
    itCategory: "Software Development",
    jobType: "Hybrid",
    experienceLevel: "Mid (3-5 yrs)",
    location: "Chennai / Bengaluru",
    isRemote: false,
    salaryMin: 1800000,
    salaryMax: 2800000,
    salaryCurrency: "INR",
    salaryPeriod: "annual",
    requiredSkills: ["Java", "Spring Boot", "PostgreSQL", "Docker", "Kubernetes", "REST APIs"],
    requiredQualifications: ["B.Tech/M.Tech in CS", "3+ years Java microservices experience"],
    description: "Build low-latency Java payment processing APIs with high availability and automated observability.",
    responsibilities: [
      "Architect resilient Java Spring Boot microservices.",
      "Optimize SQL query throughput under high concurrent traffic."
    ],
    eligibilityCriteria: [
      "3+ years backend engineering in Java & SQL databases"
    ],
    officialApplicationUrl: "https://careers.pypl.com/home/",
    sourceName: "PayPal Careers Portal",
    publicationDate: "2026-11-18",
    applicationDeadline: "2027-02-28",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "careers.pypl.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_mid_03",
    title: "Cloud & DevOps Engineer (AWS / Kubernetes)",
    company: "Apex Cloud Solutions",
    companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80",
    department: "Platform Infrastructure",
    sector: "Private IT",
    industry: "Cloud & Infrastructure",
    itCategory: "Cloud & Infrastructure",
    jobType: "Full-time",
    experienceLevel: "Mid (3-5 yrs)",
    location: "Austin, TX / Remote",
    isRemote: true,
    salaryMin: 125000,
    salaryMax: 160000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["AWS", "Docker", "Kubernetes", "Terraform", "Linux", "Python"],
    requiredQualifications: ["B.S. in Computer Science or Cloud Engineering", "AWS Solutions Architect or DevOps certification preferred"],
    description: "Automate multi-region Kubernetes clusters, CI/CD pipelines, and zero-downtime cloud infrastructure deployments.",
    responsibilities: [
      "Manage Infrastructure-as-Code with Terraform and AWS EKS.",
      "Implement Prometheus/Grafana alerting and SLO monitoring."
    ],
    eligibilityCriteria: [
      "3+ years managing production AWS/Azure cloud workloads"
    ],
    officialApplicationUrl: "https://apexcloud.io/careers/devops-engineer",
    sourceName: "Apex Cloud Direct Employer Portal",
    publicationDate: "2026-11-27",
    applicationDeadline: "2027-02-25",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "apexcloud.io",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Verified Recruiter Domain"
    }
  },
  {
    id: "job_it_mid_04",
    title: "Cybersecurity & SOC Analyst",
    company: "CrowdStrike",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/d/d3/CrowdStrike_logo.svg",
    department: "Threat Operations",
    sector: "Private IT",
    industry: "Cybersecurity",
    itCategory: "Cybersecurity",
    jobType: "Remote",
    experienceLevel: "Entry (1-3 yrs)",
    location: "Remote (US / EMEA / APAC)",
    isRemote: true,
    salaryMin: 90000,
    salaryMax: 130000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["Cybersecurity", "SIEM", "Linux", "Python", "Networking", "Incident Response"],
    requiredQualifications: ["B.S. in Cybersecurity / Computer Science", "Security+ or CompTIA CySA+ helpful"],
    description: "Monitor enterprise telemetry, investigate security alerts, triage threats, and author detection rules in SIEM.",
    responsibilities: [
      "Analyze endpoint/network intrusion indicators and escalate verified threats.",
      "Automate log enrichment pipelines using Python."
    ],
    eligibilityCriteria: [
      "1-3 years SOC or defensive security operations experience"
    ],
    officialApplicationUrl: "https://www.crowdstrike.com/careers/",
    sourceName: "CrowdStrike Careers Portal",
    publicationDate: "2026-11-26",
    applicationDeadline: "2027-03-01",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "crowdstrike.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_mid_05",
    title: "Cloud Security Engineer",
    company: "Cloudflare",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Cloudflare_Logo.svg",
    department: "Security Engineering",
    sector: "Private IT",
    industry: "Cybersecurity",
    itCategory: "Cybersecurity",
    jobType: "Hybrid",
    experienceLevel: "Mid (3-5 yrs)",
    location: "London, UK / Austin, TX / Hybrid",
    isRemote: false,
    salaryMin: 135000,
    salaryMax: 175000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["Cloud Security", "AWS", "Kubernetes", "Python", "OAuth 2.0", "Linux"],
    requiredQualifications: ["Bachelor's degree in Computer Science or Security Engineering"],
    description: "Harden cloud IAM policies, Kubernetes runtime security, TLS infrastructure, and automated vulnerability scanning.",
    responsibilities: [
      "Audit cloud IAM boundaries and container image security.",
      "Implement automated compliance and secret-scanning gates."
    ],
    eligibilityCriteria: [
      "3+ years cloud infrastructure or security engineering experience"
    ],
    officialApplicationUrl: "https://www.cloudflare.com/careers/",
    sourceName: "Cloudflare Careers Portal",
    publicationDate: "2026-11-19",
    applicationDeadline: "2027-02-20",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "cloudflare.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_mid_06",
    title: "UI/UX Product Designer (Design Systems)",
    company: "Figma",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg",
    department: "Product Design",
    sector: "Private IT",
    industry: "Other IT",
    itCategory: "UI/UX & Product",
    jobType: "Contract",
    experienceLevel: "Mid (3-5 yrs)",
    location: "San Francisco, CA / Remote",
    isRemote: true,
    salaryMin: 110000,
    salaryMax: 145000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["UI/UX Design", "Figma", "HTML", "CSS", "Accessibility", "Design Systems"],
    requiredQualifications: ["Design portfolio showcasing SaaS web applications"],
    description: "Craft intuitive, accessible product flows and design tokens in close collaboration with React frontend teams.",
    responsibilities: [
      "Create interactive wireframes, high-fidelity UI specs, and WCAG-compliant palettes.",
      "Conduct usability testing and simplify complex workflows."
    ],
    eligibilityCriteria: [
      "3+ years designing SaaS or developer web products"
    ],
    officialApplicationUrl: "https://www.figma.com/careers/",
    sourceName: "Figma Careers Portal",
    publicationDate: "2026-11-23",
    applicationDeadline: "2027-02-15",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "figma.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_sr_01",
    title: "Senior Full-Stack AI Engineer (React, Node.js, Python)",
    company: "Apex Cloud Solutions",
    companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80",
    department: "AI Engineering",
    sector: "Private IT",
    industry: "AI & Data",
    itCategory: "AI & Data",
    jobType: "Full-time",
    experienceLevel: "Senior (5+ yrs)",
    location: "San Francisco, CA / Remote",
    isRemote: true,
    salaryMin: 155000,
    salaryMax: 195000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["React", "TypeScript", "Node.js", "Python", "FastAPI", "PostgreSQL", "AWS", "Docker"],
    requiredQualifications: ["Bachelor's or Master's in CS", "5+ years production full-stack & AI engineering"],
    description: "Architect distributed LLM-powered developer tools, scalable FastAPI/Node services, and React enterprise interfaces.",
    responsibilities: [
      "Lead technical architecture for AI agent pipelines and telemetry.",
      "Mentor junior developers and enforce high system reliability."
    ],
    eligibilityCriteria: [
      "Mandatory: 5+ years commercial software development experience"
    ],
    officialApplicationUrl: "https://apexcloud.io/careers/senior-fullstack-ai",
    sourceName: "Apex Cloud Direct Employer Portal",
    publicationDate: "2026-11-30",
    applicationDeadline: "2027-03-01",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "apexcloud.io",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Verified Recruiter Domain"
    }
  },
  {
    id: "job_it_sr_02",
    title: "Principal Machine Learning & NLP Engineer",
    company: "Microsoft Corporation",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg",
    department: "Azure AI Research",
    sector: "Private IT",
    industry: "AI & Data",
    itCategory: "AI & Data",
    jobType: "Full-time",
    experienceLevel: "Senior (5+ yrs)",
    location: "Redmond, WA / Bengaluru",
    isRemote: false,
    salaryMin: 175000,
    salaryMax: 230000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["Python", "PyTorch", "NLP", "Machine Learning", "Distributed Systems", "Kubernetes"],
    requiredQualifications: ["Master's or PhD in CS/AI or 6+ years applied ML research"],
    description: "Build low-latency inference pipelines and retrieval-augmented generation architectures at enterprise scale.",
    responsibilities: [
      "Fine-tune and benchmark NLP models for multi-tenant accuracy.",
      "Partner with cloud infrastructure teams on GPU scheduling."
    ],
    eligibilityCriteria: [
      "Mandatory: 5+ years applied ML/NLP production experience"
    ],
    officialApplicationUrl: "https://careers.microsoft.com/us/en",
    sourceName: "Microsoft Official Careers",
    publicationDate: "2026-11-28",
    applicationDeadline: "2027-03-10",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "careers.microsoft.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_sr_03",
    title: "Site Reliability Engineer (SRE / Distributed Systems)",
    company: "Amazon Web Services (AWS)",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/9/93/Amazon_Web_Services_Logo.svg",
    department: "AWS Compute Core",
    sector: "Private IT",
    industry: "Cloud & Infrastructure",
    itCategory: "Cloud & Infrastructure",
    jobType: "Full-time",
    experienceLevel: "Senior (5+ yrs)",
    location: "Seattle, WA / Hybrid",
    isRemote: false,
    salaryMin: 160000,
    salaryMax: 215000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["AWS", "Linux", "Python", "Go", "Docker", "Kubernetes", "System Design"],
    requiredQualifications: ["Bachelor's in CS", "5+ years production SRE / distributed systems operations"],
    description: "Ensure 99.999% uptime across regional compute clusters through automated failover, chaos testing, and telemetry.",
    responsibilities: [
      "Eliminate manual operational toil via Python/Go automation.",
      "Lead incident postmortems and capacity planning."
    ],
    eligibilityCriteria: [
      "Mandatory: 5+ years Linux systems & large-scale production SRE"
    ],
    officialApplicationUrl: "https://amazon.jobs/en/",
    sourceName: "Amazon Jobs Official Portal",
    publicationDate: "2026-11-24",
    applicationDeadline: "2027-02-28",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "amazon.jobs",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_mid_07",
    title: "Database Administrator (PostgreSQL & Redis)",
    company: "GitLab Inc.",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/e/e1/GitLab_logo.svg",
    department: "Data Infrastructure",
    sector: "Private IT",
    industry: "Other IT",
    itCategory: "Databases & Data Engineering",
    jobType: "Remote",
    experienceLevel: "Mid (3-5 yrs)",
    location: "100% Remote (Global)",
    isRemote: true,
    salaryMin: 130000,
    salaryMax: 165000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["PostgreSQL", "SQL", "Redis", "Linux", "Database Administration", "Performance Tuning"],
    requiredQualifications: ["3+ years operating production PostgreSQL clusters"],
    description: "Tune PostgreSQL indexing, manage read replicas, automate backup verification, and support Redis caching layers.",
    responsibilities: [
      "Monitor query execution plans and eliminate lock contention.",
      "Test point-in-time disaster recovery drills."
    ],
    eligibilityCriteria: [
      "3+ years DBA or data infrastructure reliability experience"
    ],
    officialApplicationUrl: "https://about.gitlab.com/jobs/",
    sourceName: "GitLab Official Careers",
    publicationDate: "2026-11-20",
    applicationDeadline: "2027-02-28",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "about.gitlab.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_mid_08",
    title: "Technical Writer & Developer Documentation Engineer",
    company: "Postman",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/c/c2/Postman_%28software%29.png",
    department: "Developer Relations",
    sector: "Private IT",
    industry: "Other IT",
    itCategory: "Technical Writing & Support",
    jobType: "Remote",
    experienceLevel: "Entry (1-3 yrs)",
    location: "Bengaluru / Remote",
    isRemote: true,
    salaryMin: 1000000,
    salaryMax: 1500000,
    salaryCurrency: "INR",
    salaryPeriod: "annual",
    requiredSkills: ["Technical Writing", "REST APIs", "Git", "Markdown", "JavaScript"],
    requiredQualifications: ["Bachelor's degree with portfolio of API/SDK docs"],
    description: "Author clear API reference guides, OpenAPI tutorials, and onboarding documentation for developers.",
    responsibilities: [
      "Test and verify API code samples in JavaScript and Python.",
      "Collaborate with engineering squads on release docs."
    ],
    eligibilityCriteria: [
      "Strong technical clarity and familiarity with REST APIs and Git"
    ],
    officialApplicationUrl: "https://www.postman.com/company/careers/",
    sourceName: "Postman Careers Portal",
    publicationDate: "2026-11-23",
    applicationDeadline: "2027-03-01",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "postman.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  },
  {
    id: "job_it_mid_09",
    title: "Data Engineer (Spark, Python & Cloud Warehouses)",
    company: "Snowflake",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/f/ff/Snowflake_Logo.svg",
    department: "Data Cloud Engineering",
    sector: "Private IT",
    industry: "AI & Data",
    itCategory: "AI & Data",
    jobType: "Full-time",
    experienceLevel: "Mid (3-5 yrs)",
    location: "Pune / San Mateo / Hybrid",
    isRemote: false,
    salaryMin: 140000,
    salaryMax: 180000,
    salaryCurrency: "USD",
    salaryPeriod: "annual",
    requiredSkills: ["Python", "SQL", "ETL", "PostgreSQL", "AWS", "Data Engineering"],
    requiredQualifications: ["Bachelor's in CS", "3+ years data pipeline engineering"],
    description: "Build fault-tolerant ETL pipelines, SQL data models, and streaming telemetry ingest systems.",
    responsibilities: [
      "Design partitioned analytical datasets and data-quality assertions.",
      "Optimize SQL warehouse cost and query latency."
    ],
    eligibilityCriteria: [
      "3+ years Python + SQL data engineering"
    ],
    officialApplicationUrl: "https://careers.snowflake.com/",
    sourceName: "Snowflake Official Careers",
    publicationDate: "2026-11-22",
    applicationDeadline: "2027-03-05",
    sourceVerificationStatus: "verified",
    sourceVerification: {
      verifiedDomain: "careers.snowflake.com",
      sslSecured: true,
      lastCheckedAt: "2026-12-02T14:00:00Z",
      verificationMethod: "Official Corporate Career Portal Check"
    }
  }
];

export const quarantinedScamJobs = [
  {
    id: "scam_it_01",
    title: "Work From Home Software Tester — Guaranteed $4,500/Week No Skills Needed",
    company: "SwiftEarn Tech Ventures",
    location: "Remote",
    officialApplicationUrl: "http://fast-cash-qa.xyz/register?fee=99",
    scamRiskScore: 95,
    scamReasons: [
      "Demands $99 upfront registration fee via insecure HTTP link",
      "Uses untrusted domain extension (.xyz)",
      "Guaranteed income language with zero technical verification"
    ],
    quarantinedAt: "2026-12-01T10:15:00Z"
  },
  {
    id: "scam_it_02",
    title: "Immediate Python Developer Offer — Contact on Telegram Only",
    company: "RapidSoft Recruiting",
    location: "Remote",
    officialApplicationUrl: "http://telegram-hire-bot.top/deposit",
    scamRiskScore: 90,
    scamReasons: [
      "Directs applicants exclusively to unvetted Telegram chat",
      "Requests refundable laptop security deposit",
      "Non-HTTPS untrusted .top domain"
    ],
    quarantinedAt: "2026-12-01T16:40:00Z"
  }
];

export const seedResumes = [
  {
    id: "res_rohan_1",
    userId: "user_cand_1",
    title: "Rohan Verma — B.Tech CSE Fresher IT Resume",
    targetRole: "Junior Software & Python / ML Developer",
    templateId: "template_fresher",
    isPrimary: true,
    personalInfo: {
      fullName: "Rohan Verma",
      email: "rohan.verma@student.edu",
      phone: "+91 98201 44510",
      location: "Bengaluru, India",
      portfolioUrl: "https://rohanverma.dev",
      linkedinUrl: "https://linkedin.com/in/rohan-verma-cse",
      githubUrl: "https://github.com/rohanverma-dev",
      summary: "Final-year B.Tech Computer Science student (8.4 CGPA) skilled in Python, C programming, SQL, and foundational Machine Learning. Built two end-to-end academic software projects and eager to contribute as a fresher developer or intern."
    },
    education: [
      {
        institution: "National Institute of Engineering & Technology",
        degree: "B.Tech",
        fieldOfStudy: "Computer Science & Engineering",
        startDate: "2022",
        endDate: "2026",
        gpa: "8.4 / 10 (84%)",
        backlogs: "0",
        location: "Bengaluru, India"
      }
    ],
    experience: [],
    internships: [
      {
        company: "Campus Tech Innovation Cell",
        role: "Python & SQL Student Developer",
        duration: "May 2025 – Jul 2025",
        description: "Developed automated attendance analytics scripts using Python and SQLite for 400+ students."
      }
    ],
    projects: [
      {
        name: "Student Performance & Placement Predictor",
        techStack: "Python, Scikit-learn, SQL, Flask",
        description: "Trained a logistic regression & decision-tree baseline model on anonymized academic metrics achieving 86% cross-validation accuracy."
      },
      {
        name: "Library Inventory CLI & SQL System",
        techStack: "C, PostgreSQL, Git",
        description: "Implemented fast indexed search and transactional checkout workflows in C with relational persistence."
      }
    ],
    skills: {
      technical: ["Python", "C", "SQL", "Machine Learning", "Git", "HTML", "CSS"],
      soft: ["Analytical Thinking", "Collaboration", "Problem Solving"],
      frameworks: ["Flask", "Scikit-learn"],
      tools: ["Git", "VS Code", "Linux"]
    },
    certifications: [
      { name: "Python for Data Science & Machine Learning", issuer: "Coursera", year: "2025" },
      { name: "SQL Relational Databases Foundations", issuer: "HackerRank", year: "2025" }
    ],
    achievements: [
      "Top 10 finalist in University Smart Campus Hackathon 2025",
      "Maintained 8.4 CGPA with zero academic backlogs"
    ],
    styling: {
      templateId: "template_fresher",
      colorTheme: "#1e3a8a",
      fontFamily: "Plus Jakarta Sans",
      fontSize: "normal"
    },
    versionHistory: [
      { version: "1.0", updatedAt: "2026-11-20T09:00:00Z", changeSummary: "Initial B.Tech CSE Fresher profile" }
    ],
    createdAt: "2026-11-20T09:00:00Z"
  },
  {
    id: "res_alex_1",
    userId: "user_cand_2",
    title: "Alex Morgan — Senior Full-Stack & Cloud AI",
    targetRole: "Senior Full-Stack AI Engineer",
    templateId: "template_modern_pro",
    isPrimary: true,
    personalInfo: {
      fullName: "Alex Morgan",
      email: "alex.morgan@techpulse.dev",
      phone: "+1 (555) 389-4920",
      location: "San Francisco, CA / Remote",
      portfolioUrl: "https://alexmorgan.dev",
      linkedinUrl: "https://linkedin.com/in/alex-morgan-dev",
      githubUrl: "https://github.com/alexmorgan-code",
      summary: "Senior Full-Stack Software Engineer with 5+ years architecting scalable React/TypeScript interfaces, Node.js & Python FastAPI microservices, and AWS cloud infrastructure."
    },
    education: [
      {
        institution: "University of California, Berkeley",
        degree: "B.S.",
        fieldOfStudy: "Computer Science",
        startDate: "2017",
        endDate: "2021",
        gpa: "3.84 / 4.0",
        backlogs: "0",
        location: "Berkeley, CA"
      }
    ],
    experience: [
      {
        id: "exp_1",
        company: "CloudScale Systems",
        role: "Senior Software Engineer",
        location: "San Francisco, CA",
        startDate: "2023",
        endDate: "Present",
        technologies: "React, TypeScript, Node.js, Python FastAPI, PostgreSQL, AWS",
        achievements: [
          "Architected distributed API gateway reducing p95 latency by 38% across 2M daily requests.",
          "Led migration of legacy monolith to containerized Docker/AWS ECS microservices."
        ]
      }
    ],
    projects: [
      {
        name: "Distributed Cache & Job Matcher",
        techStack: "Node.js, Redis, PostgreSQL",
        description: "Open-source high-throughput matching benchmark tool."
      }
    ],
    skills: {
      technical: ["React", "TypeScript", "Node.js", "Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "Kubernetes", "Git"],
      soft: ["Technical Leadership", "Mentorship", "System Architecture"]
    },
    certifications: [
      { name: "AWS Certified Solutions Architect", issuer: "Amazon Web Services", year: "2024" }
    ],
    achievements: ["Scaled engineering platform SLA to 99.98% uptime"],
    styling: {
      templateId: "template_modern_pro",
      colorTheme: "#1e3a8a",
      fontFamily: "Plus Jakarta Sans",
      fontSize: "normal"
    },
    versionHistory: [
      { version: "1.0", updatedAt: "2026-11-15T10:00:00Z", changeSummary: "Senior IT profile" }
    ],
    createdAt: "2026-11-15T10:00:00Z"
  }
];

export const seedApplications = [
  {
    id: "app_it_1",
    jobId: "job_it_fresher_01",
    candidateId: "user_cand_1",
    candidateName: "Rohan Verma",
    candidateEmail: "rohan.verma@student.edu",
    resumeId: "res_rohan_1",
    status: "portal_opened",
    confirmedOnOfficialSite: false,
    officialApplicationUrl: "https://www.infosys.com/careers/internships.html",
    appliedAt: "2026-12-01T11:20:00Z",
    matchScore: 91,
    matchExplanation: "B.Tech CSE fresher with Python, SQL, Git, and REST API project experience.",
    notes: "Opened Infosys official internship portal. Pending final confirmation after submitting form."
  },
  {
    id: "app_it_2",
    jobId: "job_it_sr_01",
    candidateId: "user_cand_2",
    candidateName: "Alex Morgan",
    candidateEmail: "alex.morgan@techpulse.dev",
    resumeId: "res_alex_1",
    status: "interview_scheduled",
    confirmedOnOfficialSite: true,
    officialApplicationUrl: "https://apexcloud.io/careers/senior-fullstack-ai",
    appliedAt: "2026-11-28T09:15:00Z",
    interviewDate: "2026-12-08T15:00:00Z",
    matchScore: 96,
    matchExplanation: "5+ years production React, TypeScript, Node.js, Python FastAPI, AWS, and Docker.",
    notes: "Confirmed application; Technical System Design interview scheduled."
  }
];

export const seedNotifications = [
  {
    id: "notif_it_1",
    userId: "user_cand_1",
    type: "new_job_match",
    title: "New Internship Match: Python Developer Intern @ Infosys",
    message: "Your Python, SQL, and B.Tech CSE profile matches 91% of Infosys internship requirements.",
    read: false,
    createdAt: "2026-12-02T09:30:00Z"
  },
  {
    id: "notif_it_2",
    userId: "user_cand_1",
    type: "resume_tip",
    title: "AI Resume Tip: Add Live GitHub Links to Projects",
    message: "Adding measurable metrics and live repository links improves recruiter response on fresher IT roles.",
    read: false,
    createdAt: "2026-12-02T10:15:00Z"
  },
  {
    id: "notif_it_3",
    userId: "user_cand_2",
    type: "application_status",
    title: "Interview Scheduled — Apex Cloud Solutions",
    message: "Your Senior Full-Stack AI Engineer interview is scheduled for Dec 8, 2026.",
    read: false,
    createdAt: "2026-12-01T14:00:00Z"
  }
];

export const seedMockInterviews = [];
