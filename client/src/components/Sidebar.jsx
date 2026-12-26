import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Receipt, 
  Wallet, 
  FileText, 
  Bell, 
  Calendar, 
  Database, 
  Settings as SettingsIcon, 
  LogOut,
  Award,
  UserPlus,
  List,
  CreditCard,
  ChevronDown,
  ChevronUp,
  Building,
  DollarSign,
  Gift,
  Heart,
  Printer,
  UserCheck,
  FileBarChart,
  Globe
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Sidebar = ({ currentPage, setCurrentPage, onLogout, currentUser }) => {
  const { t, language } = useLanguage();
  const [executivesOpen, setExecutivesOpen] = useState(() => {
    return currentPage.startsWith('executives');
  });
  const [settingsOpen, setSettingsOpen] = useState(() => {
    return currentPage.startsWith('settings');
  });
  const [reportsOpen, setReportsOpen] = useState(() => {
    return currentPage.startsWith('reports');
  });

  // Automatically keep sub-menus open if active page is inside those modules (accordion style)
  useEffect(() => {
    if (currentPage.startsWith('executives')) {
      setExecutivesOpen(true);
      setSettingsOpen(false);
      setReportsOpen(false);
    } else if (currentPage.startsWith('settings')) {
      setSettingsOpen(true);
      setExecutivesOpen(false);
      setReportsOpen(false);
    } else if (currentPage.startsWith('reports')) {
      setReportsOpen(true);
      setExecutivesOpen(false);
      setSettingsOpen(false);
    } else {
      setExecutivesOpen(false);
      setSettingsOpen(false);
      setReportsOpen(false);
    }
  }, [currentPage]);

  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard, color: '#6366f1' },
    { id: 'members', label: t('members'), icon: Users, color: '#3b82f6' },
    { id: 'fees', label: t('feeCollection'), icon: Receipt, color: '#10b981' },
    { id: 'payments', label: t('payments'), icon: Wallet, color: '#f59e0b' },
    { id: 'reminders', label: t('reminder'), icon: Bell, color: '#ef4444' },
    // { id: 'events', label: t('events'), icon: Calendar, color: '#ec4899' },
    { id: 'backup', label: t('backup'), icon: Database, color: '#f43f5e' }
  ];

  const reportsSubItems = [
    { id: 'reports_1', label: language === 'ta' ? 'உறுப்பினர் விவரங்கள்' : 'Member Details', color: '#1565c0' },
    { id: 'reports_5', label: language === 'ta' ? 'கட்டண வசூல் அறிக்கை' : 'Fee Collection Report', color: '#10b981' },
    { id: 'reports_7', label: language === 'ta' ? 'நிகழ்ச்சிப் பட்டியல்' : 'Occasion List', color: '#ec4899' },
    { id: 'reports_10', label: language === 'ta' ? 'இரத்த வகை பட்டியல்' : 'Blood Donors', color: '#c62828' }
  ];

  const executiveSubItems = [
    { id: 'executives_dashboard', label: t('executiveDashboard'), icon: LayoutDashboard, color: '#6366f1' },
    { id: 'executives_add', label: t('addExecutive'), icon: UserPlus, color: '#10b981' },
    { id: 'executives_list', label: t('executiveList'), icon: List, color: '#3b82f6' },
    { id: 'executives_id_cards', label: t('executiveIdCard'), icon: CreditCard, color: '#f59e0b' },
    { id: 'executives_settings', label: t('executiveSettings'), icon: SettingsIcon, color: '#64748b' }
  ];

  const settingsSubItems = [
    { id: 'settings_sangam', label: t('settingsSangam'), icon: Building, color: '#3b82f6' },
    { id: 'settings_financial', label: t('settingsFinancial'), icon: Calendar, color: '#10b981' },
    { id: 'settings_membership', label: t('settingsMembership'), icon: Users, color: '#ef4444' },
    { id: 'settings_fees', label: t('settingsFees'), icon: DollarSign, color: '#f59e0b' },
    { id: 'settings_birthday', label: t('settingsBirthday'), icon: Gift, color: '#ec4899' },
    { id: 'settings_anniversary', label: t('settingsAnniversary'), icon: Heart, color: '#f43f5e' },
    { id: 'settings_reminders', label: t('settingsReminders'), icon: Bell, color: '#f97316' },
    { id: 'settings_print', label: t('settingsPrint'), icon: Printer, color: '#06b6d4' },
    { id: 'settings_permissions', label: t('settingsPermissions'), icon: UserCheck, color: '#8b5cf6' },
    { id: 'settings_reports', label: t('settingsReports'), icon: FileBarChart, color: '#6366f1' },
    { id: 'settings_preferences', label: t('settingsPreferences'), icon: Globe, color: '#3b82f6' },
    { id: 'settings_audit_logs', label: t('settingsAuditLogs'), icon: FileText, color: '#64748b' }
  ];

  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          backgroundColor: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.25rem',
          color: 'var(--brand-navy)',
          fontWeight: 'bold',
          border: '2px solid var(--primary)'
        }}>
          ⚖️
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.5px' }}>MAIN BAZAAR</span>
          <span style={{ fontSize: '0.6rem', opacity: 0.7 }}>MANAGEMENT</span>
        </div>
      </div>
      
      <nav style={{ flexGrow: 1, overflowY: 'auto' }}>
        <ul className="sidebar-menu">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const isBackup = item.id === 'backup';

            return (
              <React.Fragment key={item.id}>
                {/* Render Association Executives Module Submenu before Backup */}
                {isBackup && (
                  <li key="executives_section">
                    <button
                      className={`sidebar-menu-item ${currentPage.startsWith('executives') ? 'active' : ''}`}
                      onClick={() => {
                        const newOpen = !executivesOpen;
                        setExecutivesOpen(newOpen);
                        if (newOpen) {
                          setSettingsOpen(false); // Accordion behavior: close settings
                        }
                        if (!currentPage.startsWith('executives')) {
                          setCurrentPage('executives_dashboard');
                        }
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        width: '100%',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Award size={18} style={{ color: '#f97316' }} />
                        <span>{t('associationExecutives')}</span>
                      </div>
                      {executivesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {executivesOpen && (
                      <ul style={{ listStyle: 'none', padding: '4px 0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {executiveSubItems.map(subItem => {
                          const SubIcon = subItem.icon;
                          const isSubActive = currentPage === subItem.id;
                          return (
                            <li key={subItem.id}>
                              <button
                                className={`sidebar-menu-item ${isSubActive ? 'active' : ''}`}
                                onClick={() => setCurrentPage(subItem.id)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  width: '100%',
                                  textAlign: 'left',
                                  fontFamily: 'inherit',
                                  padding: '8px 16px 8px 32px',
                                  fontSize: '0.8rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '10px'
                                }}
                              >
                                <SubIcon size={14} style={{ color: subItem.color }} />
                                <span>{subItem.label}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                )}

                <li>
                  <button
                    className={`sidebar-menu-item ${isActive ? 'active' : ''}`}
                    // Lets the Android hardware back button return to the dashboard.
                    data-page={item.id}
                    onClick={() => {
                      setExecutivesOpen(false); // Accordion behavior: close submenus on main item click
                      setSettingsOpen(false);
                      setCurrentPage(item.id);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      width: '100%',
                      textAlign: 'left',
                      fontFamily: 'inherit'
                    }}
                  >
                    <Icon size={18} style={{ color: item.color }} />
                    <span>{item.label}</span>
                  </button>
                </li>
              </React.Fragment>
            );
          })}

          {/* Render Collapsible Reports menu */}
          <li key="reports_section">
            <button
              className={`sidebar-menu-item ${currentPage.startsWith('reports') ? 'active' : ''}`}
              onClick={() => {
                const newOpen = !reportsOpen;
                setReportsOpen(newOpen);
                if (newOpen) {
                  setExecutivesOpen(false);
                  setSettingsOpen(false);
                }
                if (!currentPage.startsWith('reports')) {
                  setCurrentPage('reports');
                }
              }}
              style={{
                background: 'transparent',
                border: 'none',
                width: '100%',
                textAlign: 'left',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FileText size={18} style={{ color: '#8b5cf6' }} />
                <span>{t('reports')}</span>
              </div>
              {reportsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {reportsOpen && (
              <ul style={{ listStyle: 'none', padding: '4px 0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {reportsSubItems.map(subItem => {
                  const isSubActive = currentPage === subItem.id;
                  return (
                    <li key={subItem.id}>
                      <button
                        className={`sidebar-menu-item ${isSubActive ? 'active' : ''}`}
                        onClick={() => setCurrentPage(subItem.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          width: '100%',
                          textAlign: 'left',
                          fontFamily: 'inherit',
                          padding: '8px 16px 8px 32px',
                          fontSize: '0.8rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px'
                        }}
                      >
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: subItem.color }} />
                        <span>{subItem.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>

          {/* Render Collapsible Settings menu at the bottom of the list */}
          <li key="settings_section">
            <button
              className={`sidebar-menu-item ${currentPage.startsWith('settings') ? 'active' : ''}`}
              onClick={() => {
                const newOpen = !settingsOpen;
                setSettingsOpen(newOpen);
                if (newOpen) {
                  setExecutivesOpen(false); // Accordion behavior: close executives
                }
                if (!currentPage.startsWith('settings')) {
                  setCurrentPage('settings_sangam');
                }
              }}
              style={{
                background: 'transparent',
                border: 'none',
                width: '100%',
                textAlign: 'left',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <SettingsIcon size={18} style={{ color: '#0ea5e9' }} />
                <span>{t('settings')}</span>
              </div>
              {settingsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {settingsOpen && (
              <ul style={{ listStyle: 'none', padding: '4px 0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {settingsSubItems.map(subItem => {
                  const SubIcon = subItem.icon;
                  const isSubActive = currentPage === subItem.id;
                  return (
                    <li key={subItem.id}>
                      <button
                        className={`sidebar-menu-item ${isSubActive ? 'active' : ''}`}
                        onClick={() => setCurrentPage(subItem.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          width: '100%',
                          textAlign: 'left',
                          fontFamily: 'inherit',
                          padding: '8px 16px 8px 32px',
                          fontSize: '0.8rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px'
                        }}
                      >
                        <SubIcon size={14} style={{ color: subItem.color }} />
                        <span>{subItem.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button
          onClick={onLogout}
          className="sidebar-menu-item"
          style={{
            background: 'transparent',
            border: 'none',
            width: '100%',
            textAlign: 'left',
            fontFamily: 'inherit',
            color: 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <LogOut size={18} style={{ color: 'var(--danger)' }} />
          <span>{t('logout')}</span>
        </button>
        <div style={{ marginTop: '15px', fontSize: '0.7rem', opacity: 0.5 }}>
          User: {currentUser?.username?.toUpperCase() || 'ADMIN'}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
