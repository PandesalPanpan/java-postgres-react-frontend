import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { createStudent } from '../api/studentApi';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';

const StudentList = () => {
  const { isAuthenticated } = useAuth();
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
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
                  <a href="/login" className="underline font-medium">login</a> to continue.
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

      {/* Info Card */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">Quick Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Create a new student:</strong> Enter the student's full name in the form above</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>View student records:</strong> Enter a student ID to view their profile and grades</span>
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
