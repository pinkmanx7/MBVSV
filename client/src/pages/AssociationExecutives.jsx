import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Building, 
  Phone, 
  MessageCircle, 
  Plus, 
  List, 
  Printer, 
  Search, 
  FileSpreadsheet, 
  Edit2, 
  Trash2, 
  ArrowLeft,
  X,
  CreditCard,
  FileText,
  Settings,
  Mail,
  Calendar,
  Check,
  User,
  Info,
  Send,
  Eye,
  Lock,
  Download
} from 'lucide-react';

const AssociationExecutives = ({ token, subPage, setCurrentPage }) => {
  const { t, language } = useLanguage();
  const [executives, setExecutives] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [editableDesignations, setEditableDesignations] = useState([]);
  const [showDesignationModal, setShowDesignationModal] = useState(false);
  const [designationForm, setDesignationForm] = useState({
    id: null,
    designation_tamil: '',
    designation_english: '',
    status: 'Active'
  });
  const [members, setMembers] = useState([]);
  const [systemSettings, setSystemSettings] = useState(null);
  const [committeeLimit, setCommitteeLimit] = useState(15);

  const isCommitteeMember = (ex) => {
    const eng = (ex.designation_english || '').toLowerCase();
    const tam = (ex.designation_tamil || '');
    return eng.includes('committee') || tam.includes('செயற்குழு');
  };

  const getFinancialYears = () => {
    if (systemSettings && systemSettings.financial_years && Array.isArray(systemSettings.financial_years) && systemSettings.financial_years.length > 0) {
      // Map years and remove duplicates if any
      const years = systemSettings.financial_years.map(f => f.year);
      return [...new Set(years)];
    }
    return ['2023 - 2024', '2024 - 2025', '2025 - 2026', '2026 - 2027', '2027 - 2028'];
  };
  const [selectedTerm, setSelectedTerm] = useState('2024 - 2025');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // Settings State - initialized from localStorage or defaults
  const [termName, setTermName] = useState('2024 - 2025');
  const [termFromDate, setTermFromDate] = useState('2024-04-01');
  const [termToDate, setTermToDate] = useState('2025-03-31');
  const [termDescription, setTermDescription] = useState('2024 - 2025 ஆண்டு நிர்வாகிகள் காலம்');

  useEffect(() => {
    if (termName) {
      const years = termName.split('-').map(y => y.trim());
      if (years.length === 2) {
        setTermFromDate(`${years[0]}-04-01`);
        setTermToDate(`${years[1]}-03-31`);
        setTermDescription(`${termName} ஆண்டு நிர்வாகிகள் காலம்`);
      }
    }
  }, [termName]);

  const [showPhoto, setShowPhoto] = useState(() => {
    const saved = localStorage.getItem('exec_setting_showPhoto');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [showBusinessName, setShowBusinessName] = useState(() => {
    const saved = localStorage.getItem('exec_setting_showBusinessName');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [showMobileNumber, setShowMobileNumber] = useState(() => {
    const saved = localStorage.getItem('exec_setting_showMobileNumber');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [showWhatsAppNumber, setShowWhatsAppNumber] = useState(() => {
    const saved = localStorage.getItem('exec_setting_showWhatsAppNumber');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [showEmail, setShowEmail] = useState(() => {
    const saved = localStorage.getItem('exec_setting_showEmail');
    return saved !== null ? JSON.parse(saved) : false;
  });
  const [showAddress, setShowAddress] = useState(() => {
    const saved = localStorage.getItem('exec_setting_showAddress');
    return saved !== null ? JSON.parse(saved) : false;
  });
  const [showTermInDirectory, setShowTermInDirectory] = useState(() => {
    const saved = localStorage.getItem('exec_setting_showTermInDirectory');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [defaultCardDesign, setDefaultCardDesign] = useState(() => localStorage.getItem('exec_setting_defaultCardDesign') || 'Default Design');
  const [cardSize, setCardSize] = useState(() => localStorage.getItem('exec_setting_cardSize') || 'Vertical');
  const [defaultReport, setDefaultReport] = useState(() => localStorage.getItem('exec_setting_defaultReport') || 'Executive List Report');
  const [itemsPerPage, setItemsPerPage] = useState(() => localStorage.getItem('exec_setting_itemsPerPage') || '20');
  const [allowMultiple, setAllowMultiple] = useState(() => {
    const saved = localStorage.getItem('exec_setting_allowMultiple');
    return saved !== null ? JSON.parse(saved) : false;
  });
  const [sendWhatsAppToExecutives, setSendWhatsAppToExecutives] = useState(() => {
    const saved = localStorage.getItem('exec_setting_sendWhatsAppToExecutives');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Report View Filter State
  const [reportTerm, setReportTerm] = useState('2024 - 2025');
  const [reportFromDate, setReportFromDate] = useState('2024-04-01');
  const [reportToDate, setReportToDate] = useState('2025-03-31');
  const [reportDesignation, setReportDesignation] = useState('All');
  const [reportStatus, setReportStatus] = useState('All');
  const [reportSearch, setReportSearch] = useState('');
  const [activeReportTab, setActiveReportTab] = useState('list'); // list, contact, business, term, active, previous

  // List View Filter State
  const [listTerm, setListTerm] = useState('2024 - 2025');
  const [listDesignation, setListDesignation] = useState('All');
  const [listStatus, setListStatus] = useState('All');
  const [listSearch, setListSearch] = useState('');

  // ID Cards View Filter State
  const [idCardTerm, setIdCardTerm] = useState('2024 - 2025');
  const [idCardSize, setIdCardSize] = useState('Vertical');
  const [idCardDesign, setIdCardDesign] = useState('Default Design');

  const [photoUploading, setPhotoUploading] = useState(false);
  const [sigUploading, setSigUploading] = useState(false);

  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    id: null,
    term_name: '2024 - 2025',
    financial_year: '2024 - 2025',
    designation_id: '',
    member_id: '',
    business_name: '',
    mobile_number: '',
    whatsapp_number: '',
    email: '',
    address: '',
    photo_path: '',
    signature_path: '',
    start_date: '2024-04-01',
    end_date: '2025-03-31',
    display_order: '',
    status: 'Active',
    remarks: ''
  });

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [execsRes, desigsRes, memsRes, settingsRes] = await Promise.all([
        fetch('/api/executives/assignments', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('/api/executives/designations', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('/api/executives/members', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('/api/settings', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (execsRes.ok) setExecutives(await execsRes.json());
      if (desigsRes.ok) {
        const desigData = await desigsRes.json();
        setDesignations(desigData);
        setEditableDesignations(desigData);
      }
      if (memsRes.ok) setMembers(await memsRes.json());
      if (settingsRes.ok) setSystemSettings(await settingsRes.json());
    } catch (err) {
      console.error('Failed to load executives module data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDesignationsOnly = async () => {
    try {
      const res = await fetch('/api/executives/designations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDesignations(data);
        setEditableDesignations(data);
      }
    } catch (err) {
      console.error('Failed to fetch designations:', err);
    }
  };

  const handleOpenAddDesignationModal = () => {
    setDesignationForm({
      id: null,
      designation_tamil: '',
      designation_english: '',
      status: 'Active'
    });
    setShowDesignationModal(true);
  };

  const handleOpenEditDesignationModal = (d) => {
    setDesignationForm({
      id: d.id,
      designation_tamil: d.designation_tamil,
      designation_english: d.designation_english,
      status: d.status
    });
    setShowDesignationModal(true);
  };

  const handleSaveDesignation = async (e) => {
    e.preventDefault();
    if (!designationForm.designation_tamil || !designationForm.designation_english) {
      alert(language === 'ta' ? 'அனைத்து கட்டாய புலங்களையும் நிரப்பவும்.' : 'Please fill in all required fields.');
      return;
    }
    try {
      const url = designationForm.id 
        ? `/api/executives/designations/${designationForm.id}` 
        : '/api/executives/designations';
      const method = designationForm.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          designation_tamil: designationForm.designation_tamil,
          designation_english: designationForm.designation_english,
          status: designationForm.status
        })
      });
      if (res.ok) {
        alert(language === 'ta' ? 'பதவி வெற்றிகரமாக சேமிக்கப்பட்டது.' : 'Position saved successfully.');
        setShowDesignationModal(false);
        fetchDesignationsOnly();
      } else {
        const errorData = await res.json();
        alert(errorData.message || (language === 'ta' ? 'சேமிக்க முடியவில்லை.' : 'Failed to save position.'));
      }
    } catch (err) {
      console.error(err);
      alert(language === 'ta' ? 'சேமிக்க முடியவில்லை.' : 'Failed to save position.');
    }
  };

  const handleSaveOrder = async () => {
    try {
      const res = await fetch('/api/executives/designations/reorder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          orders: editableDesignations.map(d => ({ id: d.id, display_order: d.display_order }))
        })
      });
      if (res.ok) {
        alert(language === 'ta' ? 'வரிசை வெற்றிகரமாக சேமிக்கப்பட்டது.' : 'Display order saved successfully.');
        fetchDesignationsOnly();
      } else {
        alert(language === 'ta' ? 'வரிசையை சேமிக்க முடியவில்லை.' : 'Failed to save display order.');
      }
    } catch (err) {
      console.error(err);
      alert(language === 'ta' ? 'வரிசையை சேமிக்க முடியவில்லை.' : 'Failed to save display order.');
    }
  };

  const handleResetOrder = () => {
    setEditableDesignations(designations);
  };

  const fetchSystemSettingsOnly = async () => {
    try {
      const res = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setSystemSettings(await res.json());
    } catch (err) {
      console.error('Failed to refetch settings:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  useEffect(() => {
    window.addEventListener('sangam_settings_updated', fetchSystemSettingsOnly);
    return () => {
      window.removeEventListener('sangam_settings_updated', fetchSystemSettingsOnly);
    };
  }, [token]);

  useEffect(() => {
    if (systemSettings && systemSettings.financial_year && systemSettings.financial_year.current_fy) {
      const currentFy = systemSettings.financial_year.current_fy;
      const years = currentFy.split('-').map(y => y.trim());
      let sDate = '2024-04-01';
      let eDate = '2025-03-31';
      if (years.length === 2) {
        sDate = `${years[0]}-04-01`;
        eDate = `${years[1]}-03-31`;
      }

      setSelectedTerm(currentFy);
      setTermName(currentFy);
      setListTerm(currentFy);
      setIdCardTerm(currentFy);
      setReportTerm(currentFy);
      setFormData(prev => ({
        ...prev,
        term_name: currentFy,
        financial_year: currentFy,
        start_date: sDate,
        end_date: eDate
      }));
      if (systemSettings.committee_limit !== undefined) {
        setCommitteeLimit(systemSettings.committee_limit);
      }
    }
  }, [systemSettings]);

  // Sync subPage state
  const getActiveView = () => {
    if (subPage === 'executives_add') return 'form';
    if (subPage === 'executives_list') return 'list';
    if (subPage === 'executives_directory') return 'print';
    if (subPage === 'executives_id_cards') return 'idcard';
    if (subPage === 'executives_reports') return 'reports';
    if (subPage === 'executives_settings') return 'settings';
    return 'dashboard';
  };

  const activeView = getActiveView();

  // Handle member selection and auto-populating fields
  const handleMemberSelect = (memberId) => {
    const member = members.find(m => String(m.id) === String(memberId));
    if (member) {
      setFormData(prev => ({
        ...prev,
        member_id: memberId,
        business_name: member.business_name || '',
        mobile_number: member.mobile || '',
        whatsapp_number: member.whatsapp || member.mobile || '',
        email: member.email || '',
        address: member.address || '',
        photo_path: member.photo_url || '',
        photo_url_preview: member.photo_url || ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        member_id: '',
        business_name: '',
        mobile_number: '',
        whatsapp_number: '',
        email: '',
        address: '',
        photo_path: '',
        photo_url_preview: ''
      }));
    }
  };

  // Handle designation selection
  const handleDesignationSelect = (desigId) => {
    const desig = designations.find(d => String(d.id) === String(desigId));
    setFormData(prev => ({
      ...prev,
      designation_id: desigId,
      display_order: desig ? desig.display_order : ''
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTermChange = (term) => {
    const years = term.split('-').map(y => y.trim());
    if (years.length === 2) {
      const startYear = years[0];
      const endYear = years[1];
      setFormData(prev => ({
        ...prev,
        term_name: term,
        financial_year: term,
        start_date: `${startYear}-04-01`,
        end_date: `${endYear}-03-31`
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        term_name: term,
        financial_year: term
      }));
    }
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (field === 'photo_path') setPhotoUploading(true);
    if (field === 'signature_path') setSigUploading(true);
    
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result;
        
        const response = await fetch('/api/executives/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            image: base64String,
            filename: `${field}_${Date.now()}_${file.name.replace(/\s+/g, '_')}`
          })
        });
        
        if (!response.ok) throw new Error('Upload failed');
        
        const data = await response.json();
        // Since we are hosted on window.location.origin, keep it relative or full URL.
        // If server serves statically on /uploads/... keeping it relative or full is great.
        // Full URL prevents broken image paths. Let's make it relative or absolute:
        const finalUrl = `${window.location.origin}${data.url}`;
        setFormData(prev => ({ ...prev, [field]: finalUrl }));
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      alert('Upload failed. Please try again.');
    } finally {
      if (field === 'photo_path') setPhotoUploading(false);
      if (field === 'signature_path') setSigUploading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    const term = selectedTerm || '2024 - 2025';
    const years = term.split('-').map(y => y.trim());
    let sDate = '2024-04-01';
    let eDate = '2025-03-31';
    if (years.length === 2) {
      sDate = `${years[0]}-04-01`;
      eDate = `${years[1]}-03-31`;
    }

    setFormData({
      id: null,
      term_name: term,
      financial_year: term,
      designation_id: '',
      member_id: '',
      business_name: '',
      mobile_number: '',
      whatsapp_number: '',
      email: '',
      address: '',
      photo_path: '',
      signature_path: '',
      start_date: sDate,
      end_date: eDate,
      display_order: '',
      status: 'Active',
      remarks: ''
    });
  };

  // Open form for adding
  const openAddForm = () => {
    resetForm();
    setMemberSearchQuery('');
    setCurrentPage('executives_add');
  };

  // Open form for editing
  const openEditForm = (ex) => {
    setFormData({
      id: ex.id,
      term_name: ex.term_name,
      financial_year: ex.financial_year || ex.term_name,
      designation_id: ex.designation_id,
      member_id: ex.member_id,
      business_name: ex.business_name || '',
      mobile_number: ex.mobile_number || '',
      whatsapp_number: ex.whatsapp_number || '',
      email: ex.email || '',
      address: ex.address || '',
      photo_path: ex.photo_path || '',
      signature_path: ex.signature_path || '',
      start_date: ex.start_date || '',
      end_date: ex.end_date || '',
      display_order: ex.display_order || '',
      status: ex.status || 'Active',
      remarks: ex.remarks || ''
    });
    setMemberSearchQuery(ex.member_name_en || '');
    setCurrentPage('executives_add');
  };

  // Handle Save
  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.term_name || !formData.designation_id || !formData.member_id) {
      alert('Please fill in all required fields (Term, Designation, Member).');
      return;
    }

    // Check if the assigned designation is a Committee Member and enforce the limit
    const chosenDesig = designations.find(d => String(d.id) === String(formData.designation_id));
    const isCommittee = chosenDesig && (
      (chosenDesig.designation_english || '').toLowerCase().includes('committee') ||
      (chosenDesig.designation_tamil || '').includes('செயற்குழு')
    );

    if (isCommittee && formData.status === 'Active') {
      const activeCommitteeCount = executives.filter(ex => 
        ex.term_name === formData.term_name && 
        ex.status === 'Active' && 
        isCommitteeMember(ex) &&
        String(ex.id) !== String(formData.id)
      ).length;

      if (activeCommitteeCount >= committeeLimit) {
        alert(language === 'ta' 
          ? `செயற்குழு உறுப்பினர்கள் எண்ணிக்கை வரம்பை (${committeeLimit}) தாண்டிவிட்டது! புதிய உறுப்பினரைச் சேர்க்க முடியாது.` 
          : `Executive Committee Members limit (${committeeLimit}) reached! Cannot assign more active committee members for this term.`);
        return;
      }
    }

    const isEdit = formData.id !== null;
    const url = isEdit 
      ? `/api/executives/assignments/${formData.id}` 
      : '/api/executives/assignments';
    
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (response.ok) {
        alert(isEdit ? 'Executive updated successfully.' : 'Executive assigned successfully.');
        resetForm();
        setMemberSearchQuery('');
        fetchData();
        setCurrentPage('executives_list');
      } else {
        alert(data.message || 'Failed to save executive.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error, please try again.');
    }
  };

  // Delete Executive
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this executive assignment?')) return;
    try {
      const response = await fetch(`/api/executives/assignments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        alert('Executive assignment deleted.');
        fetchData();
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete assignment.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Broadcast WhatsApp
  const handleSendBroadcast = async () => {
    if (!broadcastMessage.trim()) return;
    try {
      const response = await fetch('/api/executives/send-whatsapp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          term_name: selectedTerm,
          message: broadcastMessage
        })
      });
      if (response.ok) {
        alert('Broadcast sent successfully to all active executives!');
        setShowBroadcastModal(false);
        setBroadcastMessage('');
      } else {
        alert('Failed to send broadcast.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Settings Handlers
  const handleSaveDisplaySettings = () => {
    localStorage.setItem('exec_setting_showPhoto', JSON.stringify(showPhoto));
    localStorage.setItem('exec_setting_showBusinessName', JSON.stringify(showBusinessName));
    localStorage.setItem('exec_setting_showMobileNumber', JSON.stringify(showMobileNumber));
    localStorage.setItem('exec_setting_showWhatsAppNumber', JSON.stringify(showWhatsAppNumber));
    localStorage.setItem('exec_setting_showEmail', JSON.stringify(showEmail));
    localStorage.setItem('exec_setting_showAddress', JSON.stringify(showAddress));
    localStorage.setItem('exec_setting_showTermInDirectory', JSON.stringify(showTermInDirectory));
    alert('Display Settings saved successfully.');
  };

  const handleSaveOtherSettings = () => {
    localStorage.setItem('exec_setting_defaultCardDesign', defaultCardDesign);
    localStorage.setItem('exec_setting_cardSize', cardSize);
    localStorage.setItem('exec_setting_defaultReport', defaultReport);
    localStorage.setItem('exec_setting_itemsPerPage', itemsPerPage);
    localStorage.setItem('exec_setting_allowMultiple', JSON.stringify(allowMultiple));
    localStorage.setItem('exec_setting_sendWhatsAppToExecutives', JSON.stringify(sendWhatsAppToExecutives));
    alert('Other Settings saved successfully.');
  };

  const handleUpdateTerm = () => {
    alert(`Term updated: ${termName} (${termFromDate} to ${termToDate}).`);
  };

  const handleSaveCommitteeLimit = async () => {
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          committee_limit: parseInt(committeeLimit) || 15
        })
      });
      if (response.ok) {
        alert('Committee Limit saved successfully.');
        window.dispatchEvent(new Event('sangam_settings_updated'));
      } else {
        alert('Failed to save Committee Limit.');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving Committee Limit.');
    }
  };

  // Get distinct terms for selector
  const distinctTerms = Array.from(new Set(executives.map(e => e.term_name)));
  if (distinctTerms.length === 0) distinctTerms.push('2024 - 2025');

  // Badge Colors per designation
  const getBadgeColor = (title) => {
    const tLower = title.toLowerCase();
    if (tLower.includes('president') || tLower.includes('தலைவர்')) {
      return { bg: '#2563eb', border: '#3b82f6', color: '#fff' }; // Blue
    }
    if (tLower.includes('vice') || tLower.includes('துணை தலைவர்')) {
      return { bg: '#16a34a', border: '#22c55e', color: '#fff' }; // Green
    }
    if (tLower.includes('secretary') && !tLower.includes('joint') && !tLower.includes('துணை')) {
      return { bg: '#7c3aed', border: '#8b5cf6', color: '#fff' }; // Purple
    }
    if (tLower.includes('joint') || tLower.includes('துணை செயலாளர்')) {
      return { bg: '#db2777', border: '#ec4899', color: '#fff' }; // Pink
    }
    if (tLower.includes('treasurer') && !tLower.includes('joint') && !tLower.includes('துணை')) {
      return { bg: '#ea580c', border: '#f97316', color: '#fff' }; // Orange
    }
    return { bg: '#78350f', border: '#b45309', color: '#fff' }; // Joint Treasurer/Brown
  };

  // Card background theme or borders for PVC ID
  const getCardDesignTheme = (title) => {
    const badge = getBadgeColor(title);
    return {
      borderColor: badge.bg,
      bannerBg: badge.bg,
      bannerColor: badge.color
    };
  };

  // Executive Avatar component
  const ExecutiveAvatar = ({ src, name, size = 110, circular = false }) => {
    const [err, setErr] = useState(false);
    const initials = name 
      ? name.replace(/^திரு\.\s+/, '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() 
      : 'EX';

    if (!src || err) {
      return (
        <div style={{
          width: `${size}px`,
          height: circular ? `${size}px` : `${size * 1.2}px`,
          borderRadius: circular ? '50%' : '8px',
          background: 'linear-gradient(135deg, #0d2c6c 0%, #1e40af 100%)',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
          fontSize: `${size * 0.25}px`,
          border: '1px solid rgba(255,255,255,0.25)',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          flexShrink: 0
        }}>
          <span>{initials}</span>
          <span style={{ fontSize: '0.45rem', opacity: 0.8, marginTop: '2px' }}>SANGAM</span>
        </div>
      );
    }

    return (
      <img 
        src={src} 
        alt={name} 
        crossOrigin="anonymous"
        onError={() => setErr(true)}
        style={{
          width: `${size}px`,
          height: circular ? `${size}px` : `${size * 1.2}px`,
          borderRadius: circular ? '50%' : '8px',
          objectFit: 'cover',
          border: '1px solid #cbd5e1',
          boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
          backgroundColor: '#f8fafc',
          flexShrink: 0
        }} 
      />
    );
  };

  // Toggle Switch Component
  const ToggleSwitch = ({ checked, onChange }) => (
    <div 
      onClick={() => onChange(!checked)}
      style={{
        width: '50px',
        height: '26px',
        borderRadius: '13px',
        backgroundColor: checked ? '#16a34a' : '#cbd5e1',
        padding: '3px',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: checked ? 'flex-end' : 'flex-start'
      }}
    >
      <div style={{
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        backgroundColor: '#fff',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        transition: 'all 0.2s ease'
      }} />
    </div>
  );

  // Mocks
  const handleExportExcel = () => alert('Exporting Active Executives list to Excel format...');
  const handleExportPDF = () => {
    window.print();
  };
  const handlePrintReport = () => window.print();

  const downloadCardAsJpeg = (ex) => {
    const cardElement = document.getElementById(`id-card-${ex.id}`);
    if (!cardElement) return;

    const scale = 2; 
    const width = 260;
    const height = 420;

    // Clone element
    const clone = cardElement.cloneNode(true);

    // Convert images
    const imgs = clone.querySelectorAll('img');
    const promises = Array.from(imgs).map(img => {
      return new Promise((resolve) => {
        let src = img.src;
        if (!src) {
          resolve();
          return;
        }

        // If it is already base64, skip conversion
        if (src.startsWith('data:')) {
          resolve();
          return;
        }

        // Rewrite URL to use backend port 5000 directly for CORS success
        if (src.includes(window.location.host)) {
          src = src.replace(window.location.origin, window.location.origin);
        } else if (src.startsWith('/')) {
          src = window.location.origin + src;
        }

        // Fetch image and convert to dataURL
        const tempImg = new Image();
        tempImg.crossOrigin = 'anonymous';
        tempImg.onload = () => {
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = tempImg.naturalWidth;
          tempCanvas.height = tempImg.naturalHeight;
          const tempCtx = tempCanvas.getContext('2d');
          tempCtx.drawImage(tempImg, 0, 0);
          try {
            img.src = tempCanvas.toDataURL('image/png');
          } catch (e) {
            console.error('Failed to convert image to data URL:', e);
          }
          resolve();
        };
        tempImg.onerror = () => resolve();
        tempImg.src = src;
      });
    });

    Promise.all(promises).then(() => {
      const htmlString = new XMLSerializer().serializeToString(clone);
      
      const svgString = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
          <style>
            * { box-sizing: border-box; }
          </style>
          <foreignObject width="100%" height="100%">
            <div xmlns="http://www.w3.org/1999/xhtml" style="width: 100%; height: 100%; margin: 0; padding: 0; font-family: sans-serif; box-sizing: border-box;">
              ${htmlString}
            </div>
          </foreignObject>
        </svg>
      `;

      const url = 'data:image/svg+xml;charset=utf-8;base64,' + btoa(unescape(encodeURIComponent(svgString)));
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width * scale;
        canvas.height = height * scale;
        const ctx = canvas.getContext('2d');
        ctx.scale(scale, scale);
        
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        
        ctx.drawImage(img, 0, 0, width, height);
        
        try {
          const jpegUrl = canvas.toDataURL('image/jpeg', 0.95);
          const link = document.createElement('a');
          link.download = `${ex.member_name_en || 'executive'}_id_card.jpeg`;
          link.href = jpegUrl;
          link.click();
        } catch (err) {
          console.error('Failed to generate JPEG:', err);
          alert('Failed to save as JPEG. Please use Print option or try again.');
        }
      };
      img.onerror = (e) => {
        console.error('Image load error:', e);
        alert('Failed to render card details. Please try again.');
      };
      img.src = url;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="executives-container">
      
      {/* ----------------- SUBPAGE: EXECUTIVE SETTINGS ----------------- */}
      {activeView === 'settings' && (
        <>
          {/* Title & Breadcrumbs */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
            <div>
              <h2 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>
                Executive Settings / நிர்வாகிகள் அமைவுகள்
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Executives / Executive Settings
              </span>
            </div>
          </div>

          {/* Row 1: Term Settings & Position Sorting */}
          <div className="no-print" style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '20px' }}>
            {/* Box 1: Current Term */}
            <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                Current Term / தற்போதைய காலம்
              </h4>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600', fontSize: '0.82rem' }}>Term / காலம் *</label>
                <select 
                  className="form-control" 
                  value={termName} 
                  onChange={(e) => setTermName(e.target.value)}
                  style={{ borderRadius: '8px', fontSize: '0.85rem' }}
                >
                  {getFinancialYears().map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600', fontSize: '0.82rem' }}>From Date / தொடக்க தேதி *</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={termFromDate} 
                  onChange={(e) => setTermFromDate(e.target.value)}
                  style={{ borderRadius: '8px', fontSize: '0.85rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600', fontSize: '0.82rem' }}>To Date / முடிவு தேதி *</label>
                <input 
                  type="date" 
                  className="form-control" 
                  value={termToDate} 
                  onChange={(e) => setTermToDate(e.target.value)}
                  style={{ borderRadius: '8px', fontSize: '0.85rem' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600', fontSize: '0.82rem' }}>Description / விவரம்</label>
                <textarea 
                  className="form-control" 
                  value={termDescription} 
                  onChange={(e) => setTermDescription(e.target.value)}
                  style={{ borderRadius: '8px', fontSize: '0.85rem', height: '80px' }}
                />
              </div>
              <button className="btn btn-success" onClick={handleUpdateTerm} style={{ backgroundColor: '#16a34a', border: 'none', borderRadius: '8px', alignSelf: 'flex-start', padding: '8px 20px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                Update Term
              </button>
            </div>

            {/* Box 2: Executive Positions Table */}
            <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                Office Bearers / Executive Committee Members / நிர்வாக பதவிகள்
              </h4>
              <div className="custom-table-container" style={{ flexGrow: 1, overflowY: 'auto', maxHeight: '300px' }}>
                <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }}>S.No</th>
                      <th>Designation (Tamil) / பதவி (தமிழ்)</th>
                      <th>Designation (English) / பதவி (ஆங்கிலம்)</th>
                      <th>Display Order / வரிசை</th>
                      <th>Status / நிலை</th>
                      <th style={{ width: '80px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {editableDesignations.map((d, idx) => (
                      <tr key={d.id}>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: '600' }}>{d.designation_tamil}</td>
                        <td>{d.designation_english}</td>
                        <td>
                          <input 
                            type="number" 
                            value={d.display_order} 
                            onChange={(e) => {
                              const newVal = parseInt(e.target.value) || 0;
                              setEditableDesignations(prev => prev.map(item => item.id === d.id ? { ...item, display_order: newVal } : item));
                            }}
                            style={{ width: '60px', padding: '4px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', textAlign: 'center' }}
                          />
                        </td>
                        <td>
                          <span style={{ 
                            backgroundColor: d.status === 'Active' ? '#f0fdf4' : '#f1f5f9', 
                            border: d.status === 'Active' ? '1px solid #bbf7d0' : '1px solid #cbd5e1', 
                            color: d.status === 'Active' ? '#16a34a' : '#64748b', 
                            padding: '2px 8px', 
                            borderRadius: '4px', 
                            fontSize: '0.7rem', 
                            fontWeight: 'bold' 
                          }}>
                            {d.status}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn btn-secondary" 
                            onClick={() => handleOpenEditDesignationModal(d)}
                            style={{ padding: '4px 8px', backgroundColor: '#e0f2fe', color: '#0284c7', border: '1px solid #bae6fd', cursor: 'pointer' }}
                          >
                            <Edit2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  className="btn btn-primary" 
                  onClick={handleOpenAddDesignationModal}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#2563eb', border: 'none', borderRadius: '8px', fontSize: '0.8rem', padding: '8px 15px', cursor: 'pointer' }}
                >
                  <Plus size={14} /> Add Position
                </button>
                <button 
                  className="btn btn-outline" 
                  onClick={handleSaveOrder}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderColor: '#16a34a', color: '#16a34a', borderStyle: 'solid', borderWidth: '1px', backgroundColor: 'transparent', borderRadius: '8px', fontSize: '0.8rem', padding: '8px 15px', cursor: 'pointer' }}
                >
                  <Check size={14} /> Save Order
                </button>
                <button 
                  className="btn btn-outline" 
                  onClick={handleResetOrder}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderColor: '#dc2626', color: '#dc2626', borderStyle: 'solid', borderWidth: '1px', backgroundColor: 'transparent', borderRadius: '8px', fontSize: '0.8rem', padding: '8px 15px', cursor: 'pointer' }}
                >
                  <Trash2 size={14} /> Reset Order
                </button>
              </div>

              {/* Committee Members Limit Config */}
              <div style={{ marginTop: '20px', borderTop: '1px dashed #e2e8f0', paddingTop: '20px' }}>
                <h4 style={{ color: '#0d2c6c', margin: '0 0 12px 0', fontWeight: 700, fontSize: '0.95rem' }}>
                  Executive Committee Members / செயற்குழு உறுப்பினர்கள் எண்ணிக்கை வரம்பு
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <input 
                    type="number" 
                    className="form-control" 
                    style={{ 
                      width: '120px', 
                      height: '38px', 
                      padding: '8px 14px', 
                      borderRadius: '10px', 
                      fontSize: '0.9rem', 
                      marginBottom: 0,
                      border: '1px solid #cbd5e1',
                      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)'
                    }}
                    value={committeeLimit}
                    onChange={(e) => setCommitteeLimit(e.target.value)}
                    min="1"
                  />
                  <button 
                    className="btn"
                    onClick={handleSaveCommitteeLimit}
                    style={{ 
                      backgroundColor: '#10b981', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '8px', 
                      fontSize: '0.8rem', 
                      padding: '9px 18px', 
                      fontWeight: '600',
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)' 
                    }}
                  >
                    Save Limit / சேமிக்கவும்
                  </button>
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '6px', fontWeight: '500' }}>
                  * This will restrict the number of executive committee members that can be active simultaneously in any term.
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Display Settings & Other Settings */}
          <div className="no-print" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr', gap: '20px' }}>
            {/* Box 1: Display Settings */}
            <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                Display Settings / காட்சி அமைப்புகள்
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { label: 'Show Photo / புகைப்படம் காட்டவும்', value: showPhoto, setter: setShowPhoto },
                  { label: 'Show Business Name / வியாபார பெயர் காட்டவும்', value: showBusinessName, setter: setShowBusinessName },
                  { label: 'Show Mobile Number / தொலைபேசி எண் காட்டவும்', value: showMobileNumber, setter: setShowMobileNumber },
                  { label: 'Show WhatsApp Number / வாட்ஸ்அப் எண் காட்டவும்', value: showWhatsAppNumber, setter: setShowWhatsAppNumber },
                  { label: 'Show Email / மின்னஞ்சல் காட்டவும்', value: showEmail, setter: setShowEmail },
                  { label: 'Show Address / முகவரி காட்டவும்', value: showAddress, setter: setShowAddress },
                  { label: 'Show Term in Directory / காலம் காட்டவும்', value: showTermInDirectory, setter: setShowTermInDirectory },
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f8fafc' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#334155' }}>{item.label}</span>
                    <ToggleSwitch checked={item.value} onChange={item.setter} />
                  </div>
                ))}
              </div>
              <button className="btn btn-success" onClick={handleSaveDisplaySettings} style={{ backgroundColor: '#16a34a', border: 'none', borderRadius: '8px', alignSelf: 'flex-start', padding: '8px 20px', fontSize: '0.85rem', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Check size={14} /> Save Display Settings
              </button>
            </div>

            {/* Box 2: Other Settings */}
            <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                Other Settings / பிற அமைவுகள்
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', alignItems: 'center', gap: '10px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: '600' }}>Default Card Design / இயல்புநிலை அட்டை வடிவமைப்பு</label>
                  <select className="form-control" value={defaultCardDesign} onChange={(e) => setDefaultCardDesign(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.85rem' }}>
                    <option value="Default Design">Default Design</option>
                    <option value="Modern Gold">Modern Gold</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', alignItems: 'center', gap: '10px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: '600' }}>Card Size / அட்டை அளவு</label>
                  <select className="form-control" value={cardSize} onChange={(e) => setCardSize(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.85rem' }}>
                    <option value="Vertical">Vertical</option>
                    <option value="Horizontal">Horizontal</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', alignItems: 'center', gap: '10px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: '600' }}>Default Report / இயல்புநிலை அறிக்கை</label>
                  <select className="form-control" value={defaultReport} onChange={(e) => setDefaultReport(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.85rem' }}>
                    <option value="Executive List Report">Executive List Report</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', alignItems: 'center', gap: '10px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: '600' }}>Items Per Page / பக்கத்திற்கு உருப்படிகள்</label>
                  <select className="form-control" value={itemsPerPage} onChange={(e) => setItemsPerPage(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.85rem' }}>
                    <option value="20">20</option>
                    <option value="50">50</option>
                  </select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f8fafc' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#334155' }}>Allow Multiple Members in Same Position (Different Term)</span>
                  <ToggleSwitch checked={allowMultiple} onChange={setAllowMultiple} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f8fafc' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#334155' }}>Send WhatsApp to Executives</span>
                  <ToggleSwitch checked={sendWhatsAppToExecutives} onChange={setSendWhatsAppToExecutives} />
                </div>
              </div>
              <button className="btn btn-success" onClick={handleSaveOtherSettings} style={{ backgroundColor: '#16a34a', border: 'none', borderRadius: '8px', alignSelf: 'flex-start', padding: '8px 20px', fontSize: '0.85rem', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Check size={14} /> Save Settings
              </button>
            </div>
          </div>

          {/* Note Section */}
          <div className="no-print" style={{
            backgroundColor: '#f0f9ff',
            border: '1px solid #bae6fd',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start'
          }}>
            <Info size={18} style={{ color: '#0284c7', marginTop: '2px', flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', color: '#0369a1' }}>
              <strong style={{ fontSize: '0.85rem', color: '#0e7490' }}>Note / குறிப்பு :</strong>
              <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <li>ஒவ்வொரு காலத்திலும் ஒரு பதவிக்கு ஒரு நிர்வாகி மட்டுமே செயலில் இருக்க முடியும்.</li>
                <li>Display Order (வரிசை) மாற்றினால், இயக்குநர் அட்டை மற்றும் அச்சு வடிவங்களில் அதே வரிசையில் காட்டப்படும்.</li>
              </ul>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SUBPAGE: EXECUTIVE REPORTS ----------------- */}
      {activeView === 'reports' && (
        <>
          {/* Title & Breadcrumbs */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
            <div>
              <h2 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>
                Executive Reports / நிர்வாகிகள் அறிக்கைகள்
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Executives / Executive Reports
              </span>
            </div>
          </div>

          {/* Statistics Cards Row */}
          <div className="no-print" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '15px'
          }}>
            {[
              { title: 'Total Office Bearers', value: executives.length, icon: User, color: '#2563eb', bg: '#eff6ff' },
              { title: 'Active Office Bearers', value: executives.filter(e => e.status === 'Active').length, icon: Check, color: '#16a34a', bg: '#f0fdf4' },
              { title: 'Current Term', value: reportTerm, icon: Calendar, color: '#ea580c', bg: '#fff7ed' },
              { title: 'Bearer/Committee Positions', value: designations.length, icon: CreditCard, color: '#7c3aed', bg: '#f5f3ff' }
            ].map((card, idx) => (
              <div key={idx} style={{
                backgroundColor: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>{card.title}</span>
                  <h3 style={{ margin: '4px 0 0 0', color: '#0f172a', fontWeight: '800', fontSize: '1.35rem' }}>{card.value}</h3>
                </div>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: card.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: card.color
                }}>
                  <card.icon size={20} />
                </div>
              </div>
            ))}
          </div>

          {/* Filter Bar Panel */}
          <div className="no-print" style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '15px'
            }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: '600' }}>Financial Year / காலம்</label>
                <select className="form-control" value={reportTerm} onChange={(e) => setReportTerm(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.8rem' }}>
                  {getFinancialYears().map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: '600' }}>From Date</label>
                <input type="date" className="form-control" value={reportFromDate} onChange={(e) => setReportFromDate(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.8rem' }} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: '600' }}>To Date</label>
                <input type="date" className="form-control" value={reportToDate} onChange={(e) => setReportToDate(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.8rem' }} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: '600' }}>Designation / பதவி</label>
                <select className="form-control" value={reportDesignation} onChange={(e) => setReportDesignation(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.8rem' }}>
                  <option value="All">All</option>
                  {designations.map(d => (
                    <option key={d.id} value={d.id}>{d.designation_english}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: '600' }}>Status / நிலை</label>
                <select className="form-control" value={reportStatus} onChange={(e) => setReportStatus(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.8rem' }}>
                  <option value="All">All</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: '600' }}>Member Name / உறுப்பினர் பெயர்</label>
                <input type="text" className="form-control" placeholder="Search Member..." value={reportSearch} onChange={(e) => setReportSearch(e.target.value)} style={{ borderRadius: '8px', fontSize: '0.8rem' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#0257c7', border: 'none', borderRadius: '8px', fontSize: '0.8rem' }}>
                <Search size={14} /> Search
              </button>
              <button className="btn btn-outline" onClick={() => { setReportSearch(''); setReportDesignation('All'); setReportStatus('All'); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', borderColor: '#cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '8px', fontSize: '0.8rem', borderWidth: '1px', borderStyle: 'solid' }}>
                Reset
              </button>
              <button className="btn btn-danger" onClick={handleExportPDF} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#dc2626', border: 'none', borderRadius: '8px', fontSize: '0.8rem' }}>
                <FileText size={14} /> Export PDF
              </button>
              <button className="btn btn-success" onClick={handleExportExcel} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#16a34a', border: 'none', borderRadius: '8px', fontSize: '0.8rem' }}>
                <FileSpreadsheet size={14} /> Export Excel
              </button>
              <button className="btn btn-secondary" onClick={handlePrintReport} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#7c3aed', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.8rem' }}>
                <Printer size={14} /> Print Report
              </button>
            </div>
          </div>

          {/* Sub Tab Headers */}
          <div className="no-print" style={{
            display: 'flex',
            borderBottom: '2px solid #e2e8f0',
            gap: '20px',
            overflowX: 'auto',
            paddingBottom: '2px'
          }}>
            {[
              { id: 'list', label: 'Executive List Report', icon: List },
              { id: 'contact', label: 'Executive Contact Report', icon: Phone },
              { id: 'business', label: 'Business Wise Executive Report', icon: Building },
              { id: 'term', label: 'Term Wise Executive Report', icon: Calendar },
              { id: 'active', label: 'Active Executives Report', icon: Check },
              { id: 'previous', label: 'Previous Executives Report', icon: Info },
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveReportTab(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 15px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  fontSize: '0.82rem',
                  fontWeight: activeReportTab === tab.id ? '700' : '500',
                  color: activeReportTab === tab.id ? '#0d2c6c' : '#64748b',
                  borderBottom: activeReportTab === tab.id ? '3px solid #0d2c6c' : '3px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap'
                }}
              >
                <tab.icon size={15} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Data Report Table */}
          <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff' }}>
            <div className="custom-table-container">
              <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>S.No</th>
                    <th style={{ width: '70px' }}>Photo</th>
                    <th>Designation / பதவி</th>
                    <th>Executive Name / பெயர்</th>
                    <th>Business Name / வியாபாரம்</th>
                    <th>Mobile Number</th>
                    <th>WhatsApp Number</th>
                    <th>From Date</th>
                    <th>To Date</th>
                    <th style={{ width: '85px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {executives.filter(ex => ex.term_name === reportTerm).map((ex, idx) => (
                    <tr key={ex.id}>
                      <td>{idx + 1}</td>
                      <td>
                        <ExecutiveAvatar src={ex.photo_path || ex.member_photo_url} name={ex.member_name_en} size={36} circular />
                      </td>
                      <td style={{ fontWeight: 'bold', color: '#0d2c6c' }}>
                        <div>{ex.designation_tamil}</div>
                        <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: '500' }}>{ex.designation_english}</div>
                      </td>
                      <td style={{ fontWeight: '700' }}>
                        <div>{ex.member_name_ta}</div>
                        <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: '500' }}>{ex.member_name_en}</div>
                      </td>
                      <td>{ex.business_name}</td>
                      <td>{ex.mobile_number}</td>
                      <td>{ex.whatsapp_number}</td>
                      <td>{ex.start_date || '01/04/2024'}</td>
                      <td>{ex.end_date || '31/03/2025'}</td>
                      <td>
                        <span style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 'bold' }}>
                          {ex.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: '12px', fontSize: '0.78rem', color: '#64748b' }}>
              Showing 1 to {executives.filter(ex => ex.term_name === reportTerm).length} of {executives.filter(ex => ex.term_name === reportTerm).length} entries
            </div>
          </div>

          {/* Bottom Grid: Chart & Summary */}
          <div className="no-print" style={{
            display: 'grid',
            gridTemplateColumns: '1.8fr 1.2fr',
            gap: '20px'
          }}>
            {/* Executive Position Chart */}
            <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>
                Executive Position Chart
              </h4>
              
              {/* CSS Visual Bar Chart */}
              <div style={{
                borderLeft: '1px solid #cbd5e1',
                borderBottom: '1px solid #cbd5e1',
                height: '180px',
                position: 'relative',
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'flex-end',
                padding: '0 10px 10px 10px',
                marginTop: '10px'
              }}>
                {/* Horizontal grid lines */}
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: '50px', borderBottom: '1px dashed #cbd5e1', opacity: 0.5 }} />
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: '100px', borderBottom: '1px dashed #cbd5e1', opacity: 0.5 }} />
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: '150px', borderBottom: '1px dashed #cbd5e1', opacity: 0.5 }} />
                
                {/* Y Axis indicators */}
                <span style={{ position: 'absolute', left: '-20px', bottom: '90px', fontSize: '0.62rem', color: '#64748b' }}>1</span>
                <span style={{ position: 'absolute', left: '-20px', bottom: '140px', fontSize: '0.62rem', color: '#64748b' }}>2</span>

                {/* Bars */}
                {executives.filter(e => e.term_name === reportTerm && e.status === 'Active').map(ex => {
                  const colors = getBadgeColor(ex.designation_english);
                  return (
                    <div key={ex.id} style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      width: '45px',
                      position: 'relative',
                      zIndex: 1
                    }}>
                      <div style={{
                        height: '100px', // Represents count of 1
                        width: '26px',
                        backgroundColor: colors.bg,
                        borderRadius: '4px 4px 0 0',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                        transition: 'all 0.3s ease'
                      }} />
                      <div style={{
                        position: 'absolute',
                        bottom: '-35px',
                        textAlign: 'center',
                        fontSize: '0.55rem',
                        fontWeight: '600',
                        color: '#475569',
                        width: '75px',
                        lineHeight: 1.15
                      }}>
                        <div>{ex.designation_tamil}</div>
                        <div style={{ fontSize: '0.5rem', color: '#94a3b8' }}>{ex.designation_english}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ height: '35px' }} /> {/* Spacer for labels */}
            </div>

            {/* Report Summary */}
            <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', right: '15px', top: '15px', opacity: 0.08, fontSize: '4rem', userSelect: 'none' }}>📊</div>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>
                Report Summary
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.8rem', color: '#334155' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ fontWeight: '500', color: '#64748b' }}>Total Executives :</span>
                  <strong style={{ color: '#0f172a' }}>{executives.filter(ex => ex.term_name === reportTerm).length}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ fontWeight: '500', color: '#64748b' }}>Active Executives :</span>
                  <strong style={{ color: '#16a34a' }}>{executives.filter(ex => ex.term_name === reportTerm && ex.status === 'Active').length}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ fontWeight: '500', color: '#64748b' }}>Inactive Executives :</span>
                  <strong style={{ color: '#dc2626' }}>{executives.filter(ex => ex.term_name === reportTerm && ex.status !== 'Active').length}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ fontWeight: '500', color: '#64748b' }}>Generated On :</span>
                  <span style={{ fontWeight: '600' }}>{new Date().toLocaleDateString()} {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ fontWeight: '500', color: '#64748b' }}>Generated By :</span>
                  <span style={{ fontWeight: '600', color: '#0284c7' }}>Admin</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <button className="btn btn-outline" onClick={handleExportPDF} style={{ borderColor: '#dc2626', color: '#dc2626', borderWidth: '1px', borderStyle: 'solid', backgroundColor: 'transparent', borderRadius: '8px', fontSize: '0.78rem', padding: '6px 12px' }}>
                  Export PDF
                </button>
                <button className="btn btn-outline" onClick={handleExportExcel} style={{ borderColor: '#16a34a', color: '#16a34a', borderWidth: '1px', borderStyle: 'solid', backgroundColor: 'transparent', borderRadius: '8px', fontSize: '0.78rem', padding: '6px 12px' }}>
                  Export Excel
                </button>
                <button className="btn btn-outline" onClick={handlePrintReport} style={{ borderColor: '#0052cc', color: '#0052cc', borderWidth: '1px', borderStyle: 'solid', backgroundColor: 'transparent', borderRadius: '8px', fontSize: '0.78rem', padding: '6px 12px' }}>
                  Print Report
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SUBPAGE: EXECUTIVE DIRECTORY (PRINT) ----------------- */}
      {activeView === 'print' && (
        <>
          {/* Top no-print toolbar controls */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button className="btn btn-secondary" style={{ padding: '6px 10px', borderRadius: '8px' }} onClick={() => setCurrentPage('executives_list')}>
                <ArrowLeft size={14} /> Back
              </button>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800 }}>Executive Directory (Print)</h4>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-success" onClick={() => window.print()} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#16a34a', border: 'none', borderRadius: '8px', fontSize: '0.85rem' }}>
                <Printer size={15} /> Print
              </button>
              <button className="btn btn-primary" onClick={handleExportPDF} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#0257c7', border: 'none', borderRadius: '8px', fontSize: '0.85rem' }}>
                <Download size={15} /> Download PDF
              </button>
            </div>
          </div>

          {/* Printable directory sheet area */}
          <div className="print-area" style={{
            maxWidth: '900px',
            margin: '0 auto',
            padding: '30px',
            backgroundColor: '#fff',
            color: '#000',
            border: '1px solid #cbd5e1',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
          }}>
            
            {/* Sheet Title Letterhead */}
            <div style={{ textAlign: 'center', paddingBottom: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              {systemSettings?.sangam_details?.logo_path && (
                <img 
                  src={systemSettings.sangam_details.logo_path} 
                  alt="Logo" 
                  style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', marginBottom: '5px' }}
                />
              )}
              <h2 style={{ margin: 0, color: '#b91c1c', fontWeight: 800, fontSize: '1.6rem', fontFamily: "'Mukta Malar', 'Inter', sans-serif" }}>
                {systemSettings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம், விருதுநகர்'}
              </h2>
              <h3 style={{ margin: '4px 0 0 0', color: '#b91c1c', fontSize: '1.15rem', fontWeight: 700, letterSpacing: '0.5px' }}>
                {systemSettings?.sangam_details?.name_en || 'MAIN BAZAAR VYABARIGAL SANGAM, VIRUDHUNAGAR'}
              </h3>
              <p style={{ margin: '6px 0 0 0', fontSize: '0.82rem', color: '#0052cc', fontWeight: 'bold' }}>
                {systemSettings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் – 626 001.'}
              </p>
            </div>

            {/* Pill shaped banner banner */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '15px 0' }}>
              <div style={{ height: '1px', backgroundColor: '#cbd5e1', flexGrow: 1 }} />
              <div style={{
                backgroundColor: '#7f1d1d',
                color: '#fff',
                padding: '6px 30px',
                borderRadius: '20px',
                fontSize: '0.88rem',
                fontWeight: '800',
                margin: '0 15px',
                letterSpacing: '0.5px'
              }}>
                நிர்வாகிகள் விவரம் / EXECUTIVE DIRECTORY
              </div>
              <div style={{ height: '1px', backgroundColor: '#cbd5e1', flexGrow: 1 }} />
            </div>

            {/* Term Subtitle */}
            <div style={{ textAlign: 'center', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#0052cc', fontSize: '0.9rem', fontWeight: 'bold' }}>
              <span>✦ ✦ ✦</span>
              <span>Term / காலம் : 2024 - 2025</span>
              <span>✦ ✦ ✦</span>
            </div>

            {/* Cards 3x2 Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '15px'
            }}>
              {executives.filter(e => e.term_name === selectedTerm && e.status === 'Active').map((ex) => {
                const colors = getCardDesignTheme(ex.designation_english);
                return (
                  <div 
                    key={ex.id}
                    style={{
                      border: `3px double ${colors.borderColor}`,
                      borderRadius: '8px',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      backgroundColor: '#fff'
                    }}
                  >
                    {/* Card Ribbon Header */}
                    <div style={{
                      backgroundColor: colors.bannerBg,
                      color: colors.bannerColor,
                      padding: '4px 10px',
                      fontSize: '0.78rem',
                      fontWeight: '800',
                      textAlign: 'center'
                    }}>
                      {ex.designation_tamil} / {ex.designation_english}
                    </div>

                    {/* Content Body */}
                    <div style={{ display: 'flex', gap: '10px', padding: '10px', alignItems: 'center' }}>
                      <ExecutiveAvatar src={ex.photo_path || ex.member_photo_url} name={ex.member_name_en} size={85} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '0.7rem', textAlign: 'left', minWidth: 0 }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#0257c7' }}>
                          {ex.member_name_ta}
                        </span>
                        <span style={{ fontWeight: '600', color: '#334155' }}>
                          {ex.member_name_en}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#475569', marginTop: '2px' }}>
                          <Building size={11} style={{ flexShrink: 0 }} />
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{ex.business_name || '-'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#475569' }}>
                          <Phone size={11} style={{ flexShrink: 0 }} />
                          <span>{ex.mobile_number}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#16a34a' }}>
                          <MessageCircle size={11} style={{ flexShrink: 0 }} />
                          <span>{ex.whatsapp_number}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#475569' }}>
                          <Mail size={11} style={{ flexShrink: 0 }} />
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{ex.email || '-'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Print Footer */}
            <div style={{
              marginTop: '45px',
              borderTop: '1px solid #cbd5e1',
              paddingTop: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.72rem',
              color: '#475569',
              fontWeight: '600'
            }}>
              <span>நாள் / Date : {new Date().toLocaleDateString()}</span>
              <span>✦ ஒற்றுமையே பலம்! / Unity is Strength! ✦</span>
              <span>பக்கம் / Page 1 of 1</span>
            </div>

          </div>
        </>
      )}

      {/* ----------------- SUBPAGE: EXECUTIVE LIST ----------------- */}
      {activeView === 'list' && (
        <>
          {/* Title & Toolbar */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
            <div>
              <h2 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>
                Executive List
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Executives / Executive List
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-success" onClick={openAddForm} style={{ backgroundColor: '#16a34a', border: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px', borderRadius: '8px', fontSize: '0.82rem' }}>
                <Plus size={15} /> Add Executive
              </button>
              <button className="btn btn-outline" onClick={handleExportExcel} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderColor: '#16a34a', color: '#16a34a', borderStyle: 'solid', borderWidth: '1px', backgroundColor: 'transparent', borderRadius: '8px', fontSize: '0.82rem' }}>
                <FileSpreadsheet size={15} /> Export Excel
              </button>
              <button className="btn btn-outline" onClick={handleExportPDF} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderColor: '#dc2626', color: '#dc2626', borderStyle: 'solid', borderWidth: '1px', backgroundColor: 'transparent', borderRadius: '8px', fontSize: '0.82rem' }}>
                <FileText size={15} /> Export PDF
              </button>
              <button className="btn btn-secondary" onClick={() => setCurrentPage('executives_directory')} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#7c3aed', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.82rem' }}>
                <Printer size={15} /> Print Directory
              </button>
            </div>
          </div>

          {/* Quick Filters Panel */}
          <div className="no-print" style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <span style={{ fontWeight: '600' }}>நிர்வாக காலம் / Term :</span>
              <select className="form-control" value={listTerm} onChange={(e) => setListTerm(e.target.value)} style={{ width: '130px', borderRadius: '8px', fontSize: '0.8rem', marginBottom: 0 }}>
                {getFinancialYears().map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <span style={{ fontWeight: '600' }}>பதவி / Designation :</span>
              <select className="form-control" value={listDesignation} onChange={(e) => setListDesignation(e.target.value)} style={{ width: '130px', borderRadius: '8px', fontSize: '0.8rem', marginBottom: 0 }}>
                <option value="All">All</option>
                {designations.map(d => (
                  <option key={d.id} value={d.id}>{d.designation_english}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <span style={{ fontWeight: '600' }}>நிலை / Status :</span>
              <select className="form-control" value={listStatus} onChange={(e) => setListStatus(e.target.value)} style={{ width: '110px', borderRadius: '8px', fontSize: '0.8rem', marginBottom: 0 }}>
                <option value="All">All</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#0257c7', border: 'none', borderRadius: '8px', fontSize: '0.8rem', padding: '6px 15px' }}>
              <Search size={14} /> Search
            </button>
            <button className="btn btn-outline" onClick={() => { setListDesignation('All'); setListStatus('All'); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderColor: '#cbd5e1', backgroundColor: '#fff', color: '#334155', borderRadius: '8px', fontSize: '0.8rem', padding: '6px 15px', borderWidth: '1px', borderStyle: 'solid' }}>
              Reset
            </button>
          </div>

          {/* Table view */}
          <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff' }}>
            <div className="custom-table-container">
              <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>S.No</th>
                    <th style={{ width: '70px' }}>Photo</th>
                    <th>பதவி / Designation</th>
                    <th>நிர்வாகி பெயர் / Executive Name</th>
                    <th>வியாபாரம் / நிறுவனம் / Business Name</th>
                    <th>மொபைல் எண் / Mobile Number</th>
                    <th>WhatsApp Number</th>
                    <th>நிர்வாக காலம் / Term</th>
                    <th>பொறுப்பு காலம் / From - To</th>
                    <th style={{ width: '85px' }}>நிலை / Status</th>
                    <th style={{ width: '100px' }}>செயல்கள் / Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {/* 1. Office Bearers Section */}
                  <tr>
                    <td colSpan={11} style={{ backgroundColor: '#f1f5f9', color: '#0d2c6c', fontWeight: '800', padding: '10px 15px', textAlign: 'left', borderBottom: '2px solid #cbd5e1', fontSize: '0.85rem' }}>
                      💼 Office Bearers / நிர்வாகிகள்
                    </td>
                  </tr>
                  {executives.filter(ex => ex.term_name === listTerm && !isCommitteeMember(ex)).map((ex, idx) => (
                    <tr key={ex.id}>
                      <td>{idx + 1}</td>
                      <td>
                        <ExecutiveAvatar src={ex.photo_path || ex.member_photo_url} name={ex.member_name_en} size={42} circular />
                      </td>
                      <td>
                        <div style={{ fontWeight: 'bold', color: '#0d2c6c' }}>{ex.designation_tamil}</div>
                        <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{ex.designation_english}</div>
                      </td>
                      <td style={{ fontWeight: '700' }}>
                        <div>{ex.member_name_ta}</div>
                        <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{ex.member_name_en}</div>
                      </td>
                      <td>{ex.business_name}</td>
                      <td>{ex.mobile_number}</td>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#16a34a', fontWeight: 'bold' }}>
                          <MessageCircle size={12} />
                          <span>{ex.whatsapp_number}</span>
                        </div>
                      </td>
                      <td>{ex.term_name}</td>
                      <td>{ex.start_date || '01/04/2024'} - {ex.end_date || '31/03/2025'}</td>
                      <td>
                        <span style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 'bold' }}>
                          {ex.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button onClick={() => openEditForm(ex)} className="btn btn-secondary" style={{ padding: '4px 6px', backgroundColor: '#e0f2fe', border: '1px solid #bae6fd', color: '#0284c7' }} title="Edit">
                            <Edit2 size={12} />
                          </button>
                          <button onClick={() => handleDelete(ex.id)} className="btn btn-secondary" style={{ padding: '4px 6px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }} title="Delete">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* 2. Executive Committee Members Section */}
                  {executives.some(ex => ex.term_name === listTerm && isCommitteeMember(ex)) && (
                    <>
                      <tr>
                        <td colSpan={11} style={{ backgroundColor: '#f1f5f9', color: '#0d2c6c', fontWeight: '800', padding: '10px 15px', textAlign: 'left', borderBottom: '2px solid #cbd5e1', fontSize: '0.85rem', paddingTop: '15px' }}>
                          📋 Executive Committee Members / செயற்குழு உறுப்பினர்கள்
                        </td>
                      </tr>
                      {executives.filter(ex => ex.term_name === listTerm && isCommitteeMember(ex)).map((ex, idx) => (
                        <tr key={ex.id}>
                          <td>{executives.filter(e => e.term_name === listTerm && !isCommitteeMember(e)).length + idx + 1}</td>
                          <td>
                            <ExecutiveAvatar src={ex.photo_path || ex.member_photo_url} name={ex.member_name_en} size={42} circular />
                          </td>
                          <td>
                            <div style={{ fontWeight: 'bold', color: '#0d2c6c' }}>{ex.designation_tamil}</div>
                            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{ex.designation_english}</div>
                          </td>
                          <td style={{ fontWeight: '700' }}>
                            <div>{ex.member_name_ta}</div>
                            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{ex.member_name_en}</div>
                          </td>
                          <td>{ex.business_name}</td>
                          <td>{ex.mobile_number}</td>
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#16a34a', fontWeight: 'bold' }}>
                              <MessageCircle size={12} />
                              <span>{ex.whatsapp_number}</span>
                            </div>
                          </td>
                          <td>{ex.term_name}</td>
                          <td>{ex.start_date || '01/04/2024'} - {ex.end_date || '31/03/2025'}</td>
                          <td>
                            <span style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 'bold' }}>
                              {ex.status}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button onClick={() => openEditForm(ex)} className="btn btn-secondary" style={{ padding: '4px 6px', backgroundColor: '#e0f2fe', border: '1px solid #bae6fd', color: '#0284c7' }} title="Edit">
                                <Edit2 size={12} />
                              </button>
                              <button onClick={() => handleDelete(ex.id)} className="btn btn-secondary" style={{ padding: '4px 6px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }} title="Delete">
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </>
                  )}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Showing 1 to {executives.filter(ex => ex.term_name === listTerm).length} of {executives.filter(ex => ex.term_name === listTerm).length} entries
              </span>
              {/* Pagination Mock */}
              <div style={{ display: 'flex', gap: '5px' }}>
                <button className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '4px', borderColor: '#cbd5e1', borderStyle: 'solid', borderWidth: '1px', backgroundColor: 'transparent' }} disabled>Previous</button>
                <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '4px', border: 'none', backgroundColor: '#0d2c6c' }}>1</button>
                <button className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '4px', borderColor: '#cbd5e1', borderStyle: 'solid', borderWidth: '1px', backgroundColor: 'transparent' }} disabled>Next</button>
              </div>
            </div>
          </div>

          {/* Bottom layout row */}
          <div className="no-print" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '20px' }}>
            <div style={{
              backgroundColor: '#f0f9ff',
              border: '1px solid #bae6fd',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}>
              <Info size={18} style={{ color: '#0284c7', marginTop: '2px', flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', color: '#0369a1' }}>
                <strong style={{ fontSize: '0.85rem', color: '#0e7490' }}>Note / குறிப்பு :</strong>
                <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>ஒரே நிர்வாக காலத்தில் ஒவ்வொரு பதவிக்கு ஒரு நிர்வாகி மட்டுமே செயலில் இருக்க முடியும்.</li>
                  <li>For each designation, only one executive can be active in a term.</li>
                </ul>
              </div>
            </div>

            {/* Total Executives counters */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '8px 15px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#1e40af' }}>மொத்த நிர்வாகிகள் / Total Executives</span>
                <span style={{ backgroundColor: '#2563eb', color: '#fff', fontSize: '0.85rem', fontWeight: 'bold', padding: '2px 10px', borderRadius: '20px' }}>
                  {executives.filter(ex => ex.term_name === listTerm).length}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '8px 15px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#166534' }}>செயலில் உள்ளவர்கள் / Active</span>
                <span style={{ backgroundColor: '#16a34a', color: '#fff', fontSize: '0.85rem', fontWeight: 'bold', padding: '2px 10px', borderRadius: '20px' }}>
                  {executives.filter(ex => ex.term_name === listTerm && ex.status === 'Active').length}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '8px 15px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#991b1b' }}>செயலற்றவர்கள் / Inactive</span>
                <span style={{ backgroundColor: '#dc2626', color: '#fff', fontSize: '0.85rem', fontWeight: 'bold', padding: '2px 10px', borderRadius: '20px' }}>
                  {executives.filter(ex => ex.term_name === listTerm && ex.status !== 'Active').length}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SUBPAGE: EXECUTIVE ID CARDS ----------------- */}
      {activeView === 'idcard' && (
        <>
          {/* Title Toolbar */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
            <div>
              <h2 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.4rem' }}>
                Executive ID Cards
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Executives / Executive ID Cards
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-success" onClick={() => window.print()} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#16a34a', border: 'none', borderRadius: '8px', fontSize: '0.85rem' }}>
                <Printer size={15} /> Print All
              </button>
              <button className="btn btn-primary" onClick={handleExportPDF} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#0257c7', border: 'none', borderRadius: '8px', fontSize: '0.85rem' }}>
                <Download size={15} /> Download PDF
              </button>
              <button className="btn btn-secondary" onClick={() => setCurrentPage('executives_list')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#7c3aed', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.85rem' }}>
                <ArrowLeft size={15} /> Back
              </button>
            </div>
          </div>

          {/* Quick Filters */}
          <div className="no-print" style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            gap: '20px',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <span style={{ fontWeight: '600' }}>Term / காலம் :</span>
              <select className="form-control" value={idCardTerm} onChange={(e) => setIdCardTerm(e.target.value)} style={{ width: '130px', borderRadius: '8px', fontSize: '0.8rem', marginBottom: 0 }}>
                {getFinancialYears().map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <span style={{ fontWeight: '600' }}>Card Size / அளவு :</span>
              <select className="form-control" value={idCardSize} onChange={(e) => setIdCardSize(e.target.value)} style={{ width: '130px', borderRadius: '8px', fontSize: '0.8rem', marginBottom: 0 }}>
                <option value="Vertical">Vertical</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
              <span style={{ fontWeight: '600' }}>Design / வடிவமைப்பு :</span>
              <select className="form-control" value={idCardDesign} onChange={(e) => setIdCardDesign(e.target.value)} style={{ width: '150px', borderRadius: '8px', fontSize: '0.8rem', marginBottom: 0 }}>
                <option value="Default Design">Default Design</option>
              </select>
            </div>
            <button className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#0257c7', border: 'none', borderRadius: '8px', fontSize: '0.8rem', padding: '6px 15px' }}>
              <Eye size={14} /> Preview
            </button>
          </div>

          {/* ID Cards Row Layout */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '15px',
            justifyContent: 'center'
          }}>
            {executives.filter(e => e.term_name === idCardTerm && e.status === 'Active').map(ex => {
              const colors = getCardDesignTheme(ex.designation_english);
              
              const rawNameTa = systemSettings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம், விருதுநகர்';
              const rawNameEn = systemSettings?.sangam_details?.name_en || 'MAIN BAZAAR VYABARIGAL SANGAM, VIRUDHUNAGAR';
              
              const partsTa = rawNameTa.split(/[,|–|-]/).map(p => p.trim());
              let nameTaLine1 = partsTa[0] || '';
              let nameTaLine2 = partsTa[1] || '';
              
              if (nameTaLine1.includes('விருதுநகர்')) {
                nameTaLine1 = nameTaLine1.replace(/விருதுநகர்/g, '').trim();
                nameTaLine1 = nameTaLine1.replace(/^[,\s]+|[,\s]+$/g, '');
              }
              if (!nameTaLine2) {
                nameTaLine2 = 'விருதுநகர்';
              }
              
              const partsEn = rawNameEn.split(/[,|–|-]/).map(p => p.trim());
              let nameEnLine1 = partsEn[0] || '';
              let nameEnLine2 = partsEn[1] || '';
              
              if (nameEnLine1.toUpperCase().includes('VIRUDHUNAGAR')) {
                nameEnLine1 = nameEnLine1.replace(/VIRUDHUNAGAR/gi, '').trim();
                nameEnLine1 = nameEnLine1.replace(/^[,\s]+|[,\s]+$/g, '');
              }
              if (!nameEnLine2) {
                nameEnLine2 = 'VIRUDHUNAGAR';
              }

              return (
                <div key={ex.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <div 
                    id={`id-card-${ex.id}`}
                    style={{
                      width: '260px',
                      height: '420px',
                      borderRadius: '12px',
                      border: '3px solid #d4af37',
                      boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative',
                      overflow: 'hidden',
                      backgroundColor: '#fff',
                      color: '#000',
                      padding: '10px',
                      boxSizing: 'border-box'
                    }}
                  >
                    {/* Subtle Scales Scale Watermark in Center Background */}
                    <div style={{ position: 'absolute', left: '50%', top: '55%', transform: 'translate(-50%, -50%)', opacity: 0.05, fontSize: '9rem', pointerEvents: 'none', userSelect: 'none' }}>
                      ⚖️
                    </div>

                    {/* Header Logo & Title */}
                    <div style={{ display: 'flex', flexDirection: 'column', borderBottom: '1.5px solid #cbd5e1', paddingBottom: '0px', width: '100%', gap: '2px', position: 'relative' }}>
                      {/* Logo Container - Placed higher to avoid overlapping bottom border line! */}
                      <div style={{ position: 'absolute', left: '-5px', top: '16px', flexShrink: 0, zIndex: 10 }}>
                        {systemSettings?.sangam_details?.logo_path ? (
                          <img 
                            src={systemSettings.sangam_details.logo_path} 
                            alt="Logo" 
                            crossOrigin="anonymous"
                            style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #d4af37' }}
                          />
                        ) : (
                          <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: '#0d2c6c', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.2rem', border: '1px solid #d4af37' }}>
                            ⚖️
                          </div>
                        )}
                      </div>

                      {/* Top Full Length Tamil Title Block (Centered, Small Line Spacing) */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0px', width: '100%', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: '900', color: '#000', width: '100%', whiteSpace: 'nowrap', display: 'block', letterSpacing: '0.1px', lineHeight: '1.1' }}>
                          {nameTaLine1}
                        </span>
                        {nameTaLine2 && (
                          <span style={{ fontSize: '0.72rem', fontWeight: '900', color: '#000', width: '100%', whiteSpace: 'nowrap', display: 'block', letterSpacing: '0.1px', lineHeight: '1.1', marginTop: '1px' }}>
                            {nameTaLine2}
                          </span>
                        )}
                      </div>
                      
                      {/* Bottom Row containing Centered Text Stack (with left padding for Logo) */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: '40px', position: 'relative', paddingLeft: '50px', marginTop: '4px' }}>
                        {/* Text details stacked and centered - all black color! */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px', flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: '0.42rem', color: '#000', fontWeight: '800', width: '100%', textAlign: 'center', lineHeight: '1.2' }}>
                            {systemSettings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'}
                          </span>
                          <span style={{ fontSize: '0.40rem', color: '#000', fontWeight: '800', width: '100%', textAlign: 'center', marginTop: '1px' }}>
                            Reg. No: {systemSettings?.sangam_details?.reg_no || '175/2020'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Designation Banner */}
                    <div style={{
                      backgroundColor: colors.bannerBg,
                      color: colors.bannerColor,
                      padding: '4px 10px 5px 10px',
                      fontSize: '0.74rem',
                      fontWeight: '800',
                      textAlign: 'center',
                      borderRadius: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      margin: '-5px 0 1px 0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px',
                      lineHeight: '1.2'
                    }}>
                      <span>{ex.designation_tamil}</span>
                      <span style={{ fontSize: '0.64rem', opacity: 0.95 }}>{ex.designation_english}</span>
                    </div>

                    {/* Passport Photo */}
                    <div style={{ display: 'flex', justifyContent: 'center', margin: '-3px 0 0 0' }}>
                      <ExecutiveAvatar src={ex.photo_path || ex.member_photo_url} name={ex.member_name_en} size={88} />
                    </div>

                    {/* Member Details */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'center', fontSize: '0.65rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '3px', marginTop: '-3px' }}>
                      {ex.member_name_ta && (
                        <strong style={{ fontSize: '0.8rem', color: '#b91c1c', marginTop: '-2px', display: 'block' }}>{ex.member_name_ta}</strong>
                      )}
                      {ex.member_name_en && ex.member_name_en.toLowerCase() !== (ex.member_name_ta || '').toLowerCase() && (
                        <strong style={{ fontSize: '0.72rem', color: '#0d2c6c', marginTop: '-1px', display: 'block' }}>{ex.member_name_en}</strong>
                      )}
                      
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', color: '#000', marginTop: '3px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center', fontWeight: 'bold' }}>
                          <Building size={10} style={{ color: '#000', flexShrink: 0 }} />
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '220px' }}>{ex.business_name || '-'}</span>
                        </div>
                        {/* Member Address / Business Address */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center', color: '#000', fontSize: '0.58rem', fontWeight: '500' }}>
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '220px' }}>{ex.address || '-'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center', fontWeight: 'bold' }}>
                          <Phone size={10} style={{ color: '#000', flexShrink: 0 }} />
                          <span>{ex.mobile_number}</span>
                        </div>
                      </div>
                    </div>

                    {/* Signature / Footer */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-end',
                      fontSize: '0.55rem',
                      color: '#000',
                      fontWeight: 'bold'
                    }}>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ height: '15px' }} /> {/* Signature gap */}
                        <span>Authorised Signatory</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ display: 'block', fontStyle: 'italic', fontSize: '0.50rem', borderBottom: '1px solid #cbd5e1', width: '50px', marginBottom: '2px' }}></span>
                        <span>President Sign</span>
                      </div>
                    </div>
                  </div>

                  <div className="no-print" style={{ marginTop: '5px', marginBottom: '15px' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => downloadCardAsJpeg(ex)}
                      style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '6px', 
                        padding: '6px 12px', 
                        fontSize: '0.74rem', 
                        borderRadius: '6px', 
                        backgroundColor: '#475569', 
                        color: '#fff', 
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                    >
                      <Download size={13} /> Save JPEG / டவுன்லோடு JPEG
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dash line with scissors */}
          <div className="no-print" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '24px 0',
            color: '#94a3b8',
            fontSize: '0.8rem',
            fontWeight: 'bold'
          }}>
            <div style={{ borderTop: '1px dashed #cbd5e1', flexGrow: 1 }} />
            <span style={{ margin: '0 10px' }}>✄ --------------------------- Cut Here ---------------------------</span>
            <div style={{ borderTop: '1px dashed #cbd5e1', flexGrow: 1 }} />
          </div>

          {/* Footer Note & Stats */}
          <div className="no-print" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '20px' }}>
            <div style={{
              backgroundColor: '#f0f9ff',
              border: '1px solid #bae6fd',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}>
              <Info size={18} style={{ color: '#0284c7', marginTop: '2px', flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', color: '#0369a1' }}>
                <strong style={{ fontSize: '0.85rem', color: '#0e7490' }}>Note / குறிப்பு :</strong>
                <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>This ID Card is valid only for the term 2024 - 2025.</li>
                  <li>இந்த அடையாள அட்டை 2024 - 2025 காலத்திற்கு மட்டுமே செல்லுபடியாகும்.</li>
                </ul>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '8px 15px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#1e40af' }}>Total Executives</span>
                <span style={{ backgroundColor: '#2563eb', color: '#fff', fontSize: '0.85rem', fontWeight: 'bold', padding: '2px 10px', borderRadius: '20px' }}>
                  {executives.filter(ex => ex.term_name === idCardTerm).length}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '8px 15px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#166534' }}>Active</span>
                <span style={{ backgroundColor: '#16a34a', color: '#fff', fontSize: '0.85rem', fontWeight: 'bold', padding: '2px 10px', borderRadius: '20px' }}>
                  {executives.filter(ex => ex.term_name === idCardTerm && ex.status === 'Active').length}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '8px 15px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#991b1b' }}>Inactive</span>
                <span style={{ backgroundColor: '#dc2626', color: '#fff', fontSize: '0.85rem', fontWeight: 'bold', padding: '2px 10px', borderRadius: '20px' }}>
                  {executives.filter(ex => ex.term_name === idCardTerm && ex.status !== 'Active').length}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ----------------- SUBPAGE: EXECUTIVE ADD / EDIT FORM ----------------- */}
      {activeView === 'form' && (
        <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '2px solid #0d2c6c', paddingBottom: '10px', marginBottom: '20px' }}>
            <button className="btn btn-secondary" style={{ padding: '6px 10px', borderRadius: '8px' }} onClick={() => setCurrentPage('executives_list')}>
              <ArrowLeft size={14} /> Back
            </button>
            <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.1rem' }}>
              {formData.id ? '✏️ Edit Executive Assignment' : '➕ Assign New Executive Bearer'}
            </h4>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px'
            }}>
              {/* Column 1: Core Selection */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600' }}>Term / Financial Year <span style={{ color: 'red' }}>*</span></label>
                  <select 
                    name="term_name"
                    className="form-control"
                    value={formData.term_name}
                    onChange={(e) => handleTermChange(e.target.value)}
                    required
                  >
                    {getFinancialYears().map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ position: 'relative' }}>
                  <label className="form-label" style={{ fontWeight: '600' }}>Select Member / உறுப்பினர் <span style={{ color: 'red' }}>*</span></label>
                  
                  {showMemberDropdown && (
                    <div 
                      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }} 
                      onClick={() => setShowMemberDropdown(false)} 
                    />
                  )}

                  <div style={{ position: 'relative', zIndex: 1000 }}>
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder="உறுப்பினர் பெயர், எண் அல்லது மொபைல் எண்ணை உள்ளிடவும் (e.g. ராஜேஷ், MBV-1001, 987654...)"
                      value={memberSearchQuery}
                      onChange={(e) => {
                        setMemberSearchQuery(e.target.value);
                        setShowMemberDropdown(true);
                      }}
                      onFocus={() => setShowMemberDropdown(true)}
                      disabled={formData.id !== null}
                      style={{ paddingLeft: '35px', paddingRight: '40px', fontSize: '0.88rem', height: '38px', marginBottom: 0, width: '100%', borderRadius: '6px', border: '1.5px solid #cbd5e1' }}
                      required={!formData.member_id}
                    />
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '11px', color: '#64748b' }} />
                    {memberSearchQuery && formData.id === null && (
                      <button 
                        type="button" 
                        onClick={() => {
                          setMemberSearchQuery('');
                          setFormData(prev => ({
                            ...prev,
                            member_id: '',
                            business_name: '',
                            mobile_number: '',
                            whatsapp_number: '',
                            email: '',
                            address: '',
                            photo_path: '',
                            photo_url_preview: ''
                          }));
                        }} 
                        style={{ position: 'absolute', right: '12px', top: '9px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.95rem' }}
                      >
                        ✕
                      </button>
                    )}

                    {showMemberDropdown && memberSearchQuery.trim() !== '' && (
                      <div style={{ 
                        position: 'absolute', 
                        top: '100%',
                        left: 0,
                        right: 0,
                        zIndex: 1001, 
                        maxHeight: '220px', 
                        overflowY: 'auto', 
                        backgroundColor: '#ffffff', 
                        border: '1.5px solid #cbd5e1', 
                        borderRadius: '8px', 
                        boxShadow: '0 8px 24px rgba(15, 32, 66, 0.18)', 
                        marginTop: '4px' 
                      }}>
                        {members.filter(m => {
                          const q = memberSearchQuery.toLowerCase();
                          return (m.member_no || '').toLowerCase().includes(q) ||
                                 (m.name_en || '').toLowerCase().includes(q) ||
                                 (m.name_ta || '').toLowerCase().includes(q) ||
                                 (m.mobile || '').includes(q);
                        }).length === 0 ? (
                          <div style={{ padding: '8px 12px', fontSize: '0.82rem', color: '#64748b', textAlign: 'center', backgroundColor: '#ffffff' }}>
                            No members found
                          </div>
                        ) : (
                          members.filter(m => {
                            const q = memberSearchQuery.toLowerCase();
                            return (m.member_no || '').toLowerCase().includes(q) ||
                                   (m.name_en || '').toLowerCase().includes(q) ||
                                   (m.name_ta || '').toLowerCase().includes(q) ||
                                   (m.mobile || '').includes(q);
                          }).map(m => (
                            <div 
                              key={m.id} 
                              onClick={() => {
                                handleMemberSelect(m.id);
                                setMemberSearchQuery(`${m.member_no} - ${m.name_en} (${m.name_ta})`);
                                setShowMemberDropdown(false);
                              }}
                              style={{ 
                                padding: '10px 15px', 
                                borderBottom: '1px solid #f1f5f9', 
                                cursor: 'pointer', 
                                textAlign: 'left', 
                                display: 'flex', 
                                flexDirection: 'column', 
                                gap: '4px', 
                                transition: 'background-color 0.15s ease',
                                backgroundColor: '#ffffff'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <strong style={{ fontSize: '0.9rem', color: '#0d2c6c' }}>{m.name_ta || m.name_en}</strong>
                                <span className="badge badge-primary" style={{ fontSize: '0.72rem', padding: '3px 8px' }}>{m.member_no}</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#64748b' }}>
                                <span>{m.name_en} {m.father_name ? `s/o ${m.father_name}` : ''}</span>
                                <span>📞 {m.mobile || '-'}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  <input 
                    type="hidden" 
                    name="member_id" 
                    value={formData.member_id} 
                    required 
                  />
                  <span style={{ fontSize: '0.68rem', color: '#64748b' }}>Select member to auto-populate basic details.</span>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600' }}>Designation / பதவி <span style={{ color: 'red' }}>*</span></label>
                  <select
                    className="form-control"
                    name="designation_id"
                    value={formData.designation_id}
                    onChange={(e) => handleDesignationSelect(e.target.value)}
                    required
                  >
                    <option value="">-- Select Designation --</option>
                    {designations.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.designation_tamil} / {d.designation_english}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600' }}>From Date</label>
                    <input 
                      type="date"
                      name="start_date"
                      className="form-control"
                      value={formData.start_date}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600' }}>To Date</label>
                    <input 
                      type="date"
                      name="end_date"
                      className="form-control"
                      value={formData.end_date}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              {/* Column 2: Editable Override Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600' }}>Business Name</label>
                  <input 
                    type="text"
                    name="business_name"
                    className="form-control"
                    placeholder="Enter business name override"
                    value={formData.business_name}
                    onChange={handleInputChange}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600' }}>Mobile Number</label>
                    <input 
                      type="text"
                      name="mobile_number"
                      className="form-control"
                      placeholder="Mobile override"
                      value={formData.mobile_number}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600' }}>WhatsApp Number</label>
                    <input 
                      type="text"
                      name="whatsapp_number"
                      className="form-control"
                      placeholder="WhatsApp override"
                      value={formData.whatsapp_number}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600' }}>Email Address</label>
                  <input 
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="Email override"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600' }}>Status</label>
                    <select
                      className="form-control"
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600' }}>Display Order</label>
                    <input 
                      type="number"
                      name="display_order"
                      className="form-control"
                      placeholder="Order index"
                      value={formData.display_order}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: '600' }}>Address</label>
              <textarea
                name="address"
                className="form-control"
                placeholder="Executive address override"
                style={{ height: '70px' }}
                value={formData.address}
                onChange={handleInputChange}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600' }}>Executive Passport Photo</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '5px' }}>
                  <ExecutiveAvatar src={formData.photo_path} name="Preview" size={60} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px', fontSize: '0.75rem', cursor: 'pointer', marginBottom: 0, border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                      <span>{photoUploading ? 'Uploading...' : 'Choose File'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        style={{ display: 'none' }} 
                        onChange={(e) => handleFileUpload(e, 'photo_path')} 
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600' }}>Official Signature Upload</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '5px' }}>
                  <div style={{ width: '100px', height: '40px', border: '1px dashed #cbd5e1', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: '#64748b', backgroundColor: '#f8fafc', overflow: 'hidden' }}>
                    {formData.signature_path ? (
                      <img src={formData.signature_path} alt="Signature Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                      'No Signature'
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px', fontSize: '0.75rem', cursor: 'pointer', marginBottom: 0, border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                      <span>{sigUploading ? 'Uploading...' : 'Choose File'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        style={{ display: 'none' }} 
                        onChange={(e) => handleFileUpload(e, 'signature_path')} 
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: '600' }}>Remarks</label>
              <textarea
                name="remarks"
                className="form-control"
                placeholder="Any special remarks or history notes"
                style={{ height: '50px' }}
                value={formData.remarks}
                onChange={handleInputChange}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid #cbd5e1', paddingTop: '15px', marginTop: '10px' }}>
              <button type="button" className="btn btn-secondary" style={{ borderRadius: '8px' }} onClick={() => setCurrentPage('executives_list')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-success" style={{ backgroundColor: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: '8px' }}>
                <Check size={16} />
                <span>Save Executive Bearer</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ----------------- SUBPAGE: EXECUTIVE DASHBOARD / DEFAULT ----------------- */}
      {activeView === 'dashboard' && (
        <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0d2c6c', paddingBottom: '8px', marginBottom: '20px' }}>
            <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.05rem', textAlign: 'left' }}>
              👤 Executives Dashboard ({selectedTerm} Term)
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#64748b' }}>Select Term:</label>
              <select
                className="form-control"
                style={{ width: '130px', padding: '4px 8px', fontSize: '0.82rem', height: '32px', borderRadius: '6px', border: '1.5px solid #cbd5e1', marginBottom: 0 }}
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
              >
                {getFinancialYears().map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {executives.filter(e => e.term_name === selectedTerm && e.status === 'Active').length === 0 ? (
            <div style={{ padding: '40px', color: '#64748b', fontSize: '0.9rem' }}>
              <Info size={32} style={{ color: '#0284c7', marginBottom: '8px' }} />
              <p>No active executives assigned for this term.</p>
              <button className="btn btn-primary" style={{ marginTop: '10px' }} onClick={openAddForm}>Assign Now</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              {/* Top Row Grid: Office Bearers Cards */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '16px'
              }}>
                {executives.filter(e => e.term_name === selectedTerm && e.status === 'Active' && !isCommitteeMember(e)).map(ex => {
                  const badge = getBadgeColor(ex.designation_english);
                  return (
                    <div 
                      key={ex.id} 
                      className="dashboard-card"
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: '16px',
                        padding: '16px',
                        backgroundColor: '#fff',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '10px',
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                    >
                      <span style={{
                        backgroundColor: badge.bg,
                        color: badge.color,
                        padding: '4px 14px',
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        borderRadius: '20px',
                        border: `1px solid ${badge.border}`,
                        display: 'inline-block',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        width: '90%',
                        textAlign: 'center'
                      }}>
                        {language === 'ta' ? ex.designation_tamil : ex.designation_english}
                      </span>

                      <ExecutiveAvatar src={ex.photo_path || ex.member_photo_url} name={ex.member_name_en} size={110} />

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', textAlign: 'center', width: '100%' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0f172a' }}>
                          {language === 'ta' ? ex.member_name_ta : ex.member_name_en}
                        </span>
                        <span style={{ fontSize: '0.62rem', color: '#64748b', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <Building size={11} style={{ color: '#0d2c6c' }} />
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '160px' }}>{ex.business_name || '-'}</span>
                        </span>
                      </div>

                      <div style={{ display: 'flex', width: '100%', borderTop: '1px dashed #cbd5e1', paddingTop: '8px', justifyContent: 'space-around', fontSize: '0.7rem' }}>
                        <a href={`tel:${ex.mobile_number}`} style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#0d2c6c', textDecoration: 'none', fontWeight: 700 }}>
                          <Phone size={12} />
                          <span>Call</span>
                        </a>
                        <a href={`https://wa.me/91${ex.whatsapp_number}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#16a34a', textDecoration: 'none', fontWeight: 700 }}>
                          <MessageCircle size={12} />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Row: Executive Committee Members Listing */}
              {executives.some(e => e.term_name === selectedTerm && e.status === 'Active' && isCommitteeMember(e)) && (
                <div style={{ marginTop: '20px', textAlign: 'left' }}>
                  <h5 style={{ color: '#0d2c6c', fontWeight: 800, borderBottom: '2px solid #cbd5e1', paddingBottom: '8px', marginBottom: '15px', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    📋 Executive Committee Members / செயற்குழு உறுப்பினர்கள்
                  </h5>
                  <div className="custom-table-container">
                    <table className="custom-table" style={{ fontSize: '0.82rem' }}>
                      <thead>
                        <tr>
                          <th style={{ width: '60px' }}>S.No</th>
                          <th style={{ width: '50px' }}>Photo</th>
                          <th>Name / பெயர்</th>
                          <th>Designation / பதவி</th>
                          <th>Business Name / நிறுவனத்தின் பெயர்</th>
                          <th>Mobile / அலைபேசி</th>
                          <th style={{ width: '150px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {executives.filter(e => e.term_name === selectedTerm && e.status === 'Active' && isCommitteeMember(e)).map((ex, idx) => (
                          <tr key={ex.id}>
                            <td>{idx + 1}</td>
                            <td>
                              <ExecutiveAvatar src={ex.photo_path || ex.member_photo_url} name={ex.member_name_en} size={36} circular />
                            </td>
                            <td style={{ fontWeight: '600' }}>
                              {language === 'ta' ? ex.member_name_ta : ex.member_name_en}
                            </td>
                            <td>
                              <span style={{ 
                                backgroundColor: '#fdf2f8', 
                                border: '1px solid #fbcfe8', 
                                color: '#db2777', 
                                padding: '2px 8px', 
                                borderRadius: '4px', 
                                fontSize: '0.7rem', 
                                fontWeight: 'bold' 
                              }}>
                                {language === 'ta' ? ex.designation_tamil : ex.designation_english}
                              </span>
                            </td>
                            <td style={{ color: '#64748b' }}>{ex.business_name || '-'}</td>
                            <td style={{ fontWeight: '500' }}>{ex.mobile_number || '-'}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '15px' }}>
                                <a href={`tel:${ex.mobile_number}`} style={{ color: '#0d2c6c', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 'bold' }}>
                                  <Phone size={12} /> Call
                                </a>
                                <a href={`https://wa.me/91${ex.whatsapp_number}`} target="_blank" rel="noreferrer" style={{ color: '#16a34a', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 'bold' }}>
                                  <MessageCircle size={12} /> WhatsApp
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* WhatsApp Broadcast Modal */}
      {showBroadcastModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }} className="no-print">
          <div className="glass-panel" style={{ width: '450px', padding: '24px', backgroundColor: '#fff', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #cbd5e1', paddingBottom: '10px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1rem' }}>
                📢 WhatsApp Broadcast to Executives
              </h4>
              <button style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }} onClick={() => setShowBroadcastModal(false)}>
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>
              This will send a WhatsApp message to all active executive board members assigned for the **{selectedTerm}** term.
            </p>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Broadcast Message</label>
              <textarea
                className="form-control"
                style={{ height: '120px', fontSize: '0.8rem' }}
                placeholder="Type your announcement details here..."
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', borderTop: '1px solid #cbd5e1', paddingTop: '12px' }}>
              <button className="btn btn-secondary" onClick={() => setShowBroadcastModal(false)}>Cancel</button>
              <button 
                className="btn btn-success" 
                style={{ backgroundColor: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                onClick={handleSendBroadcast}
                disabled={!broadcastMessage.trim()}
              >
                <Send size={14} />
                <span>Send WhatsApp Broadcast</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Designation Modal */}
      {showDesignationModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }} className="no-print">
          <div className="glass-panel" style={{ width: '450px', padding: '24px', backgroundColor: '#fff', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #cbd5e1', paddingBottom: '10px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1rem' }}>
                {designationForm.id 
                  ? (language === 'ta' ? '💼 பதவியை திருத்தவும்' : '💼 Edit Bearer/Committee Position') 
                  : (language === 'ta' ? '➕ புதிய பதவி சேர்க்க' : '➕ Add Bearer/Committee Position')}
              </h4>
              <button style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }} onClick={() => setShowDesignationModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveDesignation} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>
                  {language === 'ta' ? 'பதவி பெயர் (தமிழ்)' : 'Designation Name (Tamil)'} <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  style={{ fontSize: '0.82rem' }}
                  required
                  placeholder={language === 'ta' ? "எ.கா. தலைவர்" : "e.g. தலைவர்"}
                  value={designationForm.designation_tamil}
                  onChange={(e) => setDesignationForm({ ...designationForm, designation_tamil: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>
                  {language === 'ta' ? 'பதவி பெயர் (ஆங்கிலம்)' : 'Designation Name (English)'} <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  style={{ fontSize: '0.82rem' }}
                  required
                  placeholder={language === 'ta' ? "எ.கா. President" : "e.g. President"}
                  value={designationForm.designation_english}
                  onChange={(e) => setDesignationForm({ ...designationForm, designation_english: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>
                  {language === 'ta' ? 'நிலை' : 'Status'}
                </label>
                <select
                  className="form-control"
                  style={{ fontSize: '0.82rem', borderRadius: '8px' }}
                  value={designationForm.status}
                  onChange={(e) => setDesignationForm({ ...designationForm, status: e.target.value })}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', borderTop: '1px solid #cbd5e1', paddingTop: '12px', marginTop: '5px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowDesignationModal(false)}>
                  {language === 'ta' ? 'ரத்துசெய்' : 'Cancel'}
                </button>
                <button 
                  type="submit"
                  className="btn btn-success" 
                  style={{ backgroundColor: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <Check size={14} />
                  <span>{language === 'ta' ? 'சேமிக்கவும்' : 'Save Position'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AssociationExecutives;
