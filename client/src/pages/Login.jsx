import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Users, 
  Receipt, 
  Calendar, 
  Bell, 
  FileText, 
  MessageSquare, 
  CreditCard, 
  Database, 
  ShieldCheck, 
  Sparkles,
  Lock,
  User,
  Eye,
  EyeOff
} from 'lucide-react';

const Login = ({ onLoginSuccess }) => {
  const { language, toggleLanguage, t } = useLanguage();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [role, setRole] = useState('super_admin');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [showDbModal, setShowDbModal] = useState(false);
  const [currentDb, setCurrentDb] = useState('SQLite (Local File)');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, loginType: role })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      onLoginSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    }
  };

  const featureItems = [
    { icon: Users, labelEn: 'MEMBER MANAGEMENT', labelTa: 'உறுப்பினர் மேலாண்மை' },
    { icon: Receipt, labelEn: 'FEE COLLECTION', labelTa: 'கட்டண வசூல்' },
    { icon: Calendar, labelEn: 'EVENT MANAGEMENT', labelTa: 'நிகழ்வு நிர்வாகம்' },
    { icon: Bell, labelEn: 'REMINDER MANAGEMENT', labelTa: 'நினைவூட்டல் மேலாண்மை' },
    { icon: FileText, labelEn: 'REPORTS & ANALYTICS', labelTa: 'அறிக்கைகள் மற்றும் பகுப்பாய்வு' },
    { icon: MessageSquare, labelEn: 'WHATSAPP / SMS INTEGRATION', labelTa: 'WhatsApp / SMS ஒருங்கிணப்பு' },
    { icon: CreditCard, labelEn: 'ID CARD GENERATOR', labelTa: 'அடையாள அட்டை உருவாக்கம்' },
    { icon: Database, labelEn: 'DATA BACKUP', labelTa: 'தரவு காப்புப் பிரதி (Backup)' },
    { icon: ShieldCheck, labelEn: 'SECURE & RELIABLE', labelTa: 'பாதுகாப்பான மற்றும் நம்பகமான' },
    { icon: Sparkles, labelEn: 'EASY TO USE', labelTa: 'எளிமையான பயன்பாடு' }
  ];

  return (
    <div style={{
      display: 'flex',
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="glass-panel" style={{
        display: 'flex',
        width: '100%',
        maxWidth: '1100px',
        height: '650px',
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        backgroundColor: '#ffffff'
      }}>
        {/* Left Panel: Blue & Decorative Info Sheet */}
        <div style={{
          flex: 1.1,
          background: 'linear-gradient(135deg, #0d2c6c 0%, #1e4f9b 100%)',
          color: 'white',
          padding: '40px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative'
        }}>
          {/* Top header on Left */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{
                width: '45px',
                height: '45px',
                borderRadius: '50%',
                backgroundColor: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem'
              }}>
                ⚖️
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h1 style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '1px' }}>SANGAM</h1>
                <span style={{ fontSize: '0.85rem', opacity: 0.85, fontWeight: 500 }}>MANAGEMENT SYSTEM</span>
              </div>
            </div>
            
            <p style={{ 
              fontFamily: "'Mukta Malar', sans-serif", 
              fontSize: '1.1rem', 
              color: '#ffd54f', 
              fontWeight: 700,
              borderBottom: '1px solid rgba(255,255,255,0.2)',
              paddingBottom: '8px',
              marginBottom: '20px'
            }}>
              ★ சங்க மேலாண்மை மென்பொருள் ★
            </p>
          </div>

          {/* Feature Grid List */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px 10px',
            margin: '10px 0'
          }}>
            {featureItems.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <IconComp size={15} style={{ color: '#ffd54f' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                    <span style={{ fontSize: '0.62rem', fontWeight: 700, opacity: 0.9 }}>{item.labelEn}</span>
                    <span style={{ fontSize: '0.62rem', fontFamily: "'Mukta Malar', sans-serif", color: 'rgba(255,255,255,0.7)' }}>{item.labelTa}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Left Footer info */}
          <div style={{ fontSize: '0.7rem', opacity: 0.6, display: 'flex', justifyContent: 'space-between' }}>
            <span>© 2026 Sangam Management System</span>
            <span>v1.0.0</span>
          </div>
        </div>

        {/* Right Panel: Login Form Area */}
        <div style={{
          flex: 0.9,
          padding: '40px 45px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#fff'
        }}>
          {/* Top: Language Toggle option in login page */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              onClick={toggleLanguage}
              style={{
                background: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: '20px',
                padding: '4px 12px',
                fontSize: '0.75rem',
                cursor: 'pointer',
                fontWeight: 700,
                color: 'var(--primary)'
              }}
            >
              {language === 'ta' ? 'English View' : 'தமிழ் வடிவம்'}
            </button>
          </div>

          {/* Mid: The Form */}
          <div style={{ margin: 'auto 0' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px auto',
                fontSize: '1.8rem'
              }}>
                👤
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0d2c6c' }}>{t('loginTitle')}</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('loginSub')}</p>
            </div>

            {error && (
              <div style={{
                backgroundColor: 'var(--danger-light)',
                color: 'var(--danger)',
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                marginBottom: '15px',
                textAlign: 'center',
                fontWeight: 600
              }}>
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Username */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{t('username')}</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    className="form-control" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{ paddingLeft: '38px' }}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{t('password')}</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    className="form-control" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ paddingLeft: '38px', paddingRight: '38px' }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>



              {/* Remember and Forgot */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                marginTop: '4px'
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  {t('rememberMe')}
                </label>
                <a href="#" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                  {t('forgotPassword')}
                </a>
              </div>

              {/* Login Submit Button */}
              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
                🔑 {t('loginBtn')}
              </button>
            </form>


          </div>

          {/* Footer Warning */}
          <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {t('newUserAdmin')}
          </div>
        </div>
      </div>

      {/* Database Chooser Modal */}
      {showDbModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px', padding: '24px' }}>
            <h3 style={{ marginBottom: '15px', color: '#0d2c6c' }}>Select System Database</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { name: 'SQLite (Local File)', desc: 'Zero setup local database (.sqlite file)' },
                { name: 'MySQL Server (Production)', desc: 'Enterprise centralized SQL server' },
                { name: 'PostgreSQL Server (Cloud)', desc: 'Scale ready relational cloud store' }
              ].map((dbOpt) => (
                <button
                  key={dbOpt.name}
                  onClick={() => {
                    setCurrentDb(dbOpt.name);
                    setShowDbModal(false);
                  }}
                  className="btn btn-secondary"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    padding: '12px',
                    textAlign: 'left',
                    borderColor: currentDb === dbOpt.name ? 'var(--primary)' : 'var(--border)',
                    backgroundColor: currentDb === dbOpt.name ? 'var(--primary-light)' : 'var(--surface)'
                  }}
                >
                  <span style={{ fontWeight: 700, color: 'var(--text)' }}>{dbOpt.name}</span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{dbOpt.desc}</span>
                </button>
              ))}
            </div>
            <button 
              onClick={() => setShowDbModal(false)}
              className="btn btn-primary" 
              style={{ marginTop: '20px', width: '100%' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
