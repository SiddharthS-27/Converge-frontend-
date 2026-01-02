import { ParsedProfile } from '../types';

// ==============================================================================
// CONFIGURATION
// ==============================================================================
const BASE_URL = 'http://localhost:8080';
const AUTH_URL = `${BASE_URL}/auth`;
const API_URL  = `${BASE_URL}/api`;

/**
 * ==============================================================================
 * 1. AUTHENTICATION SERVICE (LOGIN)
 * ==============================================================================
 * Logs in the user and stores the JWT token.
 */
export const loginUser = async (email: string, password: string): Promise<boolean> => {
  console.log(`[Auth Service] Attempting login for ${email}...`);

  try {
    const response = await fetch(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Invalid credentials');
    }

    // Expecting JSON response: { "token": "..." }
    const data = await response.json();
    
    if (data.token) {
        localStorage.setItem('token', data.token);
        console.log("[Auth Service] Authentication successful. Token stored.");
    } else {
        console.warn("[Auth Service] No token received in login response.");
    }
    
    return true;

  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
};

/**
 * ==============================================================================
 * 2. REGISTRATION SERVICE
 * ==============================================================================
 */
export const registerUser = async (
  fullName: string, 
  email: string, 
  password: string, 
  resumeText: string,
  institution: string,
  department: string,
  year: string,
  availability: string
): Promise<boolean> => {
  console.log(`[Auth Service] Registering user ${email}...`);

  try {
    const payload = {
      fullName,
      email,
      password,
      resumeText,
      institution,
      department,
      year,
      availability
    };

    const response = await fetch(`${AUTH_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Registration failed');
    }

    console.log("[Auth Service] Registration successful.");
    return true;
  } catch (error) {
    console.error("Registration failed:", error);
    throw error;
  }
};

/**
 * ==============================================================================
 * 3. GET PROFILE (PROTECTED)
 * ==============================================================================
 * Fetches the current user's profile using the stored JWT token.
 */
export const getProfile = async (): Promise<ParsedProfile> => {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
        throw new Error("No access token found. Please login again.");
    }

    const response = await fetch(`${API_URL}/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token');
        throw new Error("Session expired. Please login again.");
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch profile. Status: ${response.status}`);
    }

    // The backend returns the raw JSON profile structure
    const data = await response.json();
    return data;

  } catch (error) {
    console.error('Profile Service Error:', error);
    throw error;
  }
};
