// types.ts

// Matches the backend 'ChatbotRequestDTO'
export interface ChatbotRequestDTO {
  resumeText: string;
}

// Matches the backend 'ChatbotResponseDTO'
export interface ChatbotResponseDTO {
  message: string;
  success: boolean;
}

// Represents the parsed JSON data returned by the profile endpoint
// Since the backend returns a raw String of JSON, we will parse it into this flexible structure
export interface ParsedProfile {
  [key: string]: any;
}

// Enum for managing application view state
export enum AppView {
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP',
  DASHBOARD = 'DASHBOARD'
}