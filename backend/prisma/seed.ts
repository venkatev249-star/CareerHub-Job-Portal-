import bcrypt from 'bcryptjs';
import {
  ApplicationStatus,
  ContactStatus,
  EmploymentType,
  ExperienceLevel,
  JobStatus,
  PrismaClient,
  UserRole,
  WorkMode,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding CareerHub database...');

  const adminHash = await bcrypt.hash('Admin@1234', 10);
  const recruiterHash = await bcrypt.hash('Recruiter@1234', 10);
  const candidateHash = await bcrypt.hash('Candidate@1234', 10);

  // 1. Users: Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@careerhub.dev' },
    update: {},
    create: {
      email: 'admin@careerhub.dev',
      fullName: 'Elena Vance',
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      phone: '+1 (415) 555-0100',
      isActive: true,
    },
  });

  // 2. Companies
  const companyData = [
    {
      name: 'NovaTech Systems',
      slug: 'novatech-systems',
      logoInitials: 'NT',
      brandColor: '#172B4D',
      industry: 'Cloud & Infrastructure',
      description:
        'NovaTech Systems builds enterprise cloud orchestration and observability platforms powering mission-critical workloads for over 4,000 organizations globally.',
      website: 'https://novatech-systems.example.com',
      location: 'San Francisco, CA',
      employeeCount: '500-1000',
      foundedYear: 2017,
      verified: true,
    },
    {
      name: 'FinPulse Capital',
      slug: 'finpulse-capital',
      logoInitials: 'FP',
      brandColor: '#3478F6',
      industry: 'FinTech',
      description:
        'FinPulse Capital delivers modern treasury automation, real-time payments infrastructure, and intelligent cash-flow forecasting for high-growth companies.',
      website: 'https://finpulse.example.com',
      location: 'New York, NY',
      employeeCount: '200-500',
      foundedYear: 2019,
      verified: true,
    },
    {
      name: 'Aether AI Labs',
      slug: 'aether-ai-labs',
      logoInitials: 'AA',
      brandColor: '#0F4C81',
      industry: 'Artificial Intelligence',
      description:
        'Aether AI Labs researches and deploys applied machine learning copilots designed to elevate healthcare diagnostics, research velocity, and enterprise knowledge.',
      website: 'https://aetherlabs.example.com',
      location: 'Seattle, WA',
      employeeCount: '100-250',
      foundedYear: 2021,
      verified: true,
    },
    {
      name: 'BrightPath Health',
      slug: 'brightpath-health',
      logoInitials: 'BP',
      brandColor: '#0E7490',
      industry: 'HealthTech',
      description:
        'BrightPath Health connects patients and clinical care teams through seamless telehealth workflows, secure records exchange, and personalized care journeys.',
      website: 'https://brightpath.example.com',
      location: 'Austin, TX',
      employeeCount: '250-500',
      foundedYear: 2018,
      verified: true,
    },
    {
      name: 'Meridian Design Co',
      slug: 'meridian-design-co',
      logoInitials: 'MD',
      brandColor: '#1E3A5F',
      industry: 'Product & Design',
      description:
        'Meridian Design Co partners with ambitious software brands to craft accessible design systems, digital products, and scalable enterprise interfaces.',
      website: 'https://meridiandesign.example.com',
      location: 'Remote',
      employeeCount: '50-100',
      foundedYear: 2020,
      verified: true,
    },
    {
      name: 'GreenGrid Energy',
      slug: 'greengrid-energy',
      logoInitials: 'GG',
      brandColor: '#065F46',
      industry: 'CleanTech',
      description:
        'GreenGrid Energy develops smart grid telemetry and renewable storage optimization software accelerating the transition to clean industrial power.',
      website: 'https://greengrid.example.com',
      location: 'Boston, MA',
      employeeCount: '100-250',
      foundedYear: 2019,
      verified: false,
    },
  ];

  const companies = [];
  for (const c of companyData) {
    const company = await prisma.company.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    companies.push(company);
  }

  // 3. Recruiters
  const recruiterSpecs = [
    {
      email: 'recruiter@careerhub.dev',
      fullName: 'Marcus Reid',
      phone: '+1 (415) 555-0142',
      title: 'VP of Talent Acquisition',
      department: 'People & Culture',
      companyId: companies[0].id,
    },
    {
      email: 'sophia.chen@finpulse.dev',
      fullName: 'Sophia Chen',
      phone: '+1 (212) 555-0188',
      title: 'Lead Technical Recruiter',
      department: 'Engineering Hiring',
      companyId: companies[1].id,
    },
    {
      email: 'daniel.ortiz@aetherlabs.dev',
      fullName: 'Daniel Ortiz',
      phone: '+1 (206) 555-0175',
      title: 'Senior Talent Partner',
      department: 'AI & Research',
      companyId: companies[2].id,
    },
    {
      email: 'hannah.brooks@brightpath.dev',
      fullName: 'Hannah Brooks',
      phone: '+1 (512) 555-0191',
      title: 'Recruitment Manager',
      department: 'Clinical & Product',
      companyId: companies[3].id,
    },
  ];

  const recruiters = [];
  for (const spec of recruiterSpecs) {
    const user = await prisma.user.upsert({
      where: { email: spec.email },
      update: {},
      create: {
        email: spec.email,
        fullName: spec.fullName,
        passwordHash: recruiterHash,
        role: UserRole.RECRUITER,
        phone: spec.phone,
        recruiterProfile: {
          create: {
            companyId: spec.companyId,
            title: spec.title,
            department: spec.department,
          },
        },
      },
    });
    recruiters.push(user);
  }

  // 4. Candidates
  const candidateSpecs = [
    {
      email: 'candidate@careerhub.dev',
      fullName: 'Priya Nair',
      phone: '+1 (415) 555-0123',
      headline: 'Senior Full Stack Engineer | TypeScript, React & PostgreSQL',
      location: 'San Francisco, CA',
      bio: 'Product-minded full stack engineer with 6 years of experience architecting reliable SaaS applications, REST APIs, and design systems at scale.',
      skills: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Prisma', 'Docker', 'AWS'],
      experienceYears: 6,
      expectedSalaryMin: 135000,
      expectedSalaryMax: 165000,
      education: [
        {
          id: 'edu-1',
          institution: 'University of California, Berkeley',
          degree: 'B.S. in Computer Science',
          field: 'Computer Science',
          startYear: '2016',
          endYear: '2020',
          grade: '3.85 GPA',
        },
      ],
      workExperience: [
        {
          id: 'exp-1',
          company: 'CloudScale Studio',
          role: 'Senior Software Engineer',
          location: 'San Francisco, CA',
          startDate: '2022',
          endDate: 'Present',
          current: true,
          description: 'Led the core analytics dashboard rebuild in Next.js and TypeScript, reducing load times by 42%.',
        },
        {
          id: 'exp-2',
          company: 'Harbor Logistics Tech',
          role: 'Software Engineer',
          location: 'San Jose, CA',
          startDate: '2020',
          endDate: '2022',
          current: false,
          description: 'Built Node.js microservices and PostgreSQL billing pipelines processing $18M annually.',
        },
      ],
    },
    {
      email: 'alex.morgan@careerhub.dev',
      fullName: 'Alex Morgan',
      phone: '+1 (212) 555-0164',
      headline: 'Product Designer & Design Systems Lead',
      location: 'New York, NY',
      bio: 'Crafting intuitive B2B workflows and accessible component libraries that balance business velocity with delightful user clarity.',
      skills: ['Figma', 'Design Systems', 'UX Research', 'Prototyping', 'HTML/CSS', 'Accessibility'],
      experienceYears: 5,
      expectedSalaryMin: 120000,
      expectedSalaryMax: 150000,
      education: [
        {
          id: 'edu-2',
          institution: 'New York University',
          degree: 'B.F.A. in Interactive Media',
          field: 'Interaction Design',
          startYear: '2017',
          endYear: '2021',
          grade: 'Magna Cum Laude',
        },
      ],
      workExperience: [
        {
          id: 'exp-3',
          company: 'LedgerFlow',
          role: 'Senior Product Designer',
          location: 'New York, NY',
          startDate: '2022',
          endDate: 'Present',
          current: true,
          description: 'Owned end-to-end UX for enterprise invoicing and established a 120-component Figma library.',
        },
      ],
    },
    {
      email: 'liam.patel@careerhub.dev',
      fullName: 'Liam Patel',
      phone: '+1 (206) 555-0133',
      headline: 'Applied Machine Learning Engineer',
      location: 'Seattle, WA',
      bio: 'Focused on LLM evaluation, vector retrieval pipelines, and scalable Python inference infrastructure.',
      skills: ['Python', 'PyTorch', 'LLMs', 'SQL', 'FastAPI', 'Kubernetes', 'MLOps'],
      experienceYears: 4,
      expectedSalaryMin: 145000,
      expectedSalaryMax: 180000,
      education: [
        {
          id: 'edu-3',
          institution: 'University of Washington',
          degree: 'M.S. in Data Science',
          field: 'Machine Learning',
          startYear: '2020',
          endYear: '2022',
          grade: '3.9 GPA',
        },
      ],
      workExperience: [],
    },
    {
      email: 'maya.lin@careerhub.dev',
      fullName: 'Maya Lin',
      phone: '+1 (512) 555-0155',
      headline: 'Growth & Product Marketing Manager',
      location: 'Austin, TX',
      bio: 'Data-driven B2B SaaS marketer scaling demand generation, product launches, and enterprise messaging.',
      skills: ['Product Marketing', 'SEO', 'Analytics', 'HubSpot', 'Content Strategy', 'Lifecycle'],
      experienceYears: 5,
      expectedSalaryMin: 105000,
      expectedSalaryMax: 130000,
      education: [],
      workExperience: [],
    },
  ];

  const candidates = [];
  for (const spec of candidateSpecs) {
    const user = await prisma.user.upsert({
      where: { email: spec.email },
      update: {},
      create: {
        email: spec.email,
        fullName: spec.fullName,
        passwordHash: candidateHash,
        role: UserRole.CANDIDATE,
        phone: spec.phone,
        candidateProfile: {
          create: {
            headline: spec.headline,
            bio: spec.bio,
            location: spec.location,
            skills: spec.skills,
            experienceYears: spec.experienceYears,
            expectedSalaryMin: spec.expectedSalaryMin,
            expectedSalaryMax: spec.expectedSalaryMax,
            education: spec.education,
            workExperience: spec.workExperience,
            availability: 'Within 2 weeks',
          },
        },
      },
    });
    candidates.push(user);
  }

  // 5. Jobs (14 realistic roles)
  const existingJobsCount = await prisma.job.count();
  let createdJobs = await prisma.job.findMany({ take: 20 });

   {
    const jobsInput = [
      {
        companyId: companies[0].id,
        recruiterId: recruiters[0].id,
        title: 'Senior Full Stack Engineer',
        slug: 'senior-full-stack-engineer-novatech',
        category: 'Software Engineering',
        location: 'San Francisco, CA',
        workMode: WorkMode.HYBRID,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.SENIOR,
        salaryMin: 145000,
        salaryMax: 185000,
        isFeatured: true,
        viewsCount: 412,
        description:
          'Join NovaTech Systems to architect high-throughput observability dashboards and resilient REST APIs used by thousands of engineering teams worldwide. You will partner closely with product designers and platform engineers to deliver fast, polished workflows.',
        responsibilities: [
          'Design and ship end-to-end features across Next.js, TypeScript, Node.js, and PostgreSQL.',
          'Optimize API performance, Prisma queries, and frontend bundle efficiency.',
          'Mentor mid-level engineers through thorough code reviews and architecture notes.',
          'Collaborate with product managers to break ambitious roadmaps into reliable milestones.',
        ],
        requiredSkills: ['TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Prisma'],
        qualifications: [
          '5+ years of production full stack web engineering experience.',
          'Strong mastery of relational databases, indexing, and REST API design.',
          'Experience building accessible, responsive B2B SaaS user interfaces.',
        ],
        benefits: [
          'Competitive salary plus annual equity refresh',
          'Comprehensive health, dental, and vision coverage',
          '$3,000 annual learning and conference budget',
          'Flexible hybrid schedule and home-office stipend',
        ],
      },
      {
        companyId: companies[1].id,
        recruiterId: recruiters[1].id,
        title: 'Staff Frontend Architect',
        slug: 'staff-frontend-architect-finpulse',
        category: 'Software Engineering',
        location: 'New York, NY',
        workMode: WorkMode.HYBRID,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.LEAD,
        salaryMin: 170000,
        salaryMax: 215000,
        isFeatured: true,
        viewsCount: 389,
        description:
          'FinPulse Capital is seeking a Staff Frontend Architect to guide the technical direction of our real-time treasury web platform and internal UI design system serving enterprise CFOs.',
        responsibilities: [
          'Lead architecture decisions across our multi-app Next.js and React ecosystem.',
          'Partner with Design to govern a rock-solid accessible component library.',
          'Establish performance budgets, testing strategies, and observability standards.',
        ],
        requiredSkills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Design Systems'],
        qualifications: [
          '7+ years building complex financial or data-heavy web applications.',
          'Proven track record leading frontend architecture across multiple squads.',
        ],
        benefits: [
          'Top-tier compensation and equity package',
          '401(k) matching up to 5%',
          'Generous parental leave and wellness allowance',
        ],
      },
      {
        companyId: companies[2].id,
        recruiterId: recruiters[2].id,
        title: 'Applied Machine Learning Engineer',
        slug: 'applied-ml-engineer-aether',
        category: 'Data & AI',
        location: 'Seattle, WA',
        workMode: WorkMode.REMOTE,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.MID,
        salaryMin: 150000,
        salaryMax: 195000,
        isFeatured: true,
        viewsCount: 528,
        description:
          'Build reliable retrieval-augmented generation (RAG) pipelines, evaluation harnesses, and low-latency inference services powering Aether AI Labs clinical and enterprise copilots.',
        responsibilities: [
          'Fine-tune and evaluate foundation models against domain-specific benchmarks.',
          'Productionize Python inference APIs with strict latency and accuracy SLAs.',
          'Work alongside product specialists to turn research prototypes into customer value.',
        ],
        requiredSkills: ['Python', 'PyTorch', 'LLMs', 'FastAPI', 'Kubernetes', 'SQL'],
        qualifications: [
          '3+ years shipping machine learning systems in production.',
          'Hands-on experience with evaluation metrics, embeddings, and vector search.',
        ],
        benefits: [
          'Remote-first engineering culture',
          'Dedicated GPU compute credits for R&D',
          'Annual team offsites and full medical benefits',
        ],
      },
      {
        companyId: companies[4].id,
        recruiterId: recruiters[0].id,
        title: 'Senior Product Designer',
        slug: 'senior-product-designer-meridian',
        category: 'Product & Design',
        location: 'Remote',
        workMode: WorkMode.REMOTE,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.SENIOR,
        salaryMin: 125000,
        salaryMax: 160000,
        isFeatured: true,
        viewsCount: 295,
        description:
          'Shape elegant, research-backed SaaS products and enterprise design systems for Meridian Design Co’s flagship technology clients.',
        responsibilities: [
          'Own end-to-end UX from discovery interviews to high-fidelity prototypes.',
          'Maintain and evolve scalable Figma design tokens and component patterns.',
          'Facilitate design critiques and collaborate directly with frontend engineers.',
        ],
        requiredSkills: ['Figma', 'UX Research', 'Design Systems', 'Prototyping', 'Accessibility'],
        qualifications: [
          '5+ years designing complex web and mobile SaaS applications.',
          'Portfolio demonstrating strong systems thinking and visual craft.',
        ],
        benefits: [
          '100% remote with flexible hours',
          'MacBook Pro and $1,500 workspace stipend',
          'Four weeks paid vacation plus year-end break',
        ],
      },
      {
        companyId: companies[3].id,
        recruiterId: recruiters[3].id,
        title: 'Product Manager – Telehealth Platform',
        slug: 'product-manager-telehealth-brightpath',
        category: 'Product & Design',
        location: 'Austin, TX',
        workMode: WorkMode.HYBRID,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.SENIOR,
        salaryMin: 135000,
        salaryMax: 168000,
        isFeatured: true,
        viewsCount: 244,
        description:
          'Lead the roadmap for BrightPath Health’s core video consultation and patient scheduling platform, improving care accessibility for millions of patients.',
        responsibilities: [
          'Define quarterly product strategy, KPIs, and launch plans.',
          'Synthesize clinician and patient feedback into crisp specifications.',
          'Partner with engineering, compliance, and customer success teams.',
        ],
        requiredSkills: ['Product Strategy', 'SQL', 'User Research', 'Agile', 'HealthTech'],
        qualifications: [
          '4+ years in B2B or B2C product management.',
          'Experience operating in regulated environments is a plus.',
        ],
        benefits: [
          'Health, dental, vision from day one',
          'Annual performance bonus',
          'Paid volunteer days and mental health support',
        ],
      },
      {
        companyId: companies[0].id,
        recruiterId: recruiters[0].id,
        title: 'Cloud Infrastructure DevOps Engineer',
        slug: 'cloud-devops-engineer-novatech',
        category: 'Cloud & DevOps',
        location: 'San Francisco, CA',
        workMode: WorkMode.REMOTE,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.MID,
        salaryMin: 130000,
        salaryMax: 165000,
        isFeatured: true,
        viewsCount: 318,
        description:
          'Automate multi-region Kubernetes clusters, CI/CD pipelines, and Terraform infrastructure supporting 99.99% uptime across NovaTech’s global cloud platform.',
        responsibilities: [
          'Manage Terraform modules and AWS infrastructure-as-code workflows.',
          'Enhance monitoring, alerting, and incident response automation.',
          'Harden security posture across container images and secrets management.',
        ],
        requiredSkills: ['AWS', 'Kubernetes', 'Terraform', 'Docker', 'CI/CD', 'Linux'],
        qualifications: [
          '3+ years in SRE, DevOps, or cloud platform engineering.',
          'Deep familiarity with networking, IAM, and observability tools.',
        ],
        benefits: [
          'On-call stipend and compensatory time off',
          'Annual AWS/CNCF certification reimbursement',
          'Remote-friendly collaboration culture',
        ],
      },
      {
        companyId: companies[1].id,
        recruiterId: recruiters[1].id,
        title: 'Senior Financial Data Analyst',
        slug: 'senior-financial-data-analyst-finpulse',
        category: 'Finance',
        location: 'New York, NY',
        workMode: WorkMode.ONSITE,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.SENIOR,
        salaryMin: 118000,
        salaryMax: 148000,
        isFeatured: false,
        viewsCount: 192,
        description:
          'Transform high-volume payment telemetry into strategic insights for FinPulse leadership and enterprise banking partners.',
        responsibilities: [
          'Build executive dashboards tracking volume, retention, and unit economics.',
          'Partner with risk and finance teams to forecast quarterly revenue.',
          'Automate recurring SQL reporting pipelines.',
        ],
        requiredSkills: ['SQL', 'Python', 'Financial Modeling', 'Tableau', 'Excel'],
        qualifications: [
          '4+ years in fintech analytics, FP&A, or investment banking.',
          'Exceptional SQL and data storytelling skills.',
        ],
        benefits: [
          'Commuter benefits and catered office lunches',
          'Annual bonus tied to company performance',
        ],
      },
      {
        companyId: companies[2].id,
        recruiterId: recruiters[2].id,
        title: 'Data Engineer – Analytics Pipelines',
        slug: 'data-engineer-analytics-aether',
        category: 'Data & AI',
        location: 'Seattle, WA',
        workMode: WorkMode.HYBRID,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.MID,
        salaryMin: 132000,
        salaryMax: 162000,
        isFeatured: false,
        viewsCount: 175,
        description:
          'Architect reliable ELT pipelines and warehouse schemas enabling rapid experimentation across Aether AI Labs’ research and product teams.',
        responsibilities: [
          'Develop dbt models and Airflow DAGs processing billions of daily events.',
          'Enforce data quality checks, lineage documentation, and SLAs.',
        ],
        requiredSkills: ['Python', 'SQL', 'dbt', 'Airflow', 'Snowflake'],
        qualifications: [
          '3+ years building production data engineering pipelines.',
        ],
        benefits: [
          'Hybrid Seattle office with flexible workdays',
          'Comprehensive equity and health package',
        ],
      },
      {
        companyId: companies[3].id,
        recruiterId: recruiters[3].id,
        title: 'Growth Marketing Manager',
        slug: 'growth-marketing-manager-brightpath',
        category: 'Marketing',
        location: 'Austin, TX',
        workMode: WorkMode.REMOTE,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.MID,
        salaryMin: 95000,
        salaryMax: 125000,
        isFeatured: false,
        viewsCount: 163,
        description:
          'Drive measurable pipeline growth across organic, lifecycle, and paid acquisition channels for BrightPath Health’s employer solutions division.',
        responsibilities: [
          'Run multi-channel demand generation experiments and attribution analysis.',
          'Collaborate with sales to refine enterprise messaging and case studies.',
        ],
        requiredSkills: ['Demand Gen', 'SEO', 'HubSpot', 'Analytics', 'Content Strategy'],
        qualifications: [
          '4+ years in B2B SaaS growth or product marketing.',
        ],
        benefits: [
          'Remote-first with quarterly team retreats',
          'Professional development budget',
        ],
      },
      {
        companyId: companies[5].id,
        recruiterId: recruiters[0].id,
        title: 'IoT Backend Engineer (Node.js)',
        slug: 'iot-backend-engineer-greengrid',
        category: 'Software Engineering',
        location: 'Boston, MA',
        workMode: WorkMode.HYBRID,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.MID,
        salaryMin: 122000,
        salaryMax: 152000,
        isFeatured: false,
        viewsCount: 148,
        description:
          'Build ingestion APIs and real-time alerting services connecting renewable energy batteries and smart meters across North America.',
        responsibilities: [
          'Design resilient Node.js/TypeScript APIs and time-series storage layers.',
          'Ensure high reliability and security for edge device communications.',
        ],
        requiredSkills: ['Node.js', 'TypeScript', 'PostgreSQL', 'MQTT', 'Redis'],
        qualifications: [
          '3+ years building distributed backend systems.',
        ],
        benefits: [
          'Mission-driven climate technology team',
          'Full benefits and commuter pass',
        ],
      },
      {
        companyId: companies[0].id,
        recruiterId: recruiters[0].id,
        title: 'Enterprise Account Executive',
        slug: 'enterprise-account-executive-novatech',
        category: 'Sales',
        location: 'Chicago, IL',
        workMode: WorkMode.HYBRID,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.SENIOR,
        salaryMin: 110000,
        salaryMax: 185000,
        isFeatured: false,
        viewsCount: 134,
        description:
          'Partner with Fortune 1000 engineering executives to expand adoption of NovaTech’s cloud observability platform across North America.',
        responsibilities: [
          'Own the full enterprise sales cycle from discovery to close.',
          'Build long-term executive relationships and expansion plans.',
        ],
        requiredSkills: ['Enterprise Sales', 'SaaS', 'Salesforce', 'Negotiation'],
        qualifications: [
          '5+ years closing six-figure B2B SaaS contracts.',
        ],
        benefits: [
          'Uncapped commission structure',
          'Presidents Club annual incentive trip',
        ],
      },
      {
        companyId: companies[1].id,
        recruiterId: recruiters[1].id,
        title: 'Software Engineering Intern (Summer)',
        slug: 'software-engineering-intern-finpulse',
        category: 'Software Engineering',
        location: 'New York, NY',
        workMode: WorkMode.ONSITE,
        employmentType: EmploymentType.INTERNSHIP,
        experienceLevel: ExperienceLevel.ENTRY,
        salaryMin: 58000,
        salaryMax: 72000,
        isFeatured: false,
        viewsCount: 421,
        description:
          'Spend 12 weeks embedded on a FinPulse product engineering squad shipping real customer-facing features in React, TypeScript, and PostgreSQL with dedicated mentorship.',
        responsibilities: [
          'Collaborate on sprint planning, implementation, and automated testing.',
          'Present your completed capstone project to engineering leadership.',
        ],
        requiredSkills: ['JavaScript', 'TypeScript', 'React', 'Git', 'SQL'],
        qualifications: [
          'Currently pursuing a B.S. or M.S. in Computer Science or related field.',
        ],
        benefits: [
          'Housing relocation stipend',
          'Return offer consideration for top performers',
        ],
      },
      {
        companyId: companies[4].id,
        recruiterId: recruiters[0].id,
        title: 'UX Researcher (Contract)',
        slug: 'ux-researcher-contract-meridian',
        category: 'Product & Design',
        location: 'Remote',
        workMode: WorkMode.REMOTE,
        employmentType: EmploymentType.CONTRACT,
        experienceLevel: ExperienceLevel.MID,
        salaryMin: 90000,
        salaryMax: 115000,
        isFeatured: false,
        viewsCount: 119,
        description:
          'Conduct usability studies, customer interviews, and synthesis workshops for a 6-month enterprise banking platform redesign engagement.',
        responsibilities: [
          'Plan and moderate qualitative interviews and usability tests.',
          'Deliver actionable insights and journey maps to design leads.',
        ],
        requiredSkills: ['UX Research', 'Usability Testing', 'Synthesis', 'Figma'],
        qualifications: [
          '3+ years running mixed-methods UX research studies.',
        ],
        benefits: ['Flexible remote contract with renewal potential'],
      },
      {
        companyId: companies[3].id,
        recruiterId: recruiters[3].id,
        title: 'People Operations Specialist',
        slug: 'people-operations-specialist-brightpath',
        category: 'Operations',
        location: 'Austin, TX',
        workMode: WorkMode.HYBRID,
        employmentType: EmploymentType.FULL_TIME,
        experienceLevel: ExperienceLevel.ENTRY,
        salaryMin: 68000,
        salaryMax: 84000,
        isFeatured: false,
        viewsCount: 98,
        description:
          'Support seamless onboarding, employee engagement programs, and HRIS operations across BrightPath Health’s growing distributed team.',
        responsibilities: [
          'Coordinate new-hire onboarding experiences and policy documentation.',
          'Maintain HRIS data integrity and assist with quarterly engagement surveys.',
        ],
        requiredSkills: ['HR Operations', 'Onboarding', 'Communication', 'HRIS'],
        qualifications: [
          '2+ years in HR coordination or people operations.',
        ],
        benefits: ['Comprehensive medical coverage', 'Flexible PTO policy'],
      },
    ];

    createdJobs = [];

for (const j of jobsInput) {
  const created = await prisma.job.upsert({
    where: { slug: j.slug },
    update: {},
    create: j,
  });

  createdJobs.push(created);
}

  // 6. Applications
  const appSeeds = [
    { jobIndex: 0, candidateIndex: 0, status: ApplicationStatus.INTERVIEW, note: 'Strong system design interview; scheduled panel for next week.' },
    { jobIndex: 1, candidateIndex: 0, status: ApplicationStatus.SHORTLISTED, note: 'Impressive React/Next.js architecture background.' },
    { jobIndex: 5, candidateIndex: 0, status: ApplicationStatus.REVIEWED, note: 'Good AWS and Docker exposure; reviewing with hiring manager.' },
    { jobIndex: 3, candidateIndex: 1, status: ApplicationStatus.HIRED, note: 'Outstanding portfolio and systems thinking. Offer accepted!' },
    { jobIndex: 4, candidateIndex: 1, status: ApplicationStatus.PENDING, note: null },
    { jobIndex: 2, candidateIndex: 2, status: ApplicationStatus.SHORTLISTED, note: 'Strong PyTorch and RAG evaluation track record.' },
    { jobIndex: 7, candidateIndex: 2, status: ApplicationStatus.INTERVIEW, note: 'Technical SQL round scheduled.' },
    { jobIndex: 8, candidateIndex: 3, status: ApplicationStatus.REVIEWED, note: 'Solid B2B demand gen metrics.' },
    { jobIndex: 10, candidateIndex: 3, status: ApplicationStatus.REJECTED, note: 'Looking for more enterprise SaaS closing experience.' },
    { jobIndex: 6, candidateIndex: 2, status: ApplicationStatus.PENDING, note: null },
  ];

  for (const seed of appSeeds) {
    const job = createdJobs[seed.jobIndex];
    const candidate = candidates[seed.candidateIndex];
    if (!job || !candidate) continue;

    await prisma.jobApplication.upsert({
      where: {
        jobId_candidateId: {
          jobId: job.id,
          candidateId: candidate.id,
        },
      },
      update: {},
      create: {
        jobId: job.id,
        candidateId: candidate.id,
        status: seed.status,
        recruiterNotes: seed.note,
        coverLetter: `I am excited to apply for the ${job.title} role. My background aligns strongly with your team's goals, and I would love the opportunity to contribute.`,
        expectedSalary: Math.round((job.salaryMin + job.salaryMax) / 2),
        interviewDate:
          seed.status === ApplicationStatus.INTERVIEW
            ? new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
            : null,
      },
    });
  }

  // 7. Saved Jobs
  if (createdJobs[2] && createdJobs[4] && candidates[0]) {
    for (const idx of [2, 4]) {
      await prisma.savedJob.upsert({
        where: { userId_jobId: { userId: candidates[0].id, jobId: createdJobs[idx].id } },
        update: {},
        create: { userId: candidates[0].id, jobId: createdJobs[idx].id },
      });
    }
  }

  // 8. Sample contact messages
  const contactCount = await prisma.contactMessage.count();
  if (contactCount === 0) {
    await prisma.contactMessage.createMany({
      data: [
        {
          fullName: 'Rachel Kim',
          email: 'rachel.kim@example.com',
          subject: 'Enterprise Hiring Partnership Inquiry',
          message:
            'Hi CareerHub team, our engineering organization plans to hire 40+ roles in Q2. Would love to learn about verified employer plans.',
          status: ContactStatus.NEW,
        },
        {
          fullName: 'Jordan Bell',
          email: 'jordan.bell@example.com',
          subject: 'Resume Upload Format Question',
          message:
            'Does CareerHub support both PDF and DOCX resume uploads when applying to multiple roles?',
          status: ContactStatus.REPLIED,
        },
      ],
    });
  }

  console.log(
    `Seed complete: 1 admin (${admin.email}), ${recruiters.length} recruiters, ${candidates.length} candidates, ${companies.length} companies, ${createdJobs.length} jobs.`
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });