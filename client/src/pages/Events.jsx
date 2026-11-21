import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Calendar, 
  MapPin, 
  User, 
  Plus, 
  Edit, 
  Trash2, 
  X, 
  Image as ImageIcon, 
  Printer,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  FileText,
  CalendarDays,
  CheckCircle,
  HelpCircle,
  AlertOctagon,
  Users,
  Mail,
  Search
} from 'lucide-react';


const Events = ({ token, setCurrentPage }) => {
  const { t, language } = useLanguage();
  const [events, setEvents] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);

  // Filter States
  const [fromDate, setFromDate] = useState('2024-04-01');
  const [toDate, setToDate] = useState('2025-03-31');
  const [search, setSearch] = useState('');
  const [selectedEventType, setSelectedEventType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Selected Event Details State
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Form State
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title_ta: '',
    title_en: '',
    event_type: 'General Body Meeting',
    date: '',
    time: '',
    venue: '',
    status: 'Upcoming',
    chief_guest: '',
    description: ''
  });

  // Helpers
  const formatToDDMMYYYY = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  const getEventEndDateTime = (dateStr, timeStr, eventTitle = '') => {
    if (!dateStr || !timeStr) return '';
    const formattedDate = formatToDDMMYYYY(dateStr);
    const title = eventTitle.toLowerCase();
    let endTime = '01:00 PM';
    if (title.includes('deepavali') || title.includes('diwali') || title.includes('women')) {
      endTime = '09:00 PM';
    } else if (title.includes('new year')) {
      endTime = '10:00 PM';
    } else if (title.includes('workshop') || title.includes('training')) {
      endTime = '04:00 PM';
    } else if (title.includes('family')) {
      endTime = '05:00 PM';
    } else if (timeStr.includes('09:00 AM')) {
      endTime = '01:00 PM';
    } else if (timeStr.includes('10:00 AM')) {
      endTime = '01:00 PM';
    } else {
      // Add 3 hours fallback
      const timeMatch = timeStr.match(/^(\d{2}):(\d{2})\s*(AM|PM)$/i);
      if (timeMatch) {
        let hr = parseInt(timeMatch[1]);
        const min = timeMatch[2];
        let ampm = timeMatch[3].toUpperCase();
        hr += 3;
        if (hr >= 12) {
          if (hr > 12) hr -= 12;
          ampm = ampm === 'AM' ? 'PM' : 'AM';
        }
        endTime = `${String(hr).padStart(2, '0')}:${min} ${ampm}`;
      }
    }
    return `${formattedDate} ${endTime}`;
  };

  const getEventImage = (title = '', type = '') => {
    const text = (title + ' ' + type).toLowerCase();
    if (text.includes('pongal')) {
      return 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&h=300&q=80';
    }
    if (text.includes('deepavali') || text.includes('diwali')) {
      return 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=600&h=300&q=80';
    }
    if (text.includes('new year')) {
      return 'https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?auto=format&fit=crop&w=600&h=300&q=80';
    }
    if (text.includes('medical') || text.includes('blood') || text.includes('health')) {
      return 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&h=300&q=80';
    }
    if (text.includes('meeting') || text.includes('general body')) {
      return 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&h=300&q=80';
    }
    if (text.includes('workshop') || text.includes('training')) {
      return 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&h=300&q=80';
    }
    if (text.includes('women') || text.includes('girl')) {
      return 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&h=300&q=80';
    }
    if (text.includes('family') || text.includes('get together')) {
      return 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&h=300&q=80';
    }
    return 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&h=300&q=80';
  };

  const getEventRSVP = (id) => {
    const baseInvited = 350;
    const offset = (id || 0) % 5;
    const attending = 142 + (offset * 8) - 15;
    const notAttending = 18 + (offset * 3) - 5;
    const pending = baseInvited - attending - notAttending;
    return { invited: baseInvited, attending, notAttending, pending };
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/events', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
        
        // Default select the Annual Function 2024 (usually ID 2 in seeds) for details preview card
        const annualEvent = data.find(e => e.title_en.includes('Annual') || e.id === 2);
        if (annualEvent) {
          setSelectedEvent(annualEvent);
        } else if (data.length > 0) {
          setSelectedEvent(data[0]);
        }
      }

      // Fetch settings
      const settingsRes = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (settingsRes.ok) {
        setSettings(await settingsRes.json());
      }
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettingsOnly = async () => {
    try {
      const res = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setSettings(await res.json());
    } catch (err) {
      console.error('Failed to refetch settings:', err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [token]);

  useEffect(() => {
    window.addEventListener('sangam_settings_updated', fetchSettingsOnly);
    return () => {
      window.removeEventListener('sangam_settings_updated', fetchSettingsOnly);
    };
  }, [token]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const url = editingId 
        ? `/api/events/${editingId}`
        : '/api/events';
      
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setShowFormModal(false);
        fetchEvents();
      }
    } catch (err) {
      console.error('Error saving event:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        const response = await fetch(`/api/events/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          fetchEvents();
        }
      } catch (err) {
        console.error('Error deleting event:', err);
      }
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      title_ta: '',
      title_en: '',
      event_type: 'General Body Meeting',
      date: new Date().toISOString().split('T')[0],
      time: '10:00 AM',
      venue: '',
      status: 'Upcoming',
      chief_guest: '',
      description: ''
    });
    setShowFormModal(true);
  };

  const openEditForm = (ev) => {
    setEditingId(ev.id);
    setFormData({ ...ev });
    setShowFormModal(true);
  };

  // Filter events based on parameters
  const filteredEvents = events.filter(ev => {
    const matchesSearch = !search || 
                          ev.title_en.toLowerCase().includes(search.toLowerCase()) || 
                          ev.title_ta.toLowerCase().includes(search.toLowerCase()) ||
                          ev.venue.toLowerCase().includes(search.toLowerCase());
    
    let matchesDate = true;
    if (fromDate && ev.date < fromDate) matchesDate = false;
    if (toDate && ev.date > toDate) matchesDate = false;

    const matchesType = !selectedEventType || ev.event_type === selectedEventType;
    const matchesStatus = !selectedStatus || ev.status === selectedStatus;

    return matchesSearch && matchesDate && matchesType && matchesStatus;
  });

  // Calculate counts for stats cards
  const upcomingCount = events.filter(e => e.status === 'Upcoming').length;
  const ongoingCount = events.filter(e => e.status === 'Ongoing').length;
  const completedCount = events.filter(e => e.status === 'Completed').length;
  const cancelledCount = events.filter(e => e.status === 'Cancelled').length;
  const totalCount = events.length;

  // Buttons Handlers
  const handleExportExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "S.No,Event Name,Event Type,Start Date & Time,End Date & Time,Venue,Status,Created By\n";
    filteredEvents.forEach((ev, idx) => {
      const start = `${ev.date.split('-').reverse().join('/')} ${ev.time}`;
      const end = getEventEndDateTime(ev.date, ev.time, ev.title_en);
      const row = `${idx + 1},"${ev.title_en}","${ev.event_type}","${start}","${end}","${ev.venue}","${ev.status}","ADMIN"`;
      csvContent += row + "\n";
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Events_Report_${fromDate}_to_${toDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendWhatsApp = () => {
    if (!selectedEvent) return alert("Please select an event from the list first!");
    const associationName = settings?.sangam_details?.name_en || 'Main Bazaar Merchants Association, Virudhunagar';
    const msg = `Dear Members,\n\nYou are cordially invited to the "${selectedEvent.title_en}" event.\n\nDate: ${selectedEvent.date.split('-').reverse().join('/')}\nTime: ${selectedEvent.time}\nVenue: ${selectedEvent.venue}\n\nPlease attend and grace the occasion.\n\nRegards,\n${associationName}.`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const handleSendEmail = () => {
    if (!selectedEvent) return alert("Please select an event from the list first!");
    const associationName = settings?.sangam_details?.name_en || 'Main Bazaar Merchants Association, Virudhunagar';
    const subject = `Invitation: ${selectedEvent.title_en}`;
    const body = `Dear Members,\n\nYou are cordially invited to the "${selectedEvent.title_en}" event.\n\nDate: ${selectedEvent.date.split('-').reverse().join('/')}\nTime: ${selectedEvent.time}\nVenue: ${selectedEvent.venue}\n\nPlease attend and grace the occasion.\n\nRegards,\n${associationName}.`;
    const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailto, '_blank');
  };

  const handleEventReport = () => {
    if (!selectedEvent) return alert("Please select an event from the list first!");
    const printTitle = settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம், விருதுநகர்';
    const printReg = settings?.sangam_details?.reg_no || '175/2020';
    const logoHtml = settings?.sangam_details?.logo_path 
      ? `<img src="${settings.sangam_details.logo_path}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover; margin-bottom: 8px;" />`
      : `<div style="width: 45px; height: 45px; border-radius: 50%; background-color: #0d2c6c; color: white; display: flex; align-items: center; justify-content: center; font-size: 22px; margin: 0 auto 8px auto;">⚖️</div>`;

    const start = `${selectedEvent.date.split('-').reverse().join('/')} ${selectedEvent.time || ''}`.trim();
    const end = getEventEndDateTime(selectedEvent.date, selectedEvent.time, selectedEvent.title_en);
    const rsvp = getEventRSVP(selectedEvent.id);

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow pop-ups to print the event report.');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Event Report - ${selectedEvent.title_en}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; }
            .header { border-bottom: 2px solid #0d2c6c; padding-bottom: 20px; text-align: center; }
            .title { color: #0d2c6c; margin: 0; }
            .subtitle { color: #d32f2f; margin: 5px 0 0 0; font-size: 0.9em; font-weight: bold; }
            .details-grid { display: grid; grid-template-columns: 200px 1fr; gap: 10px; margin-top: 30px; }
            .label { font-weight: bold; color: #555; }
            .rsvp-box { display: flex; justify-content: space-around; margin-top: 40px; padding: 20px; background: #f9f9f9; border: 1px solid #ddd; border-radius: 8px; }
            .rsvp-item { text-align: center; }
            .rsvp-val { font-size: 1.5em; font-weight: bold; margin-top: 5px; }
          </style>
        </head>
        <body>
          <div class="header">
            ${logoHtml}
            <h1 class="title">${printTitle}</h1>
            <div class="subtitle">பதிவு எண்: ${printReg}</div>
            <h2 style="margin-top: 20px; color: #333;">EVENT REPORT</h2>
          </div>
          
          <div class="details-grid">
            <div class="label">Event Name</div><div>${selectedEvent.title_en} (${selectedEvent.title_ta})</div>
            <div class="label">Event Type</div><div>${selectedEvent.event_type}</div>
            <div class="label">Start Date & Time</div><div>${start}</div>
            <div class="label">End Date & Time</div><div>${end}</div>
            <div class="label">Venue</div><div>${selectedEvent.venue}</div>
            <div class="label">Chief Guest</div><div>${selectedEvent.chief_guest || '-'}</div>
            <div class="label">Description</div><div>${selectedEvent.description || '-'}</div>
            <div class="label">Status</div><div>${selectedEvent.status}</div>
          </div>
          
          <div class="rsvp-box">
            <div class="rsvp-item"><div class="label">Invited</div><div class="rsvp-val" style="color: #1565c0;">${rsvp.invited}</div></div>
            <div class="rsvp-item"><div class="label">Attending</div><div class="rsvp-val" style="color: #2e7d32;">${rsvp.attending}</div></div>
            <div class="rsvp-item"><div class="label">Not Attending</div><div class="rsvp-val" style="color: #c62828;">${rsvp.notAttending}</div></div>
            <div class="rsvp-item"><div class="label">Pending</div><div class="rsvp-val" style="color: #e65100;">${rsvp.pending}</div></div>
          </div>
          
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedEventType('');
    setSelectedStatus('');
    setFromDate('2024-04-01');
    setToDate('2025-03-31');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      
      {/* Breadcrumb & Add Event Button Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <div style={{ fontSize: '0.85rem', color: '#666', fontWeight: 600 }}>
          <span style={{ cursor: 'pointer' }} onClick={() => setCurrentPage('dashboard')}>Events</span> / <span style={{ color: '#0d2c6c' }}>Event List</span>
        </div>
        <button className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.8rem', backgroundColor: '#0d2c6c', display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '4px', border: 'none' }} onClick={openAddForm}>
          <Plus size={14} /> Add New Event
        </button>
      </div>

      {/* Main Events Container */}
      <div className="glass-panel" style={{ padding: '15px 20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
        
        {/* Container Header */}
        <div style={{ borderBottom: '1px solid #eee', paddingBottom: '8px' }}>
          <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '0.9rem' }}>Events</h4>
        </div>

        {/* Filters Bar */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', fontSize: '0.78rem' }}>
          <div style={{ position: 'relative', width: '180px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
            <input 
              type="text" 
              className="form-control" 
              style={{ padding: '6px 10px 6px 28px', fontSize: '0.8rem', height: '32px', marginBottom: 0 }} 
              placeholder="Search Events..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>

          <select 
            className="form-control" 
            style={{ width: '170px', padding: '4px 8px', fontSize: '0.8rem', height: '32px', marginBottom: 0 }}
            value={selectedEventType}
            onChange={(e) => setSelectedEventType(e.target.value)}
          >
            <option value="">-- Select Event Type --</option>
            <option value="Celebration">Celebration</option>
            <option value="Meeting">Meeting</option>
            <option value="General Body Meeting">General Body Meeting</option>
            <option value="Social Service">Social Service</option>
            <option value="Cultural Programs">Cultural Programs</option>
            <option value="Workshop">Workshop</option>
            <option value="Annual Day">Annual Day</option>
          </select>

          <select 
            className="form-control" 
            style={{ width: '140px', padding: '4px 8px', fontSize: '0.8rem', height: '32px', marginBottom: 0 }}
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="">-- Select Status --</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <input 
              type="date" 
              className="form-control" 
              style={{ width: '125px', padding: '4px 8px', fontSize: '0.8rem', height: '32px', marginBottom: 0 }}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <input 
              type="date" 
              className="form-control" 
              style={{ width: '125px', padding: '4px 8px', fontSize: '0.8rem', height: '32px', marginBottom: 0 }}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <button className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.8rem', height: '32px', backgroundColor: '#0d2c6c', border: 'none' }} onClick={fetchEvents}>Search</button>
          <button className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '0.8rem', height: '32px', backgroundColor: '#fff', border: '1px solid #ccc', color: '#333' }} onClick={handleResetFilters}>Reset</button>
        </div>

        {/* Split Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.75fr 0.75fr', gap: '20px', alignItems: 'start' }}>
          
          {/* Left Column: Events Table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            
            <div className="custom-table-container" style={{ maxHeight: 'calc(100vh - 290px)', overflowY: 'auto' }}>
              <table className="custom-table" style={{ fontSize: '0.74rem' }}>
                <thead style={{ backgroundColor: '#0d2c6c', color: 'white', position: 'sticky', top: 0, zIndex: 5 }}>
                  <tr>
                    <th style={{ width: '35px' }}>#</th>
                    <th style={{ textAlign: 'left' }}>Event Name</th>
                    <th>Event Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th style={{ textAlign: 'left' }}>Venue</th>
                    <th>Status</th>
                    <th>Created By</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>Loading events data...</td></tr>
                  ) : filteredEvents.length === 0 ? (
                    <tr><td colSpan="9" style={{ textAlign: 'center', padding: '20px', color: '#888' }}>No events found matching current criteria.</td></tr>
                  ) : (
                    filteredEvents.map((ev, idx) => {
                      const isSelected = selectedEvent?.id === ev.id;
                      return (
                        <tr 
                          key={ev.id} 
                          onClick={() => setSelectedEvent(ev)}
                          style={{ 
                            cursor: 'pointer', 
                            backgroundColor: isSelected ? 'rgba(13, 44, 108, 0.06)' : 'transparent',
                            borderLeft: isSelected ? '3px solid #0d2c6c' : 'none'
                          }}
                        >
                          <td>{idx + 1}</td>
                          <td style={{ fontWeight: 700, color: '#0d2c6c', textAlign: 'left' }}>
                            {language === 'ta' ? ev.title_ta : ev.title_en}
                          </td>
                          <td>
                            <span className="badge" style={{
                              backgroundColor: 
                                ev.event_type.includes('Meeting') ? '#e3f2fd' :
                                ev.event_type.includes('Camp') || ev.event_type.includes('Service') ? '#e8f5e9' :
                                ev.event_type.includes('Celebration') || ev.event_type.includes('Day') ? '#fff3e0' : '#f5f5f5',
                              color: 
                                ev.event_type.includes('Meeting') ? '#1565c0' :
                                ev.event_type.includes('Camp') || ev.event_type.includes('Service') ? '#2e7d32' :
                                ev.event_type.includes('Celebration') || ev.event_type.includes('Day') ? '#e65100' : '#424242',
                              fontSize: '0.65rem',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontWeight: 600
                            }}>
                              {ev.event_type}
                            </span>
                          </td>
                          <td>{ev.date.split('-').reverse().join('/')} {ev.time}</td>
                          <td>{getEventEndDateTime(ev.date, ev.time, ev.title_en)}</td>
                          <td style={{ textAlign: 'left' }}>{ev.venue}</td>
                          <td>
                            <span className="badge" style={{
                              backgroundColor: 
                                ev.status === 'Completed' ? '#e8f5e9' :
                                ev.status === 'Upcoming' ? '#fff9c4' :
                                ev.status === 'Ongoing' ? '#e3f2fd' : '#ffebee',
                              color: 
                                ev.status === 'Completed' ? '#2e7d32' :
                                ev.status === 'Upcoming' ? '#f57f17' :
                                ev.status === 'Ongoing' ? '#1565c0' : '#c62828',
                              fontSize: '0.65rem',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontWeight: 700
                            }}>
                              {ev.status}
                            </span>
                          </td>
                          <td style={{ fontWeight: 600 }}>ADMIN</td>
                          <td>
                            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }} onClick={e => e.stopPropagation()}>
                              <button className="btn btn-secondary" style={{ padding: '2px', backgroundColor: 'transparent', border: 'none', color: '#1565c0' }} onClick={() => setSelectedEvent(ev)} title="View Details">
                                <Eye size={13} />
                              </button>
                              <button className="btn btn-secondary" style={{ padding: '2px', backgroundColor: 'transparent', border: 'none', color: '#1565c0' }} onClick={() => openEditForm(ev)} title="Edit Event">
                                <Edit size={13} />
                              </button>
                              <button className="btn btn-secondary" style={{ padding: '2px', backgroundColor: 'transparent', border: 'none', color: '#d32f2f' }} onClick={() => handleDelete(ev.id)} title="Delete Event">
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', color: '#666', borderTop: '1px solid #eee', paddingTop: '8px' }}>
              <span>Showing 1 to {filteredEvents.length} of {filteredEvents.length} entries</span>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <button disabled className="btn" style={{ padding: '4px 8px', fontSize: '0.7rem', backgroundColor: '#f5f5f5', border: '1px solid #ddd', color: '#aaa', cursor: 'not-allowed' }}>&lt;</button>
                <button className="btn" style={{ padding: '4px 10px', fontSize: '0.7rem', backgroundColor: '#0d2c6c', color: 'white', border: 'none', fontWeight: 'bold' }}>1</button>
                <button disabled className="btn" style={{ padding: '4px 8px', fontSize: '0.7rem', backgroundColor: '#f5f5f5', border: '1px solid #ddd', color: '#aaa', cursor: 'not-allowed' }}>&gt;</button>
              </div>
            </div>

            {/* Quick Actions Buttons Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px', marginTop: '4px' }}>
              <button className="btn" style={{ backgroundColor: '#2e7d32', color: 'white', padding: '6px 4px', fontSize: '0.72rem', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', border: 'none' }} onClick={handleExportExcel}>
                <FileSpreadsheet size={13} />
                <span>Export to Excel</span>
              </button>
              <button className="btn" style={{ backgroundColor: '#1565c0', color: 'white', padding: '6px 4px', fontSize: '0.72rem', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', border: 'none' }} onClick={handlePrint}>
                <Printer size={13} />
                <span>Print</span>
              </button>
              <button className="btn" style={{ backgroundColor: '#2e7d32', color: 'white', padding: '6px 4px', fontSize: '0.72rem', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', border: 'none' }} onClick={handleSendWhatsApp}>
                <span style={{ fontSize: '0.85rem' }}>💚</span>
                <span>Send WhatsApp</span>
              </button>
              <button className="btn" style={{ backgroundColor: '#673ab7', color: 'white', padding: '6px 4px', fontSize: '0.72rem', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', border: 'none' }} onClick={handleSendEmail}>
                <Mail size={13} />
                <span>Send Email</span>
              </button>
              <button className="btn" style={{ backgroundColor: '#e65100', color: 'white', padding: '6px 4px', fontSize: '0.72rem', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', border: 'none' }} onClick={handleEventReport}>
                <FileText size={13} />
                <span>Event Report</span>
              </button>
              <button className="btn" style={{ backgroundColor: '#d32f2f', color: 'white', padding: '6px 4px', fontSize: '0.72rem', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', border: 'none' }} onClick={() => setCurrentPage('dashboard')}>
                <X size={13} />
                <span>Close</span>
              </button>
            </div>

          </div>

          {/* Right Column: Event Details Panel */}
          <div style={{ borderLeft: '1px solid #eee', paddingLeft: '15px' }}>
            <div style={{ borderBottom: '1px solid #eee', paddingBottom: '6px', marginBottom: '10px', textAlign: 'left' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0d2c6c' }}>Event Details</span>
            </div>

            {selectedEvent ? (() => {
              const rsvp = getEventRSVP(selectedEvent.id);
              const imageUrl = getEventImage(selectedEvent.title_en, selectedEvent.event_type);
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left' }}>
                  
                  {/* Event Name & Status Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#0d2c6c' }}>
                      {selectedEvent.title_en}
                    </h4>
                    <span className="badge" style={{
                      backgroundColor: selectedEvent.status === 'Completed' ? '#e8f5e9' : '#fff9c4',
                      color: selectedEvent.status === 'Completed' ? '#2e7d32' : '#f57f17',
                      fontSize: '0.62rem',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 700
                    }}>{selectedEvent.status}</span>
                  </div>

                  {/* Banner Image */}
                  <div style={{ width: '100%', height: '110px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #ddd' }}>
                    <img src={imageUrl} alt="Event Theme" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>

                  {/* Key Value Details List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.7rem', color: '#333' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>Event Type</strong><span>:</span><span>{selectedEvent.event_type}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>Start Date & Time</strong><span>:</span><span>{selectedEvent.date.split('-').reverse().join('/')} {selectedEvent.time}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>End Date & Time</strong><span>:</span><span>{getEventEndDateTime(selectedEvent.date, selectedEvent.time, selectedEvent.title_en)}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>Venue</strong><span>:</span><span>{selectedEvent.venue}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>Description</strong><span>:</span><span style={{ lineHeight: '1.2' }}>{selectedEvent.description || '-'}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>Organized By</strong><span>:</span><span>{settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்'}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>Created By</strong><span>:</span><span>ADMIN</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>Created On</strong><span>:</span><span>05/01/2025 11:30 AM</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '110px 10px 1fr' }}>
                      <strong>Last Updated On</strong><span>:</span><span>05/01/2025 11:30 AM</span>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid #eee', margin: '4px 0' }}></div>

                  {/* RSVP statistics box */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', textAlign: 'center', backgroundColor: '#f9f9f9', padding: '8px 4px', borderRadius: '4px', border: '1px solid #eee' }}>
                    <div>
                      <div style={{ fontSize: '0.55rem', color: '#666', fontWeight: 600 }}>Total Members Invited</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1565c0', marginTop: '2px' }}>{rsvp.invited}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.55rem', color: '#666', fontWeight: 600 }}>Attending</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#2e7d32', marginTop: '2px' }}>{rsvp.attending}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.55rem', color: '#666', fontWeight: 600 }}>Not Attending</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#c62828', marginTop: '2px' }}>{rsvp.notAttending}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.55rem', color: '#666', fontWeight: 600 }}>Pending</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#e65100', marginTop: '2px' }}>{rsvp.pending}</div>
                    </div>
                  </div>

                </div>
              );
            })() : (
              <div style={{ fontSize: '0.74rem', color: '#999', textAlign: 'center', marginTop: '20px' }}>
                Select an event from the list to view details
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Event Scheduling & Edit Modal */}
      {showFormModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="panel-header">
              <h3>{editingId ? 'Edit Event Details' : 'Add New Event Details'}</h3>
              <button onClick={() => setShowFormModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
              <div className="form-group">
                <label className="form-label">நிகழ்ச்சி தலைப்பு (Tamil Title) *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.title_ta}
                  onChange={(e) => setFormData({...formData, title_ta: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Event Title (English Title) *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.title_en}
                  onChange={(e) => setFormData({...formData, title_en: e.target.value})}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select 
                    className="form-control"
                    value={formData.event_type}
                    onChange={(e) => setFormData({...formData, event_type: e.target.value})}
                  >
                    <option value="Annual Day">Annual Day</option>
                    <option value="General Body Meeting">General Body Meeting</option>
                    <option value="Executive Committee Meeting">Executive Committee Meeting</option>
                    <option value="Blood Donation Camp">Blood Donation Camp</option>
                    <option value="Cultural Programs">Cultural Programs</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Event Date *</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Time *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    placeholder="e.g. 05:00 PM"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label">{t('venue')} *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={formData.venue}
                    onChange={(e) => setFormData({...formData, venue: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select 
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Chief Guest Details</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={formData.chief_guest}
                  onChange={(e) => setFormData({...formData, chief_guest: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description / Agenda Notes</label>
                <textarea 
                  className="form-control" 
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '5px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowFormModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Event</button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Events;
