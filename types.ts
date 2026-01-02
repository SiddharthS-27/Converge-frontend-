// types.ts

// Represents the parsed JSON data returned by the profile endpoint
// Since the backend returns a raw String of JSON or a map, we parse it into this structure.
export interface ParsedProfile {
  [key: string]: any;
}

// Enum for managing application view state
export enum AppView {
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP',
  DASHBOARD = 'DASHBOARD'
}
