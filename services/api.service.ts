import { ChatbotRequestDTO, ChatbotResponseDTO, ParsedProfile } from '../types';

// ==============================================================================
// CONFIGURATION
// ==============================================================================
// Matches the @RequestMapping("/api") in your Java Controllers.
const API_BASE_URL = 'http://localhost:8080/auth';

/**
 * ==============================================================================
 * BACKEND INTEGRATION INSTRUCTIONS (JAVA SPRING BOOT)
 * ==============================================================================
 * 
 * UPDATE: Since we removed PDF upload, we are now sending JSON.
 * Configure your Spring Boot Controller to accept @RequestBody DTO.
 * 
 * 1. CREATE A DTO (RegisterRequest.java):
 *    public class RegisterRequest {
 *        public String fullName;
 *        public String email;
 *        public String password;
 *        public String institution;
 *        public String department;
 *        public String year;
 *        public String availability;
 *        public String resumeText; // The raw resume text
 *    }
 * 
 * 2. UPDATE CONTROLLER (AuthController.java):
 *    
 *    @PostMapping("/register")
 *    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
 *        if (userRepository.existsByEmail(request.email)) {
 *            return ResponseEntity.badRequest().body("Email in use");
 *        }
 *        
 *        User user = new User();
 *        user.setFullName(request.fullName);
 *        user.setEmail(request.email);
 *        user.setPassword(request.password); // Hash this!
 *        user.setInstitution(request.institution);
 *        user.setDepartment(request.department);
 *        user.setYear(request.year);
 *        user.setAvailability(request.availability);
 *        user.setResumeContent(request.resumeText); // Save the text
 * 
 *        userRepository.save(user);
 *        return ResponseEntity.ok("User registered");
 *    }
 */

/**
 * ==============================================================================
 * 1. AUTHENTICATION SERVICE (LOGIN)
 * ==============================================================================
 */
export const loginUser = async (email: string, password: string): Promise<boolean> => {
  console.log(`[Auth Service] Attempting login for ${email}...`);

  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Invalid credentials');
    }
    
    console.log("[Auth Service] Authentication successful.");
    return true;

  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
};

/**
 * ==============================================================================
 * 1.5. AUTHENTICATION SERVICE (REGISTER WITH JSON)
 * ==============================================================================
 * Sends registration details + Resume Text (String) to the backend as JSON.
 * 
 * FIX: Switched from FormData (Multipart) to JSON to prevent 
 * 'Content-Type multipart/form-data not supported' errors on the backend.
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
  console.log(`[Auth Service] Registering user ${email} with resume text...`);

  try {
    // Construct Payload Object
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

    // Send as JSON
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json' // Explicitly set JSON header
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
 * 2. RESUME PARSING
 * ==============================================================================
 */
export const parseResume = async (resumeText: string): Promise<{ id: number; message: string }> => {
  const payload: ChatbotRequestDTO = { resumeText };

  try {
    const response = await fetch(`${API_BASE_URL}/parse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Backend Error (${response.status}): Ensure Spring Boot is running.`);
    }

    const data: ChatbotResponseDTO = await response.json();

    if (!data.success) {
      throw new Error(data.message || 'The backend failed to process the resume.');
    }

    const idMatch = data.message.match(/ID:\s*(\d+)/);
    const id = idMatch ? parseInt(idMatch[1], 10) : -1;

    if (id === -1) {
      throw new Error('Parsed successfully, but could not extract Profile ID from the server response message.');
    }

    return { id, message: data.message };

  } catch (error) {
    console.error('Parse Service Error:', error);
    throw error;
  }
};

/**
 * ==============================================================================
 * 3. GET PROFILE
 * ==============================================================================
 */
export const getProfile = async (id: number): Promise<ParsedProfile> => {
  try {
    const response = await fetch(`${API_BASE_URL}/profile/${id}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch profile (ID: ${id}). Status: ${response.status}`);
    }

    const jsonText = await response.text();
    
    if (!jsonText) {
        throw new Error("Backend returned empty response.");
    }

    return JSON.parse(jsonText);

  } catch (error) {
    console.error('Profile Service Error:', error);
    throw error;
  }
};