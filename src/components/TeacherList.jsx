import { useState, useEffect } from 'react';
import { UserPlus, AlertCircle, CheckCircle2, Lock, Users, Trash2 } from 'lucide-react';
import { createTeacher, getAllTeachers, deleteTeacher } from '../api/studentApi';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';

const TeacherList = () => {
  const { isAuthenticated } = useAuth();
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [teachersLoading, setTeachersLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await createTeacher(fullName);
      setSuccess(`Teacher created successfully! ID: ${response.id}`);
      setFullName('');
      // Refresh teachers list
      fetchTeachers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create teacher');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    setTeachersLoading(true);
    setError(null);
    try {
      const teachersList = await getAllTeachers();
      setTeachers(teachersList);
    } catch (err) {
      console.error('Failed to load teachers:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load teachers';
      setError(`Failed to load teachers: ${errorMessage}. Status: ${err.response?.status || 'unknown'}`);
      setTeachers([]);
    } finally {
      setTeachersLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleDeleteTeacher = async () => {
    if (!showDeleteConfirm) return;
    
    setDeleting(true);
    try {
      await deleteTeacher(showDeleteConfirm);
      setShowDeleteConfirm(null);
      setSuccess('Teacher deleted successfully');
      fetchTeachers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete teacher');
    } finally {
      setDeleting(false);
    }
  };

  const getTeacherToDelete = () => {
    return teachers.find(t => t.id === showDeleteConfirm);
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Teacher Management
        </h1>
        <p className="text-muted-foreground text-sm md:text-base">
          Create and manage teachers in the system
        </p>
      </div>

      {/* Create Teacher Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Create New Teacher
          </CardTitle>
          <CardDescription>
            {isAuthenticated 
              ? 'Add a new teacher to the system'
              : 'Login required to create teachers'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isAuthenticated ? (
            <Alert>
              <Lock className="h-4 w-4" />
              <AlertDescription>
                You must be logged in to create new teachers. Please{' '}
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

              <form onSubmit={handleCreateTeacher} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Enter teacher's full name"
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
                  {loading ? 'Creating...' : 'Create Teacher'}
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>

      {/* All Teachers Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            All Teachers
          </CardTitle>
          <CardDescription>
            View all teachers in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {teachersLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center space-y-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-sm text-muted-foreground">Loading teachers...</p>
              </div>
            </div>
          ) : teachers.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No teachers found. Create a new teacher to get started.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="overflow-x-auto">
              {/* Mobile Card View */}
              <div className="space-y-3 md:hidden">
                {teachers.map((teacher) => (
                  <Card key={teacher.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">
                            {teacher.fullName || teacher.full_name}
                          </h3>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <p className="text-sm text-muted-foreground">ID: {teacher.id}</p>
                            <Badge variant="outline" className="text-xs">
                              {teacher.studentCount ?? 0} student{(teacher.studentCount ?? 0) !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                        </div>
                        {isAuthenticated && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setShowDeleteConfirm(teacher.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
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
                      <TableHead>Students</TableHead>
                      {isAuthenticated && (
                        <TableHead className="text-right">Actions</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teachers.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell className="font-medium">{teacher.id}</TableCell>
                        <TableCell className="font-medium">
                          {teacher.fullName || teacher.full_name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {teacher.studentCount ?? 0} student{(teacher.studentCount ?? 0) !== 1 ? 's' : ''}
                          </Badge>
                        </TableCell>
                        {isAuthenticated && (
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setShowDeleteConfirm(teacher.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!showDeleteConfirm} onOpenChange={() => setShowDeleteConfirm(null)}>
        <DialogContent onClose={() => setShowDeleteConfirm(null)}>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this teacher? This action cannot be undone. 
              All associated subject grades will have their teacher_id set to NULL.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="font-semibold text-center">
              {getTeacherToDelete()?.fullName || getTeacherToDelete()?.full_name}
            </p>
            <div className="flex flex-col items-center gap-2 mt-2">
              <p className="text-sm text-muted-foreground text-center">
                ID: {showDeleteConfirm}
              </p>
              {getTeacherToDelete()?.studentCount !== undefined && (
                <Badge variant="outline" className="text-xs">
                  {getTeacherToDelete()?.studentCount ?? 0} student{(getTeacherToDelete()?.studentCount ?? 0) !== 1 ? 's' : ''} assigned
                </Badge>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline"
              onClick={() => setShowDeleteConfirm(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDeleteTeacher}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Teacher'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeacherList;
