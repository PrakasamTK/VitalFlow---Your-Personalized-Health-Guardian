import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Pages
import MainDashboard from './pages/MainDashboard';
import Profile from './pages/Profile';
import DailyLog from './pages/DailyLog';
import Predictions from './pages/Predictions';
import SymptomChecker from './pages/SymptomChecker';
import DietPlan from './pages/DietPlan';
import Analytics from './pages/Analytics';

// Components
import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#333',
            color: '#fff',
          },
        }}
      />
      <Routes>
        {/* Main Routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<MainDashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="daily-log" element={<DailyLog />} />
          <Route path="predictions" element={<Predictions />} />
          <Route path="symptoms" element={<SymptomChecker />} />
          <Route path="diet-plan" element={<DietPlan />} />
          <Route path="analytics" element={<Analytics />} />
        </Route>
        
        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
