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

    // Expecting JSON response: { "token": "...", "profile": { ... } }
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

    // Capture the token returned on registration so the user is logged in
    const data = await response.json();
    if (data.token) {
        localStorage.setItem('token', data.token);
        console.log("[Auth Service] Registration successful. Token stored.");
    }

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

    console.log("[Profile Service] Fetching profile with token...");

    const response = await fetch(`${API_URL}/profile`, {
      method: 'GET',
      mode: 'cors', // Explicitly request CORS
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    // Handle 401/403 specifically
    if (response.status === 401 || response.status === 403) {
        console.error(`[Profile Service] Access Denied (${response.status}). This might be an invalid token OR a CORS configuration issue on the backend.`);
        // Don't auto-remove token on 403 immediately as it might be a CORS misconfig, not a bad token
        if (response.status === 401) {
             localStorage.removeItem('token');
             throw new Error("Session expired. Please login again.");
        }
        throw new Error("Access Denied (403). Backend rejected the request. Check Backend CORS logs.");
    }

    if (!response.ok) {
      // Attempt to read error text if available, otherwise default to status
      let errMsg = `Failed to fetch profile. Status: ${response.status}`;
      try {
          const text = await response.text();
          if (text) errMsg = text;
      } catch (e) {}
      throw new Error(errMsg);
    }

    // The backend returns the raw JSON profile structure
    const data = await response.json();
    return data;

  } catch (error: any) {
    console.error('Profile Service Error:', error);
    
    // Detect typical Browser CORS error message (which shows as a generic TypeError or NetworkError)
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        throw new Error("Network Error: Could not connect to Backend. \nPOSSIBLE CAUSE: Backend is blocking CORS requests. Check if 'Authorization' header is allowed in Spring Boot.");
    }
    
    throw error;
  }
};