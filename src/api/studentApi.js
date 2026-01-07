import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Student API calls
export const createStudent = async (fullName) => {
  const response = await api.post('/api/students', { full_name: fullName });
  return response.data;
};

export const getStudent = async (studentId) => {
  const response = await api.get(`/api/students/${studentId}`);
  return response.data;
};

export const deleteStudent = async (studentId) => {
  const response = await api.delete(`/api/students/${studentId}`);
  return response.data;
};

// Subject/Grade API calls
// Note: Grade scale is 1-5 where 1 is the highest (best) and 5 is the lowest (failing)
export const addSubjectGrade = async (studentId, gradeData) => {
  const response = await api.post(`/api/students/${studentId}/subjects`, gradeData);
  return response.data;
};

export const getGradeSheet = async (studentId) => {
  const response = await api.get(`/api/students/${studentId}/grades`);
  return response.data;
};

export const updateGrade = async (subjectGradeId, grade) => {
  const response = await api.patch(`/api/subjects/${subjectGradeId}`, { grade });
  return response.data;
};

export const deleteSubject = async (subjectGradeId) => {
  const response = await api.delete(`/api/subjects/${subjectGradeId}`);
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

export default api;
