import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import FeeCollection from './pages/FeeCollection';
import Reports from './pages/Reports';
import Reminders from './pages/Reminders';
import Events from './pages/Events';
import BackupRestore from './pages/BackupRestore';
import Settings from './pages/Settings';
import Payments from './pages/Payments';
import AssociationExecutives from './pages/AssociationExecutives';

// Security / UX requirement: the application must always present the login
// gate before the interface. A previous browser session must not skip it.
localStorage.removeItem('sangam_token');
localStorage.removeItem('sangam_user');

const AppContent = () => {
  const { t } = useLanguage();
  const [token, setToken] = useState(() => localStorage.getItem('sangam_token'));
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('sangam_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const [currentPage, setCurrentPage] = useState('dashboard');
  const [editingPayment, setEditingPayment] = useState(null);

  const handleLoginSuccess = (newToken, user) => {
    localStorage.setItem('sangam_token', newToken);
    localStorage.setItem('sangam_user', JSON.stringify(user));
    setToken(newToken);
    setCurrentUser(user);
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
    } catch (err) {
      console.error('Logout log error:', err);
    }
    localStorage.removeItem('sangam_token');
    localStorage.removeItem('sangam_user');
    setToken(null);
    setCurrentUser(null);
  };

  const [remindersCount, setRemindersCount] = useState(0);

  useEffect(() => {
    if (!token) return;
    
    const fetchTodayReminders = async () => {
      try {
        const response = await fetch('/api/members', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const members = await response.json();
          
          const parseDateString = (str) => {
            if (!str) return null;
            if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
              const parts = str.split('-');
              return { year: parseInt(parts[0]), month: parseInt(parts[1]), day: parseInt(parts[2]) };
            }
            if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
              const parts = str.split('/');
              return { year: parseInt(parts[2]), month: parseInt(parts[1]), day: parseInt(parts[0]) };
            }
            const d = new Date(str);
            if (!isNaN(d.getTime())) {
              return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
            }
            return null;
          };

          const getDaysLeft = (month, day) => {
            const today = new Date();
            const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            let occ = new Date(today.getFullYear(), month - 1, day);
            if (occ < todayZero) {
              occ = new Date(today.getFullYear() + 1, month - 1, day);
            }
            const diffTime = occ.getTime() - todayZero.getTime();
            return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          };

          let count = 0;
          members.forEach(m => {
            if (m.dob) {
              const parsed = parseDateString(m.dob);
              if (parsed && getDaysLeft(parsed.month, parsed.day) === 0) {
                count++;
              }
            }
            if (m.marriage_date) {
              const parsed = parseDateString(m.marriage_date);
              if (parsed && getDaysLeft(parsed.month, parsed.day) === 0) {
                count++;
              }
            }
          });
          setRemindersCount(count);
        }
      } catch (err) {
        console.error('Failed to fetch reminders count:', err);
      }
    };

    fetchTodayReminders();
    
    // Listen for updates
    window.addEventListener('member_updated', fetchTodayReminders);
    window.addEventListener('sangam_settings_updated', fetchTodayReminders);
    return () => {
      window.removeEventListener('member_updated', fetchTodayReminders);
      window.removeEventListener('sangam_settings_updated', fetchTodayReminders);
    };
  }, [token]);

  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} token={token} />;
      case 'members':
        return <Members token={token} currentUser={currentUser} />;
      case 'fees':
        return <FeeCollection token={token} setCurrentPage={setCurrentPage} editingPayment={editingPayment} setEditingPayment={setEditingPayment} />;
      case 'payments':
        return <Payments token={token} setCurrentPage={setCurrentPage} setEditingPayment={setEditingPayment} />;
      case 'reports':
      case 'reports_1':
      case 'reports_2':
      case 'reports_3':
      case 'reports_4':
      case 'reports_5':
      case 'reports_6':
      case 'reports_7':
      case 'reports_8':
      case 'reports_9':
      case 'reports_10':
        return <Reports key={currentPage} token={token} reportId={currentPage === 'reports' ? null : parseInt(currentPage.split('_')[1])} setGlobalCurrentPage={setCurrentPage} />;
      case 'reminders':
        return <Reminders token={token} />;
      case 'events':
        return <Events token={token} setCurrentPage={setCurrentPage} />;
      case 'backup':
        return <BackupRestore token={token} />;
      case 'settings':
        return <Settings token={token} subPage="settings_sangam" setCurrentPage={setCurrentPage} />;
      case 'settings_sangam':
      case 'settings_financial':
      case 'settings_membership':
      case 'settings_fees':
      case 'settings_birthday':
      case 'settings_anniversary':
      case 'settings_reminders':
      case 'settings_print':
      case 'settings_backup':
      case 'settings_permissions':
      case 'settings_reports':
      case 'settings_preferences':
      case 'settings_audit_logs':
        return <Settings token={token} subPage={currentPage} setCurrentPage={setCurrentPage} />;
      case 'executives':
      case 'executives_dashboard':
      case 'executives_add':
      case 'executives_list':
      case 'executives_id_cards':
      case 'executives_reports':
      case 'executives_settings':
      case 'executives_directory':
        return <AssociationExecutives token={token} subPage={currentPage} setCurrentPage={setCurrentPage} />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} token={token} />;

    }
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar Navigation */}
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        onLogout={handleLogout} 
        currentUser={currentUser} 
      />

      {/* Main Container */}
      <div className="app-container">
        {/* Dynamic Header Letterhead Banner */}
        <Header 
          currentUser={currentUser} 
          onSettingsClick={() => setCurrentPage('settings')} 
          onExecutiveDashboardClick={() => setCurrentPage('executives')}
          notificationCount={remindersCount}
          onRemindersClick={() => setCurrentPage('reminders')}
          onLogout={handleLogout}
        />

        {/* Viewport content */}
        <main className="app-body">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

// Wrap main app content inside LanguageProvider
const App = () => {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
};

export default App;
