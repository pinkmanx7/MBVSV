import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useLanguage } from '../context/LanguageContext';
import { 
  Users, 
  UserPlus, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Bell, 
  Calendar, 
  Gift, 
  Heart,
  MessageCircle,
  FileSpreadsheet,
  Building2,
  Phone
} from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

const Dashboard = ({ setCurrentPage, token }) => {
  const { t, language } = useLanguage();

  // Executives state
  const [executives, setExecutives] = useState([]);
  const [activeTerm, setActiveTerm] = useState('2024 - 2025');

  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    maleMembers: 0,
    femaleMembers: 0,
    newMembersToday: 0,
    totalCollection: 0,
    pendingFees: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    monthlyPending: 0,
    birthdayCount: 0,
    anniversaryCount: 0,
    bloodDonorsCount: 0,
    marriedMembersCount: 0,
    whatsappActiveCount: 0,
    emailRegisteredCount: 0,
    aadhaarRegisteredCount: 0,
    outstationMembersCount: 0,
    feesOverdueCount: 0,
    expiringMembershipsCount: 0,
    eventsNext7Count: 0,
    upcomingEvents: [],
    recentRegistrations: [],
    recentCollections: []
  });

  useEffect(() => {
    // Fetch stats from backend
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/reports/summary', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setStats(prev => ({
            ...prev,
            ...data
          }));
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      }
    };

    fetchStats();
  }, [token]);

  // Chart Data
  const chartData = {
    labels: [t('collected'), t('partial'), t('pending')],
    datasets: [
      {
        data: [
          stats.activeMembers - (stats.feesOverdueCount || 0),
          0,
          stats.feesOverdueCount || 0
        ],
        backgroundColor: [
          '#4caf50', // green
          '#ff9800', // orange
          '#f44336'  // red
        ],
        borderWidth: 2,
        borderColor: 'var(--surface)'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          boxWidth: 12,
          font: { family: 'inherit', size: 11 }
        }
      }
    }
  };

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };



  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      

      
      {/* Row 1: General Member Counts */}
      <div className="dashboard-grid">
        {/* Total Members */}
        <div className="glass-panel dashboard-card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div className="card-metrics">
            <span className="card-title">{t('totalMembers')}</span>
            <span className="card-value">{stats.totalMembers.toLocaleString()}</span>
            <button 
              onClick={() => setCurrentPage('members')}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, textAlign: 'left', marginTop: '5px' }}
            >
              {t('viewDetails')} »
            </button>
          </div>
          <div className="card-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
        </div>

        {/* Male Members */}
        <div className="glass-panel dashboard-card" style={{ borderLeft: '4px solid #00c853' }}>
          <div className="card-metrics">
            <span className="card-title">{t('maleMembers')}</span>
            <span className="card-value">{stats.maleMembers.toLocaleString()}</span>
            <button 
              onClick={() => setCurrentPage('members')}
              style={{ background: 'none', border: 'none', color: '#00c853', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, textAlign: 'left', marginTop: '5px' }}
            >
              {t('viewDetails')} »
            </button>
          </div>
          <div className="card-icon" style={{ backgroundColor: '#e8f5e9', color: '#00c853' }}>
            👤
          </div>
        </div>

        {/* Female Members */}
        <div className="glass-panel dashboard-card" style={{ borderLeft: '4px solid #e91e63' }}>
          <div className="card-metrics">
            <span className="card-title">{t('femaleMembers')}</span>
            <span className="card-value">{stats.femaleMembers.toLocaleString()}</span>
            <button 
              onClick={() => setCurrentPage('members')}
              style={{ background: 'none', border: 'none', color: '#e91e63', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, textAlign: 'left', marginTop: '5px' }}
            >
              {t('viewDetails')} »
            </button>
          </div>
          <div className="card-icon" style={{ backgroundColor: '#fce4ec', color: '#e91e63' }}>
            👩
          </div>
        </div>

        {/* New Members Today */}
        <div className="glass-panel dashboard-card" style={{ borderLeft: '4px solid #ff9100' }}>
          <div className="card-metrics">
            <span className="card-title">{t('newMembers')}</span>
            <span className="card-value">{stats.newMembersToday.toLocaleString()}</span>
            <button 
              onClick={() => setCurrentPage('members')}
              style={{ background: 'none', border: 'none', color: '#ff9100', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, textAlign: 'left', marginTop: '5px' }}
            >
              {t('viewDetails')} »
            </button>
          </div>
          <div className="card-icon" style={{ backgroundColor: '#fff3e0', color: '#ff9100' }}>
            <UserPlus size={24} />
          </div>
        </div>

        {/* Active Members */}
        <div className="glass-panel dashboard-card" style={{ borderLeft: '4px solid #3f51b5' }}>
          <div className="card-metrics">
            <span className="card-title">{t('activeMembers')}</span>
            <span className="card-value">{stats.activeMembers.toLocaleString()}</span>
            <button 
              onClick={() => setCurrentPage('members')}
              style={{ background: 'none', border: 'none', color: '#3f51b5', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, textAlign: 'left', marginTop: '5px' }}
            >
              {t('viewDetails')} »
            </button>
          </div>
          <div className="card-icon" style={{ backgroundColor: '#e8eaf6', color: '#3f51b5' }}>
            🛡️
          </div>
        </div>
      </div>

      {/* Row 2: Financial Stats Cards */}
      <div className="dashboard-grid">
        {/* Total FY Revenue */}
        <div className="glass-panel dashboard-card">
          <div className="card-metrics">
            <span className="card-title">{t('totalRevenue')}</span>
            <span className="card-value" style={{ color: '#0d2c6c' }}>{formatCurrency(stats.totalRevenue)}</span>
            <span style={{ fontSize: '0.7rem', color: '#4caf50', fontWeight: 700 }}>
              <TrendingUp size={12} style={{ marginRight: '3px', verticalAlign: 'middle' }} /> {stats.totalRevenue > 0 ? '12.5%' : '0%'} vs last year
            </span>
          </div>
        </div>

        {/* Fees Collected */}
        <div className="glass-panel dashboard-card">
          <div className="card-metrics">
            <span className="card-title">{t('collectedFees')}</span>
            <span className="card-value" style={{ color: '#4caf50' }}>{formatCurrency(stats.totalCollection)}</span>
            <span style={{ fontSize: '0.7rem', color: '#4caf50', fontWeight: 700 }}>
              ✓ {stats.totalRevenue > 0 ? ((stats.totalCollection / stats.totalRevenue) * 100).toFixed(1) : 0}% collected targets
            </span>
          </div>
        </div>

        {/* Pending Fees */}
        <div className="glass-panel dashboard-card">
          <div className="card-metrics">
            <span className="card-title">{t('pendingFees')}</span>
            <span className="card-value" style={{ color: '#f44336' }}>{formatCurrency(stats.pendingFees)}</span>
            <span style={{ fontSize: '0.7rem', color: '#ff9800', fontWeight: 700 }}>
              ⚠ {stats.totalRevenue > 0 ? ((stats.pendingFees / stats.totalRevenue) * 100).toFixed(1) : 0}% overdue list
            </span>
          </div>
        </div>

        {/* This Month Revenue */}
        <div className="glass-panel dashboard-card">
          <div className="card-metrics">
            <span className="card-title">{t('monthlyRevenue')}</span>
            <span className="card-value" style={{ color: '#2196f3' }}>{formatCurrency(stats.monthlyRevenue)}</span>
            <span style={{ fontSize: '0.7rem', color: '#4caf50', fontWeight: 700 }}>
              ▲ {stats.monthlyRevenue > 0 ? '6.4%' : '0%'} month trend
            </span>
          </div>
        </div>

        {/* This Month Pending */}
        <div className="glass-panel dashboard-card">
          <div className="card-metrics">
            <span className="card-title">{t('monthlyPending')}</span>
            <span className="card-value" style={{ color: '#e91e63' }}>{formatCurrency(stats.monthlyPending)}</span>
            <span style={{ fontSize: '0.7rem', color: '#f44336', fontWeight: 700 }}>
              ▼ {stats.monthlyPending > 0 ? '5.2%' : '0%'} collection gap
            </span>
          </div>
        </div>
      </div>

      {/* Row 3: Summaries & Reminders & Charts */}
      <div className="charts-grid">
        
        {/* Left Column: Quick Summary & Fee status chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Quick Summary Panels */}
          <div className="glass-panel">
            <div className="panel-header">
              <h3>{t('quickSummary')}</h3>
            </div>
            <div className="panel-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>🩸 {t('bloodDonors')}</span>
                <span style={{ fontWeight: 700 }}>{stats.bloodDonorsCount || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>💍 {t('marriedMembers')}</span>
                <span style={{ fontWeight: 700 }}>{stats.marriedMembersCount || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>💬 {t('hasWhatsApp')}</span>
                <span style={{ fontWeight: 700 }}>{stats.whatsappActiveCount ? new Intl.NumberFormat('en-IN').format(stats.whatsappActiveCount) : 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>✉️ {t('hasEmail')}</span>
                <span style={{ fontWeight: 700 }}>{stats.emailRegisteredCount || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>💳 {t('hasAadhaar')}</span>
                <span style={{ fontWeight: 700 }}>{stats.aadhaarRegisteredCount ? new Intl.NumberFormat('en-IN').format(stats.aadhaarRegisteredCount) : 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>🌐 {t('outstationMembers')}</span>
                <span style={{ fontWeight: 700 }}>{stats.outstationMembersCount || 0}</span>
              </div>
            </div>
          </div>

          {/* Chart Panel */}
          <div className="glass-panel">
            <div className="panel-header">
              <h3>{t('feeStatus')}</h3>
              <button 
                onClick={() => setCurrentPage('reports')}
                className="btn btn-secondary" 
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
              >
                {t('viewFullReport')} »
              </button>
            </div>
            <div className="panel-body" style={{ height: '200px', position: 'relative' }}>
              <Doughnut data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Right Column: Important Reminders widget */}
        <div className="glass-panel">
          <div className="panel-header">
            <h3>{t('importantReminders')}</h3>
            <button 
              onClick={() => setCurrentPage('reminders')}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}
            >
              {t('viewAllReminders')}
            </button>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Birthday reminder indicator */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff8e1', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Gift size={18} style={{ color: '#ff8f00' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t('birthdaysToday')}</span>
              </div>
              <span style={{
                backgroundColor: '#ff8f00',
                color: 'white',
                fontSize: '0.8rem',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700
              }}>{stats.birthdayCount}</span>
            </div>

            {/* Anniversary reminder indicator */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fce4ec', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Heart size={18} style={{ color: '#ec407a' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t('anniversariesToday')}</span>
              </div>
              <span style={{
                backgroundColor: '#ec407a',
                color: 'white',
                fontSize: '0.8rem',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700
              }}>{stats.anniversaryCount}</span>
            </div>

            {/* Fees Overdue indicator */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#ffebee', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <DollarSign size={18} style={{ color: '#c62828' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t('dueOver30')}</span>
              </div>
              <span style={{
                backgroundColor: '#c62828',
                color: 'white',
                fontSize: '0.8rem',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700
              }}>{stats.feesOverdueCount || 0}</span>
            </div>

            {/* Expiring memberships indicator */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#efebe9', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={18} style={{ color: '#4e342e' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{t('expiringSoon')}</span>
              </div>
              <span style={{
                backgroundColor: '#4e342e',
                color: 'white',
                fontSize: '0.8rem',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700
              }}>{stats.expiringMembershipsCount || 0}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Row 4: Recent registers & recent collections */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px'
      }}>
        {/* Recent Registrations */}
        <div className="glass-panel">
          <div className="panel-header">
            <h3>{t('recentRegistrations')}</h3>
            <button onClick={() => setCurrentPage('members')} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
              {t('viewAll')} »
            </button>
          </div>
          <div className="panel-body" style={{ padding: 0 }}>
            {stats.recentRegistrations && stats.recentRegistrations.length > 0 ? (
              <ul style={{ listStyle: 'none' }}>
                {stats.recentRegistrations.map((item, idx) => {
                  const regDate = item.created_at ? new Date(item.created_at) : null;
                  const dateStr = regDate 
                    ? `${String(regDate.getDate()).padStart(2, '0')}/${String(regDate.getMonth() + 1).padStart(2, '0')}/${regDate.getFullYear()}` 
                    : '';
                  return (
                    <li key={idx} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '12px 20px',
                      borderBottom: idx < (stats.recentRegistrations.length - 1) ? '1px solid var(--border)' : 'none',
                      fontSize: '0.85rem'
                    }}>
                      <span style={{ fontWeight: 600 }}>{idx + 1}. {language === 'ta' && item.name_ta ? item.name_ta : item.name_en}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{dateStr}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No recent registrations
              </div>
            )}
          </div>
        </div>

        {/* Recent Collections */}
        <div className="glass-panel">
          <div className="panel-header">
            <h3>{t('recentCollections')}</h3>
            <button onClick={() => setCurrentPage('fees')} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
              {t('viewAll')} »
            </button>
          </div>
          <div className="panel-body" style={{ padding: 0 }}>
            {stats.recentCollections && stats.recentCollections.length > 0 ? (
              <ul style={{ listStyle: 'none' }}>
                {stats.recentCollections.map((item, idx) => {
                  const paidDate = item.paid_date ? new Date(item.paid_date) : null;
                  const dateStr = paidDate 
                    ? `${String(paidDate.getDate()).padStart(2, '0')}/${String(paidDate.getMonth() + 1).padStart(2, '0')}/${paidDate.getFullYear()}` 
                    : '';
                  return (
                    <li key={idx} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '12px 20px',
                      borderBottom: idx < (stats.recentCollections.length - 1) ? '1px solid var(--border)' : 'none',
                      fontSize: '0.85rem'
                    }}>
                      <span style={{ fontWeight: 600 }}>{idx + 1}. {language === 'ta' && item.name_ta ? item.name_ta : item.name_en}</span>
                      <div style={{ display: 'flex', gap: '15px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--success)' }}>{formatCurrency(item.amount)}</span>
                        <span style={{ color: 'var(--text-muted)' }}>{dateStr}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No recent collections
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
