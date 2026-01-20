import axios from 'axios';
import { getToken, removeToken } from './authApi';
import { API_BASE_URL } from '../lib/config';

// Create axios instance for public endpoints (no auth required)
const publicApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Create axios instance for protected endpoints (auth required)
const protectedApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include token for protected endpoints
protectedApi.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle 401 errors
protectedApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token is invalid or expired
      removeToken();
      // Redirect to login page
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Public endpoints (no authentication required)
export const getAllStudents = async () => {
  const response = await publicApi.get('/api/students');
  return response.data;
};

export const getStudent = async (studentId) => {
  const response = await publicApi.get(`/api/students/${studentId}`);
  return response.data;
};

// Get student by formatted student ID (accepts both formats: with or without dashes)
export const getStudentByFormattedId = async (formattedStudentId) => {
  const response = await publicApi.get(`/api/students/student-id/${formattedStudentId}`);
  return response.data;
};

// Public - No token needed
// NOTE: This endpoint MUST return the 'id' field for each subject grade
// in the response for update/delete operations to work.
// Expected response structure:
// {
//   "student": "...",
//   "subjects": [
//     {
//       "id": 1,  // <-- This field is REQUIRED
//       "subjectName": "...",
//       "subjectCode": "...",
//       "semester": "...",
//       "schoolYear": "...",
//       "grade": 1.5
//     }
//   ]
// }
export const getGradeSheet = async (studentId) => {
  const response = await publicApi.get(`/api/students/${studentId}/grades`);
  return response.data;
};

// Protected endpoints (authentication required)
export const createStudent = async (fullName) => {
  const response = await protectedApi.post('/api/students', { full_name: fullName });
  return response.data;
};

export const deleteStudent = async (studentId) => {
  const response = await protectedApi.delete(`/api/students/${studentId}`);
  return response.data;
};

// Subject/Grade API calls
// Note: Grade scale is 1-5 where 1 is the highest (best) and 5 is the lowest (failing)
export const addSubjectGrade = async (studentId, gradeData) => {
  const response = await protectedApi.post(`/api/students/${studentId}/subjects`, gradeData);
  return response.data;
};

export const updateGrade = async (subjectGradeId, grade) => {
  const response = await protectedApi.patch(`/api/subjects/${subjectGradeId}`, { grade });
  return response.data;
};

export const deleteSubject = async (subjectGradeId) => {
  const response = await protectedApi.delete(`/api/subjects/${subjectGradeId}`);
  return response.data;
};

// Teacher API calls
// Note: If these endpoints return 403, they may require authentication on the backend
// Try using protectedApi instead if publicApi doesn't work
export const getAllTeachers = async () => {
  try {
    const response = await publicApi.get('/api/teachers');
    return response.data;
  } catch (error) {
    // If public endpoint fails with 403, try with protected API (requires auth)
    if (error.response?.status === 403) {
      console.warn('Teachers endpoint returned 403, trying with protected API');
      const response = await protectedApi.get('/api/teachers');
      return response.data;
    }
    throw error;
  }
};

export const getTeacher = async (teacherId) => {
  try {
    const response = await publicApi.get(`/api/teachers/${teacherId}`);
    return response.data;
  } catch (error) {
    // If public endpoint fails with 403, try with protected API (requires auth)
    if (error.response?.status === 403) {
      console.warn('Teacher endpoint returned 403, trying with protected API');
      const response = await protectedApi.get(`/api/teachers/${teacherId}`);
      return response.data;
    }
    throw error;
  }
};

export const createTeacher = async (fullName) => {
  const response = await protectedApi.post('/api/teachers', { full_name: fullName });
  return response.data;
};

export const deleteTeacher = async (teacherId) => {
  const response = await protectedApi.delete(`/api/teachers/${teacherId}`);
  return response.data;
};

// Helper function to get grade label
// Handles both integer (1-5) and decimal grades (1.0-5.0)
export const getGradeLabel = (grade) => {
  if (grade == null) return 'Unknown';
  
  const numGrade = parseFloat(grade);
  
  if (numGrade >= 1.0 && numGrade < 1.5) return 'Excellent';
  if (numGrade >= 1.5 && numGrade < 2.5) return 'Good';
  if (numGrade >= 2.5 && numGrade < 3.5) return 'Satisfactory';
  if (numGrade >= 3.5 && numGrade < 4.5) return 'Needs Improvement';
  if (numGrade >= 4.5 && numGrade <= 5.0) return 'Failing';
  
  return 'Unknown';
};

// Helper function to get grade color class
// Handles both integer (1-5) and decimal grades (1.0-5.0)
export const getGradeColor = (grade) => {
  if (grade == null) return 'default';
  
  const numGrade = parseFloat(grade);
  
  if (numGrade >= 1.0 && numGrade < 1.5) return 'excellent';  // Green/Success
  if (numGrade >= 1.5 && numGrade < 2.5) return 'good';       // Blue
  if (numGrade >= 2.5 && numGrade < 3.5) return 'satisfactory'; // Yellow
  if (numGrade >= 3.5 && numGrade < 4.5) return 'needs-improvement'; // Orange
  if (numGrade >= 4.5 && numGrade <= 5.0) return 'failing';   // Red/Destructive
  
  return 'default';
};
