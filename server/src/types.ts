export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'pro';
  generationsToday: number;
  createdAt: string;
}

export interface GenerateRequest {
  jobDescription: string;
  resumeSummary: string;
  companyName: string;
  roleName: string;
  recruiterName?: string;
}

export interface GenerateResponse {
  coldEmail: string;
  linkedInMessage: string;
  followUpEmail: string;
  generationsRemaining: number;
}

export interface AuthRequest {
  email: string;
  password: string;
  name?: string;
}