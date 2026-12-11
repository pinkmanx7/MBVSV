import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { formatMemberNo, getMemberSno } from '../utils/memberId';
import { 
  Search, 
  UserPlus, 
  Edit, 
  Trash2, 
  CreditCard, 
  X, 
  Camera, 
  Printer, 
  Download,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Calendar,
  User,
  Eye,
  Upload
} from 'lucide-react';

const Members = ({ token, currentUser }) => {
  const { t, language } = useLanguage();
  const [members, setMembers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [bloodFilter, setBloodFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  
  // Page mode: 'list' or 'idcard'
  const [viewMode, setViewMode] = useState('list');

  // Column Selection and Printing States
  const [selectedColumns, setSelectedColumns] = useState(['member_no', 'name', 'business_name', 'mobile', 'blood_group', 'membership_type', 'status']);
  const [showColumnSelector, setShowColumnSelector] = useState(false);
  const [printMode, setPrintMode] = useState(null); // 'list', 'card', or null
  const [activeCardMember, setActiveCardMember] = useState(null);
  
  // Interactive frontend sorting states
  const [sortField, setSortField] = useState('member_no');
  const [sortDirection, setSortDirection] = useState('asc');

  const requestSort = (field) => {
    let direction = 'asc';
    if (sortField === field && sortDirection === 'asc') {
      direction = 'desc';
    }
    setSortField(field);
    setSortDirection(direction);
  };

  const renderSortableHeader = (field, label) => {
    const isSorted = sortField === field;
    return (
      <th 
        onClick={() => requestSort(field)} 
        style={{ cursor: 'pointer', userSelect: 'none' }}
        className="sortable-header"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span>{label}</span>
          {isSorted ? (
            sortDirection === 'asc' ? ' ▲' : ' ▼'
          ) : (
            <span style={{ opacity: 0.35 }}> ↕</span>
          )}
        </div>
      </th>
    );
  };
  const [executives, setExecutives] = useState({ president: '', secretary: '', treasurer: '', treasurerSig: '' });
  const [allExecutives, setAllExecutives] = useState([]);

  // Form State
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [isOcrReviewMode, setIsOcrReviewMode] = useState(false);
  const [ocrScannedImageBase64, setOcrScannedImageBase64] = useState('');

  // Bulk Upload State
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [bulkUploadFile, setBulkUploadFile] = useState(null);
  const [bulkUploadLoading, setBulkUploadLoading] = useState(false);
  const [bulkUploadStatus, setBulkUploadStatus] = useState(null);

  const [formData, setFormData] = useState({
    member_no: '',
    initial: '',
    name_ta: '',
    name_en: '',
    photo_url: '',
    family_photo_url: '',
    aadhaar: '',
    blood_group: 'Yet to get',
    occupation: '',
    address: '',
    mobile: '',
    whatsapp: '',
    gender: 'Male',
    dob: '',
    dob_certificate: '',
    marriage_date: '',
    introducer: '',
    membership_type: 'LIFE TIME MEMBERSHIP',
    status: 'active',
    business_type: '',
    business_name: '',
    business_address: '',
    resident_address: '',
    marital_status: 'Single',
    father_name: '',
    mother_name: '',
    spouse_initial: '',
    spouse_name_ta: '',
    spouse_name_en: '',
    spouse_business: '',
    introducer_type: 'Already Member',
    introducer_details: ''
  });

  // PVC Workspace State
  const [selectedMember, setSelectedMember] = useState(null);
  const [cardLayout, setCardLayout] = useState('both'); // 'single' | 'both'
  const [cardSize, setCardSize] = useState('pvc'); // 'pvc' | 'custom'
  const [printQuality, setPrintQuality] = useState('high'); // 'high' | 'standard'
  const [printCopies, setPrintCopies] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(1); // multiplier

  const handleAuthError = (status) => {
    if (status === 401 || status === 403) {
      localStorage.removeItem('sangam_token');
      localStorage.removeItem('sangam_user');
      window.location.reload();
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!bulkUploadFile) return;

    setBulkUploadLoading(true);
    setBulkUploadStatus(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const fileData = event.target.result;
        const response = await fetch('/api/members/bulk-upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ fileData })
        });

        const data = await response.json();
        if (response.ok && data.success) {
          setBulkUploadStatus({ success: true, message: data.message });
          fetchMembers();
        } else {
          setBulkUploadStatus({ success: false, message: data.message || 'Bulk upload failed' });
        }
      } catch (err) {
        console.error('Upload request error:', err);
        setBulkUploadStatus({ success: false, message: 'Network error or invalid server response' });
      } finally {
        setBulkUploadLoading(false);
      }
    };

    reader.onerror = () => {
      setBulkUploadStatus({ success: false, message: 'Failed to read file' });
      setBulkUploadLoading(false);
    };

    reader.readAsDataURL(bulkUploadFile);
  };

  const fetchExecutives = async () => {
    try {
      const res = await fetch('/api/executives/assignments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAllExecutives(data);
        const pres = data.find(e => e.designation_english?.toLowerCase().includes('president') || e.designation_tamil?.includes('தலைவர்'));
        const sec = data.find(e => e.designation_english?.toLowerCase().includes('secretary') || e.designation_tamil?.includes('செயலாளர்'));
        const treas = data.find(e => e.designation_english?.toLowerCase().includes('treasurer') || e.designation_tamil?.includes('பொருளாளர்'));
        
        setExecutives({
          president: pres ? (pres.member_name_ta || pres.member_name_en) : '',
          secretary: sec ? (sec.member_name_ta || sec.member_name_en) : '',
          treasurer: treas ? (treas.member_name_ta || treas.member_name_en) : '',
          treasurerSig: treas?.signature_path ? `/uploads/${treas.signature_path}` : ''
        });
      }
    } catch (err) {
      console.error('Failed to fetch executives:', err);
    }
  };

  const handleExportExcel = () => {
    const headersMap = {
      member_no: language === 'ta' ? 'உறுப்பினர் எண்' : 'Member No',
      name: language === 'ta' ? 'பெயர்' : 'Name',
      business_name: language === 'ta' ? 'நிறுவனத்தின் பெயர்' : 'Business Name',
      mobile: language === 'ta' ? 'அலைபேசி' : 'Mobile',
      whatsapp: language === 'ta' ? 'வாட்ஸ்அப்' : 'WhatsApp',
      blood_group: language === 'ta' ? 'இரத்த பிரிவு' : 'Blood Group',
      occupation: language === 'ta' ? 'தொழில்' : 'Occupation',
      address: language === 'ta' ? 'முகவரி' : 'Address',
      dob: language === 'ta' ? 'பிறந்த தேதி' : 'Date of Birth',
      marriage_date: language === 'ta' ? 'திருமண தேதி' : 'Marriage Date',
      introducer: language === 'ta' ? 'அறிமுகப்படுத்துபவர்' : 'Introducer',
      membership_type: language === 'ta' ? 'உறுப்பினர் வகை' : 'Membership Type',
      status: language === 'ta' ? 'நிலை' : 'Status'
    };

    let html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
    html += '<head><meta charset="UTF-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Members</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head>';
    html += '<body><table border="1"><thead><tr style="background-color: #0d2c6c; color: white; font-weight: bold;">';
    html += `<th>${language === 'ta' ? 'வ.எண்' : 'S.No'}</th>`;
    selectedColumns.forEach(col => {
      html += `<th>${headersMap[col] || col}</th>`;
    });
    html += '</tr></thead><tbody>';
    
    sortedMembers.forEach((row, idx) => {
      html += '<tr>';
      html += `<td>${getMemberSno(row.member_no, idx)}</td>`;
      selectedColumns.forEach(col => {
        let val = '';
        if (col === 'name') {
          val = language === 'ta' ? (row.name_ta || row.name_en || '') : (row.name_en || row.name_ta || '');
        } else {
          val = row[col] || '';
        }
        if (col === 'membership_type') {
          val = row[col] === 'Life' ? (language === 'ta' ? 'ஆயுள் உறுப்பினர்' : 'Life') : (language === 'ta' ? 'ஆண்டு உறுப்பினர்' : 'Annual');
        } else if (col === 'status') {
          val = row[col] === 'active' ? (language === 'ta' ? 'செயலில்' : 'Active') : (language === 'ta' ? 'செயலிழந்தது' : 'Inactive');
        }
        html += `<td>${val}</td>`;
      });
      html += '</tr>';
    });
    html += '</tbody></table></body></html>';

    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Members_List_${new Date().toISOString().slice(0,10)}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintList = () => {
    setPrintMode('list');
    setTimeout(() => {
      window.print();
      setPrintMode(null);
    }, 300);
  };

  const handlePrintCard = (member) => {
    setActiveCardMember(member);
    setPrintMode('card');
    setTimeout(() => {
      window.print();
      setPrintMode(null);
      setActiveCardMember(null);
    }, 300);
  };

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (bloodFilter) params.append('bloodGroup', bloodFilter);
      if (typeFilter) params.append('membershipType', typeFilter);

      const response = await fetch(`/api/members?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMembers(data);
        if (data.length > 0 && !selectedMember) {
          setSelectedMember(data[0]);
        }
      } else {
        handleAuthError(response.status);
      }
    } catch (err) {
      console.error('Error fetching members:', err);
    } finally {
      setLoading(false);
    }
  };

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

  useEffect(() => {
    fetchMembers();
  }, [search, statusFilter, bloodFilter, typeFilter]);

  useEffect(() => {
    fetchSettings();
    fetchExecutives();
    const handleSettingsUpdate = () => {
      fetchSettings();
      fetchExecutives();
    };
    window.addEventListener('sangam_settings_updated', handleSettingsUpdate);
    return () => {
      window.removeEventListener('sangam_settings_updated', handleSettingsUpdate);
    };
  }, [token]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo_url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFamilyPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, family_photo_url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const renderBilingualDateInput = (label, field, labelWidth = '90px') => {
    const dbVal = formData[field] || '';
    let displayVal = '';
    if (dbVal.includes('-')) {
      const parts = dbVal.split('-');
      if (parts.length === 3) {
        displayVal = `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
    } else {
      displayVal = dbVal;
    }

    const handleTextChange = (e) => {
      let val = e.target.value;
      let cleaned = val.replace(/[^0-9/]/g, '');
      if (cleaned.length === 2 && !cleaned.includes('/')) {
        cleaned = cleaned + '/';
      } else if (cleaned.length === 5 && cleaned.split('/').length === 2) {
        cleaned = cleaned + '/';
      }
      if (cleaned.length > 10) {
        cleaned = cleaned.substring(0, 10);
      }
      let dbVal = cleaned;
      const parts = cleaned.split('/');
      if (parts.length === 3 && parts[0].length === 2 && parts[1].length === 2 && parts[2].length === 4) {
        dbVal = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      setFormData(prev => ({ ...prev, [field]: dbVal }));
    };

    const handleNativeDateChange = (e) => {
      const nativeVal = e.target.value;
      setFormData(prev => ({ ...prev, [field]: nativeVal }));
    };

    return (
      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: `${labelWidth} 1fr`, alignItems: 'center', gap: '10px', marginBottom: 0 }}>
        <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>{label}</label>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input 
            type="text" 
            className="form-control" 
            style={{ padding: '8px 45px 8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px', width: '100%', border: '1.5px solid #cbd5e1' }}
            value={displayVal}
            onChange={handleTextChange}
            placeholder="DD/MM/YYYY"
          />
          <div style={{ position: 'absolute', right: '12px', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', color: '#64748b' }}>
            <Calendar size={18} />
          </div>
          <input 
            type="date" 
            style={{ 
              position: 'absolute', 
              right: '8px', 
              top: '50%', 
              transform: 'translateY(-50%)',
              width: '32px', 
              height: '32px', 
              opacity: 0, 
              cursor: 'pointer',
              zIndex: 2
            }} 
            value={formData[field] && formData[field].includes('-') ? formData[field] : ''}
            onChange={handleNativeDateChange}
          />
        </div>
      </div>
    );
  };

  const cropScannedForm = (base64Image) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Image;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const width = img.width;
        const height = img.height;
        
        // Accurate coordinates for member photo (aligned with title bar at 21% height)
        const cropX = Math.round(width * 0.76);
        const cropY = Math.round(height * 0.21);
        const cropW = Math.round(width * 0.19);
        const cropH = Math.round(height * 0.175);
        
        // 4K Quality Upscale (up to max 1000x1200 to prevent browser thread freeze on convolution)
        const targetW = Math.min(1000, cropW * 4);
        const targetH = Math.min(1200, cropH * 4);
        
        canvas.width = targetW;
        canvas.height = targetH;
        
        // Apply GPU-accelerated Color Correction (contrast, brightness, saturation) and high quality image scaling
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.filter = 'contrast(1.16) brightness(1.04) saturate(1.15)';
        ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);
        
        // Apply 4K Sharpening Convolution Filter to enhance facial details
        try {
          const imgData = ctx.getImageData(0, 0, targetW, targetH);
          const data = imgData.data;
          const output = ctx.createImageData(targetW, targetH);
          const outData = output.data;
          
          // High-pass sharpening kernel
          const weights = [
             0, -0.6,  0,
            -0.6,  3.4, -0.6,
             0, -0.6,  0
          ];
          const side = 3;
          const halfSide = 1;
          
          for (let y = 0; y < targetH; y++) {
            for (let x = 0; x < targetW; x++) {
              const dstOff = (y * targetW + x) * 4;
              let r = 0, g = 0, b = 0;
              
              for (let cy = 0; cy < side; cy++) {
                for (let cx = 0; cx < side; cx++) {
                  const scy = Math.min(targetH - 1, Math.max(0, y + cy - halfSide));
                  const scx = Math.min(targetW - 1, Math.max(0, x + cx - halfSide));
                  const srcOff = (scy * targetW + scx) * 4;
                  const wt = weights[cy * side + cx];
                  
                  r += data[srcOff] * wt;
                  g += data[srcOff + 1] * wt;
                  b += data[srcOff + 2] * wt;
                }
              }
              
              outData[dstOff] = Math.min(255, Math.max(0, r));
              outData[dstOff + 1] = Math.min(255, Math.max(0, g));
              outData[dstOff + 2] = Math.min(255, Math.max(0, b));
              outData[dstOff + 3] = data[dstOff + 3]; // Alpha
            }
          }
          ctx.putImageData(output, 0, 0);
        } catch (e) {
          console.warn('Canvas image processing fallback:', e);
        }
        
        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      img.onerror = () => {
        resolve('');
      };
    });
  };

  const handleOcrFormUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setOcrLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Image = reader.result;
      setOcrScannedImageBase64(base64Image);

      try {
        const croppedPhoto = await cropScannedForm(base64Image);
        const response = await fetch('/api/members/ocr', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ image: base64Image, croppedPhoto })
        });

        if (response.ok) {
          const data = await response.json();
          setFormData(prev => ({
            ...prev,
            ...data.extractedFields,
            photo_url: data.croppedPhoto
          }));
          setIsOcrReviewMode(true);
        } else {
          alert('Failed to process OCR on scanned form.');
        }
      } catch (err) {
        console.error('OCR form upload error:', err);
        alert('Error connecting to OCR API.');
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const offlineTransliterateTamil = (text) => {
    if (!text) return '';
    let eng = text.toLowerCase();
    
    const mappings = [
      { en: 'sh', ta: 'ஷ்' },
      { en: 'th', ta: 'த' },
      { en: 'dh', ta: 'த' },
      { en: 'ch', ta: 'ச' },
      { en: 'ng', ta: 'ங' },
      { en: 'nj', ta: 'ஞ' },
      { en: 'zh', ta: 'ழ' },
      { en: 'kh', ta: 'க்' },
      { en: 'ph', ta: 'ப்' },
      { en: 'bh', ta: 'ப்' },
      { en: 'gh', ta: 'க்' },
      { en: 'aa', ta: 'ஆ' },
      { en: 'ee', ta: 'ஈ' },
      { en: 'oo', ta: 'ஊ' },
      { en: 'ai', ta: 'ஐ' },
      { en: 'au', ta: 'ஔ' },
      { en: 'ka', ta: 'க' }, { en: 'ki', ta: 'கி' }, { en: 'kee', ta: 'கீ' }, { en: 'ku', ta: 'கு' }, { en: 'koo', ta: 'கூ' }, { en: 'ke', ta: 'கெ' }, { en: 'ko', ta: 'கொ' },
      { en: 'ga', ta: 'க' }, { en: 'gi', ta: 'கி' }, { en: 'gee', ta: 'கீ' }, { en: 'gu', ta: 'கு' }, { en: 'goo', ta: 'கூ' }, { en: 'ge', ta: 'கெ' }, { en: 'go', ta: 'கொ' },
      { en: 'sa', ta: 'ச' }, { en: 'si', ta: 'சி' }, { en: 'see', ta: 'சீ' }, { en: 'su', ta: 'சு' }, { en: 'soo', ta: 'சூ' }, { en: 'se', ta: 'செ' }, { en: 'so', ta: 'சொ' },
      { en: 'ja', ta: 'ஜ' }, { en: 'ji', ta: 'ஜி' }, { en: 'jee', ta: 'ஜீ' }, { en: 'ju', ta: 'ஜு' }, { en: 'joo', ta: 'ஜூ' }, { en: 'je', ta: 'ஜெ' }, { en: 'jo', ta: 'ஜொ' },
      { en: 'ta', ta: 'த' }, { en: 'ti', ta: 'தி' }, { en: 'tee', ta: 'தீ' }, { en: 'tu', ta: 'து' }, { en: 'too', ta: 'தூ' }, { en: 'te', ta: 'தெ' }, { en: 'to', ta: 'தொ' },
      { en: 'da', ta: 'த' }, { en: 'di', ta: 'தி' }, { en: 'dee', ta: 'தீ' }, { en: 'du', ta: 'து' }, { en: 'doo', ta: 'தூ' }, { en: 'de', ta: 'தெ' }, { en: 'do', ta: 'தொ' },
      { en: 'tha', ta: 'த' }, { en: 'thi', ta: 'தி' }, { en: 'thee', ta: 'தீ' }, { en: 'thu', ta: 'து' }, { en: 'thoo', ta: 'தூ' }, { en: 'the', ta: 'தெ' }, { en: 'tho', ta: 'தொ' },
      { en: 'na', ta: 'ந' }, { en: 'ni', ta: 'நி' }, { en: 'nee', ta: 'நீ' }, { en: 'nu', ta: 'நு' }, { en: 'noo', ta: 'நூ' }, { en: 'ne', ta: 'நெ' }, { en: 'no', ta: 'நொ' },
      { en: 'pa', ta: 'ப' }, { en: 'pi', ta: 'பி' }, { en: 'pee', ta: 'பீ' }, { en: 'pu', ta: 'பு' }, { en: 'poo', ta: 'பூ' }, { en: 'pe', ta: 'பெ' }, { en: 'po', ta: 'பொ' },
      { en: 'ba', ta: 'ப' }, { en: 'bi', ta: 'பி' }, { en: 'bee', ta: 'பீ' }, { en: 'bu', ta: 'பு' }, { en: 'boo', ta: 'பூ' }, { en: 'be', ta: 'பெ' }, { en: 'bo', ta: 'பொ' },
      { en: 'ma', ta: 'ம' }, { en: 'mi', ta: 'மி' }, { en: 'mee', ta: 'மீ' }, { en: 'mu', ta: 'மு' }, { en: 'moo', ta: 'மூ' }, { en: 'me', ta: 'மெ' }, { en: 'mo', ta: 'மொ' },
      { en: 'ya', ta: 'ய' }, { en: 'yi', ta: 'யி' }, { en: 'yee', ta: 'யீ' }, { en: 'yu', ta: 'யு' }, { en: 'yoo', ta: 'யூ' }, { en: 'ye', ta: 'யெ' }, { en: 'yo', ta: 'யொ' },
      { en: 'ra', ta: 'ர' }, { en: 'ri', ta: 'ரி' }, { en: 'ree', ta: 'ரீ' }, { en: 'ru', ta: 'ரு' }, { en: 'roo', ta: 'ரூ' }, { en: 're', ta: 'ரெ' }, { en: 'ro', ta: 'ரொ' },
      { en: 'la', ta: 'ல' }, { en: 'li', ta: 'லி' }, { en: 'lee', ta: 'லீ' }, { en: 'lu', ta: 'லு' }, { en: 'loo', ta: 'லூ' }, { en: 'le', ta: 'லெ' }, { en: 'lo', ta: 'லொ' },
      { en: 'va', ta: 'வ' }, { en: 'vi', ta: 'வி' }, { en: 'vee', ta: 'வீ' }, { en: 'vu', ta: 'வு' }, { en: 'voo', ta: 'வூ' }, { en: 've', ta: 'வெ' }, { en: 'vo', ta: 'வொ' },
      { en: 'ha', ta: 'ஹ' }, { en: 'hi', ta: 'ஹி' }, { en: 'hee', ta: 'ஹீ' }, { en: 'hu', ta: 'ஹு' }, { en: 'hoo', ta: 'ஹூ' }, { en: 'he', ta: 'ஹெ' }, { en: 'ho', ta: 'ஹொ' },
      { en: 'a', ta: 'அ' }, { en: 'i', ta: 'இ' }, { en: 'u', ta: 'உ' }, { en: 'e', ta: 'எ' }, { en: 'o', ta: 'ஒ' },
      { en: 'k', ta: 'க்' }, { en: 'g', ta: 'க்' }, { en: 's', ta: 'ஸ்' }, { en: 'j', ta: 'ஜ்' },
      { en: 't', ta: 'ட்' }, { en: 'd', ta: 'ட்' }, { en: 'n', ta: 'ன்' }, { en: 'p', ta: 'ப்' },
      { en: 'b', ta: 'ப்' }, { en: 'm', ta: 'ம்' }, { en: 'y', ta: 'ய்' }, { en: 'r', ta: 'ர்' },
      { en: 'l', ta: 'ல்' }, { en: 'v', ta: 'வ்' }, { en: 'h', ta: 'ஹ்' }
    ];

    let result = '';
    let i = 0;
    while (i < eng.length) {
      let matched = false;
      for (const rule of mappings) {
        if (eng.substr(i, rule.en.length) === rule.en) {
          result += rule.ta;
          i += rule.en.length;
          matched = true;
          break;
        }
      }
      if (!matched) {
        result += text[i];
        i++;
      }
    }
    return result;
  };

  const transliterateName = async (text, targetField) => {
    if (!text) return;
    try {
      const url = `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=ta-t-i0-und&num=1`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (data[0] === 'SUCCESS') {
          const suggestions = data[1][0][1];
          if (suggestions && suggestions.length > 0) {
            setFormData(prev => ({
              ...prev,
              [targetField]: suggestions[0]
            }));
            return;
          }
        }
      }
      throw new Error('Unsuccessful API response');
    } catch (err) {
      console.warn('Transliteration failed, using offline fallback:', err);
      const fallbackText = offlineTransliterateTamil(text);
      setFormData(prev => ({
        ...prev,
        [targetField]: fallbackText
      }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const url = editingId 
        ? `/api/members/${editingId}`
        : '/api/members';
      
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
        fetchMembers();
      } else {
        const errData = await response.json();
        if (response.status === 401 || response.status === 403) {
          alert('Your login session has expired. Redirecting you to login...');
          handleAuthError(response.status);
        } else {
          alert(errData.message || 'Failed to save member details. Please check if Member ID is unique.');
        }
      }
    } catch (err) {
      console.error('Error saving member:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this member?')) {
      try {
        const response = await fetch(`/api/members/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          fetchMembers();
        } else {
          handleAuthError(response.status);
        }
      } catch (err) {
        console.error('Error deleting member:', err);
      }
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setIsOcrReviewMode(false);
    setOcrScannedImageBase64('');
    setFormData({
      member_no: '',
      initial: '',
      name_ta: '',
      name_en: '',
      photo_url: '',
      family_photo_url: '',
      aadhaar: '',
      blood_group: 'Yet to get',
      occupation: '',
      address: '',
      mobile: '',
      whatsapp: '',
      gender: 'Male',
      dob: '',
      dob_certificate: '',
      marriage_date: '',
      introducer: '',
      membership_type: 'LIFE TIME MEMBERSHIP',
      status: 'active',
      business_type: '',
      business_name: '',
      business_address: '',
      resident_address: '',
      marital_status: 'Single',
      father_name: '',
      mother_name: '',
      spouse_initial: '',
      spouse_name_ta: '',
      spouse_name_en: '',
      spouse_business: '',
      introducer_type: 'Already Member',
      introducer_details: ''
    });
    setShowFormModal(true);
  };

  const openEditForm = (member) => {
    setEditingId(member.id);
    setIsOcrReviewMode(false);
    setOcrScannedImageBase64('');
    setFormData({
      member_no: member.member_no || '',
      initial: member.initial || '',
      name_ta: member.name_ta || '',
      name_en: member.name_en || '',
      photo_url: member.photo_url || '',
      family_photo_url: member.family_photo_url || '',
      aadhaar: member.aadhaar || '',
      blood_group: member.blood_group || 'Yet to get',
      occupation: member.occupation || '',
      address: member.address || '',
      mobile: member.mobile || '',
      whatsapp: member.whatsapp || '',
      gender: member.gender || 'Male',
      dob: member.dob || '',
      dob_certificate: member.dob_certificate || '',
      marriage_date: member.marriage_date || '',
      introducer: member.introducer || '',
      membership_type: member.membership_type || 'LIFE TIME MEMBERSHIP',
      status: member.status || 'active',
      business_type: member.business_type || '',
      business_name: member.business_name || '',
      business_address: member.business_address || '',
      resident_address: member.resident_address || '',
      marital_status: member.marital_status || 'Single',
      father_name: member.father_name || '',
      mother_name: member.mother_name || '',
      spouse_initial: member.spouse_initial || '',
      spouse_name_ta: member.spouse_name_ta || '',
      spouse_name_en: member.spouse_name_en || '',
      spouse_business: member.spouse_business || '',
      introducer_type: member.introducer_type || 'Already Member',
      introducer_details: member.introducer_details || ''
    });
    setShowFormModal(true);
  };

  const openCardWorkspace = (member) => {
    setSelectedMember(member);
    setViewMode('idcard');
  };

  // Prev/Next member navigation in PVC workspace
  const handlePrevMember = () => {
    if (!selectedMember || members.length === 0) return;
    const idx = members.findIndex(m => m.id === selectedMember.id);
    if (idx > 0) {
      setSelectedMember(members[idx - 1]);
    }
  };

  const handleNextMember = () => {
    if (!selectedMember || members.length === 0) return;
    const idx = members.findIndex(m => m.id === selectedMember.id);
    if (idx < members.length - 1) {
      setSelectedMember(members[idx + 1]);
    }
  };

  // Barcode visualization rendering
  const renderBarcodeBars = () => {
    // Return a mocked barcode pattern
    const bars = [1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3];
    return (
      <div style={{ display: 'flex', height: '14px', alignItems: 'flex-end', width: '120px', backgroundColor: '#fff', justifyContent: 'center' }}>
        {bars.map((w, idx) => (
          <div 
            key={idx} 
            style={{ 
              width: `${w}px`, 
              height: '100%', 
              backgroundColor: idx % 2 === 0 ? '#000' : 'transparent',
              marginRight: '1px'
            }} 
          />
        ))}
      </div>
    );
  };

  // Compute sorted members array based on active sorting field and direction
  const sortedMembers = useMemo(() => {
    return [...members].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'name') {
        valA = language === 'ta' ? (a.name_ta || a.name_en || '') : (a.name_en || a.name_ta || '');
        valB = language === 'ta' ? (b.name_ta || b.name_en || '') : (b.name_en || b.name_ta || '');
      }

      if (valA === undefined || valA === null) valA = '';
      if (valB === undefined || valB === null) valB = '';

      if (sortField === 'member_no') {
        // Natural numeric sorting for Member No
        return sortDirection === 'asc'
          ? String(valA).localeCompare(String(valB), undefined, { numeric: true, sensitivity: 'base' })
          : String(valB).localeCompare(String(valA), undefined, { numeric: true, sensitivity: 'base' });
      }

      if (typeof valA === 'string') {
        return sortDirection === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        return sortDirection === 'asc'
          ? (valA > valB ? 1 : -1)
          : (valA < valB ? 1 : -1);
      }
    });
  }, [members, sortField, sortDirection, language]);

  if (viewMode === 'idcard') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Title and Back Button */}
        <div className="glass-panel" style={{ padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={() => setViewMode('list')}>
              <ArrowLeft size={16} />
              <span>Back to Directory</span>
            </button>
            <h3 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700 }}>Sangam Management System - Member ID Card</h3>
          </div>
        </div>

        {/* Two-Column ID Card Workspace */}
        <div style={{ display: 'grid', gridTemplateColumns: '3.2fr 1fr', gap: '20px' }}>
          
          {/* Left Area: Card Preview */}
          <div className="glass-panel" style={{ padding: '25px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
            <div style={{ borderBottom: '2px solid #0d2c6c', paddingBottom: '6px', width: '100%', textAlign: 'left', marginBottom: '10px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700 }}>ID CARD PREVIEW</h4>
            </div>

            {selectedMember ? (
              <div 
                style={{ 
                  display: 'flex', 
                  gap: '20px', 
                  flexWrap: 'wrap', 
                  justifyContent: 'center',
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: 'top center',
                  transition: 'transform 0.2s ease',
                  padding: '20px 0'
                }}
              >
                {/* 1. FRONT SIDE OF PVC CARD */}
                {(cardLayout === 'both' || cardLayout === 'front') && (
                  <div style={{
                    width: '325px',
                    height: '204px',
                    background: '#fff',
                    border: '1.5px solid #0d2c6c',
                    borderRadius: '8px',
                    boxShadow: '0 4px 15px rgba(13,44,108,0.15)',
                    padding: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    overflow: 'hidden',
                    fontFamily: 'sans-serif',
                    color: '#000',
                    textAlign: 'left'
                  }}>
                    {/* Header bar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', borderBottom: '1px solid #0d2c6c', paddingBottom: '4px', marginBottom: '6px' }}>
                      {/* Dynamic logo or Fallback emblem */}
                      {settings?.sangam_details?.logo_path ? (
                        <img 
                          src={settings.sangam_details.logo_path} 
                          alt="Logo" 
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '1.5px solid #d32f2f',
                            flexShrink: 0
                          }}
                        />
                      ) : (
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: '#0d2c6c',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.7rem',
                          color: '#fff',
                          flexShrink: 0
                        }}>⚖️</div>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.48rem', fontWeight: 800, color: '#b71c1c', lineHeight: 1.1 }}>
                          {language === 'ta' 
                            ? (settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம், விருதுநகர்') 
                            : (settings?.sangam_details?.name_en || 'MAIN BAZAAR VYABARIGAL SANGAM')}
                        </span>
                        <span style={{ fontSize: '0.34rem', color: '#666', fontWeight: 600 }}>
                          {settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'}
                        </span>
                      </div>
                    </div>

                    {/* Member Details */}
                    <div style={{ display: 'flex', gap: '8px', flexGrow: 1 }}>
                      {/* Left: Info */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '0.46rem', flexGrow: 1 }}>
                        
                        <div style={{
                          backgroundColor: '#0d2c6c',
                          color: '#fff',
                          padding: '1px 8px',
                          borderRadius: '2px',
                          fontSize: '0.45rem',
                          fontWeight: 700,
                          textAlign: 'center',
                          marginBottom: '3px',
                          width: 'fit-content'
                        }}>
                          உறுப்பினர் அடையாள அட்டை
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: '2px' }}>
                          <span style={{ fontWeight: 700, color: '#333' }}>உறுப்பினர் எண்</span>
                          <span style={{ fontWeight: 800, color: '#b71c1c' }}>: {selectedMember.member_no}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: '2px' }}>
                          <span style={{ fontWeight: 700, color: '#333' }}>உறுப்பினர் பெயர்</span>
                          <span>: {selectedMember.name_en}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: '2px' }}>
                          <span style={{ fontWeight: 700, color: '#333' }}>தந்தை பெயர்</span>
                          <span>: {selectedMember.introducer || 'V.P.N. பழனிவேல்'}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: '2px' }}>
                          <span style={{ fontWeight: 700, color: '#333' }}>மொபைல் எண்</span>
                          <span>: {selectedMember.mobile}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: '2px' }}>
                          <span style={{ fontWeight: 700, color: '#333' }}>WhatsApp எண்</span>
                          <span>: {selectedMember.whatsapp || selectedMember.mobile}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: '2px' }}>
                          <span style={{ fontWeight: 700, color: '#333' }}>பாலினம்</span>
                          <span>: {selectedMember.gender === 'Female' ? 'பெண்' : 'ஆண்'}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: '2px' }}>
                          <span style={{ fontWeight: 700, color: '#333' }}>இரத்த வகை</span>
                          <span style={{ fontWeight: 700, color: '#b71c1c' }}>: {selectedMember.blood_group || 'Yet to get'}</span>
                        </div>
                      </div>

                      {/* Right: Photo */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                        <div style={{
                          width: '62px',
                          height: '75px',
                          borderRadius: '4px',
                          border: '1px solid #bbb',
                          overflow: 'hidden',
                          backgroundColor: '#f9f9f9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {selectedMember.photo_url || settings?.sangam_details?.logo_path ? (
                            <img src={selectedMember.photo_url || settings.sangam_details.logo_path} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <User size={30} style={{ color: '#ccc' }} />
                          )}
                        </div>
                        
                        {/* Signature simulated text */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '2px' }}>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.36rem', color: '#1a237e', transform: 'rotate(-4deg)', fontWeight: 700 }}>
                            அரசி
                          </span>
                          <span style={{ fontSize: '0.34rem', borderTop: '0.5px solid #000', width: '50px', textAlign: 'center', marginTop: '1px' }}>
                            அதிகாரி
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer barcode and QR */}
                    <div style={{ 
                      borderTop: '1px solid #0d2c6c', 
                      paddingTop: '3px', 
                      marginTop: '4px', 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center' 
                    }}>
                      <span style={{ fontSize: '0.45rem', fontWeight: 800, color: '#0d2c6c' }}>ஒற்றுமையே பலம் !</span>
                      
                      {/* Barcode Mock */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        {renderBarcodeBars()}
                        <span style={{ fontSize: '0.36rem', fontFamily: 'monospace', color: '#555', marginTop: '1px' }}>{selectedMember.member_no}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. BACK SIDE OF PVC CARD */}
                {(cardLayout === 'both' || cardLayout === 'back') && (
                  <div style={{
                    width: '325px',
                    height: '204px',
                    background: '#fff',
                    border: '1.5px solid #0d2c6c',
                    borderRadius: '8px',
                    boxShadow: '0 4px 15px rgba(13,44,108,0.15)',
                    padding: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    fontFamily: 'sans-serif',
                    color: '#000',
                    textAlign: 'left'
                  }}>
                    {/* Rules section */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <div style={{ borderBottom: '1px solid #0d2c6c', paddingBottom: '2px', marginBottom: '3px' }}>
                        <span style={{ fontSize: '0.55rem', fontWeight: 800, color: '#0d2c6c' }}>விதிமுறைகள் (Rules)</span>
                      </div>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.45rem', display: 'flex', flexDirection: 'column', gap: '2px', color: '#333' }}>
                        <li>• இந்த அட்டை சங்கத்தின் சொத்து ஆகும்.</li>
                        <li>• இந்த அட்டை மாற்று நபராக பயன்படுத்தக் கூடாது.</li>
                        <li>• உறுப்பினர் சங்க விதிமுறைகளை கடைபிடிக்க வேண்டும்.</li>
                        <li>• இந்த அட்டையை இழந்தால் உடனடியாக சங்கத்திற்கு தெரியப்படுத்தவும்.</li>
                      </ul>
                    </div>

                    {/* Address block panel */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{
                        backgroundColor: '#0d2c6c',
                        color: 'white',
                        padding: '2px 8px',
                        fontSize: '0.52rem',
                        fontWeight: 700,
                        textAlign: 'center'
                      }}>
                        முகவரி (Address)
                      </div>
                      <div style={{
                        border: '1px solid #0d2c6c',
                        borderTop: 'none',
                        padding: '4px',
                        fontSize: '0.48rem',
                        textAlign: 'center',
                        color: '#333',
                        lineHeight: 1.2
                      }}>
                        {selectedMember.address || settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'}
                      </div>
                    </div>

                    {/* Footer Contact details */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.45rem', color: '#000', borderTop: '0.5px solid #ccc', paddingTop: '2px' }}>
                      <span>📞 {settings?.sangam_details?.phone || '04562 - 123456'}</span>
                      <span>✉️ {settings?.sangam_details?.email || 'mainbazaar.sangam@gmail.com'}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>No member selected.</div>
            )}
          </div>

          {/* Right Area: Print Preferences sidebar */}
          <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'left' }}>
            <div style={{ borderBottom: '2px solid #0d2c6c', paddingBottom: '6px', marginBottom: '5px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.85rem' }}>Select Member</h4>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <select 
                className="form-control"
                style={{ padding: '6px', fontSize: '0.82rem' }}
                value={selectedMember ? selectedMember.id : ''}
                onChange={(e) => {
                  const match = members.find(m => m.id === parseInt(e.target.value));
                  if (match) setSelectedMember(match);
                }}
              >
                {members.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.member_no} - {m.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ borderBottom: '2px solid #0d2c6c', paddingBottom: '6px', marginBottom: '5px', marginTop: '5px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.85rem' }}>Card Layout</h4>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input type="radio" name="layout" checked={cardLayout === 'single'} onChange={() => setCardLayout('single')} />
                Single Side
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input type="radio" name="layout" checked={cardLayout === 'both'} onChange={() => setCardLayout('both')} />
                Both Side
              </label>
            </div>

            <div style={{ borderBottom: '2px solid #0d2c6c', paddingBottom: '6px', marginBottom: '5px', marginTop: '5px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.85rem' }}>Card Size</h4>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input type="radio" name="size" checked={cardSize === 'pvc'} onChange={() => setCardSize('pvc')} />
                PVC Card (CR80)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input type="radio" name="size" checked={cardSize === 'custom'} onChange={() => setCardSize('custom')} />
                Custom Size
              </label>
            </div>

            <div style={{ borderBottom: '2px solid #0d2c6c', paddingBottom: '6px', marginBottom: '5px', marginTop: '5px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.85rem' }}>Print Options</h4>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Print Quality :</label>
              <select className="form-control" style={{ padding: '5px', fontSize: '0.78rem' }} value={printQuality} onChange={(e) => setPrintQuality(e.target.value)}>
                <option value="high">High (300 DPI)</option>
                <option value="standard">Standard (150 DPI)</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Copies :</label>
              <input 
                type="number" 
                className="form-control" 
                style={{ padding: '5px', fontSize: '0.78rem' }}
                value={printCopies}
                onChange={(e) => setPrintCopies(parseInt(e.target.value) || 1)}
              />
            </div>

            {/* Print Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
              <button className="btn btn-primary" style={{ width: '100%', padding: '10px' }} onClick={() => window.print()}>
                <Eye size={14} /> Print Preview
              </button>
              <button className="btn btn-success" style={{ width: '100%', padding: '10px', backgroundColor: '#2e7d32' }} onClick={() => window.print()}>
                <Printer size={14} /> Print
              </button>
              <button className="btn" style={{ width: '100%', padding: '10px', backgroundColor: '#e65100', color: 'white' }} onClick={() => window.print()}>
                <Download size={14} /> Save as PDF
              </button>
            </div>

          </div>

        </div>

        {/* Bottom Navigation and Zoom Controls Bar */}
        <div className="glass-panel" style={{ padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff' }}>
          
          {/* Member Prev/Next paging */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={handlePrevMember}>
              <ChevronLeft size={16} />
              <span>Previous Member</span>
            </button>
            <button className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={handleNextMember}>
              <span>Next Member</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Zoom controls */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => setZoomLevel(Math.max(0.6, zoomLevel - 0.1))}>
              <ZoomOut size={16} />
            </button>
            <button className="btn btn-secondary" style={{ padding: '6px' }} onClick={() => setZoomLevel(Math.min(1.5, zoomLevel + 0.1))}>
              <ZoomIn size={16} />
            </button>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => setZoomLevel(1)}>
              1:1 Actual Size
            </button>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.78rem' }} onClick={() => setZoomLevel(1.1)}>
              Fit Width
            </button>
          </div>

        </div>

      </div>
    );
  }

  // --- STANDARD DIRECTORY VIEW ---
  return (
    <>
      <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Search and Filter Section */}
      <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center', justifyContent: 'space-between' }}>
          
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexGrow: 1, maxWidth: '400px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '38px', marginBottom: 0 }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <select
              className="form-control"
              style={{ width: '130px', marginBottom: 0 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">{t('activeStatus')}</option>
              <option value="active">{t('active')}</option>
              <option value="inactive">{t('inactive')}</option>
            </select>

            <select
              className="form-control"
              style={{ width: '130px', marginBottom: 0 }}
              value={bloodFilter}
              onChange={(e) => setBloodFilter(e.target.value)}
            >
              <option value="">{t('bloodGroup')}</option>
              {['Yet to get', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: '150px', marginBottom: 0 }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">{t('membershipType')}</option>
              <option value="Life">{t('lifeFee')}</option>
              <option value="Annual">{t('annualFee')}</option>
            </select>

            <button className="btn btn-secondary" onClick={() => setShowBulkUploadModal(true)} style={{ backgroundColor: '#10b981', color: 'white', display: 'inline-flex', alignItems: 'center', gap: '6px', border: 'none' }}>
              <Upload size={18} />
              <span>Bulk Upload</span>
            </button>

            <button className="btn btn-primary" onClick={openAddForm}>
              <UserPlus size={18} />
              <span>{t('addMember')}</span>
            </button>

            <div style={{ position: 'relative' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowColumnSelector(!showColumnSelector)} 
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <span>📋 {language === 'ta' ? 'பத்திகள்' : 'Columns'}</span>
              </button>
              {showColumnSelector && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  backgroundColor: '#fff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  padding: '12px',
                  zIndex: 100,
                  width: '240px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: '4px',
                  textAlign: 'left'
                }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.8rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{language === 'ta' ? 'பத்திகளைத் தேர்ந்தெடுக்கவும்' : 'Select Columns'}</span>
                    <button style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '1rem', color: '#64748b' }} onClick={() => setShowColumnSelector(false)}>×</button>
                  </div>
                  <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px', padding: '4px 0' }}>
                    {[
                      { id: 'member_no', en: 'Member No', ta: 'உறுப்பினர் எண்' },
                      { id: 'name', en: 'Name', ta: 'பெயர்' },
                      { id: 'business_name', en: 'Business Name', ta: 'நிறுவனத்தின் பெயர்' },
                      { id: 'mobile', en: 'Mobile', ta: 'அலைபேசி' },
                      { id: 'whatsapp', en: 'WhatsApp', ta: 'வாட்ஸ்அப்' },
                      { id: 'blood_group', en: 'Blood Group', ta: 'இரத்த பிரிவு' },
                      { id: 'occupation', en: 'Occupation', ta: 'தொழில்' },
                      { id: 'address', en: 'Address', ta: 'முகவரி' },
                      { id: 'dob', en: 'Date of Birth', ta: 'பிறந்த தேதி' },
                      { id: 'marriage_date', en: 'Marriage Date', ta: 'திருமண தேதி' },
                      { id: 'introducer', en: 'Introducer', ta: 'அறிமுகப்படுத்துபவர்' },
                      { id: 'membership_type', en: 'Membership Type', ta: 'உறுப்பினர் வகை' },
                      { id: 'status', en: 'Status', ta: 'நிலை' }
                    ].map(col => {
                      const checked = selectedColumns.includes(col.id);
                      return (
                        <label key={col.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.78rem', margin: 0, fontWeight: 'normal', color: '#1e293b' }}>
                          <input 
                            type="checkbox" 
                            checked={checked}
                            onChange={() => {
                              if (checked) {
                                setSelectedColumns(selectedColumns.filter(c => c !== col.id));
                              } else {
                                setSelectedColumns([...selectedColumns, col.id]);
                              }
                            }}
                          />
                          <span>{language === 'ta' ? col.ta : col.en}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button 
              className="btn btn-secondary" 
              onClick={handleExportExcel} 
              style={{ backgroundColor: '#2e7d32', color: 'white', display: 'inline-flex', alignItems: 'center', gap: '6px', border: 'none' }}
            >
              <Download size={18} />
              <span>{language === 'ta' ? 'எக்செல்' : 'Export Excel'}</span>
            </button>

            <button 
              className="btn btn-secondary" 
              onClick={handlePrintList} 
              style={{ backgroundColor: '#0d2c6c', color: 'white', display: 'inline-flex', alignItems: 'center', gap: '6px', border: 'none' }}
            >
              <Printer size={18} />
              <span>{language === 'ta' ? 'பிரிண்ட்' : 'Print PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff' }}>
        <div className="custom-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>{t('sno')}</th>
                {selectedColumns.includes('member_no') && renderSortableHeader('member_no', language === 'ta' ? 'உறுப்பினர் எண்' : 'Member No')}
                {selectedColumns.includes('name') && renderSortableHeader('name', language === 'ta' ? 'பெயர்' : 'Name')}
                {selectedColumns.includes('business_name') && renderSortableHeader('business_name', language === 'ta' ? 'நிறுவனத்தின் பெயர்' : 'Business Name')}
                {selectedColumns.includes('mobile') && renderSortableHeader('mobile', language === 'ta' ? 'அலைபேசி' : 'Mobile')}
                {selectedColumns.includes('whatsapp') && <th>{language === 'ta' ? 'வாட்ஸ்அப்' : 'WhatsApp'}</th>}
                {selectedColumns.includes('blood_group') && renderSortableHeader('blood_group', language === 'ta' ? 'இரத்த பிரிவு' : 'Blood Group')}
                {selectedColumns.includes('occupation') && <th>{language === 'ta' ? 'தொழில்' : 'Occupation'}</th>}
                {selectedColumns.includes('address') && <th>{language === 'ta' ? 'முகவரி' : 'Address'}</th>}
                {selectedColumns.includes('dob') && <th>{language === 'ta' ? 'பிறந்த தேதி' : 'Date of Birth'}</th>}
                {selectedColumns.includes('marriage_date') && <th>{language === 'ta' ? 'திருமண தேதி' : 'Marriage Date'}</th>}
                {selectedColumns.includes('introducer') && <th>{language === 'ta' ? 'அறிமுகப்படுத்துபவர்' : 'Introducer'}</th>}
                {selectedColumns.includes('membership_type') && renderSortableHeader('membership_type', language === 'ta' ? 'உறுப்பினர் வகை' : 'Membership Type')}
                {selectedColumns.includes('status') && renderSortableHeader('status', language === 'ta' ? 'நிலை' : 'Status')}
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={selectedColumns.length + 2} style={{ textAlign: 'center', padding: '30px' }}>Loading member logs...</td>
                </tr>
              ) : sortedMembers.length === 0 ? (
                <tr>
                  <td colSpan={selectedColumns.length + 2} style={{ textAlign: 'center', padding: '30px' }}>No members registered yet.</td>
                </tr>
              ) : (
                sortedMembers.map((member, idx) => (
                  <tr key={member.id}>
                    <td>{getMemberSno(member.member_no, idx)}</td>
                    {selectedColumns.includes('member_no') && <td>{formatMemberNo(member.member_no, idx + 1)}</td>}
                    {selectedColumns.includes('name') && (
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <img 
                            src={member.photo_url || settings?.sangam_details?.logo_path || 'https://via.placeholder.com/65x80?text=Photo'} 
                            alt={language === 'ta' ? (member.name_ta || member.name_en) : (member.name_en || member.name_ta)}
                            style={{ width: '30px', height: '36px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border)' }}
                          />
                          <span style={{ fontWeight: 600 }}>
                            {language === 'ta' ? (member.name_ta || member.name_en) : (member.name_en || member.name_ta)}
                          </span>
                        </div>
                      </td>
                    )}
                    {selectedColumns.includes('business_name') && <td>{member.business_name || '-'}</td>}
                    {selectedColumns.includes('mobile') && <td>{member.mobile}</td>}
                    {selectedColumns.includes('whatsapp') && <td>{member.whatsapp || '-'}</td>}
                    {selectedColumns.includes('blood_group') && <td><strong style={{ color: '#d32f2f' }}>{member.blood_group || 'N/A'}</strong></td>}
                    {selectedColumns.includes('occupation') && <td>{member.occupation || '-'}</td>}
                    {selectedColumns.includes('address') && <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.address || '-'}</td>}
                    {selectedColumns.includes('dob') && <td>{member.dob ? member.dob.split('-').reverse().join('/') : '-'}</td>}
                    {selectedColumns.includes('marriage_date') && <td>{member.marriage_date ? member.marriage_date.split('-').reverse().join('/') : '-'}</td>}
                    {selectedColumns.includes('introducer') && <td>{member.introducer || '-'}</td>}
                    {selectedColumns.includes('membership_type') && (
                      <td>
                        <span className={`badge ${member.membership_type === 'Life' ? 'badge-success' : 'badge-warning'}`}>
                          {member.membership_type === 'Life' ? t('lifeFee') : t('annualFee')}
                        </span>
                      </td>
                    )}
                    {selectedColumns.includes('status') && (
                      <td>
                        <span className={`badge ${member.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                          {member.status === 'active' ? t('active') : t('inactive')}
                        </span>
                      </td>
                    )}
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {/* A4 Detail Card Action */}
                        <button 
                          onClick={() => handlePrintCard(member)}
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#e2e8f0', border: '1px solid #cbd5e1' }}
                          title="Print Membership Card / A4 அட்டை"
                        >
                          <Printer size={14} />
                          <span>{language === 'ta' ? 'அட்டை' : 'Card'}</span>
                        </button>

                        {/* ID Card Action (opens PVC Workspace) */}
                        <button 
                          onClick={() => openCardWorkspace(member)}
                          className="btn btn-secondary" 
                          style={{ padding: '6px 10px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                          title="Generate PVC ID Card"
                        >
                          <CreditCard size={14} />
                          <span>ID Card</span>
                        </button>
                        
                        <button 
                          onClick={() => openEditForm(member)}
                          className="btn btn-secondary" 
                          style={{ padding: '6px' }}
                          title="Edit Details"
                        >
                          <Edit size={14} style={{ color: 'var(--primary)' }} />
                        </button>

                        <button 
                          onClick={() => handleDelete(member.id)}
                          className="btn btn-secondary" 
                          style={{ padding: '6px' }}
                          title="Delete Member"
                        >
                          <Trash2 size={14} style={{ color: 'var(--danger)' }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Form Modal */}
      {showFormModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: isOcrReviewMode ? '1600px' : '1420px', width: '96%', maxHeight: '95vh', overflowY: 'auto', borderRadius: '20px', boxShadow: 'var(--shadow-lg)' }}>
            <div className="panel-header" style={{ padding: '20px 32px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <h3 style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--primary)', margin: 0 }}>
                  {editingId ? t('editMember') : t('addMember')}
                </h3>
                {!editingId && !ocrLoading && (
                  <label className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '8px', cursor: 'pointer', margin: 0, fontWeight: '600', backgroundColor: '#0d2c6c', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    📄 Upload Old Member Form
                    <input type="file" accept="image/*" onChange={handleOcrFormUpload} style={{ display: 'none' }} />
                  </label>
                )}
              </div>
              <button onClick={() => setShowFormModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={24} />
              </button>
            </div>

            {ocrLoading && (
              <div style={{ padding: '60px 40px', textAlign: 'center', color: '#0d2c6c', fontWeight: 'bold', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
                <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid #f3f3f3', borderTop: '4px solid #0d2c6c', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                <span>⏳ Scanned Form OCR Mode: Running handwriting OCR scanner, extracting form fields, and cropping member photo... Please wait...</span>
              </div>
            )}

            {!ocrLoading && (
              <form onSubmit={handleSave} className="panel-body" style={{ textAlign: 'left', padding: '24px 32px' }}>
                
                {isOcrReviewMode && (
                  <div style={{
                    backgroundColor: '#fef3c7',
                    borderLeft: '4px solid #d97706',
                    color: '#92400e',
                    padding: '12px 20px',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '15px',
                    borderRadius: '8px'
                  }}>
                    <span>⚠️ OCR Form Preview: Please review the extracted fields on the right side against the scanned form on the left, edit any errors, and click "Save Details" below to save.</span>
                    <button type="button" className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem', marginBottom: 0, border: '1px solid #d97706', color: '#d97706', backgroundColor: '#fff' }} onClick={() => setIsOcrReviewMode(false)}>Exit OCR Mode</button>
                  </div>
                )}

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: isOcrReviewMode ? '1.2fr 2fr' : '1fr',
                  gap: '24px',
                  alignItems: 'start'
                }}>
                  
                  {/* Left Column: Original Scanned Image Preview */}
                  {isOcrReviewMode && (
                    <div style={{
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      overflowY: 'auto',
                      backgroundColor: '#f8fafc',
                      padding: '15px',
                      maxHeight: 'calc(95vh - 220px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'sticky',
                      top: '0'
                    }}>
                      <img 
                        src={ocrScannedImageBase64} 
                        alt="Scanned Membership Form" 
                        style={{
                          maxWidth: '100%',
                          boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                          borderRadius: '8px'
                        }} 
                      />
                    </div>
                  )}

                  {/* Right Column (or Main view): Form Fields Scroll Container */}
                  <div style={{
                    maxHeight: isOcrReviewMode ? 'calc(95vh - 220px)' : 'none',
                    overflowY: isOcrReviewMode ? 'auto' : 'visible',
                    paddingRight: isOcrReviewMode ? '10px' : '0'
                  }}>
                    
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: isOcrReviewMode ? '1.2fr 1fr 1fr' : '1.05fr 1.3fr 1.3fr 1.3fr', 
                      gap: isOcrReviewMode ? '16px' : '28px' 
                    }}>
                      
                      {/* Column 1: Profile & ID (Basic Details) */}
                <div style={{ borderRight: '1px solid #e2e8f0', paddingRight: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  
                  {/* Photo Uploader with Member ID & Type stacked side-by-side */}
                  <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '16px', alignItems: 'center' }}>
                    {/* Photo Container */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '95px',
                        height: '115px',
                        border: '2px dashed var(--border)',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        position: 'relative',
                        backgroundColor: '#f8fafc',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                      }}>
                        {formData.photo_url ? (
                          <img src={formData.photo_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <Camera size={32} style={{ color: 'var(--text-muted)' }} />
                        )}
                      </div>
                      <label className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px', cursor: 'pointer', margin: 0, width: '100%', textAlign: 'center', fontWeight: '600' }}>
                        Upload
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                      </label>
                    </div>

                    {/* Member ID and Type stack */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: 0 }}>
                        <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Member ID</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                          value={formData.member_no} 
                          placeholder="Auto-generated"
                          onChange={(e) => setFormData({...formData, member_no: e.target.value})}
                        />
                      </div>
                      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: 0 }}>
                        <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Type</label>
                        <select 
                          className="form-control" 
                          style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                          value={formData.membership_type} 
                          onChange={(e) => setFormData({...formData, membership_type: e.target.value})}
                        >
                          {settings?.membership_types && settings.membership_types.length > 0 ? (
                            settings.membership_types
                              .filter(m => m.status === 'Active')
                              .map(m => (
                                <option key={m.id} value={m.type}>{m.type}</option>
                              ))
                          ) : (
                            <>
                              <option value="Annual Member">Annual Member</option>
                              <option value="Life Member">Life Member</option>
                            </>
                          )}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Family Photo Uploader */}
                  <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '16px', alignItems: 'center', marginTop: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '95px',
                        height: '115px',
                        border: '2px dashed var(--border)',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        position: 'relative',
                        backgroundColor: '#f8fafc',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                      }}>
                        {formData.family_photo_url ? (
                          <img src={formData.family_photo_url} alt="Family" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <Camera size={32} style={{ color: 'var(--text-muted)' }} />
                        )}
                      </div>
                      <label className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px', cursor: 'pointer', margin: 0, width: '100%', textAlign: 'center', fontWeight: '600' }}>
                        Family Photo
                        <input type="file" accept="image/*" onChange={handleFamilyPhotoUpload} style={{ display: 'none' }} />
                      </label>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 'bold', textAlign: 'left' }}>
                      Couple/Family Photo<br />
                      (Optional - used for Wedding Anniversary Cards)
                    </div>
                  </div>

                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '95px 1fr', alignItems: 'center', gap: '12px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Blood Group</label>
                    <select 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.blood_group} 
                      onChange={(e) => setFormData({...formData, blood_group: e.target.value})}
                    >
                      {['Yet to get', 'O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '95px 1fr', alignItems: 'center', gap: '12px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Status</label>
                    <select 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.status} 
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

                  {/* Aadhaar Number Input */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '95px 1fr', alignItems: 'center', gap: '12px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Aadhaar No</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.aadhaar || ''} 
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 12);
                        setFormData({...formData, aadhaar: val});
                      }}
                      placeholder="12 digit number"
                    />
                  </div>
                </div>

                {/* Column 2: Personal Details */}
                <div style={{ borderRight: '1px solid #e2e8f0', paddingRight: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  
                  {/* English Name & Initial */}
                  <div style={{ display: 'grid', gridTemplateColumns: '90px 60px 1fr', alignItems: 'center', gap: '10px' }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Name (EN) *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.initial}
                      onChange={(e) => setFormData({...formData, initial: e.target.value.toUpperCase().replace(/[^A-Z.]/g, '')})} 
                      placeholder="Init"
                    />
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.name_en} 
                      placeholder="Full Name (English)"
                      onChange={(e) => setFormData({...formData, name_en: e.target.value})}
                      onBlur={(e) => transliterateName(e.target.value, 'name_ta')}
                      required
                    />
                  </div>

                  {/* Tamil Name (Auto Transliterates) */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '90px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>பெயர் (Tamil) *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.name_ta} 
                      onChange={(e) => setFormData({...formData, name_ta: e.target.value})}
                      required
                    />
                  </div>

                  {/* Mobile */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '90px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Mobile *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.mobile} 
                      onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                      required
                    />
                  </div>

                  {/* WhatsApp */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '90px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>WhatsApp</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.whatsapp} 
                      onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                    />
                  </div>

                  {/* Gender */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '90px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Gender *</label>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.95rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 500 }}>
                        <input 
                          type="radio" 
                          name="gender" 
                          value="Male"
                          checked={formData.gender === 'Male'} 
                          onChange={() => setFormData({...formData, gender: 'Male'})} 
                        />
                        Male
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 500 }}>
                        <input 
                          type="radio" 
                          name="gender" 
                          value="Female"
                          checked={formData.gender === 'Female'} 
                          onChange={() => setFormData({...formData, gender: 'Female'})} 
                        />
                        Female
                      </label>
                    </div>
                  </div>

                  {/* DOB */}
                  {/* DOB */}
                  {renderBilingualDateInput('DOB', 'dob')}

                  {/* DOB Cert */}
                  {renderBilingualDateInput('DOB Cert', 'dob_certificate')}
                </div>

                {/* Column 3: Family Info */}
                <div style={{ borderRight: '1px solid #e2e8f0', paddingRight: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  
                  {/* Marital Status Toggles */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Marital Status</label>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.95rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 500 }}>
                        <input 
                          type="radio" 
                          name="marital_status" 
                          checked={formData.marital_status === 'Single'} 
                          onChange={() => setFormData({...formData, marital_status: 'Single'})} 
                        />
                        Single
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 500 }}>
                        <input 
                          type="radio" 
                          name="marital_status" 
                          checked={formData.marital_status === 'Married'} 
                          onChange={() => setFormData({...formData, marital_status: 'Married'})} 
                        />
                        Married
                      </label>
                    </div>
                  </div>

                  {/* Conditional Fields based on Marital Status */}
                  {formData.marital_status === 'Single' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                        <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Father's Name</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                          value={formData.father_name} 
                          onChange={(e) => setFormData({...formData, father_name: e.target.value})}
                        />
                      </div>
                      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                        <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Mother's Name</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                          value={formData.mother_name} 
                          onChange={(e) => setFormData({...formData, mother_name: e.target.value})}
                        />
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                      {/* Spouse English Initial & Name */}
                      <div style={{ display: 'grid', gridTemplateColumns: '100px 60px 1fr', alignItems: 'center', gap: '10px' }}>
                        <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Initial (EN)</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                          value={formData.spouse_initial}
                          onChange={(e) => setFormData({...formData, spouse_initial: e.target.value.toUpperCase().replace(/[^A-Z.]/g, '')})}
                          placeholder="Init"
                        />
                        <input 
                          type="text" 
                          className="form-control" 
                          style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                          value={formData.spouse_name_en}
                          placeholder="Spouse Name (English)"
                          onChange={(e) => setFormData({...formData, spouse_name_en: e.target.value})}
                          onBlur={(e) => transliterateName(e.target.value, 'spouse_name_ta')}
                        />
                      </div>

                      {/* Spouse Tamil Name (Auto transliterates) */}
                      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                        <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>துணைவர் பெயர்</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                          value={formData.spouse_name_ta}
                          onChange={(e) => setFormData({...formData, spouse_name_ta: e.target.value})}
                        />
                      </div>

                      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                        <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Spouse Biz</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                          value={formData.spouse_business}
                          onChange={(e) => setFormData({...formData, spouse_business: e.target.value})}
                          placeholder="Business details"
                        />
                      </div>

                      {renderBilingualDateInput('Marriage Date', 'marriage_date', '100px')}
                    </div>
                  )}
                </div>

                {/* Column 4: Business & Introducer Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  
                  {/* Biz Type */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Biz Type</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.business_type} 
                      onChange={(e) => setFormData({...formData, business_type: e.target.value})}
                      placeholder="e.g. Retailer"
                    />
                  </div>

                  {/* Biz Name */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Biz Name</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', height: '42px' }}
                      value={formData.business_name} 
                      onChange={(e) => setFormData({...formData, business_name: e.target.value})}
                      placeholder="e.g. Selvam Stores"
                    />
                  </div>

                  {/* Business Address */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'flex-start', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginTop: '8px', marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Business Addr</label>
                    <textarea 
                      className="form-control" 
                      rows="2"
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', lineHeight: '1.5', resize: 'none', height: '64px' }}
                      value={formData.business_address} 
                      onChange={(e) => setFormData({...formData, business_address: e.target.value})}
                      placeholder="Enter business address..."
                    />
                  </div>

                  {/* Resident Address */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'flex-start', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginTop: '8px', marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Resident Addr</label>
                    <textarea 
                      className="form-control" 
                      rows="2"
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', lineHeight: '1.5', resize: 'none', height: '64px' }}
                      value={formData.resident_address} 
                      onChange={(e) => setFormData({...formData, resident_address: e.target.value})}
                      placeholder="Enter residential address..."
                    />
                  </div>

                  {/* Introducer */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'center', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Introducer</label>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.95rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 500 }}>
                        <input 
                          type="radio" 
                          name="introducer_type" 
                          checked={formData.introducer_type === 'Already Member'} 
                          onChange={() => setFormData({...formData, introducer_type: 'Already Member'})} 
                        />
                        Member
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 500 }}>
                        <input 
                          type="radio" 
                          name="introducer_type" 
                          checked={formData.introducer_type === 'Non Member'} 
                          onChange={() => setFormData({...formData, introducer_type: 'Non Member'})} 
                        />
                        Non Member
                      </label>
                    </div>
                  </div>

                  {/* Introducer Details */}
                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '100px 1fr', alignItems: 'flex-start', gap: '10px', marginBottom: 0 }}>
                    <label className="form-label" style={{ marginTop: '8px', marginBottom: 0, fontSize: '0.9rem', fontWeight: '600', color: 'var(--text)' }}>Introducer Det</label>
                    <textarea 
                      className="form-control" 
                      rows="2"
                      style={{ padding: '8px 14px', fontSize: '0.95rem', borderRadius: '10px', lineHeight: '1.5', resize: 'none', height: '64px' }}
                      value={formData.introducer_details} 
                      onChange={(e) => setFormData({...formData, introducer_details: e.target.value})}
                      placeholder="Enter introducer details..."
                    />
                  </div>
                </div>

                    </div> {/* ends column fields grid */}
                  </div> {/* ends right form fields scroll container */}
                </div> {/* ends split grid */}

                {/* Bottom buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', borderTop: '1px solid #e2e8f0', marginTop: '20px', paddingTop: '16px' }}>
                  <button type="button" className="btn btn-secondary" style={{ padding: '10px 24px', fontSize: '0.95rem', borderRadius: '10px', fontWeight: '600' }} onClick={() => setShowFormModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px', fontSize: '0.95rem', borderRadius: '10px', fontWeight: '600' }}>{t('saveDetails')}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkUploadModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-panel" style={{ width: '600px', backgroundColor: 'white', padding: '24px', borderRadius: '16px', position: 'relative', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <button 
              onClick={() => {
                setShowBulkUploadModal(false);
                setBulkUploadFile(null);
                setBulkUploadStatus(null);
              }} 
              style={{ position: 'absolute', top: '20px', right: '20px', border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }}
            >
              <X size={20} />
            </button>

            <h3 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.2rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Upload size={22} style={{ color: '#10b981' }} />
              {language === 'ta' ? 'உறுப்பினர்கள் மொத்த பதிவேற்றம்' : 'Bulk Member Import (Excel)'}
            </h3>

            {/* Instruction Box */}
            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '16px' }}>
              <strong style={{ fontSize: '0.85rem', color: '#1e3a8a', display: 'block', marginBottom: '8px' }}>
                💡 Excel Sheet Format Instructions:
              </strong>
              <div style={{ fontSize: '0.78rem', color: '#1e40af', lineHeight: '1.5' }}>
                Please ensure your Excel/CSV file has the following column headers (order does not matter, headers are case-insensitive):
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px', fontWeight: 'bold' }}>
                  {['NO', 'NAME', 'COMPANY', 'CELL NO', 'WHATSAPP NO', 'ORIGINAL DOB', 'CERTIFICATE DOB', 'WEDDING DATE', 'BLOOD', 'AADHAR NO', 'ADDRESS'].map(col => (
                    <span key={col} style={{ backgroundColor: '#dbeafe', border: '1px solid #93c5fd', borderRadius: '4px', padding: '2px 6px', fontSize: '0.7rem' }}>{col}</span>
                  ))}
                </div>
                <div style={{ marginTop: '10px', fontSize: '0.74rem', color: '#475569' }}>
                  * Dates can be in YYYY-MM-DD or DD/MM/YYYY formats.<br />
                  * At least <strong>NAME</strong> and <strong>CELL NO</strong> are required to import a record.
                </div>
              </div>
            </div>

            {/* Upload Form */}
            <form onSubmit={handleBulkUpload} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#475569' }}>Select Excel or CSV File</label>
                <input 
                  type="file" 
                  accept=".xlsx, .xls, .csv" 
                  onChange={(e) => {
                    setBulkUploadFile(e.target.files[0]);
                    setBulkUploadStatus(null);
                  }}
                  className="form-control" 
                  style={{ padding: '8px 12px', fontSize: '0.9rem', borderRadius: '8px', height: 'auto', marginBottom: 0 }}
                  required
                />
              </div>

              {/* Status Display */}
              {bulkUploadLoading && (
                <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px' }}>
                  <div className="spinner" style={{ width: '18px', height: '18px', border: '2.5px solid #e2e8f0', borderTop: '2.5px solid #10b981', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                  Processing upload and importing members. Please wait...
                </div>
              )}

              {bulkUploadStatus && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: '10px', 
                  padding: '12px 16px', 
                  borderRadius: '8px', 
                  backgroundColor: bulkUploadStatus.success ? '#ecfdf5' : '#fef2f2',
                  border: `1px solid ${bulkUploadStatus.success ? '#10b981' : '#f87171'}`,
                  color: bulkUploadStatus.success ? '#065f46' : '#991b1b',
                  fontSize: '0.85rem'
                }}>
                  {bulkUploadStatus.success ? <CheckCircle size={18} style={{ color: '#10b981', flexShrink: 0, marginTop: '2px' }} /> : <AlertCircle size={18} style={{ color: '#ef4444', flexShrink: 0, marginTop: '2px' }} />}
                  <div>
                    <strong>{bulkUploadStatus.success ? 'Success!' : 'Error:'}</strong> {bulkUploadStatus.message}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '16px', marginTop: '10px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ borderRadius: '8px', padding: '8px 20px', fontSize: '0.9rem' }}
                  onClick={() => {
                    setShowBulkUploadModal(false);
                    setBulkUploadFile(null);
                    setBulkUploadStatus(null);
                  }}
                  disabled={bulkUploadLoading}
                >
                  Close
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ backgroundColor: '#10b981', borderColor: '#10b981', borderRadius: '8px', padding: '8px 24px', fontSize: '0.9rem', color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}
                  disabled={bulkUploadLoading || !bulkUploadFile}
                >
                  {bulkUploadLoading ? 'Uploading...' : 'Start Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>

      {/* Hidden Print Container for print-only stylesheet styling */}
      {printMode && (
        <div className="print-only-container" style={{ display: 'block', padding: '20px', backgroundColor: '#fff', color: '#000', fontFamily: 'Nirmala UI, Arial, sans-serif' }}>
          {printMode === 'list' && (
            <div>
              {/* Sangam Letterhead Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', borderBottom: '2px solid #000', paddingBottom: '12px', marginBottom: '20px' }}>
                {settings?.sangam_details?.logo_path ? (
                  <img src={settings.sangam_details.logo_path} alt="Logo" style={{ width: '70px', height: '70px', borderRadius: '50%', border: '1px solid #000' }} />
                ) : (
                  <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>⚖️</div>
                )}
                <div style={{ textAlign: 'center', lineHeight: '1.3' }}>
                  <h2 style={{ margin: '0 0 4px 0', fontSize: '1.4rem', fontWeight: 'bold' }}>
                    {settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்'}
                  </h2>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1rem', fontWeight: 'bold', color: '#333' }}>
                    {settings?.sangam_details?.name_en || 'MAIN BAZAAR VYABARIGAL SANGAM'}
                  </h3>
                  <div style={{ fontSize: '0.75rem', color: '#555' }}>
                    {settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'} | {language === 'ta' ? 'அலைபேசி' : 'Mob'}: {settings?.sangam_details?.mobile || '9876543210'}
                  </div>
                </div>
              </div>

              {/* Title */}
              <h3 style={{ textAlign: 'center', textDecoration: 'underline', marginBottom: '15px', fontSize: '1.1rem', fontWeight: 'bold' }}>
                {language === 'ta' ? 'உறுப்பினர்கள் பட்டியல்' : 'Members Directory List'}
              </h3>

              {/* Table */}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', border: '1px solid #000' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f2f2f2' }}>
                    <th style={{ border: '1px solid #000', padding: '6px', textAlign: 'center' }}>{language === 'ta' ? 'வ.எண்' : 'S.No'}</th>
                    {selectedColumns.includes('member_no') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'உறுப்பினர் எண்' : 'Member No'}</th>}
                    {selectedColumns.includes('name') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'பெயர்' : 'Name'}</th>}
                    {selectedColumns.includes('business_name') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'நிறுவனத்தின் பெயர்' : 'Business Name'}</th>}
                    {selectedColumns.includes('mobile') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'அலைபேசி' : 'Mobile'}</th>}
                    {selectedColumns.includes('whatsapp') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'வாட்ஸ்அப்' : 'WhatsApp'}</th>}
                    {selectedColumns.includes('blood_group') && <th style={{ border: '1px solid #000', padding: '6px', textAlign: 'center' }}>{language === 'ta' ? 'இரத்த பிரிவு' : 'Blood'}</th>}
                    {selectedColumns.includes('occupation') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'தொழில்' : 'Occupation'}</th>}
                    {selectedColumns.includes('address') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'முகவரி' : 'Address'}</th>}
                    {selectedColumns.includes('dob') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'பிறந்த தேதி' : 'DOB'}</th>}
                    {selectedColumns.includes('marriage_date') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'திருமண தேதி' : 'Marriage'}</th>}
                    {selectedColumns.includes('introducer') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'அறிமுகப்படுத்தியவர்' : 'Introducer'}</th>}
                    {selectedColumns.includes('membership_type') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'உறுப்பினர் வகை' : 'Type'}</th>}
                    {selectedColumns.includes('status') && <th style={{ border: '1px solid #000', padding: '6px' }}>{language === 'ta' ? 'நிலை' : 'Status'}</th>}
                  </tr>
                </thead>
                <tbody>
                  {sortedMembers.map((member, idx) => (
                    <tr key={member.id}>
                      <td style={{ border: '1px solid #000', padding: '5px', textAlign: 'center' }}>{getMemberSno(member.member_no, idx)}</td>
                      {selectedColumns.includes('member_no') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.member_no}</td>}
                      {selectedColumns.includes('name') && <td style={{ border: '1px solid #000', padding: '5px', fontWeight: 'bold' }}>{language === 'ta' ? (member.name_ta || member.name_en) : (member.name_en || member.name_ta)}</td>}
                      {selectedColumns.includes('business_name') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.business_name || '-'}</td>}
                      {selectedColumns.includes('mobile') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.mobile}</td>}
                      {selectedColumns.includes('whatsapp') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.whatsapp || '-'}</td>}
                      {selectedColumns.includes('blood_group') && <td style={{ border: '1px solid #000', padding: '5px', textAlign: 'center', color: '#d32f2f', fontWeight: 'bold' }}>{member.blood_group || '-'}</td>}
                      {selectedColumns.includes('occupation') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.occupation || '-'}</td>}
                      {selectedColumns.includes('address') && <td style={{ border: '1px solid #000', padding: '5px', fontSize: '0.75rem' }}>{member.address || '-'}</td>}
                      {selectedColumns.includes('dob') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.dob ? member.dob.split('-').reverse().join('/') : '-'}</td>}
                      {selectedColumns.includes('marriage_date') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.marriage_date ? member.marriage_date.split('-').reverse().join('/') : '-'}</td>}
                      {selectedColumns.includes('introducer') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.introducer || '-'}</td>}
                      {selectedColumns.includes('membership_type') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.membership_type === 'Life' ? (language === 'ta' ? 'ஆயுள்' : 'Life') : (language === 'ta' ? 'ஆண்டு' : 'Annual')}</td>}
                      {selectedColumns.includes('status') && <td style={{ border: '1px solid #000', padding: '5px' }}>{member.status === 'active' ? (language === 'ta' ? 'செயலில்' : 'Active') : (language === 'ta' ? 'செயலற்றது' : 'Inactive')}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {printMode === 'card' && activeCardMember && (
            <div style={{ minHeight: '297mm', width: '210mm', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box', padding: '10px' }}>
              <div>
                {/* 1. Sangam Letterhead Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', paddingBottom: '10px' }}>
                  {settings?.sangam_details?.logo_path ? (
                    <img src={settings.sangam_details.logo_path} alt="Logo" style={{ width: '75px', height: '75px', borderRadius: '50%', border: '1px solid #000' }} />
                  ) : (
                    <div style={{ width: '75px', height: '75px', borderRadius: '50%', backgroundColor: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>⚖️</div>
                  )}
                  <div style={{ textAlign: 'center', lineHeight: '1.3' }}>
                    <h2 style={{ margin: '0 0 2px 0', fontSize: '1.45rem', fontWeight: 'bold' }}>
                      {settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்'}
                    </h2>
                    <h3 style={{ margin: '0 0 2px 0', fontSize: '1.05rem', fontWeight: 'bold', color: '#333' }}>
                      {settings?.sangam_details?.name_en || 'MAIN BAZAAR VYABARIGAL SANGAM'}
                    </h3>
                    <div style={{ fontSize: '0.78rem', color: '#555' }}>
                      {settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#555', marginTop: '2px' }}>
                      {language === 'ta' ? 'தொலைபேசி' : 'Phone'}: {settings?.sangam_details?.phone || '04562-123456'} / {language === 'ta' ? 'அலைபேசி' : 'Mob'}: {settings?.sangam_details?.mobile || '9876543210'}
                    </div>
                  </div>
                </div>

                {/* Solid Line directly below header */}
                <hr style={{ border: 'none', borderTop: '2px solid #000', margin: '4px 0 10px 0' }} />

                {/* 2. Executives Panel (6 postings) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', textAlign: 'center', fontSize: '0.62rem', padding: '4px 0', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px' }}>
                  {allExecutives.slice(0, 6).map((exec, idx) => (
                    <div key={exec.id || idx} style={{ borderRight: idx < Math.min(allExecutives.length, 6) - 1 ? '1px solid #cbd5e1' : 'none', padding: '4px 2px' }}>
                      <strong style={{ display: 'block', fontSize: '0.68rem', color: '#0f172a', textTransform: 'uppercase', marginBottom: '2px' }}>
                        {language === 'ta' ? exec.designation_tamil : exec.designation_english}
                      </strong>
                      <span style={{ display: 'block', fontWeight: 'bold', color: '#334155' }}>
                        {exec.member_name_ta || exec.member_name_en}
                      </span>
                      <span style={{ display: 'block', color: '#64748b' }}>
                        {exec.mobile_number || exec.whatsapp_number || '-'}
                      </span>
                    </div>
                  ))}
                  {allExecutives.length === 0 && (
                    <div style={{ gridColumn: 'span 6', padding: '8px', fontStyle: 'italic', color: '#64748b' }}>
                      {language === 'ta' ? 'நிர்வாகிகள் பட்டியல் லோடு செய்யப்படவில்லை' : 'No executives assigned'}
                    </div>
                  )}
                </div>

                {/* Solid Line directly below Executives Panel */}
                <hr style={{ border: 'none', borderTop: '2px solid #000', margin: '10px 0' }} />

                {/* Card Subtitle */}
                <div style={{ textAlign: 'center', marginBottom: '15px' }}>
                  <span style={{ fontSize: '1.05rem', fontWeight: 'bold', textDecoration: 'underline', textTransform: 'uppercase' }}>
                    {language === 'ta' ? 'உறுப்பினர் விவரத் தாள்' : 'Membership Detail Card'}
                  </span>
                </div>

                {/* 3. Member Details Grid */}
                <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start', marginTop: '10px' }}>
                  
                  {/* Left Side: Columns List */}
                  <div style={{ flex: 1 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                      <tbody>
                        {[
                          { label: language === 'ta' ? 'உறுப்பினர் எண்' : 'Member No', val: activeCardMember.member_no, bold: true },
                          { label: language === 'ta' ? 'பெயர் (தமிழ்)' : 'Name (Tamil)', val: activeCardMember.name_ta, bold: true },
                          { label: language === 'ta' ? 'பெயர் (ஆங்கிலம்)' : 'Name (English)', val: activeCardMember.name_en },
                          { label: language === 'ta' ? 'தந்தை பெயர்' : 'Father\'s Name', val: activeCardMember.father_name || '-' },
                          { label: language === 'ta' ? 'துணைவர் பெயர்' : 'Spouse Name', val: activeCardMember.spouse_name_ta || activeCardMember.spouse_name || '-' },
                          { label: language === 'ta' ? 'பிறந்த தேதி' : 'Date of Birth', val: activeCardMember.dob ? activeCardMember.dob.split('-').reverse().join('/') : '-' },
                          { label: language === 'ta' ? 'திருமண தேதி' : 'Marriage Date', val: activeCardMember.marriage_date ? activeCardMember.marriage_date.split('-').reverse().join('/') : '-' },
                          { label: language === 'ta' ? 'இரத்த பிரிவு' : 'Blood Group', val: activeCardMember.blood_group || '-', color: '#d32f2f', bold: true },
                          { label: language === 'ta' ? 'அலைபேசி எண்' : 'Mobile Number', val: activeCardMember.mobile, bold: true },
                          { label: language === 'ta' ? 'வாட்ஸ்அப் எண்' : 'WhatsApp Number', val: activeCardMember.whatsapp || '-' },
                          { label: language === 'ta' ? 'தொழில்' : 'Occupation', val: activeCardMember.occupation || '-' },
                          { label: language === 'ta' ? 'உறுப்பினர் வகை' : 'Membership Type', val: activeCardMember.membership_type === 'Life' ? (language === 'ta' ? 'ஆயுள் உறுப்பினர்' : 'Life Member') : (language === 'ta' ? 'ஆண்டு உறுப்பினர்' : 'Annual Member'), bold: true },
                          { label: language === 'ta' ? 'அறிமுகப்படுத்துபவர்' : 'Introducer', val: activeCardMember.introducer || '-' },
                          { label: language === 'ta' ? 'ஆதார் எண்' : 'Aadhaar Number', val: activeCardMember.aadhaar || '-' }
                        ].map((row, index) => (
                          <tr key={index} style={{ borderBottom: '1px solid #cbd5e1' }}>
                            <td style={{ padding: '6px 4px', fontWeight: 'bold', width: '180px', color: '#334155' }}>{row.label}</td>
                            <td style={{ padding: '6px 4px', width: '20px' }}>:</td>
                            <td style={{ padding: '6px 4px', fontWeight: row.bold ? 'bold' : 'normal', color: row.color || '#000' }}>{row.val}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Right Side: Photo Box */}
                  <div style={{ width: '180px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '150px', height: '185px', border: '1.5px solid #000', borderRadius: '4px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
                      {activeCardMember.photo_url ? (
                        <img src={activeCardMember.photo_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center', padding: '10px' }}>{language === 'ta' ? 'புகைப்படம் இல்லை' : 'No Photo'}</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 'bold', color: '#475569', textTransform: 'uppercase', border: '1px dashed #64748b', padding: '2px 8px', borderRadius: '2px' }}>
                      {language === 'ta' ? 'உறுப்பினர் படம்' : 'Member Photo'}
                    </div>
                  </div>

                </div>

                {/* Additional Addresses (Resident and Business) */}
                <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div style={{ border: '1.5px solid #000', borderRadius: '4px', padding: '10px', backgroundColor: '#f8fafc' }}>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '0.8rem', fontWeight: 'bold', color: '#0f172a', borderBottom: '1px solid #000', paddingBottom: '2px' }}>
                      {language === 'ta' ? 'வீட்டு முகவரி' : 'Residential Address'}
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.78rem', lineHeight: '1.4', whiteSpace: 'pre-line' }}>
                      {activeCardMember.resident_address || activeCardMember.address || '-'}
                    </p>
                  </div>
                  <div style={{ border: '1.5px solid #000', borderRadius: '4px', padding: '10px', backgroundColor: '#f8fafc' }}>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '0.8rem', fontWeight: 'bold', color: '#0f172a', borderBottom: '1px solid #000', paddingBottom: '2px' }}>
                      {language === 'ta' ? 'நிறுவன முகவரி' : 'Business Address'}
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.78rem', lineHeight: '1.4' }}>
                      <strong>{activeCardMember.business_name || '-'}</strong>
                      {activeCardMember.business_type && <span> ({activeCardMember.business_type})</span>}
                      <br />
                      <span style={{ whiteSpace: 'pre-line' }}>{activeCardMember.business_address || '-'}</span>
                    </p>
                  </div>
                </div>

              </div>

              {/* Bottom solid line directly below Member Details */}
              <div>
                <hr style={{ border: 'none', borderTop: '2px solid #000', margin: '15px 0' }} />

                {/* 4. Bottom Signature Blocks (Member, President, Secretary) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '0 30px', marginBottom: '20px' }}>
                  
                  {/* Member Signature */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '180px' }}>
                    <div style={{ height: '35px' }}></div>
                    <div style={{ width: '150px', borderTop: '1.5px solid #000', marginTop: '5px' }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '4px', textAlign: 'center' }}>
                      {language === 'ta' ? 'உறுப்பினர் கையொப்பம்' : 'Member Signature'}
                    </span>
                  </div>

                  {/* President Signature */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '180px' }}>
                    <div style={{ height: '35px' }}></div>
                    <div style={{ width: '150px', borderTop: '1.5px solid #000', marginTop: '5px' }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '4px', textAlign: 'center' }}>
                      {language === 'ta' ? 'தலைவர் கையொப்பம்' : 'President Signature'}
                    </span>
                    {executives.president && <span style={{ fontSize: '0.7rem', color: '#475569', marginTop: '2px' }}>({executives.president})</span>}
                  </div>

                  {/* Secretary Signature */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '180px' }}>
                    <div style={{ height: '35px' }}></div>
                    <div style={{ width: '150px', borderTop: '1.5px solid #000', marginTop: '5px' }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', marginTop: '4px', textAlign: 'center' }}>
                      {language === 'ta' ? 'செயலாளர் கையொப்பம்' : 'Secretary Signature'}
                    </span>
                    {executives.secretary && <span style={{ fontSize: '0.7rem', color: '#475569', marginTop: '2px' }}>({executives.secretary})</span>}
                  </div>

                </div>
              </div>

            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Members;
