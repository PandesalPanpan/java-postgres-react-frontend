import { useState } from 'react';
import { Edit2, Trash2, AlertCircle } from 'lucide-react';
import { updateGrade, deleteSubject, getGradeLabel } from '../api/studentApi';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

const GradeSheet = ({ grades, onGradeUpdated, onGradeDeleted }) => {
  const { isAuthenticated } = useAuth();
  const [editingId, setEditingId] = useState(null);
  const [editingGrade, setEditingGrade] = useState(null); // Store full grade object
  const [editGrade, setEditGrade] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Helper to extract ID from grade object
  // The database has subject_grades.id, so the backend should return it
  // Try all possible field name variations
  const getGradeId = (grade) => {
    if (!grade) return null;
    
    return grade.id || 
           grade.subjectGradeId || 
           grade.subject_grade_id ||
           grade.subjectGrade_id ||
           grade.subject_gradeId;
  };

  // Helper to check if a grade is being edited
  const isGradeBeingEdited = (grade) => {
    const gradeId = getGradeId(grade);
    return editingId && gradeId && editingId === gradeId;
  };

  const handleEditClick = (grade) => {
    const gradeId = getGradeId(grade);
    if (!gradeId) {
      setError('Grade ID not found. Cannot edit this grade.');
      return;
    }
    setEditingId(gradeId);
    setEditingGrade(grade); // Store full grade object
    setEditGrade(grade.grade.toString());
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingGrade(null);
    setEditGrade('');
    setError(null);
  };

  // Valid grade values according to API
  const validGrades = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 5];

  const handleUpdateGrade = async () => {
    if (!editingGrade) {
      setError('Grade information not found. Please try again.');
      return;
    }

    const gradeId = getGradeId(editingGrade);
    if (!gradeId) {
      setError('Grade ID not found. Cannot update this grade.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Grade can be null for ungraded subjects
      let gradeValue = null;
      if (editGrade && editGrade.trim() !== '') {
        gradeValue = parseFloat(editGrade);
        
        // Validate grade is one of the allowed values
        if (isNaN(gradeValue) || !validGrades.includes(gradeValue)) {
          setError(`Invalid grade. Allowed values: ${validGrades.join(', ')} or leave empty for ungraded`);
          setLoading(false);
          return;
        }
      }

      await updateGrade(gradeId, gradeValue);
      setEditingId(null);
      setEditingGrade(null);
      setEditGrade('');
      onGradeUpdated();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update grade';
      setError(`${errorMessage} (ID: ${gradeId})`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGrade = async (gradeId) => {
    setLoading(true);
    setError(null);

    try {
      await deleteSubject(gradeId);
      setDeleteConfirm(null);
      onGradeDeleted();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete subject';
      setError(`${errorMessage} (ID: ${gradeId})`);
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade) => {
    const numGrade = parseFloat(grade);
    
    // Handle decimal grades with ranges
    if (numGrade >= 1.0 && numGrade < 1.5) {
      return 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20';
    }
    if (numGrade >= 1.5 && numGrade < 2.5) {
      return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
    }
    if (numGrade >= 2.5 && numGrade < 3.5) {
      return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20';
    }
    if (numGrade >= 3.5 && numGrade < 4.5) {
      return 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20';
    }
    if (numGrade >= 4.5 && numGrade <= 5.0) {
      return 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20';
    }
    return 'bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20';
  };

  // Group grades by semester and school year
  const groupGradesBySemesterAndYear = (grades) => {
    const grouped = {};
    
    grades.forEach((grade) => {
      const semester = grade.semester || 'Unknown';
      const schoolYear = grade.school_year || grade.schoolYear || 'Unknown';
      const key = `${semester}-${schoolYear}`;
      
      if (!grouped[key]) {
        grouped[key] = {
          semester,
          schoolYear,
          grades: []
        };
      }
      
      grouped[key].grades.push(grade);
    });
    
    // Convert to array and sort by school year (descending) then semester
    return Object.values(grouped).sort((a, b) => {
      // Sort by school year first (descending - newest first)
      if (a.schoolYear !== b.schoolYear) {
        return b.schoolYear.localeCompare(a.schoolYear);
      }
      // Then by semester (1st, 2nd, Summer)
      const semesterOrder = { '1st': 1, '2nd': 2, 'Summer': 3 };
      return (semesterOrder[a.semester] || 99) - (semesterOrder[b.semester] || 99);
    });
  };

  if (grades.length === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          No grades recorded yet. Add a subject grade to get started!
        </AlertDescription>
      </Alert>
    );
  }

  const groupedGrades = groupGradesBySemesterAndYear(grades);

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Mobile Card View */}
      <div className="space-y-6 md:hidden">
        {groupedGrades.map((group, groupIndex) => (
          <div key={`${group.semester}-${group.schoolYear}-${groupIndex}`} className="space-y-3">
            <div className="flex items-center gap-2 px-2">
              <h3 className="text-lg font-semibold">
                {group.semester} Semester, {group.schoolYear}
              </h3>
              <Badge variant="outline" className="text-xs">
                {group.grades.length} subject{group.grades.length !== 1 ? 's' : ''}
              </Badge>
            </div>
            {group.grades.map((grade) => (
          <Card key={grade.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">
                    {grade.subject_name || grade.subjectName}
                  </CardTitle>
                  <CardDescription>
                    {grade.subject_code || grade.subjectCode}
                  </CardDescription>
                </div>
                {grade.grade !== null && grade.grade !== undefined ? (
                  <Badge className={getGradeColor(grade.grade)}>
                    {grade.grade} - {getGradeLabel(grade.grade)}
                  </Badge>
                ) : (
                  <Badge variant="outline">Ungraded</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-col gap-2 text-sm">
                <div className="flex gap-2 text-muted-foreground">
                  <Badge variant="outline">{grade.semester}</Badge>
                  <Badge variant="outline">{grade.school_year || grade.schoolYear}</Badge>
                </div>
                {grade.teacherName && (
                  <div className="text-muted-foreground">
                    <span className="font-medium">Teacher:</span> {grade.teacherName}
                  </div>
                )}
              </div>

              {isGradeBeingEdited(grade) ? (
                <div className="space-y-2">
                  <Select
                    value={editGrade}
                    onChange={(e) => setEditGrade(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">Ungraded</option>
                    <option value="1">1 - Excellent</option>
                    <option value="1.25">1.25</option>
                    <option value="1.5">1.5</option>
                    <option value="1.75">1.75</option>
                    <option value="2">2</option>
                    <option value="2.25">2.25</option>
                    <option value="2.5">2.5</option>
                    <option value="2.75">2.75</option>
                    <option value="3">3 - Minimum Passing</option>
                    <option value="5">5 - Failure</option>
                  </Select>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={handleUpdateGrade}
                      disabled={loading}
                      className="flex-1"
                    >
                      {loading ? 'Saving...' : 'Save'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCancelEdit}
                      disabled={loading}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                isAuthenticated && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditClick(grade)}
                      className="flex-1"
                    >
                      <Edit2 className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteConfirm(getGradeId(grade))}
                      className="flex-1"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                )
              )}
            </CardContent>
          </Card>
            ))}
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block space-y-6">
        {groupedGrades.map((group, groupIndex) => (
          <Card key={`${group.semester}-${group.schoolYear}-${groupIndex}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  {group.semester} Semester, {group.schoolYear}
                </CardTitle>
                <Badge variant="outline">
                  {group.grades.length} subject{group.grades.length !== 1 ? 's' : ''}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject Name</TableHead>
                    <TableHead>Subject Code</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Grade</TableHead>
                    {isAuthenticated && (
                      <TableHead className="text-right">Actions</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {group.grades.map((grade) => (
                <TableRow key={grade.id}>
                    <TableCell className="font-medium">
                      {grade.subject_name || grade.subjectName}
                    </TableCell>
                    <TableCell>{grade.subject_code || grade.subjectCode}</TableCell>
                    <TableCell>
                      {grade.teacherName || <span className="text-muted-foreground">No teacher</span>}
                    </TableCell>
                    <TableCell>
                      {isGradeBeingEdited(grade) ? (
                        <Select
                          value={editGrade}
                          onChange={(e) => setEditGrade(e.target.value)}
                          disabled={loading}
                          className="w-32"
                        >
                          <option value="">Ungraded</option>
                          <option value="1">1 - Excellent</option>
                          <option value="1.25">1.25</option>
                          <option value="1.5">1.5</option>
                          <option value="1.75">1.75</option>
                          <option value="2">2</option>
                          <option value="2.25">2.25</option>
                          <option value="2.5">2.5</option>
                          <option value="2.75">2.75</option>
                          <option value="3">3 - Minimum Passing</option>
                          <option value="5">5 - Failure</option>
                        </Select>
                      ) : grade.grade !== null && grade.grade !== undefined ? (
                        <Badge className={getGradeColor(grade.grade)}>
                          {grade.grade} - {getGradeLabel(grade.grade)}
                        </Badge>
                      ) : (
                        <Badge variant="outline">Ungraded</Badge>
                      )}
                    </TableCell>
                    {isAuthenticated && (
                      <TableCell className="text-right">
                        {isGradeBeingEdited(grade) ? (
                          <div className="flex gap-2 justify-end">
                            <Button
                              size="sm"
                              onClick={handleUpdateGrade}
                              disabled={loading}
                            >
                              {loading ? 'Saving...' : 'Save'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleCancelEdit}
                              disabled={loading}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <div className="flex gap-2 justify-end">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditClick(grade)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setDeleteConfirm(getGradeId(grade))}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent onClose={() => setDeleteConfirm(null)}>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this subject grade? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline"
              onClick={() => setDeleteConfirm(null)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={() => handleDeleteGrade(deleteConfirm)}
              disabled={loading}
            >
              {loading ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GradeSheet;
