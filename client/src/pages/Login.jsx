import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Users, Receipt, Calendar, Bell, FileText, MessageSquare, CreditCard, Database, ShieldCheck, Sparkles, Lock, User, Eye, EyeOff, Sun, Moon, Globe } from 'lucide-react';

const Login = ({ onLoginSuccess }) => {
  const { language, toggleLanguage, t, theme, toggleTheme } = useLanguage();
  // Never pre-fill credentials. The documented bootstrap account (admin) is a
  // reference for the installer only; it must be typed by the human.
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setError('Username and password are required');
      return;
    }
    setSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUsername, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      onLoginSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const featureItems = [
    { icon: Users, labelEn: 'Member Management', labelTa: 'உறுப்பினர் மேலாண்மை' },
    { icon: Receipt, labelEn: 'Fee Collection', labelTa: 'கட்டண வசூல்' },
    { icon: Calendar, labelEn: 'Event Management', labelTa: 'நிகழ்வு நிர்வாகம்' },
    { icon: Bell, labelEn: 'Reminder Management', labelTa: 'நினைவூட்டல் மேலாண்மை' },
    { icon: FileText, labelEn: 'Reports & Analytics', labelTa: 'அறிக்கைகள் & பகுப்பாய்வு' },
    { icon: MessageSquare, labelEn: 'WhatsApp / SMS', labelTa: 'WhatsApp / SMS ஒருங்கிணைப்பு' },
    { icon: CreditCard, labelEn: 'ID Card Generator', labelTa: 'அடையாள அட்டை உருவாக்கம்' },
    { icon: Database, labelEn: 'Data Backup', labelTa: 'தரவு காப்புப் பிரதி' },
    { icon: ShieldCheck, labelEn: 'Secure & Reliable', labelTa: 'பாதுகாப்பானது' },
    { icon: Sparkles, labelEn: 'Easy To Use', labelTa: 'எளிமையான பயன்பாடு' }
  ];

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Left brand panel */}
        <aside className="login-hero">
          <div>
            <div className="login-brand">
              <div className="login-brand-mark">⚖️</div>
              <div>
                <div className="login-brand-name">SANGAM</div>
                <div className="login-brand-sub">MANAGEMENT SYSTEM</div>
              </div>
            </div>

            <p className="login-tagline">★ சங்க மேலாண்மை மென்பொருள் ★</p>
          </div>

          <div className="login-features">
            {featureItems.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div className="login-feature" key={idx}>
                  <div className="login-feature-icon">
                    <IconComp size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="login-feature-label">{item.labelEn}</div>
                    <div className="login-feature-label-ta">{item.labelTa}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="login-hero-footer">
            <span>© 2026 Sangam Management System</span>
            <span>v1.0.0</span>
          </div>
        </aside>

        {/* Right login form panel */}
        <section className="login-panel">
          <div className="login-panel-top">
            <button
              type="button"
              className="login-chip"
              onClick={toggleLanguage}
              title="Change language"
            >
              <Globe size={14} />
              {language === 'ta' ? 'English' : 'தமிழ்'}
            </button>
            <button
              type="button"
              className="login-chip"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>

          <div className="login-form-wrap">
            <div className="login-avatar">
              <User size={28} />
            </div>

            <h2 className="login-title">{t('loginTitle')}</h2>
            <p className="login-subtitle">{t('loginSub')}</p>

            {error && <div className="login-error">⚠️ {error}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{t('username')}</label>
                <div style={{ position: 'relative' }}>
                  <User
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)'
                    }}
                  />
                  <input
                    type="text"
                    className="form-control"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    inputMode="text"
                    style={{ paddingLeft: '38px' }}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{t('password')}</label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)'
                    }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    spellCheck={false}
                    autoCapitalize="none"
                    style={{ paddingLeft: '38px', paddingRight: '38px' }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="login-row-between">
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  {t('rememberMe')}
                </label>
                <a href="#" className="login-link" onClick={(e) => e.preventDefault()}>
                  {t('forgotPassword')}
                </a>
              </div>

              <button
                type="submit"
                className="btn btn-primary login-submit"
                disabled={submitting}
              >
                🔑 {submitting ? (language === 'ta' ? 'உள்நுழைகிறது...' : 'Signing in...') : t('loginBtn')}
              </button>
            </form>
          </div>

          <div className="login-footer-note">{t('newUserAdmin')}</div>
        </section>
      </div>
    </div>
  );
};

export default Login;
