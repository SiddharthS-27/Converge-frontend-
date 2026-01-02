
// types.ts

// Represents the parsed JSON data returned by the profile endpoint
export interface ParsedProfile {
  [key: string]: any;
}

// Enum for managing application view state
export enum AppView {
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP',
  DASHBOARD = 'DASHBOARD'
}

// Enum for Dashboard internal navigation
export enum DashboardTab {
  PROFILE = 'PROFILE',
  MY_PROJECTS = 'MY_PROJECTS', // Renamed from COLLAB
  EXPLORE = 'EXPLORE',         // New Global Feed
  UPLOAD = 'UPLOAD',
  POST = 'POST',
  HOF = 'HOF'
}

// Types for the "Post Opportunity" feature
export type OpportunityType = 'PROJECT' | 'RESEARCH' | 'OPEN_SOURCE';

export interface TeammateMatch {
  id: string;
  name: string;
  year: string;
  department: string;
  regNo: string;
  matchScore: number; // 0-100
  profilePicUrl?: string;
}

// Types for the "Collab" feed
export interface Opportunity {
  id: string;
  title: string;
  description: string;
  type: OpportunityType;
  subType?: 'EXTERNAL' | 'CAMPUS'; // For Open Source
  technologies: string[];
  postedBy: string;
  date: string;
  isPublic: boolean;
  githubUrl?: string;
}
