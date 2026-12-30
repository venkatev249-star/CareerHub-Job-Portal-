export type UserRole = 'CANDIDATE' | 'RECRUITER' | 'ADMIN';
export type WorkMode = 'ONSITE' | 'HYBRID' | 'REMOTE';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'FREELANCE';
export type ExperienceLevel = 'ENTRY' | 'MID' | 'SENIOR' | 'LEAD' | 'EXECUTIVE';
export type JobStatus = 'ACTIVE' | 'PAUSED' | 'CLOSED' | 'DRAFT' | 'FLAGGED';
export type ApplicationStatus =
  | 'PENDING'
  | 'REVIEWED'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'REJECTED'
  | 'HIRED';

export interface CompanySummary {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  logoInitials?: string | null;
  brandColor?: string | null;
  industry: string;
  description?: string;
  location: string;
  employeeCount?: string;
  foundedYear?: number | null;
  website?: string | null;
  verified: boolean;
  activeJobCount?: number;
  _count?: { jobs: number; recruiters?: number };
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string | null;
  phone?: string | null;
  isActive: boolean;
  recruiterCompanyId?: string | null;
  company?: {
    id: string;
    name: string;
    slug: string;
    logoInitials?: string | null;
    brandColor?: string | null;
    verified?: boolean;
  } | null;
}

export interface Job {
  id: string;
  title: string;
  slug: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  qualifications: string[];
  benefits: string[];
  category: string;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  status: JobStatus;
  isFeatured: boolean;
  viewsCount: number;
  applicationDeadline?: string | null;
  createdAt: string;
  updatedAt: string;
  company: CompanySummary;
  applicantCount?: number;
  _count?: { applications: number };
  isSaved?: boolean;
  hasApplied?: boolean;
  applicationStatus?: ApplicationStatus | null;
  relatedJobs?: Job[];
}

export interface EducationItem {
  id?: string;
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
  grade?: string;
}

export interface ExperienceItem {
  id?: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface CandidateProfile {
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  portfolioUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  skills: string[];
  experienceYears: number;
  expectedSalaryMin?: number | null;
  expectedSalaryMax?: number | null;
  availability?: string | null;
  education: EducationItem[];
  workExperience: ExperienceItem[];
}

export interface Resume {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  isPrimary: boolean;
  uploadedAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  candidateId: string;
  coverLetter?: string | null;
  expectedSalary?: number | null;
  status: ApplicationStatus;
  recruiterNotes?: string | null;
  interviewDate?: string | null;
  appliedAt: string;
  updatedAt: string;
  job: Pick<
    Job,
    'id' | 'title' | 'slug' | 'location' | 'workMode' | 'employmentType' | 'salaryMin' | 'salaryMax' | 'salaryCurrency' | 'category'
  > & {
    company: Pick<CompanySummary, 'id' | 'name' | 'slug' | 'logoInitials' | 'brandColor' | 'location' | 'verified'>;
  };
  candidate?: {
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
    avatarUrl?: string | null;
    candidateProfile?: CandidateProfile | null;
  };
  resume?: Pick<Resume, 'id' | 'fileName' | 'fileSize' | 'mimeType' | 'uploadedAt'> | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
