import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { formatMemberNo, getMemberSno } from '../utils/memberId';
import { 
  Gift, 
  Heart, 
  Phone, 
  MessageCircle, 
  Mail, 
  Send,
  CheckSquare,
  Square,
  Sparkles,
  MessageSquare,
  X
} from 'lucide-react';

const SpecialDays = ({ token }) => {
  const { t, language } = useLanguage();
  
  const formatDateToDDMMYYYY = (dateStr) => {
    if (!dateStr) return '-';
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return dateStr;
    const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      return `${match[3]}/${match[2]}/${match[1]}`;
    }
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
      }
    } catch (e) {}
    return dateStr;
  };

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('today'); // 'today' | 'week' | 'month' | 'upcoming'
  const [activeCategory, setActiveCategory] = useState('birthdays'); // 'birthdays' | 'anniversaries'
  const [data, setData] = useState({
    birthdays: { today: [], thisWeek: [], thisMonth: [], upcoming: [] },
    anniversaries: { today: [], thisWeek: [], thisMonth: [], upcoming: [] }
  });

  // Settings State
  const [settings, setSettings] = useState(null);

  // Bulk Selection States
  const [selectedIds, setSelectedIds] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkChannel, setBulkChannel] = useState('whatsapp');
  const [bulkMessage, setBulkMessage] = useState('');

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setSettings(await response.json());
      }
    } catch (err) {
      console.error('Failed to fetch settings:', err);
    }
  };

  const fetchSpecialDays = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/special-days', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        setData(result);
      }
    } catch (err) {
      console.error('Failed to fetch special days:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpecialDays();
  }, [token]);

  useEffect(() => {
    fetchSettings();
    const handleSettingsUpdate = () => fetchSettings();
    window.addEventListener('sangam_settings_updated', handleSettingsUpdate);
    return () => {
      window.removeEventListener('sangam_settings_updated', handleSettingsUpdate);
    };
  }, [token]);

  // Reset bulk selections when switching tabs/categories
  useEffect(() => {
    setSelectedIds([]);
  }, [activeTab, activeCategory]);

  const getCurrentList = () => {
    const categoryData = data[activeCategory] || {};
    if (activeTab === 'today') return categoryData.today || [];
    if (activeTab === 'week') return categoryData.thisWeek || [];
    if (activeTab === 'month') return categoryData.thisMonth || [];
    return categoryData.upcoming || [];
  };

  const handleSelectAll = () => {
    const list = getCurrentList();
    if (selectedIds.length === list.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(list.map(item => item.id));
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSingleWish = async (member, channel) => {
    const type = activeCategory === 'birthdays' ? 'Birthday' : 'Anniversary';
    const sangamNameTa = settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்';
    const message = activeCategory === 'birthdays'
      ? `மதிப்பிற்குரிய ${member.name_en} அவர்களுக்கு, பிறந்தநாள் நல்வாழ்த்துகள்! - ${sangamNameTa}.`
      : `மதிப்பிற்குரிய ${member.name_en} அவர்களுக்கு, திருமண நாள் நல்வாழ்த்துகள்! - ${sangamNameTa}.`;

    try {
      const response = await fetch('/api/reminders/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          type,
          channel,
          recipientName: member.name_en,
          mobile: member.mobile,
          message
        })
      });

      if (response.ok) {
        alert(`Greeting message sent successfully to ${member.name_en} via ${channel.toUpperCase()}`);
      }
    } catch (err) {
      console.error('Failed to send wish:', err);
    }
  };

  const openBulkPrompt = () => {
    if (selectedIds.length === 0) return alert('Please select at least one member.');
    
    const sangamNameEn = settings?.sangam_details?.name_en || 'Main Bazaar Merchants Association';
    const district = settings?.sangam_details?.district || 'Virudhunagar';
    // Set default template
    const template = activeCategory === 'birthdays'
      ? `Dear {name}, We wish you a very happy birthday! May you have a blessed year ahead. - ${sangamNameEn}, ${district}.`
      : `Dear {name}, We wish you a very happy wedding anniversary! Wishing you joy and prosperity. - ${sangamNameEn}, ${district}.`;
    
    setBulkMessage(template);
    setShowBulkModal(true);
  };

  const handleSendBulk = async () => {
    const list = getCurrentList();
    const targets = list.filter(item => selectedIds.includes(item.id));
    const type = activeCategory === 'birthdays' ? 'Birthday' : 'Anniversary';

    try {
      const response = await fetch('/api/reminders/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          targets,
          channel: bulkChannel,
          type,
          messageTemplate: bulkMessage
        })
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Bulk operation completed. Successfully sent ${result.count} greetings!`);
        setShowBulkModal(false);
        setSelectedIds([]);
      }
    } catch (err) {
      console.error('Bulk wish send error:', err);
    }
  };

  const currentList = getCurrentList();
  const allSelected = currentList.length > 0 && selectedIds.length === currentList.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Category selector (Birthdays vs Anniversaries) */}
      <div style={{ display: 'flex', gap: '15px' }}>
        <button 
          className={`btn ${activeCategory === 'birthdays' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveCategory('birthdays')}
          style={{ padding: '12px 24px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}
        >
          <Gift size={20} />
          <span style={{ fontSize: '1rem', fontWeight: 700 }}>🎂 {t('birthdaySettings')}</span>
        </button>
        
        <button 
          className={`btn ${activeCategory === 'anniversaries' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveCategory('anniversaries')}
          style={{ padding: '12px 24px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}
        >
          <Heart size={20} />
          <span style={{ fontSize: '1rem', fontWeight: 700 }}>💍 {t('anniversarySettings')}</span>
        </button>
      </div>

      {/* Navigation Filter Tabs */}
      <div className="glass-panel" style={{ padding: '15px 20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center', justifyContent: 'space-between' }}>
          
          <div className="tab-container" style={{ marginBottom: 0, borderBottom: 'none' }}>
            <button className={`tab-btn ${activeTab === 'today' ? 'active' : ''}`} onClick={() => setActiveTab('today')}>
              🌟 {t('todayList')} ({getCurrentList().length})
            </button>
            <button className={`tab-btn ${activeTab === 'week' ? 'active' : ''}`} onClick={() => setActiveTab('week')}>
              📅 {t('thisWeek')}
            </button>
            <button className={`tab-btn ${activeTab === 'month' ? 'active' : ''}`} onClick={() => setActiveTab('month')}>
              🗓️ {t('thisMonth')}
            </button>
            <button className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`} onClick={() => setActiveTab('upcoming')}>
              ⏳ {t('upcoming')}
            </button>
          </div>

          <div>
            <button 
              className="btn btn-success" 
              onClick={openBulkPrompt}
              disabled={selectedIds.length === 0}
              style={{ opacity: selectedIds.length === 0 ? 0.6 : 1 }}
            >
              <Send size={16} />
              <span>{t('bulkWish')} ({selectedIds.length})</span>
            </button>
          </div>

        </div>
      </div>

      {/* Special Day Members List */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="custom-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <button 
                    onClick={handleSelectAll}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    {allSelected ? <CheckSquare size={18} style={{ color: 'var(--primary)' }} /> : <Square size={18} />}
                  </button>
                </th>
                <th>{t('sno')}</th>
                <th>{t('memberProfile')}</th>
                <th>{t('mobileNumber')}</th>
                <th>Special Date</th>
                <th>Wish Channels</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>Loading calendar records...</td>
                </tr>
              ) : currentList.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>No records found for this scope.</td>
                </tr>
              ) : (
                currentList.map((member, idx) => {
                  const isChecked = selectedIds.includes(member.id);
                  return (
                    <tr key={member.id}>
                      <td>
                        <button 
                          onClick={() => handleSelectOne(member.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        >
                          {isChecked ? <CheckSquare size={18} style={{ color: 'var(--primary)' }} /> : <Square size={18} />}
                        </button>
                      </td>
                      <td>{getMemberSno(member.member_no, idx)}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700 }}>
                            {language === 'ta' ? member.name_ta : member.name_en}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatMemberNo(member.member_no, getMemberSno(member.member_no, idx))}</span>
                        </div>
                      </td>
                      <td>{member.mobile}</td>
                       <td>
                        <strong style={{ color: 'var(--primary)' }}>
                          {formatDateToDDMMYYYY(member.date)}
                        </strong>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {/* Send WhatsApp */}
                          <button 
                            onClick={() => handleSingleWish(member, 'whatsapp')}
                            className="btn btn-secondary"
                            style={{ padding: '6px', backgroundColor: '#e8f5e9', border: '1px solid #c8e6c9' }}
                            title="Send WhatsApp wishes"
                          >
                            <MessageCircle size={15} style={{ color: '#4caf50' }} />
                          </button>

                          {/* Send SMS */}
                          <button 
                            onClick={() => handleSingleWish(member, 'sms')}
                            className="btn btn-secondary"
                            style={{ padding: '6px', backgroundColor: '#fff3e0', border: '1px solid #ffe0b2' }}
                            title="Send SMS wishes"
                          >
                            <MessageSquare size={15} style={{ color: '#ff9800' }} />
                          </button>

                          {/* Simulated phone Call */}
                          <a 
                            href={`tel:${member.mobile}`}
                            className="btn btn-secondary"
                            style={{ padding: '6px', backgroundColor: '#e3f2fd', border: '1px solid #bbdefb', display: 'inline-flex' }}
                            title="Trigger Phone Call"
                          >
                            <Phone size={15} style={{ color: '#2196f3' }} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk wish prompt modal */}
      {showBulkModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="panel-header">
              <h3>🚀 {t('bulkWish')}</h3>
              <button onClick={() => setShowBulkModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div className="form-group">
                <label className="form-label">Communication Channel</label>
                <select 
                  className="form-control"
                  value={bulkChannel}
                  onChange={(e) => setBulkChannel(e.target.value)}
                >
                  <option value="whatsapp">WhatsApp Gateway</option>
                  <option value="sms">SMS Gateway</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Message Greeting Template</label>
                <textarea
                  className="form-control"
                  rows="4"
                  value={bulkMessage}
                  onChange={(e) => setBulkMessage(e.target.value)}
                  placeholder="Use {name} as placeholder variable"
                ></textarea>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  * The variable `{'{name}'}` will be replaced with each member's English/Tamil name.
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button className="btn btn-secondary" onClick={() => setShowBulkModal(false)}>Cancel</button>
                <button className="btn btn-success" onClick={handleSendBulk}>
                  <Send size={14} />
                  <span>Send to {selectedIds.length} Members</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SpecialDays;
