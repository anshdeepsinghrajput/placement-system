import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import ChangePassword from './pages/ChangePassword';
import StudentDashboard from './pages/StudentDashboard';
import TNPDashboard from './pages/TNPDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { useAuthStore } from './store/authStore';

function App() {
  const user = useAuthStore(state => state.user);

  return (
    <div className="app-container">
        <BrowserRouter>
          <Routes>
            {/* Public Route */}
            <Route path="/" element={user ? <Navigate to={`/${user.role}`} replace /> : <Home />} />
            <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login type="student" />} />
            <Route path="/tnp-login" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login type="tnp" />} />
            
            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/change-password" element={<ChangePassword />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/student/*" element={<StudentDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['tnp', 'admin']} />}>
              <Route path="/tnp/*" element={<TNPDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin/*" element={<AdminDashboard />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
    </div>
  );
}

export default App;
