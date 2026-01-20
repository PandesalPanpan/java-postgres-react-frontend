import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, User, GraduationCap } from 'lucide-react';
import { getStudentByFormattedId, deleteStudent, getGradeSheet } from '../api/studentApi';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import GradeSheet from './GradeSheet';
import GradeForm from './GradeForm';
import { formatStudentId } from '../lib/utils';

const StudentDetail = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [student, setStudent] = useState(null);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddGrade, setShowAddGrade] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchStudentData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Use formatted student ID endpoint to get student data
      const studentData = await getStudentByFormattedId(studentId);
      
      // Get grades using numeric ID (from student data)
      const numericId = studentData.id;
      const gradesData = await getGradeSheet(numericId);
      
      setStudent(studentData);
      // Normalize grades into an array - API returns {student: '...', subjects: [...]}
      let normalizedGrades = [];
      
      if (Array.isArray(gradesData)) {
        normalizedGrades = gradesData;
      } else if (gradesData && typeof gradesData === 'object') {
        // Check various possible property names
        normalizedGrades = gradesData.subjects || 
                          gradesData.grades || 
                          gradesData.content || 
                          gradesData.data || 
                          [];
      }
      
      // Ensure each grade has an id field
      // The database has subject_grades.id, so the backend should return it
      // Try multiple possible field names for the ID (id, subjectGradeId, subject_grade_id, etc.)
      normalizedGrades = normalizedGrades.map((grade) => {
        // Try all possible ID field names
        const id = grade.id || 
                   grade.subjectGradeId || 
                   grade.subject_grade_id ||
                   grade.subjectGrade_id ||
                   grade.subject_gradeId ||
                   grade.subjectGradeId;
        
        if (!id) {
          // Don't use temp ID - it will cause 404 errors
          // The backend needs to include the subject_grades.id in the response
          throw new Error(
            `Grade object is missing the required 'id' field. ` +
            `The backend GET /api/students/${numericId}/grades endpoint must return ` +
            `the subject grade ID (from subject_grades.id) for each grade in the response. ` +
            `Without this ID, update and delete operations cannot work. ` +
            `Available fields: ${Object.keys(grade).join(', ')}`
          );
        }
        
        return {
          ...grade,
          id: id
        };
      });
      
      setGrades(normalizedGrades);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load student data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, [studentId]);

  const handleDeleteStudent = async () => {
    setDeleting(true);
    try {
      // Use numeric ID for delete operation
      const numericId = student?.id;
      if (!numericId) {
        throw new Error('Student ID not available');
      }
      await deleteStudent(numericId);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete student');
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleGradeAdded = () => {
    setShowAddGrade(false);
    fetchStudentData();
  };

  const handleGradeUpdated = () => {
    fetchStudentData();
  };

  const handleGradeDeleted = () => {
    fetchStudentData();
  };

  const calculateAverageGrade = () => {
    if (!Array.isArray(grades) || grades.length === 0) return 'N/A';
    // Filter out ungraded subjects (null grades) for average calculation
    const gradedSubjects = grades.filter(grade => grade?.grade !== null && grade?.grade !== undefined);
    if (gradedSubjects.length === 0) return 'N/A';
    const sum = gradedSubjects.reduce((acc, grade) => acc + (grade?.grade || 0), 0);
    return (sum / gradedSubjects.length).toFixed(2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading student data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={() => navigate('/')} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button onClick={() => navigate('/')} variant="outline" size="sm">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Home
      </Button>

      {/* Student Info Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
              <div className="p-3 rounded-full bg-primary/10">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-2xl md:text-3xl">
                  {student?.full_name || student?.fullName}
                </CardTitle>
                <CardDescription className="text-base mt-1">
                  Student ID: {formatStudentId(student?.studentId) || 'N/A'}
                </CardDescription>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="outline" className="text-sm">
                    <GraduationCap className="h-3 w-3 mr-1" />
                    Average: {calculateAverageGrade()}
                  </Badge>
                  <Badge variant="outline" className="text-sm">
                    Total Subjects: {grades.length}
                  </Badge>
                </div>
              </div>
            </div>
            {isAuthenticated && (
              <Button 
                variant="destructive"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Delete Student</span>
                <span className="sm:hidden">Delete</span>
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Grade Management Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>Grade Sheet</CardTitle>
              <CardDescription>
                {isAuthenticated 
                  ? 'Manage subject grades (1-5 scale, 1 is highest)'
                  : 'View subject grades (Login required to add/edit/delete)'
                }
              </CardDescription>
            </div>
            {isAuthenticated && (
              <Button 
                onClick={() => setShowAddGrade(!showAddGrade)}
                size="sm"
              >
                {showAddGrade ? (
                  <>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Cancel
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Grade
                  </>
                )}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {showAddGrade && (
            <div className="mb-6">
              <GradeForm 
                studentId={student?.id}
                onGradeAdded={handleGradeAdded}
                onCancel={() => setShowAddGrade(false)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Grade Sheet */}
      <GradeSheet 
        grades={grades}
        onGradeUpdated={handleGradeUpdated}
        onGradeDeleted={handleGradeDeleted}
      />

      {/* Delete Student Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent onClose={() => setShowDeleteConfirm(false)}>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this student? This action cannot be undone and will remove all associated grades.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="font-semibold text-center">
              {student?.full_name || student?.fullName}
            </p>
            <p className="text-sm text-muted-foreground text-center">
              Student ID: {formatStudentId(student?.studentId) || 'N/A'} • {grades.length} subject(s)
            </p>
          </div>
          <DialogFooter>
            <Button 
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDeleteStudent}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Student'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StudentDetail;
