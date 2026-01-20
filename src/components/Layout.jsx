import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Moon, Sun, GraduationCap, LogIn, LogOut, Users } from 'lucide-react';
import { useTheme } from './theme-provider';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { isAuthenticated, username, logout } = useAuth();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <div className="flex flex-1 items-center justify-between">
            <Link 
              to="/" 
              className="flex items-center space-x-2 font-semibold text-lg hover:text-primary transition-colors"
            >
              <GraduationCap className="h-6 w-6" />
              <span className="hidden sm:inline-block">Student Grade System</span>
              <span className="sm:hidden">Grades</span>
            </Link>
            
            <div className="flex items-center space-x-2">
              <Link to="/">
                <Button 
                  variant={location.pathname === '/' ? 'default' : 'ghost'}
                  size="sm"
                >
                  Home
                </Button>
              </Link>
              <Link to="/teachers">
                <Button 
                  variant={location.pathname === '/teachers' ? 'default' : 'ghost'}
                  size="sm"
                >
                  <Users className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Teachers</span>
                </Button>
              </Link>

              {isAuthenticated ? (
                <>
                  <span className="hidden sm:inline text-sm text-muted-foreground px-2">
                    {username}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Logout</span>
                  </Button>
                </>
              ) : (
                <Link to="/login">
                  <Button 
                    variant={location.pathname === '/login' ? 'default' : 'ghost'} 
                    size="sm"
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Login</span>
                  </Button>
                </Link>
              )}
              
              <Button 
                variant="ghost" 
                size="icon"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 container py-6 md:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t py-6 md:py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>Group 4 WMS - Student Grade Management System</p>
          <p className="mt-1">Built with React, shadcn/ui, and Tailwind CSS</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
