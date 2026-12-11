import React, { useState, useEffect } from 'react';
import { Bell, Settings, Globe, Sun, Moon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Header = ({ currentUser, onSettingsClick, onExecutiveDashboardClick, notificationCount, onRemindersClick, onLogout }) => {
  const { language, toggleLanguage, t, theme, toggleTheme } = useLanguage();
  const [timeString, setTimeString] = useState('');
  const [dateString, setDateString] = useState('');
  const [settings, setSettings] = useState(null);
  
  const [showDropdown, setShowDropdown] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    const handleOutsideClick = () => setShowDropdown(false);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  const fetchSettings = async () => {
    try {
      const savedToken = localStorage.getItem('sangam_token') || '';
      const response = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${savedToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (err) {
      console.error('Failed to fetch header settings:', err);
    }
  };

  const handlePasswordChangeSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    try {
      const savedToken = localStorage.getItem('sangam_token') || '';
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${savedToken}`
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });
      if (response.ok) {
        alert('Password changed successfully!');
        setShowPasswordModal(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        const data = await response.json();
        alert(`Error: ${data.message || 'Failed to change password'}`);
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred. Please try again.');
    }
  };

  useEffect(() => {
    fetchSettings();
    const handleUpdate = () => fetchSettings();
    window.addEventListener('sangam_settings_updated', handleUpdate);
    return () => {
      window.removeEventListener('sangam_settings_updated', handleUpdate);
    };
  }, []);

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      
      // Time Format: HH:MM:SS AM/PM
      setTimeString(now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }));

      // Date Format: DD/MM/YYYY
      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      setDateString(`${day}/${month}/${year}`);
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="glass-panel" style={{
      margin: '15px 15px 0 15px',
      padding: '15px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-sm)'
    }}>
      {/* Top Bar with Language Selector and User Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px dashed var(--border)',
        paddingBottom: '10px'
      }}>
        {/* Top-Left Language Switcher */}
        <div className="language-selector-container">
          <Globe size={16} style={{ color: 'var(--primary)' }} />
          <button 
            className={`btn-lang ${language === 'ta' ? 'active' : ''}`}
            onClick={() => language !== 'ta' && toggleLanguage()}
          >
            தமிழ்
          </button>
          <button 
            className={`btn-lang ${language === 'en' ? 'active' : ''}`}
            onClick={() => language !== 'en' && toggleLanguage()}
          >
            English
          </button>
        </div>

        {/* Top-Right Notification, Theme & Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          {/* Theme Switcher */}
          <button 
            onClick={toggleTheme}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center'
            }}
            title="Toggle Light/Dark Mode"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {/* Notifications */}
          <div 
            onClick={onRemindersClick}
            style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title={`Today's Reminders: ${notificationCount || 0}`}
          >
            <Bell size={20} style={{ color: 'var(--text-muted)' }} />
            {notificationCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                backgroundColor: 'var(--danger)',
                color: 'white',
                fontSize: '0.65rem',
                borderRadius: '50%',
                padding: '2px 5px',
                fontWeight: 700,
                lineHeight: '1',
                minWidth: '16px',
                textAlign: 'center'
              }}>
                {notificationCount}
              </span>
            )}
          </div>

          {/* Quick Settings */}
          <button 
            onClick={onSettingsClick}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Settings size={20} />
          </button>

          {/* User Profile Info Wrapper */}
          <div style={{ position: 'relative' }}>
            <div 
              className="user-badge" 
              onClick={(e) => {
                e.stopPropagation();
                setShowDropdown(!showDropdown);
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="user-avatar">
                {currentUser?.username?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, lineHeight: 1.2 }}>
                  {currentUser?.username?.toUpperCase() || 'ADMIN'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                  {currentUser?.role || 'Administrator'}
                </div>
              </div>
            </div>

            {/* Dropdown Menu */}
            {showDropdown && (
              <div 
                style={{
                  position: 'absolute',
                  top: '110%',
                  right: 0,
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                  width: '180px',
                  zIndex: 2000,
                  overflow: 'hidden',
                  padding: '4px 0',
                  textAlign: 'left'
                }}
              >
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    onSettingsClick();
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '8px 16px',
                    fontSize: '0.78rem',
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text)',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--surface-2)'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ⚙️ Settings / அமைப்புகள்
                </button>
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    setShowPasswordModal(true);
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '8px 16px',
                    fontSize: '0.78rem',
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text)',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--surface-2)'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  🔑 Change Password / கடவுச்சொல்
                </button>
                <div style={{ borderTop: '1px solid var(--border)', margin: '4px 0' }} />
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    if (onLogout) onLogout();
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '8px 16px',
                    fontSize: '0.78rem',
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--danger)',
                    fontWeight: 'bold',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--danger-light)'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  🚪 Logout / வெளியேறு
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Sangam Letterhead Header Block matching screenshots */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
        flexWrap: 'wrap'
      }}>
        {/* Emblem & Red Letterhead text */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexGrow: 1 }}>
          {/* Custom uploaded logo or Scales of Justice round Emblem */}
          {settings?.sangam_details?.logo_path ? (
            <img 
              src={settings.sangam_details.logo_path} 
              alt="Sangam Logo" 
              style={{
                width: '65px',
                height: '65px',
                borderRadius: '50%',
                border: '3px double #fff',
                boxShadow: '0 0 0 2px #0d2c6c',
                objectFit: 'cover',
                flexShrink: 0
              }}
            />
          ) : (
            <div style={{
              width: '65px',
              height: '65px',
              borderRadius: '50%',
              backgroundColor: '#0d2c6c',
              border: '3px double #fff',
              boxShadow: '0 0 0 2px #0d2c6c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
              color: '#fff',
              flexShrink: 0
            }}>
              ⚖️
            </div>
          )}
          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{
              fontSize: '0.55rem',
              color: 'var(--brand-navy)',
              fontWeight: 700,
              letterSpacing: '1px',
              marginBottom: '2px'
            }}>
              உண்மை ! &nbsp;&nbsp;&nbsp;&nbsp; ஒற்றுமை !! &nbsp;&nbsp;&nbsp;&nbsp; மேன்மை !!!
            </span>
            <h1 style={{
              fontFamily: "'Mukta Malar', 'Inter', sans-serif",
              fontSize: '1.45rem',
              color: 'var(--brand-red)', // Rich Red Title from Screenshot
              fontWeight: 800,
              lineHeight: 1.25,
              textShadow: '0.5px 0.5px 0px rgba(0,0,0,0.1)'
            }}>
              {language === 'ta' 
                ? (settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம், விருதுநகர்') 
                : (settings?.sangam_details?.name_en || 'Main Bazaar Merchants Association, Virudhunagar')}
            </h1>
            <span style={{
              fontSize: '0.85rem',
              color: 'var(--brand-navy)',
              fontWeight: 700,
              marginTop: '2px'
            }}>
              {settings?.sangam_details?.address || (language === 'ta' ? '27, மெயின் பஜார், விருதுநகர் – 626 001.' : '27, Main Bazaar, Virudhunagar - 626 001.')}
            </span>
          </div>
        </div>

        {/* Registration & Financial Year Card Layout */}
        <div style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          {/* Reg Box */}
          <div className="glass-panel" style={{
            padding: '8px 16px',
            textAlign: 'center',
            minWidth: '150px',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)'
          }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--brand-navy)', fontWeight: 700 }}>
              {t('regNo')}
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--brand-red)', marginTop: '2px' }}>
              {settings?.sangam_details?.reg_no || '175/2020'}
            </div>
          </div>

          {/* Fin Year Box */}
          <div className="glass-panel" style={{
            padding: '8px 16px',
            textAlign: 'center',
            minWidth: '150px',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)'
          }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--brand-navy)', fontWeight: 700 }}>
              {t('finYear')}
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--brand-red)', marginTop: '2px' }}>
              {settings?.financial_year?.current_fy || '2024 - 2025'}
            </div>
          </div>

          {/* Executive Dashboard Button */}
          {onExecutiveDashboardClick && (
            <button
              onClick={onExecutiveDashboardClick}
              className="glass-panel"
              style={{
                padding: '8px 16px',
                textAlign: 'center',
                minWidth: '160px',
                backgroundColor: 'var(--primary-light)',
                border: '1.5px solid var(--primary)',
                borderRadius: '10px',
                color: 'var(--primary)',
                cursor: 'pointer',
                fontWeight: 800,
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                height: '42px',
                boxShadow: '0 2px 6px rgba(13, 44, 108, 0.06)',
                transition: 'all 0.2s ease',
                margin: 0
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--primary)';
                e.currentTarget.style.color = '#fff';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--primary-light)';
                e.currentTarget.style.color = 'var(--primary)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              👑 {language === 'ta' ? 'நிர்வாகிகள் பக்கம்' : 'Executive Dashboard'}
            </button>
          )}

          {/* Real-time Clock Card */}
          <div className="glass-panel" style={{
            padding: '8px 16px',
            textAlign: 'center',
            minWidth: '150px',
            backgroundColor: 'var(--primary-light)',
            border: '1px solid var(--primary)'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
              {dateString}
            </div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', marginTop: '2px' }}>
              {timeString}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div className="glass-panel" style={{
            width: '400px',
            backgroundColor: 'var(--surface)',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
            textAlign: 'left'
          }}>
            <h3 style={{ color: 'var(--text)', margin: 0, fontWeight: 800, fontSize: '1.15rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              🔑 Change Password / கடவுச்சொல் மாற்று
            </h3>
            
            <form onSubmit={handlePasswordChangeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.74rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Current Password / தற்போதைய கடவுச்சொல் *</label>
                <input 
                  type="password"
                  required
                  className="form-control"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  style={{ borderRadius: '6px', fontSize: '0.8rem', height: '34px' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.74rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>New Password / புதிய கடவுச்சொல் *</label>
                <input 
                  type="password"
                  required
                  className="form-control"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  style={{ borderRadius: '6px', fontSize: '0.8rem', height: '34px' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontSize: '0.74rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Confirm New Password / புதிய கடவுச்சொல் உறுதி *</label>
                <input 
                  type="password"
                  required
                  className="form-control"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  style={{ borderRadius: '6px', fontSize: '0.8rem', height: '34px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  }} 
                  style={{ borderRadius: '6px', padding: '6px 16px', fontSize: '0.78rem', cursor: 'pointer' }}
                >
                  Cancel / ரத்து
                </button>
                <button 
                  type="submit" 
                  className="btn" 
                  style={{ 
                    backgroundColor: 'var(--success-strong)', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '6px', 
                    padding: '6px 16px', 
                    fontSize: '0.78rem', 
                    fontWeight: 'bold', 
                    cursor: 'pointer' 
                  }}
                >
                  Save / சேமி
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
