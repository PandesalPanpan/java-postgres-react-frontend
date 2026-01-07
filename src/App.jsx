import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './components/theme-provider';
import Layout from './components/Layout';
import StudentList from './components/StudentList';
import StudentDetail from './components/StudentDetail';

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="student-grade-theme">
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<StudentList />} />
            <Route path="/student/:studentId" element={<StudentDetail />} />
          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

export default App;
