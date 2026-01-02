import { ParsedProfile, TeammateMatch, Opportunity } from '../types';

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
      let errMsg = `Failed to fetch profile. Status: ${response.status}`;
      try {
          const text = await response.text();
          if (text) errMsg = text;
      } catch (e) {}
      throw new Error(errMsg);
    }

    const data = await response.json();
    return data;

  } catch (error: any) {
    console.error('Profile Service Error:', error);
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        throw new Error("Network Error: Could not connect to Backend. \nPOSSIBLE CAUSE: Backend is blocking CORS requests. Check if 'Authorization' header is allowed in Spring Boot.");
    }
    throw error;
  }
};

/**
 * ==============================================================================
 * 4. POST OPPORTUNITY & GET MATCHES (MOCK)
 * ==============================================================================
 * Simulates sending opportunity data to backend ML model and receiving matches.
 */
export const postOpportunity = async (data: any): Promise<TeammateMatch[]> => {
    // In a real app, this would be a POST request to /api/opportunities
    // const response = await fetch(`${API_URL}/opportunities`, ...);
    
    console.log("[Opportunity Service] Posting opportunity...", data);

    // Simulate Network Delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // MOCK RESPONSE: ML Algorithm Results
    return [
        {
            id: '1',
            name: 'Alex Chen',
            year: '3',
            department: 'Computer Science',
            regNo: '21BCE1045',
            matchScore: 98,
        },
        {
            id: '2',
            name: 'Sarah Miller',
            year: '4',
            department: 'Data Science',
            regNo: '20BDS0092',
            matchScore: 89,
        },
        {
            id: '3',
            name: 'Rahul Gupta',
            year: '2',
            department: 'Electronics',
            regNo: '22ECE0551',
            matchScore: 76,
        }
    ];
};

/**
 * ==============================================================================
 * 5. GET COLLAB FEED (MOCK)
 * ==============================================================================
 * Fetches the list of open opportunities.
 */
export const getOpportunities = async (): Promise<Opportunity[]> => {
    // Simulate Network Delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // MOCK DATA
    return [
        {
            id: '101',
            title: 'Autonomous Drone Navigation',
            description: 'Building a SLAM-based navigation system for indoor drones using ROS2 and Python.',
            type: 'PROJECT',
            technologies: ['ROS2', 'Python', 'Computer Vision'],
            postedBy: 'Robotics Club',
            date: '2d ago',
            isPublic: true,
            githubUrl: 'https://github.com/example/drone'
        },
        {
            id: '102',
            title: 'Quantum Cryptography Research',
            description: 'Looking for RA to help simulate QKD protocols. Strong math background required.',
            type: 'RESEARCH',
            technologies: ['Python', 'Linear Algebra', 'Qiskit'],
            postedBy: 'Dr. Emily Vance',
            date: '5d ago',
            isPublic: true
        },
        {
            id: '103',
            title: 'Campus Food Delivery App',
            description: 'Open source initiative to map delivery routes across campus efficiently.',
            type: 'OPEN_SOURCE',
            subType: 'CAMPUS',
            technologies: ['Flutter', 'Firebase', 'Google Maps API'],
            postedBy: 'DevSoc',
            date: '1w ago',
            isPublic: true,
            githubUrl: 'https://github.com/devsoc/food-app'
        },
         {
            id: '104',
            title: 'TensorFlow Contribution',
            description: 'Working group to submit PRs to TensorFlow core regarding optimization.',
            type: 'OPEN_SOURCE',
            subType: 'EXTERNAL',
            technologies: ['C++', 'Python', 'ML'],
            postedBy: 'AI Guild',
            date: '3d ago',
            isPublic: true
        }
    ];
}
