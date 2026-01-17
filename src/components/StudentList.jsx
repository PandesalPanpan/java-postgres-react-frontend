import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, AlertCircle, CheckCircle2, Lock, Users, GraduationCap } from 'lucide-react';
import { createStudent, getAllStudents, getGradeSheet } from '../api/studentApi';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Link } from 'react-router-dom';

const StudentList = () => {
  const { isAuthenticated } = useAuth();
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const navigate = useNavigate();

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await createStudent(fullName);
      setSuccess(`Student created successfully! ID: ${response.student_id || response.id}`);
      setFullName('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create student');
    } finally {
      setLoading(false);
    }
  };

  const handleViewStudent = (e) => {
    e.preventDefault();
    if (studentId.trim()) {
      navigate(`/student/${studentId}`);
    }
  };

  // Calculate average grade from grade sheet data
  const calculateAverage = (gradesData) => {
    if (!gradesData) return null;
    
    let subjects = [];
    if (Array.isArray(gradesData)) {
      subjects = gradesData;
    } else if (gradesData && typeof gradesData === 'object') {
      subjects = gradesData.subjects || gradesData.grades || [];
    }
    
    if (!subjects || subjects.length === 0) return null;
    
    const sum = subjects.reduce((acc, subject) => {
      const grade = parseFloat(subject.grade);
      return acc + (isNaN(grade) ? 0 : grade);
    }, 0);
    
    return (sum / subjects.length).toFixed(2);
  };

  // Fetch all students with their averages
  useEffect(() => {
    const fetchStudentsWithAverages = async () => {
      setStudentsLoading(true);
      try {
        const studentsList = await getAllStudents();
        
        // Fetch grades for all students in parallel
        const studentsWithAverages = await Promise.all(
          studentsList.map(async (student) => {
            try {
              const gradesData = await getGradeSheet(student.id);
              const average = calculateAverage(gradesData);
              return {
                ...student,
                average: average ? parseFloat(average) : null,
                subjectCount: Array.isArray(gradesData?.subjects) 
                  ? gradesData.subjects.length 
                  : (Array.isArray(gradesData) ? gradesData.length : 0)
              };
            } catch (err) {
              // If grades can't be fetched, just return student without average
              return {
                ...student,
                average: null,
                subjectCount: 0
              };
            }
          })
        );
        
        setStudents(studentsWithAverages);
      } catch (err) {
        console.error('Failed to fetch students:', err);
        setStudents([]);
      } finally {
        setStudentsLoading(false);
      }
    };

    fetchStudentsWithAverages();
  }, [success]); // Refetch when a new student is created

  const getAverageColor = (average) => {
    if (average === null) return 'default';
    if (average >= 1.0 && average < 1.5) return 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20';
    if (average >= 1.5 && average < 2.5) return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
    if (average >= 2.5 && average < 3.5) return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20';
    if (average >= 3.5 && average < 4.5) return 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20';
    if (average >= 4.5 && average <= 5.0) return 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20';
    return 'default';
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Student Grade Management
        </h1>
        <p className="text-muted-foreground text-sm md:text-base">
          Create new students or view existing student records
        </p>
      </div>

      {/* Main Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Create Student Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Create New Student
            </CardTitle>
            <CardDescription>
              {isAuthenticated 
                ? 'Add a new student to the system'
                : 'Login required to create students'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isAuthenticated ? (
              <Alert>
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  You must be logged in to create new students. Please{' '}
                  <Link to="/login" className="underline font-medium">login</Link> to continue.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                {error && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                {success && (
                  <Alert className="mb-4 border-green-500 text-green-700 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertDescription>{success}</AlertDescription>
                  </Alert>
                )}

                <form onSubmit={handleCreateStudent} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="Enter student's full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={loading || !fullName.trim()}
                  >
                    {loading ? 'Creating...' : 'Create Student'}
                  </Button>
                </form>
              </>
            )}
          </CardContent>
        </Card>

        {/* View Student Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              View Student Record
            </CardTitle>
            <CardDescription>
              Look up a student by their ID
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleViewStudent} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="studentId">Student ID</Label>
                <Input
                  id="studentId"
                  type="number"
                  placeholder="Enter student ID"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Enter the student ID to view their details and grades
                </p>
              </div>

              <Button 
                type="submit" 
                variant="outline"
                className="w-full"
                disabled={!studentId.trim()}
              >
                View Student
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* All Students Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            All Students
          </CardTitle>
          <CardDescription>
            View all students and their average grades
          </CardDescription>
        </CardHeader>
        <CardContent>
          {studentsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-sm text-muted-foreground">Loading students...</p>
              </div>
            </div>
          ) : students.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No students found. Create a new student to get started.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="overflow-x-auto">
              {/* Mobile Card View */}
              <div className="space-y-3 md:hidden">
                {students.map((student) => (
                  <Card key={student.id} className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => navigate(`/student/${student.id}`)}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{student.fullName || student.full_name}</h3>
                          <p className="text-sm text-muted-foreground">ID: {student.id}</p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">
                              <GraduationCap className="h-3 w-3 mr-1" />
                              {student.subjectCount || 0} subject{student.subjectCount !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          {student.average !== null ? (
                            <Badge className={getAverageColor(student.average)}>
                              {student.average.toFixed(2)}
                            </Badge>
                          ) : (
                            <Badge variant="outline">No grades</Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Full Name</TableHead>
                      <TableHead>Subjects</TableHead>
                      <TableHead className="text-right">Average Grade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow 
                        key={student.id} 
                        className="cursor-pointer hover:bg-accent/50 transition-colors"
                        onClick={() => navigate(`/student/${student.id}`)}
                      >
                        <TableCell className="font-medium">{student.id}</TableCell>
                        <TableCell className="font-medium">
                          {student.fullName || student.full_name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {student.subjectCount || 0} subject{student.subjectCount !== 1 ? 's' : ''}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {student.average !== null ? (
                            <Badge className={getAverageColor(student.average)}>
                              {student.average.toFixed(2)}
                            </Badge>
                          ) : (
                            <Badge variant="outline">No grades</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">Quick Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>View all students:</strong> Browse the table above to see all students and their average grades</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Create a new student:</strong> Enter the student's full name in the form above</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>View student records:</strong> Click on any student row or enter a student ID to view their profile and grades</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Manage grades:</strong> Grades are on a 1-5 scale where 1 is excellent and 5 is failing</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentList;
