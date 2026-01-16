import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { addSubjectGrade } from '../api/studentApi';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select } from './ui/select';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';

const GradeForm = ({ studentId, onGradeAdded, onCancel }) => {
  const [formData, setFormData] = useState({
    subject_name: '',
    subject_code: '',
    semester: '1st',
    school_year: '2025-2026',
    grade: '1'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Valid grade values according to API
  const validGrades = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 5];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Convert grade to number (can be decimal)
      const gradeValue = parseFloat(formData.grade);
      
      // Validate grade is one of the allowed values
      if (!validGrades.includes(gradeValue)) {
        setError(`Invalid grade. Allowed values: ${validGrades.join(', ')}`);
        setLoading(false);
        return;
      }

      // Prepare data with snake_case field names as required by API
      const gradeData = {
        subject_name: formData.subject_name,
        subject_code: formData.subject_code,
        semester: formData.semester,
        school_year: formData.school_year,
        grade: gradeValue
      };
      
      await addSubjectGrade(studentId, gradeData);
      onGradeAdded();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add grade');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Subject Grade</CardTitle>
        <CardDescription>
          Fill in the subject details and grade (1-5 scale, where 1 is excellent)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="subject_name">Subject Name</Label>
              <Input
                id="subject_name"
                name="subject_name"
                placeholder="e.g., Mathematics"
                value={formData.subject_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject_code">Subject Code</Label>
              <Input
                id="subject_code"
                name="subject_code"
                placeholder="e.g., MATH101"
                value={formData.subject_code}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="semester">Semester</Label>
              <Select
                id="semester"
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                required
              >
                <option value="1st">1st Semester</option>
                <option value="2nd">2nd Semester</option>
                <option value="Summer">Summer</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="school_year">School Year</Label>
              <Input
                id="school_year"
                name="school_year"
                placeholder="e.g., 2025-2026"
                value={formData.school_year}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="grade">Grade</Label>
              <Select
                id="grade"
                name="grade"
                value={formData.grade}
                onChange={handleChange}
                required
              >
                <option value="">Select a grade</option>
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
              <p className="text-xs text-muted-foreground">
                Allowed values: 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 5
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
            <Button 
              type="button" 
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Grade'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default GradeForm;
