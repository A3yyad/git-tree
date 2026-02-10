import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Dashboard } from '@/pages/Dashboard';
import { BranchList } from '@/components/branches/BranchList';
import { BranchDetail } from '@/pages/BranchDetail';
import { RepositoryTree } from '@/pages/RepositoryTree';
import { GraphView } from '@/pages/GraphView';
import { TasksPage } from '@/pages/TasksPage';
import { Login } from '@/pages/Login';
import { Signup } from '@/pages/Signup';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Public auth routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* App routes with layout */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<GraphView />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/branches" element={<BranchList />} />
              <Route path="/branches/:id" element={<BranchDetail />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/tree" element={<RepositoryTree />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
