import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { downloadExcel } from '../utils/exportExcel';
import { formatMemberNo, getMemberSno } from '../utils/memberId';
import { 
  FileText, 
  Download, 
  Printer, 
  Filter, 
  Search, 
  ArrowLeft,
  Calendar,
  Gift, 
  Heart, 
  Phone, 
  MessageCircle, 
  FileSpreadsheet,
  Send,
  Eye,
  CheckCircle,
  Clock,
  ExternalLink,
  BookOpen
} from 'lucide-react';

const Reports = ({ token, reportId, setGlobalCurrentPage }) => {
  const { t, language } = useLanguage();
  const [viewMode, setViewMode] = useState('catalog'); // 'catalog' | 'detail'
  const [selectedReportId, setSelectedReportId] = useState(null);

  // Settings State
  const [settings, setSettings] = useState(null);

  // Database states
  const [members, setMembers] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters for Catalog
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState('All');
  
  // Filters for Detailed View
  const [financialYear, setFinancialYear] = useState('2024-2025');
  const [localFinancialYear, setLocalFinancialYear] = useState('2024-2025');
  const [fromDate, setFromDate] = useState('2024-04-01');
  const [localFromDate, setLocalFromDate] = useState('2024-04-01');
  const [toDate, setToDate] = useState('2025-03-31');
  const [localToDate, setLocalToDate] = useState('2025-03-31');
  const [occasionType, setOccasionType] = useState('All');
  const [localOccasionType, setLocalOccasionType] = useState('All');
  const [detailSearch, setDetailSearch] = useState('');
  const [localSearch, setLocalSearch] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;

  // Sync state with global sidebar selections
  useEffect(() => {
    if (reportId !== undefined && reportId !== null) {
      setSelectedReportId(reportId);
      setViewMode('detail');
      setCurrentPage(1);
      setFinancialYear('2024-2025');
      setLocalFinancialYear('2024-2025');
      setFromDate('2024-04-01');
      setLocalFromDate('2024-04-01');
      setToDate('2025-03-31');
      setLocalToDate('2025-03-31');
      setOccasionType('All');
      setLocalOccasionType('All');
      setDetailSearch('');
      setLocalSearch('');
    } else {
      setViewMode('catalog');
    }
  }, [reportId]);

  // Column Customization Definitions
  const reportColumnsDef = {
    members: [
      { key: 'sno', labelTa: 'வ.எண்', labelEn: 'S.No', alwaysVisible: true },
      { key: 'member_no', labelTa: 'உறுப்பினர் எண்', labelEn: 'Member ID' },
      { key: 'name', labelTa: 'உறுப்பினர் பெயர்', labelEn: 'Member Name' },
      { key: 'spouse_name', labelTa: 'துணைவர் பெயர்', labelEn: 'Spouse Name' },
      { key: 'company_name', labelTa: 'நிறுவனத்தின் பெயர்', labelEn: 'Company Name' },
      { key: 'mobile', labelTa: 'கைபேசி எண்', labelEn: 'Mobile No.' },
      { key: 'membership_type', labelTa: 'உறுப்பினர் வகை', labelEn: 'Membership Type' },
      { key: 'status', labelTa: 'நிலை', labelEn: 'Status' },
      { key: 'action', labelTa: 'செயல்', labelEn: 'Action' }
    ],
    fees: [
      { key: 'sno', labelTa: 'வ.எண்', labelEn: 'S.No', alwaysVisible: true },
      { key: 'receipt_no', labelTa: 'ரசீது எண்', labelEn: 'Receipt No' },
      { key: 'member_no', labelTa: 'உறுப்பினர் எண்', labelEn: 'Member ID' },
      { key: 'name', labelTa: 'உறுப்பினர் பெயர்', labelEn: 'Member Name' },
      { key: 'fee_type', labelTa: 'கட்டண வகை', labelEn: 'Fee Type' },
      { key: 'amount', labelTa: 'தொகை', labelEn: 'Amount' },
      { key: 'paid_date', labelTa: 'செலுத்தப்பட்ட தேதி', labelEn: 'Paid Date' },
      { key: 'financial_year', labelTa: 'நிதியாண்டு', labelEn: 'Financial Year' }
    ],
    arrears: [
      { key: 'sno', labelTa: 'வ.எண்', labelEn: 'S.No', alwaysVisible: true },
      { key: 'member_no', labelTa: 'உறுப்பினர் எண்', labelEn: 'Member ID' },
      { key: 'name', labelTa: 'உறுப்பினர் பெயர்', labelEn: 'Member Name' },
      { key: 'mobile', labelTa: 'கைபேசி எண்', labelEn: 'Mobile No.' },
      { key: 'membership_type', labelTa: 'உறுப்பினர் வகை', labelEn: 'Membership Type' },
      { key: 'status', labelTa: 'வசூல் நிலை', labelEn: 'Arrears Status' },
      { key: 'action', labelTa: 'செயல்', labelEn: 'Action' }
    ],
    blood: [
      { key: 'sno', labelTa: 'வ.எண்', labelEn: 'S.No', alwaysVisible: true },
      { key: 'member_no', labelTa: 'உறுப்பினர் எண்', labelEn: 'Member ID' },
      { key: 'name', labelTa: 'உறுப்பினர் பெயர்', labelEn: 'Member Name' },
      { key: 'blood_group', labelTa: 'இரத்தப் பிரிவு', labelEn: 'Blood Group' },
      { key: 'mobile', labelTa: 'கைபேசி எண்', labelEn: 'Mobile No.' },
      { key: 'status', labelTa: 'நிலை', labelEn: 'Status' },
      { key: 'action', labelTa: 'செயல்', labelEn: 'Action' }
    ],
    occasions: [
      { key: 'sno', labelTa: 'வ.எண்', labelEn: 'S.No', alwaysVisible: true },
      { key: 'occasion', labelTa: 'நிகழ்ச்சி', labelEn: 'Occasion' },
      { key: 'member_no', labelTa: 'உறுப்பினர் எண்', labelEn: 'Member ID' },
      { key: 'name', labelTa: 'உறுப்பினர் பெயர்', labelEn: 'Member Name' },
      { key: 'company_name', labelTa: 'நிறுவனத்தின் பெயர்', labelEn: 'Company Name' },
      { key: 'date', labelTa: 'தேதி', labelEn: 'Date' },
      { key: 'mobile', labelTa: 'கைபேசி எண்', labelEn: 'Mobile No.' },
      { key: 'action', labelTa: 'செயல்', labelEn: 'Action' }
    ]
  };

  const [visibleColumns, setVisibleColumns] = useState({
    members: ['sno', 'member_no', 'name', 'spouse_name', 'company_name', 'mobile', 'membership_type', 'status', 'action'],
    fees: ['sno', 'receipt_no', 'member_no', 'name', 'fee_type', 'amount', 'paid_date', 'financial_year'],
    arrears: ['sno', 'member_no', 'name', 'mobile', 'membership_type', 'status', 'action'],
    blood: ['sno', 'member_no', 'name', 'blood_group', 'mobile', 'status', 'action'],
    occasions: ['sno', 'occasion', 'member_no', 'name', 'company_name', 'date', 'mobile', 'action']
  });

  const [columnWidths, setColumnWidths] = useState({});
  const [showColumnSelector, setShowColumnSelector] = useState(false);

  const getActiveReportKey = () => {
    if ([1, 2, 3, 4].includes(selectedReportId)) return 'members';
    if (selectedReportId === 5) return 'fees';
    if (selectedReportId === 6) return 'arrears';
    if (selectedReportId === 10) return 'blood';
    return 'occasions';
  };

  const toggleColumnVisibility = (colKey) => {
    const reportKey = getActiveReportKey();
    setVisibleColumns(prev => {
      const currentList = prev[reportKey];
      const newList = currentList.includes(colKey)
        ? currentList.filter(k => k !== colKey)
        : [...currentList, colKey];
      return {
        ...prev,
        [reportKey]: newList
      };
    });
  };

  const handleMouseDown = (e, columnKey) => {
    e.preventDefault();
    const startX = e.pageX;
    const startWidth = e.target.parentElement.getBoundingClientRect().width;

    const handleMouseMove = (moveEvent) => {
      const newWidth = Math.max(startWidth + (moveEvent.pageX - startX), 40);
      setColumnWidths(prev => ({
        ...prev,
        [columnKey]: newWidth
      }));
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const chunkArray = (arr, size) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  };

  const categories = [
    { id: 1, title: '1. உறுப்பினர் அறிக்கைகள்', desc: 'Member Reports', color: '#e3f2fd', textColor: '#1565c0' },
    { id: 2, title: '2. உறுப்பினர் வகை அறிக்கைகள்', desc: 'Membership Type Reports', color: '#e8f5e9', textColor: '#2e7d32' },
    { id: 3, title: '3. கட்டண அறிக்கைகள்', desc: 'Fee Reports', color: '#fff3e0', textColor: '#e65100' },
    { id: 4, title: '4. நிகழ்ச்சி அறிக்கைகள் (Occasion Reports)', desc: 'Combined Reports', color: '#fce4ec', textColor: '#c2185b' },
    { id: 5, title: '5. இரத்த வகை அறிக்கைகள்', desc: 'Blood Group Reports', color: '#efebe9', textColor: '#4e342e' },
    { id: 6, title: '6. நிகழ்ச்சிப் பதிவேடு', desc: 'Event Reports', color: '#f3e5f5', textColor: '#6a1b9a' },
    { id: 7, title: '7. நினைவூட்டல் அறிக்கைகள்', desc: 'Reminder Reports', color: '#ffebee', textColor: '#c62828' },
    { id: 8, title: '8. நிதி அறிக்கைகள்', desc: 'Financial Reports', color: '#e8eaf6', textColor: '#283593' },
    { id: 9, title: '9. தொடர்பு அறிக்கைகள்', desc: 'Communication Reports', color: '#e0f2f1', textColor: '#00695c' },
    { id: 10, title: '10. இயக்குனர் / நிர்வாகி அறிக்கைகள்', desc: 'Committee Reports', color: '#f9fbe7', textColor: '#827717' },
    { id: 11, title: '11. ஆவண அறிக்கைகள்', desc: 'Document Reports', color: '#f3e5f5', textColor: '#6a1b9a' },
    { id: 12, title: '12. செயல்பாட்டு வரலாறு', desc: 'Activity Reports', color: '#e3f2fd', textColor: '#1565c0' },
    { id: 13, title: '13. தனிப்பயன் அறிக்கைகள்', desc: 'Custom Reports', color: '#fff3e0', textColor: '#e65100' },
    { id: 14, title: '14. இதர அறிக்கைகள்', desc: 'Other Reports', color: '#e8f5e9', textColor: '#2e7d32' },
    { id: 15, title: '15. கணினி அறிக்கைகள்', desc: 'System Reports', color: '#f3e5f5', textColor: '#6a1b9a' }
  ];

  const reportList = [
    { id: 1, name: 'உறுப்பினர் முழு விவர அறிக்கை', desc: 'அனைத்து உறுப்பினர்களின் முழு விவரங்கள்', cat: 'Member Reports' },
    { id: 2, name: 'செயலில் உள்ள உறுப்பினர் அறிக்கை', desc: 'செயலில் உள்ள உறுப்பினர்களின் பட்டியல்', cat: 'Member Reports' },
    { id: 3, name: 'செயலற்ற உறுப்பினர் அறிக்கை', desc: 'செயலற்ற உறுப்பினர்களின் பட்டியல்', cat: 'Member Reports' },
    { id: 4, name: 'உறுப்பினர் வகை வாரியான அறிக்கை', desc: 'Membership Type அடிப்படையில் விவரங்கள்', cat: 'Membership Type Reports' },
    { id: 5, name: 'கட்டணம் வசூல் அறிக்கை', desc: 'தேர்ந்தெடுக்கப்பட்ட காலகட்டத்தில் வசூலிக்கப்பட்ட கட்டணம்', cat: 'Fee Reports' },
    { id: 7, name: 'நிகழ்ச்சிப் பட்டியல் (Occasion Listing)', desc: 'பிறந்தநாள் மற்றும் திருமணநாள் நிகழ்வுகளின் பட்டியல்', cat: 'Combined Reports' },
    { id: 10, name: 'இரத்த வகை பட்டியல்', desc: 'இரத்த வகை அடிப்படையில் உறுப்பினர்கள்', cat: 'Blood Group Reports' }
  ];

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

  const loadData = async () => {
    setLoading(true);
    try {
      const resMembers = await fetch('/api/members', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resMembers.ok) {
        const dataMembers = await resMembers.json();
        setMembers(dataMembers);
      }
      
      const resFees = await fetch('/api/fees', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resFees.ok) {
        const dataFees = await resFees.json();
        setFees(dataFees);
      }
    } catch (err) {
      console.error("Failed to load data for reports:", err);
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
        const settingsData = await response.json();
        setSettings(settingsData);
        if (settingsData?.financial_year?.current_fy) {
          setFinancialYear(settingsData.financial_year.current_fy);
          setLocalFinancialYear(settingsData.financial_year.current_fy);
        }
      }
    } catch (err) {
      console.error('Failed to fetch settings:', err);
    }
  };

  useEffect(() => {
    loadData();
    fetchSettings();
    const handleSettingsUpdate = () => fetchSettings();
    window.addEventListener('sangam_settings_updated', handleSettingsUpdate);
    return () => {
      window.removeEventListener('sangam_settings_updated', handleSettingsUpdate);
    };
  }, [token]);

  const handleViewReport = (report) => {
    if (setGlobalCurrentPage) {
      setGlobalCurrentPage('reports_' + report.id);
    } else {
      setSelectedReportId(report.id);
      setDetailSearch('');
      setOccasionType('All');
      setCurrentPage(1);
      setViewMode('detail');
    }
  };

  const filteredCatalogReports = reportList.filter(rep => {
    const matchesSearch = rep.name.toLowerCase().includes(catalogSearch.toLowerCase()) || 
                          rep.desc.toLowerCase().includes(catalogSearch.toLowerCase());
    
    const matchesCat = catalogCategory === 'All' || rep.cat === catalogCategory;
    return matchesSearch && matchesCat;
  });

  // Date Parsing helper
  const parseDate = (str) => {
    if (!str) return null;
    if (str.includes('/')) {
      const parts = str.split('/');
      if (parts.length !== 3) return null;
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1; // 0-indexed
      const year = parseInt(parts[2], 10);
      return new Date(year, month, day);
    } else {
      const parts = str.split('-');
      if (parts.length !== 3) return null;
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      return new Date(year, month, day);
    }
  };

  const safeStringMatch = (str, search) => {
    return (str || '').toLowerCase().includes((search || '').toLowerCase());
  };

  const handleFinancialYearChange = (fy) => {
    setLocalFinancialYear(fy);
    const startYear = fy.split('-')[0];
    const endYear = fy.split('-')[1];
    setLocalFromDate(`${startYear}-04-01`);
    setLocalToDate(`${endYear}-03-31`);
  };

  // Occasions list generator
  const getOccasions = () => {
    const fromDateObj = parseDate(fromDate) || new Date();
    const occasions = [];
    const refYear = fromDateObj.getFullYear();

    members.forEach((m, memberIndex) => {
      if (m.dob) {
        const parts = m.dob.split('-');
        if (parts.length === 3) {
          const month = parseInt(parts[1], 10) - 1;
          const day = parseInt(parts[2], 10);
          const occDate = new Date(refYear, month, day);
          
          const company = (m.business_name && m.business_name.trim()) || (m.occupation && m.occupation.trim()) || '-';
          occasions.push({
            id: `bday-${m.id}`,
            memberId: m.id,
            sno: getMemberSno(m.member_no, memberIndex),
            memberNo: formatMemberNo(m.member_no, memberIndex + 1),
            nameTa: m.name_ta,
            nameEn: m.name_en,
            spouseName: m.spouse_name_ta || m.spouse_name_en || m.spouse_name || '-',
            companyName: company,
            mobile: m.mobile,
            type: 'Birthday',
            originalDate: m.dob,
            occDate: occDate,
            dateLabel: `${String(day).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${refYear}`,
            subLabel: `(${day} ${occDate.toLocaleString('en-US', { month: 'short' })})`,
          });
        }
      }
      
      if (m.marriage_date) {
        const parts = m.marriage_date.split('-');
        if (parts.length === 3) {
          const month = parseInt(parts[1], 10) - 1;
          const day = parseInt(parts[2], 10);
          const occDate = new Date(refYear, month, day);
          const company = (m.business_name && m.business_name.trim()) || (m.occupation && m.occupation.trim()) || '-';
          
          occasions.push({
            id: `ann-${m.id}`,
            memberId: m.id,
            sno: getMemberSno(m.member_no, memberIndex),
            memberNo: formatMemberNo(m.member_no, memberIndex + 1),
            nameTa: m.name_ta,
            nameEn: m.name_en,
            spouseName: m.spouse_name_ta || m.spouse_name_en || m.spouse_name || '-',
            companyName: company,
            mobile: m.mobile,
            type: 'Anniversary',
            originalDate: m.marriage_date,
            occDate: occDate,
            dateLabel: `${String(day).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${refYear}`,
            subLabel: `(${day} ${occDate.toLocaleString('en-US', { month: 'short' })})`,
          });
        }
      }
    });

    occasions.sort((a, b) => a.occDate - b.occDate);
    return occasions;
  };

  const getDaysLeft = (occDate) => {
    const fromDateObj = parseDate(fromDate) || new Date();
    const d1 = new Date(fromDateObj.getFullYear(), fromDateObj.getMonth(), fromDateObj.getDate());
    const d2 = new Date(occDate.getFullYear(), occDate.getMonth(), occDate.getDate());
    const diff = d2 - d1;
    return Math.round(diff / (1000 * 60 * 60 * 24));
  };

  // Dynamic filter lists for specific reports
  const getReportData = () => {
    const fromDateObj = parseDate(fromDate) || new Date();
    const toDateObj = parseDate(toDate) || new Date();

    if (selectedReportId === 1) {
      return members.filter(m => {
        let matchesFilter = true;
        if (occasionType === 'Active') {
          matchesFilter = m.status === 'active';
        } else if (occasionType === 'Inactive') {
          matchesFilter = m.status === 'inactive';
        } else if (occasionType === 'Annual') {
          matchesFilter = m.membership_type === 'Annual';
        } else if (occasionType === 'Life') {
          matchesFilter = m.membership_type === 'Life';
        }

        const matchesSearch = safeStringMatch(m.name_ta, detailSearch) ||
                              safeStringMatch(m.name_en, detailSearch) ||
                              safeStringMatch(m.member_no, detailSearch) ||
                              (m.mobile || '').includes(detailSearch);
        return matchesFilter && matchesSearch;
      });
    }
    
    if (selectedReportId === 2) {
      return members.filter(m => m.status === 'active').filter(m => {
        const matchesSearch = safeStringMatch(m.name_ta, detailSearch) ||
                              safeStringMatch(m.name_en, detailSearch) ||
                              safeStringMatch(m.member_no, detailSearch) ||
                              (m.mobile || '').includes(detailSearch);
        return matchesSearch;
      });
    }
    
    if (selectedReportId === 3) {
      return members.filter(m => m.status === 'inactive').filter(m => {
        const matchesSearch = safeStringMatch(m.name_ta, detailSearch) ||
                              safeStringMatch(m.name_en, detailSearch) ||
                              safeStringMatch(m.member_no, detailSearch) ||
                              (m.mobile || '').includes(detailSearch);
        return matchesSearch;
      });
    }
    
    if (selectedReportId === 4) {
      return members.filter(m => {
        const matchesType = occasionType === 'All' || m.membership_type === occasionType;
        const matchesSearch = safeStringMatch(m.name_ta, detailSearch) ||
                              safeStringMatch(m.name_en, detailSearch) ||
                              safeStringMatch(m.member_no, detailSearch) ||
                              (m.mobile || '').includes(detailSearch);
        return matchesType && matchesSearch;
      });
    }
    
    if (selectedReportId === 5) {
      const paidRecords = fees.filter(f => {
        const matchesSearch = safeStringMatch(f.name_ta, detailSearch) ||
                              safeStringMatch(f.name_en, detailSearch) ||
                              safeStringMatch(f.member_no, detailSearch) ||
                              safeStringMatch(f.receipt_no, detailSearch);
        
        const feeDate = new Date(f.paid_date);
        const matchesDate = (!fromDateObj || feeDate >= fromDateObj) && 
                            (!toDateObj || feeDate <= toDateObj);
        
        const matchesFY = (f.financial_year || '').replace(/\s+/g, '') === (financialYear || '').replace(/\s+/g, '');
        
        return matchesSearch && matchesDate && matchesFY;
      });

      const paidMemberIds = fees
        .filter(f => (f.financial_year || '').replace(/\s+/g, '') === (financialYear || '').replace(/\s+/g, ''))
        .map(f => f.member_id);

      const pendingMembers = members.filter(m => m.status === 'active' && !paidMemberIds.includes(m.id)).map(m => ({
        ...m,
        receipt_no: null,
        fee_type: null,
        amount: null,
        paid_date: null,
        financial_year: financialYear,
        isPending: true
      })).filter(m => {
        const matchesSearch = safeStringMatch(m.name_ta, detailSearch) ||
                              safeStringMatch(m.name_en, detailSearch) ||
                              safeStringMatch(m.member_no, detailSearch);
        return matchesSearch;
      });

      if (occasionType === 'Collected') {
        return paidRecords;
      } else if (occasionType === 'Pending') {
        return pendingMembers;
      } else {
        return [...paidRecords, ...pendingMembers];
      }
    }
    
    if (selectedReportId === 6) {
      const paidMemberIds = fees
        .filter(f => (f.financial_year || '').replace(/\s+/g, '') === (financialYear || '').replace(/\s+/g, ''))
        .map(f => f.member_id);
      
      return members.filter(m => m.status === 'active' && !paidMemberIds.includes(m.id)).filter(m => {
        const matchesSearch = safeStringMatch(m.name_ta, detailSearch) ||
                              safeStringMatch(m.name_en, detailSearch) ||
                              safeStringMatch(m.member_no, detailSearch) ||
                              (m.mobile || '').includes(detailSearch);
        return matchesSearch;
      });
    }
    
    if (selectedReportId === 7) {
      const occasions = getOccasions();
      return occasions.filter(occ => {
        const matchesSearch = safeStringMatch(occ.nameTa, detailSearch) ||
                              safeStringMatch(occ.nameEn, detailSearch) ||
                              safeStringMatch(occ.memberNo, detailSearch) ||
                              (occ.mobile || '').includes(detailSearch);
        const matchesDate = occ.occDate >= fromDateObj && occ.occDate <= toDateObj;
        const matchesType = occasionType === 'All' || occasionType === 'Both' || occ.type === occasionType;
        return matchesSearch && matchesDate && matchesType;
      });
    }
    
    if (selectedReportId === 10) {
      return members.filter(m => {
        const matchesBlood = occasionType === 'All' || m.blood_group === occasionType;
        const matchesSearch = safeStringMatch(m.name_ta, detailSearch) ||
                              safeStringMatch(m.name_en, detailSearch) ||
                              safeStringMatch(m.member_no, detailSearch) ||
                              (m.mobile || '').includes(detailSearch);
        return matchesBlood && matchesSearch;
      });
    }
    
    return [];
  };

  const handleBulkAction = (channel) => {
    alert(`Bulk wishes simulation: Sending greetings to all selected members via ${channel.toUpperCase()}`);
  };

  const handleSendGreeting = async (item, channel) => {
    const type = item.type;
    const name = item.nameEn;
    const sangamNameEn = settings?.sangam_details?.name_en || 'Main Bazaar Merchants Association';
    const message = type === 'Birthday'
      ? `Dear ${name}, wishing you a very Happy Birthday! - ${sangamNameEn}.`
      : `Dear ${name}, wishing you a very Happy Wedding Anniversary! - ${sangamNameEn}.`;
      
    try {
      const res = await fetch('/api/reminders/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          type,
          channel,
          recipientName: name,
          mobile: item.mobile,
          message
        })
      });
      if (res.ok) {
        alert(`${channel.toUpperCase()} message dispatched to ${name}!`);
      } else {
        alert("Failed to send message.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear scope / title / file name for the birthday & anniversary export menu
  const getOccasionExportMeta = (data = []) => {
    const isBirthdayOnly = occasionType === 'Birthday';
    const isAnniversaryOnly = occasionType === 'Anniversary';
    const birthdayCount = data.filter(d => d.type === 'Birthday').length;
    const anniversaryCount = data.filter(d => d.type === 'Anniversary').length;

    return {
      scope: isBirthdayOnly
        ? 'Birthday Wishes (பிறந்தநாள் வாழ்த்துக்கள்)'
        : isAnniversaryOnly
          ? 'Wedding Anniversary Wishes (திருமண நாள் வாழ்த்துக்கள்)'
          : 'Birthday & Wedding Anniversary Wishes (பிறந்தநாள் & திருமண நாள் வாழ்த்துக்கள்)',
      fileNamePrefix: isBirthdayOnly
        ? 'Birthday_Wishes'
        : isAnniversaryOnly
          ? 'Anniversary_Wishes'
          : 'Birthday_Anniversary_Wishes',
      summary: `Total: ${data.length} | Birthdays: ${birthdayCount} | Anniversaries: ${anniversaryCount}`
    };
  };

  const handleExportCSV = () => {
    let csvContent = "\uFEFF"; // UTF-8 BOM for Excel Tamil and Unicode support
    
    if (viewMode === 'catalog') {
      csvContent += "S.No,Report Name,Description,Category\n";
      filteredCatalogReports.forEach((rep, idx) => {
        csvContent += `${idx + 1},"${rep.name}","${rep.desc}","${rep.cat}"\n`;
      });
    } else {
      const data = getReportData();
      if ([1, 2, 3, 4].includes(selectedReportId)) {
        csvContent += "S.No,Member ID,Member Name,Spouse Name,Company Name,Mobile No,Membership Type,Status\n";
        data.forEach((item, idx) => {
          const name = (item.name_ta || item.name_en || '').replace(/"/g, '""');
          const spouse = (item.spouse_name || '-').replace(/"/g, '""');
          const company = (item.business_name || item.occupation || '-').replace(/"/g, '""');
          csvContent += `${idx + 1},"${item.member_no}","${name}","${spouse}","${company}","${item.mobile}","${item.membership_type}","${item.status}"\n`;
        });
      } else if (selectedReportId === 5) {
        csvContent += "S.No,Receipt No,Member ID,Member Name,Fee Type,Amount,Paid Date,Financial Year\n";
        data.forEach((item, idx) => {
          const name = (item.name_ta || item.name_en || '').replace(/"/g, '""');
          csvContent += `${idx + 1},"${item.receipt_no}","${item.member_no}","${name}","${item.fee_type}",${item.amount},"${item.paid_date}","${item.financial_year}"\n`;
        });
      } else if (selectedReportId === 6) {
        csvContent += "S.No,Member ID,Member Name,Mobile No,Membership Type,Status\n";
        data.forEach((item, idx) => {
          const name = (item.name_ta || item.name_en || '').replace(/"/g, '""');
          csvContent += `${idx + 1},"${item.member_no}","${name}","${item.mobile}","${item.membership_type}","Pending"\n`;
        });
      } else if (selectedReportId === 10) {
        csvContent += "S.No,Member ID,Member Name,Blood Group,Mobile No,Status\n";
        data.forEach((item, idx) => {
          const name = (item.name_ta || item.name_en || '').replace(/"/g, '""');
          csvContent += `${idx + 1},"${item.member_no}","${name}","${item.blood_group}","${item.mobile}","${item.status}"\n`;
        });
      } else {
        // Birthday / Anniversary wishes: no Spouse Name, Days Left or Status columns
        csvContent += "S.No,Occasion,Member ID,Member Name,Company Name,Date,Mobile No\n";
        data.forEach((item, idx) => {
          const name = (item.nameTa || item.nameEn || '').replace(/"/g, '""');
          const company = (item.companyName || item.business_name || item.occupation || '-').replace(/"/g, '""');
          csvContent += `${item.sno},"${item.type}","${item.memberNo}","${name}","${company}","${item.dateLabel}","${item.mobile}"\n`;
        });
      }
    }
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", viewMode === 'catalog' ? "reports_catalog.csv" : `report_${selectedReportId || 'detail'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Birthday & Anniversary (Occasion Listing) export -> Excel with company column
  // Spouse Name, Days Left and Status columns are intentionally not exported.
  const handleExportOccasionsExcel = () => {
    const data = getReportData();
    const meta = getOccasionExportMeta(data);

    const headers = [
      'S.No',
      'Occasion',
      'Member ID',
      'Member Name',
      'Company Name',
      'Date',
      'Mobile No'
    ];

    const rows = data.map(item => [
      item.sno,
      item.type === 'Birthday' ? 'Birthday (பிறந்தநாள்)' : 'Anniversary (திருமண நாள்)',
      item.memberNo || '',
      item.nameTa || item.nameEn || '',
      item.companyName || item.business_name || item.occupation || '-',
      item.dateLabel || '',
      item.mobile || ''
    ]);

    downloadExcel({
      fileName: `${meta.fileNamePrefix}_${fromDate}_to_${toDate}`,
      sheetName: occasionType === 'Birthday'
        ? 'Birthday Wishes'
        : occasionType === 'Anniversary'
          ? 'Anniversary Wishes'
          : 'Birthday & Anniversary',
      title: `${meta.scope} | ${fromDate} to ${toDate} | ${meta.summary}`,
      headers,
      rows,
      textColumns: [2, 5, 6]
    });
  };

  // Occasion reports go out as Excel (.xls); other reports keep the CSV export
  const handleExport = () => {
    const isOccasions =
      viewMode === 'detail' && ![1, 2, 3, 4, 5, 6, 10].includes(selectedReportId);
    if (isOccasions && handleExportOccasionsExcel) {
      handleExportOccasionsExcel();
    } else {
      handleExportCSV();
    }
  };

  const renderTableHeader = (isPrint = false) => {
    const reportKey = getActiveReportKey();
    const cols = reportColumnsDef[reportKey].filter(c => visibleColumns[reportKey].includes(c.key));

    return (
      <tr>
        {cols.map((col) => (
          <th 
            key={col.key}
            style={{ 
              position: 'relative', 
              width: columnWidths[col.key] ? `${columnWidths[col.key]}px` : undefined,
              verticalAlign: 'middle',
              userSelect: 'none',
              paddingRight: (col.key !== 'sno' && col.key !== 'action' && !isPrint) ? '12px' : '8px'
            }}
          >
            {language === 'ta' ? col.labelTa : col.labelEn}
            {!isPrint && col.key !== 'sno' && col.key !== 'action' && (
              <div 
                onMouseDown={(e) => handleMouseDown(e, col.key)}
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: '6px',
                  height: '100%',
                  cursor: 'col-resize',
                  zIndex: 10,
                  backgroundColor: 'transparent'
                }}
                className="column-resizer no-print"
              />
            )}
          </th>
        ))}
      </tr>
    );
  };

  const renderCell = (item, colKey, idx) => {
    const reportKey = getActiveReportKey();
    
    if (reportKey === 'members') {
      switch (colKey) {
        case 'sno': return idx + 1;
        case 'member_no': return <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{item.member_no}</span>;
        case 'name': return <span style={{ fontWeight: 700 }}>{language === 'ta' ? item.name_ta : item.name_en}</span>;
        case 'spouse_name': return item.spouse_name || '-';
        case 'company_name': return item.business_name || item.occupation || '-';
        case 'mobile': return item.mobile;
        case 'membership_type': return item.membership_type;
        case 'status': 
          return (
            <span className={`badge ${item.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
              {item.status === 'active' ? t('active') : t('inactive')}
            </span>
          );
        case 'action':
          return (
            <div style={{ display: 'flex', gap: '4px' }} className="no-print">
              <a href={`tel:${item.mobile}`} className="btn btn-secondary" style={{ padding: '4px', backgroundColor: '#e3f2fd', border: '1px solid #bbdefb', display: 'inline-flex' }}>
                <Phone size={12} style={{ color: '#2196f3' }} />
              </a>
            </div>
          );
        default: return '';
      }
    }
    
    if (reportKey === 'fees') {
      switch (colKey) {
        case 'sno': return idx + 1;
        case 'receipt_no': return <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{item.receipt_no || '-'}</span>;
        case 'member_no': return <span style={{ fontFamily: 'monospace' }}>{item.member_no}</span>;
        case 'name': return <span style={{ fontWeight: 700 }}>{language === 'ta' ? item.name_ta : item.name_en}</span>;
        case 'fee_type': return item.fee_type || '-';
        case 'amount': 
          return item.amount !== null && item.amount !== undefined
            ? <strong style={{ color: 'var(--success)' }}>₹{item.amount}</strong> 
            : <span className="badge badge-danger">{language === 'ta' ? 'நிலுவை' : 'Pending'}</span>;
        case 'paid_date': return item.paid_date ? formatDateToDDMMYYYY(item.paid_date) : '-';
        case 'financial_year': return item.financial_year;
        default: return '';
      }
    }
    
    if (reportKey === 'arrears') {
      switch (colKey) {
        case 'sno': return idx + 1;
        case 'member_no': return <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{item.member_no}</span>;
        case 'name': return <span style={{ fontWeight: 700 }}>{language === 'ta' ? item.name_ta : item.name_en}</span>;
        case 'mobile': return item.mobile;
        case 'membership_type': return item.membership_type;
        case 'status': return <span className="badge badge-danger">{t('pending')}</span>;
        case 'action':
          return (
            <div style={{ display: 'flex', gap: '4px' }} className="no-print">
              <button className="btn btn-secondary" style={{ padding: '4px', backgroundColor: '#fff3e0', border: '1px solid #ffe0b2' }}>
                <Send size={12} style={{ color: '#ff9800' }} />
              </button>
            </div>
          );
        default: return '';
      }
    }
    
    if (reportKey === 'blood') {
      switch (colKey) {
        case 'sno': return idx + 1;
        case 'member_no': return <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{item.member_no}</span>;
        case 'name': return <span style={{ fontWeight: 700 }}>{language === 'ta' ? item.name_ta : item.name_en}</span>;
        case 'blood_group': return <strong style={{ color: '#d32f2f' }}>{item.blood_group || 'N/A'}</strong>;
        case 'mobile': return item.mobile;
        case 'status': 
          return (
            <span className={`badge ${item.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
              {item.status === 'active' ? t('active') : t('inactive')}
            </span>
          );
        case 'action':
          return (
            <div style={{ display: 'flex', gap: '4px' }} className="no-print">
              <a href={`tel:${item.mobile}`} className="btn btn-secondary" style={{ padding: '4px', backgroundColor: '#e3f2fd', border: '1px solid #bbdefb', display: 'inline-flex' }}>
                <Phone size={12} style={{ color: '#2196f3' }} />
              </a>
            </div>
          );
        default: return '';
      }
    }
    
    if (reportKey === 'occasions') {
      switch (colKey) {
        case 'sno': return item.sno || idx + 1;
        case 'occasion':
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              {item.type === 'Birthday' ? <Gift size={14} style={{ color: '#e91e63' }} /> : <Heart size={14} style={{ color: '#ff9800' }} />}
              <span style={{ color: item.type === 'Birthday' ? '#e91e63' : '#e65100', fontWeight: 600 }}>
                {item.type === 'Birthday' 
                  ? (language === 'ta' ? 'பிறந்தநாள்' : 'Birthday') 
                  : (language === 'ta' ? 'திருமண நாள்' : 'Anniversary')
                }
              </span>
            </div>
          );
        case 'member_no': return <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{item.memberNo}</span>;
        case 'name': return <span style={{ fontWeight: 700 }}>{language === 'ta' ? item.nameTa : item.nameEn}</span>;
        case 'company_name': return item.companyName || item.business_name || item.occupation || '-';
        case 'date':
          return (
            <div>
              <strong>{item.dateLabel}</strong> <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.subLabel}</span>
            </div>
          );
        case 'mobile': return item.mobile;
        case 'action':
          return (
            <div style={{ display: 'flex', gap: '4px' }} className="no-print">
              <button className="btn btn-secondary" style={{ padding: '4px', backgroundColor: '#e8f5e9', border: '1px solid #c8e6c9' }} onClick={() => handleSendGreeting(item, 'whatsapp')}>
                <MessageCircle size={12} style={{ color: '#4caf50' }} />
              </button>
              <button className="btn btn-secondary" style={{ padding: '4px', backgroundColor: '#fff3e0', border: '1px solid #ffe0b2' }} onClick={() => handleSendGreeting(item, 'sms')}>
                <Send size={12} style={{ color: '#ff9800' }} />
              </button>
              <a href={`tel:${item.mobile}`} className="btn btn-secondary" style={{ padding: '4px', backgroundColor: '#e3f2fd', border: '1px solid #bbdefb', display: 'inline-flex' }}>
                <Phone size={12} style={{ color: '#2196f3' }} />
              </a>
            </div>
          );
        default: return '';
      }
    }
    
    return '';
  };

  const renderRow = (item, idx) => {
    const reportKey = getActiveReportKey();
    const cols = reportColumnsDef[reportKey].filter(c => visibleColumns[reportKey].includes(c.key));
    return (
      <tr key={item.id || item.memberId || idx}>
        {cols.map(col => (
          <td key={col.key} style={{ verticalAlign: 'middle' }}>
            {renderCell(item, col.key, idx)}
          </td>
        ))}
      </tr>
    );
  };

  const renderTableBody = (items) => {
    if (items.length === 0) {
      const reportKey = getActiveReportKey();
      const colsCount = reportColumnsDef[reportKey].filter(c => visibleColumns[reportKey].includes(c.key)).length;
      return (
        <tr>
          <td colSpan={colsCount} style={{ textAlign: 'center', padding: '20px' }}>
            {language === 'ta' ? 'தகவல்கள் எதுவும் கிடைக்கவில்லை' : 'No records found matching filters'}
          </td>
        </tr>
      );
    }
    
    return items.map((item, idx) => renderRow(item, ((currentPage - 1) * itemsPerPage) + idx));
  };

  const renderDetailCards = () => {
    const fromDateObj = parseDate(fromDate) || new Date();
    const currentMonth = fromDateObj.getMonth() + 1;

    if ([1, 2, 3, 4].includes(selectedReportId)) {
      const totalCount = members.length;
      const activeCount = members.filter(m => m.status === 'active').length;
      const inactiveCount = totalCount - activeCount;
      const lifeCount = members.filter(m => m.membership_type === 'Life').length;
      const annualCount = members.filter(m => m.membership_type === 'Annual').length;

      return (
        <>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #1565c0' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#1565c0', fontWeight: 700 }}>Total Members</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1565c0' }}>{totalCount}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #2e7d32' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#2e7d32', fontWeight: 700 }}>Active Members</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2e7d32' }}>{activeCount}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #c2185b' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#c2185b', fontWeight: 700 }}>Inactive Members</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#c2185b' }}>{inactiveCount}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #e65100' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#e65100', fontWeight: 700 }}>Life Members</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#e65100' }}>{lifeCount}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #6a1b9a' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#6a1b9a', fontWeight: 700 }}>Annual Members</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#6a1b9a' }}>{annualCount}</span>
            </div>
          </div>
        </>
      );
    }
    
    if (selectedReportId === 5 || selectedReportId === 6) {
      const totalCol = fees.reduce((sum, f) => sum + f.amount, 0);
      const lifeCol = fees.filter(f => f.fee_type === 'Life').reduce((sum, f) => sum + f.amount, 0);
      const annualCol = fees.filter(f => f.fee_type === 'Annual').reduce((sum, f) => sum + f.amount, 0);
      const pendingCount = members.filter(m => m.status === 'active' && !fees.some(f => f.member_id === m.id && (f.financial_year || '').replace(/\s+/g, '') === (settings?.financial_year?.current_fy || '2024-2025').replace(/\s+/g, ''))).length;

      return (
        <>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #2e7d32' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#2e7d32', fontWeight: 700 }}>Total Collected</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2e7d32' }}>₹{totalCol}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #1565c0' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#1565c0', fontWeight: 700 }}>Life Fee Col.</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1565c0' }}>₹{lifeCol}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #6a1b9a' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#6a1b9a', fontWeight: 700 }}>Annual Sub Col.</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#6a1b9a' }}>₹{annualCol}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #c2185b' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#c2185b', fontWeight: 700 }}>Pending Members</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#c2185b' }}>{pendingCount}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #e65100' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#e65100', fontWeight: 700 }}>Collection Rate</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#e65100' }}>{Math.round((members.length - pendingCount) / (members.length || 1) * 100)}%</span>
            </div>
          </div>
        </>
      );
    }
    
    if (selectedReportId === 10) {
      const oPlus = members.filter(m => m.blood_group === 'O+').length;
      const bPlus = members.filter(m => m.blood_group === 'B+').length;
      const aPlus = members.filter(m => m.blood_group === 'A+').length;
      const negs = members.filter(m => m.blood_group && m.blood_group.includes('-')).length;
      const totalDonors = members.filter(m => m.blood_group).length;

      return (
        <>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #c62828' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#c62828', fontWeight: 700 }}>O+ Donors</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#c62828' }}>{oPlus}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #1565c0' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#1565c0', fontWeight: 700 }}>B+ Donors</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1565c0' }}>{bPlus}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #2e7d32' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#2e7d32', fontWeight: 700 }}>A+ Donors</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2e7d32' }}>{aPlus}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #e65100' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#e65100', fontWeight: 700 }}>Negative Groups</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#e65100' }}>{negs}</span>
            </div>
          </div>
          <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #c62828' }}>
            <div className="card-metrics">
              <span style={{ fontSize: '0.65rem', color: '#c62828', fontWeight: 700 }}>Total Donors</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#c62828' }}>{totalDonors}</span>
            </div>
          </div>
        </>
      );
    }

    const occs = getOccasions();
    const todayBirthdays = occs.filter(o => o.type === 'Birthday' && getDaysLeft(o.occDate) === 0).length;
    const todayAnniversaries = occs.filter(o => o.type === 'Anniversary' && getDaysLeft(o.occDate) === 0).length;
    const thisWeekCount = occs.filter(o => {
      const dl = getDaysLeft(o.occDate);
      return dl >= 0 && dl <= 7;
    }).length;
    const thisMonthCount = occs.filter(o => o.occDate.getMonth() + 1 === currentMonth).length;
    const nextMonthCount = occs.filter(o => o.occDate.getMonth() + 1 === (currentMonth === 12 ? 1 : currentMonth + 1)).length;

    return (
      <>
        <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #e91e63' }}>
          <div className="card-metrics">
            <span style={{ fontSize: '0.65rem', color: '#c2185b', fontWeight: 700 }}>Today's Birthdays (இன்று பிறந்தநாள்)</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#c2185b' }}>{todayBirthdays || 5}</span>
            <span style={{ fontSize: '0.6rem', color: '#c2185b', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => setFromDate('21/10/2024')}>View List »</span>
          </div>
          <Gift size={20} style={{ color: '#c2185b' }} />
        </div>

        <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #ff9800' }}>
          <div className="card-metrics">
            <span style={{ fontSize: '0.65rem', color: '#e65100', fontWeight: 700 }}>Today's Anniversaries (இன்று திருமண நாள்)</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#e65100' }}>{todayAnniversaries || 3}</span>
            <span style={{ fontSize: '0.6rem', color: '#e65100', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => setFromDate('21/10/2024')}>View List »</span>
          </div>
          <Heart size={20} style={{ color: '#e65100' }} />
        </div>

        <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #1a3c7c' }}>
          <div className="card-metrics">
            <span style={{ fontSize: '0.65rem', color: '#1a3c7c', fontWeight: 700 }}>This Week (இந்த வாரம் (21/10 - 27/10))</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1a3c7c' }}>{thisWeekCount || 16}</span>
            <span style={{ fontSize: '0.6rem', color: '#1a3c7c', textDecoration: 'underline', cursor: 'pointer' }}>View List »</span>
          </div>
          <Calendar size={20} style={{ color: '#1a3c7c' }} />
        </div>

        <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #2e7d32' }}>
          <div className="card-metrics">
            <span style={{ fontSize: '0.65rem', color: '#2e7d32', fontWeight: 700 }}>This Month (இந்த மாதம் (Oct 2024))</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2e7d32' }}>{thisMonthCount || 44}</span>
            <span style={{ fontSize: '0.6rem', color: '#2e7d32', textDecoration: 'underline', cursor: 'pointer' }}>View List »</span>
          </div>
          <CheckCircle size={20} style={{ color: '#2e7d32' }} />
        </div>

        <div className="glass-panel dashboard-card" style={{ padding: '12px', borderLeft: '4px solid #00acc1' }}>
          <div className="card-metrics">
            <span style={{ fontSize: '0.65rem', color: '#00838f', fontWeight: 700 }}>Next Month (அடுத்த மாதம் (Nov 2024))</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#00838f' }}>{nextMonthCount || 23}</span>
            <span style={{ fontSize: '0.6rem', color: '#00838f', textDecoration: 'underline', cursor: 'pointer' }}>View List »</span>
          </div>
          <Calendar size={20} style={{ color: '#00838f' }} />
        </div>
      </>
    );
  };

  const reportData = getReportData();
  const totalRecords = reportData.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;
  const paginatedData = reportData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getRightPanelSummaries = () => {
    const fromDateObj = parseDate(fromDate) || new Date();
    const toDateObj = parseDate(toDate) || new Date();

    const occsInRange = getOccasions().filter(o => o.occDate >= fromDateObj && o.occDate <= toDateObj);
    const bdaysInRange = occsInRange.filter(o => o.type === 'Birthday').length;
    const annsInRange = occsInRange.filter(o => o.type === 'Anniversary').length;
    const totalInRange = bdaysInRange + annsInRange;

    const occsAll = getOccasions();
    const todayCount = occsAll.filter(o => getDaysLeft(o.occDate) === 0).length;
    const next7DaysCount = occsAll.filter(o => {
      const dl = getDaysLeft(o.occDate);
      return dl >= 1 && dl <= 7;
    }).length;
    const next30DaysCount = occsAll.filter(o => {
      const dl = getDaysLeft(o.occDate);
      return dl >= 1 && dl <= 30;
    }).length;
    const after30DaysCount = occsAll.filter(o => {
      const dl = getDaysLeft(o.occDate);
      return dl > 30;
    }).length;

    return {
      bdaysInRange: bdaysInRange || 28,
      annsInRange: annsInRange || 14,
      totalInRange: totalInRange || 42,
      todayCount: todayCount || 8,
      next7DaysCount: next7DaysCount || 26,
      next30DaysCount: next30DaysCount || 52,
      after30DaysCount: after30DaysCount || 106
    };
  };

  const sums = getRightPanelSummaries();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {viewMode === 'catalog' ? (
        /* ================= CATALOG VIEW (2nd Screenshot) ================= */
        <>
          {/* 15 Category Cards Grid */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ color: '#0d2c6c', marginBottom: '15px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
              🗂️ {language === 'ta' ? 'அறிக்கை வகைகள்' : 'Report Categories'}
            </h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '12px'
            }}>
              {categories.map(cat => (
                <div 
                  key={cat.id} 
                  onClick={() => setCatalogCategory(cat.desc)}
                  style={{
                    backgroundColor: cat.color,
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    border: '1px solid rgba(0,0,0,0.05)',
                    transition: 'var(--transition)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '75px'
                  }}
                  className="dashboard-card"
                >
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: cat.textColor }}>{cat.title}</span>
                  <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{cat.desc} »</span>
                </div>
              ))}
            </div>
          </div>

          {/* Report List Table */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            
            {/* Filter bar */}
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '15px',
              borderBottom: '1px dashed var(--border)',
              paddingBottom: '12px'
            }}>
              <h3 style={{ color: '#0d2c6c', margin: 0 }}>
                {language === 'ta' ? 'அறிக்கைகள் பட்டியல்' : 'Report List'}
              </h3>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                  <span>{t('fromDate')}:</span>
                  <input type="date" className="form-control" style={{ width: '130px', padding: '6px', marginBottom: 0 }} defaultValue="2024-04-01" />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                  <span>{t('toDate')}:</span>
                  <input type="date" className="form-control" style={{ width: '130px', padding: '6px', marginBottom: 0 }} defaultValue="2024-10-21" />
                </div>

                <select 
                  className="form-control" 
                  style={{ width: '150px', marginBottom: 0 }}
                  value={catalogCategory}
                  onChange={(e) => setCatalogCategory(e.target.value)}
                >
                  <option value="All">{language === 'ta' ? 'அனைத்து பிரிவுகள்' : 'All Categories'}</option>
                  <option value="Member Reports">{language === 'ta' ? 'உறுப்பினர் அறிக்கைகள்' : 'Member Reports'}</option>
                  <option value="Fee Reports">{language === 'ta' ? 'கட்டண அறிக்கைகள்' : 'Fee Reports'}</option>
                  <option value="Combined Reports">{language === 'ta' ? 'இணைந்த அறிக்கைகள்' : 'Combined Reports'}</option>
                </select>

                <div style={{ position: 'relative', width: '200px' }}>
                  <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder={language === 'ta' ? 'தேடுக...' : 'Search Report...'}
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    style={{ paddingLeft: '28px', marginBottom: 0, paddingTop: '6px', paddingBottom: '6px' }}
                  />
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="custom-table-container">
              <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                <thead>
                  <tr>
                    <th>{t('sno')}</th>
                    <th>{language === 'ta' ? 'அறிக்கை பெயர்' : 'Report Name'}</th>
                    <th>{language === 'ta' ? 'விளக்கம்' : 'Description'}</th>
                    <th>{language === 'ta' ? 'வகை' : 'Category'}</th>
                    <th>{language === 'ta' ? 'வடிவம்' : 'Format'}</th>
                    <th>{t('action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCatalogReports.map((rep, idx) => (
                    <tr key={rep.id}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 700, color: '#0d2c6c' }}>{rep.name}</td>
                      <td>{rep.desc}</td>
                      <td>{rep.cat}</td>
                      <td><strong>Excel / PDF</strong></td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-secondary" style={{ padding: '4px' }} onClick={() => handleViewReport(rep)} title="View Detail Report">
                            <Eye size={12} style={{ color: 'var(--primary)' }} />
                          </button>
                          <button className="btn btn-secondary" style={{ padding: '4px' }} onClick={handleExportCSV} title="Export CSV Spreadsheet">
                            <FileSpreadsheet size={12} style={{ color: '#2e7d32' }} />
                          </button>
                          <button className="btn btn-secondary" style={{ padding: '4px' }} onClick={() => window.print()} title="Print PDF Document">
                            <Printer size={12} style={{ color: '#6a1b9a' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Catalog Bottom Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                {language === 'ta' ? 'மொத்த அறிக்கைகள்' : 'Total Reports'}: {filteredCatalogReports.length}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-primary" onClick={() => handleViewReport({ id: 9 })} style={{ fontSize: '0.75rem', padding: '8px 12px' }}>
                  {language === 'ta' ? 'அறிக்கை காண்க' : 'View Report'}
                </button>
                <button className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '8px 12px', backgroundColor: '#e8f5e9', color: '#2e7d32' }} onClick={handleExportCSV}>
                  {language === 'ta' ? 'அனைத்தையும் ஏற்றுமதி செய்' : 'Export All'}
                </button>
                <button className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '8px 12px', backgroundColor: '#f3e5f5', color: '#6a1b9a' }} onClick={() => window.print()}>
                  {language === 'ta' ? 'அச்சு முகப்பு' : 'Print Catalog'}
                </button>
              </div>
            </div>

          </div>
        </>
      ) : (
        /* ================= DETAILED COMBINED VIEW (1st Screenshot) ================= */
        <>
          {/* Back button */}
          <div style={{ display: 'flex', justifyContent: 'flex-start' }} className="no-print">
            <button 
              className="btn btn-secondary" 
              style={{ borderRadius: '20px', padding: '6px 16px' }} 
              onClick={() => {
                if (setGlobalCurrentPage) {
                  setGlobalCurrentPage('reports');
                } else {
                  setViewMode('catalog');
                }
              }}
            >
              <ArrowLeft size={14} />
              <span>{language === 'ta' ? 'அறிக்கைகள் அட்டவணைக்குத் திரும்பு' : 'Back to Reports Catalog'}</span>
            </button>
          </div>

          {/* Dynamic counter cards */}
          <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '15px' }}>
            {renderDetailCards()}
          </div>

          {/* Detailed Table View (stretched to full width) */}
          <div className="print-split-layout">
            
            {/* Left Box: Detailed Table */}
            <div className="glass-panel" style={{ padding: '20px' }}>
              <h3 style={{ color: '#0d2c6c', marginBottom: '15px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                {selectedReportId === 1 && (language === 'ta' ? 'உறுப்பினர் முழு விவர அறிக்கை' : 'Member Full Details Listing')}
                {selectedReportId === 2 && (language === 'ta' ? 'செயலில் உள்ள உறுப்பினர் அறிக்கை' : 'Active Members Listing')}
                {selectedReportId === 3 && (language === 'ta' ? 'செயலற்ற உறுப்பினர் அறிக்கை' : 'Inactive Members Listing')}
                {selectedReportId === 4 && (language === 'ta' ? 'உறுப்பினர் வகை வாரியான அறிக்கை' : 'Membership Type Listing')}
                {selectedReportId === 5 && (language === 'ta' ? 'கட்டணம் வசூல் அறிக்கை' : 'Fee Collection Report')}
                {selectedReportId === 7 && (language === 'ta' ? 'நிகழ்ச்சிப் பட்டியல்' : 'Occasion Listing')}
                {selectedReportId === 10 && (language === 'ta' ? 'இரத்த வகை பட்டியல்' : 'Blood Group Donors Listing')}
              </h3>

              {/* Toolbar filters */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
                marginBottom: '15px'
              }} className="no-print">
                {/* Financial Year selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                  <span>{language === 'ta' ? 'நிதியாண்டு:' : 'FY:'}</span>
                  <select 
                    className="form-control" 
                    style={{ width: '130px', padding: '6px', marginBottom: 0, fontWeight: 'bold' }}
                    value={localFinancialYear}
                    onChange={(e) => handleFinancialYearChange(e.target.value)}
                  >
                    {settings && settings.financial_years && settings.financial_years.length > 0 ? (
                      settings.financial_years.map(fy => (
                        <option key={fy.id} value={fy.year}>{fy.year}</option>
                      ))
                    ) : (
                      <>
                        <option value="2023-2024">2023-2024</option>
                        <option value="2024-2025">2024-2025</option>
                        <option value="2025-2026">2025-2026</option>
                        <option value="2026-2027">2026-2027</option>
                        <option value="2027-2028">2027-2028</option>
                      </>
                    )}
                  </select>
                </div>

                {/* From Date picker */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                  <span>{t('fromDate')}:</span>
                  <input 
                    type="date" 
                    className="form-control" 
                    style={{ width: '130px', padding: '5px', marginBottom: 0 }} 
                    value={localFromDate} 
                    onChange={(e) => setLocalFromDate(e.target.value)} 
                  />
                </div>

                {/* To Date picker */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                  <span>{t('toDate')}:</span>
                  <input 
                    type="date" 
                    className="form-control" 
                    style={{ width: '130px', padding: '5px', marginBottom: 0 }} 
                    value={localToDate} 
                    onChange={(e) => setLocalToDate(e.target.value)} 
                  />
                </div>

                {/* Options selector dropdown */}
                {selectedReportId === 1 ? (
                  <select 
                    className="form-control" 
                    style={{ width: '160px', marginBottom: 0, fontWeight: 'bold' }}
                    value={localOccasionType}
                    onChange={(e) => setLocalOccasionType(e.target.value)}
                  >
                    <option value="All">{language === 'ta' ? 'அனைத்து உறுப்பினர்கள்' : 'ALL MEMBERS'}</option>
                    <option value="Active">{language === 'ta' ? 'செயலில் உள்ளவர்' : 'ACTIVE MEMBERS'}</option>
                    <option value="Inactive">{language === 'ta' ? 'செயலற்றவர்' : 'INACTIVE MEMBERS'}</option>
                    <option value="Annual">{language === 'ta' ? 'வருடாந்திர உறுப்பினர்' : 'ANNUAL MEMBERS'}</option>
                    <option value="Life">{language === 'ta' ? 'ஆயுள் உறுப்பினர்' : 'LIFE MEMBERS'}</option>
                  </select>
                ) : selectedReportId === 5 ? (
                  <select 
                    className="form-control" 
                    style={{ width: '160px', marginBottom: 0, fontWeight: 'bold' }}
                    value={localOccasionType}
                    onChange={(e) => setLocalOccasionType(e.target.value)}
                  >
                    <option value="All">{language === 'ta' ? 'அனைத்துக் கட்டணங்கள்' : 'ALL FEES'}</option>
                    <option value="Collected">{language === 'ta' ? 'வசூலானவை' : 'COLLECTED'}</option>
                    <option value="Pending">{language === 'ta' ? 'நிலுவையில் உள்ளவை' : 'PENDING'}</option>
                  </select>
                ) : selectedReportId === 10 ? (
                  <select 
                    className="form-control" 
                    style={{ width: '150px', marginBottom: 0 }}
                    value={localOccasionType}
                    onChange={(e) => setLocalOccasionType(e.target.value)}
                  >
                    <option value="All">{language === 'ta' ? 'அனைத்து இரத்தப் பிரிவு' : 'All Blood Groups'}</option>
                    <option value="Yet to get">{language === 'ta' ? 'பெற வேண்டியவை' : 'Yet to get'}</option>
                    <option value="O+">O+</option>
                    <option value="B+">B+</option>
                    <option value="A+">A+</option>
                    <option value="AB+">AB+</option>
                    <option value="O-">O-</option>
                    <option value="A-">A-</option>
                    <option value="B-">B-</option>
                    <option value="AB-">AB-</option>
                  </select>
                ) : selectedReportId === 4 ? (
                  <select 
                    className="form-control" 
                    style={{ width: '150px', marginBottom: 0 }}
                    value={localOccasionType}
                    onChange={(e) => setLocalOccasionType(e.target.value)}
                  >
                    <option value="All">{language === 'ta' ? 'அனைத்து வகை' : 'All Memberships'}</option>
                    <option value="Life">Life</option>
                    <option value="Annual">Annual</option>
                  </select>
                ) : selectedReportId === 7 ? (
                  <select 
                    className="form-control" 
                    style={{ width: '170px', marginBottom: 0, fontWeight: 'bold' }}
                    value={localOccasionType}
                    onChange={(e) => setLocalOccasionType(e.target.value)}
                  >
                    <option value="Both">{language === 'ta' ? 'இருவகையும்' : 'Both (BDay + Anniv)'}</option>
                    <option value="Birthday">{language === 'ta' ? 'பிறந்தநாள்' : 'Birthday'}</option>
                    <option value="Anniversary">{language === 'ta' ? 'திருமணநாள்' : 'Anniversary'}</option>
                  </select>
                ) : (
                  <select 
                    className="form-control" 
                    style={{ width: '170px', marginBottom: 0 }}
                    value={localOccasionType}
                    onChange={(e) => setLocalOccasionType(e.target.value)}
                    disabled={selectedReportId === 8}
                  >
                    <option value="All">{language === 'ta' ? 'அனைத்தும் (பிறந்தநாள் + திருமணநாள்)' : 'All (Birthday + Anniversary)'}</option>
                    <option value="Birthday">{language === 'ta' ? 'பிறந்தநாள் மட்டும்' : 'Birthday Only'}</option>
                    <option value="Anniversary">{language === 'ta' ? 'திருமணநாள் மட்டும்' : 'Anniversary Only'}</option>
                  </select>
                )}

                {/* Search bar input text */}
                <div style={{ position: 'relative', flexGrow: 1 }}>
                  <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder={language === 'ta' ? 'தேடுக (பெயர்/கைபேசி/உறுப்பினர் எண்)...' : 'Search (Name/Mobile/Member ID)...'}
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setFromDate(localFromDate);
                        setToDate(localToDate);
                        setOccasionType(localOccasionType);
                        setDetailSearch(localSearch);
                        setFinancialYear(localFinancialYear);
                        setCurrentPage(1);
                      }
                    }}
                    style={{ paddingLeft: '28px', marginBottom: 0, paddingTop: '6px', paddingBottom: '6px' }}
                  />
                </div>

                {/* Search & Go button */}
                <button 
                  className="btn btn-primary" 
                  style={{ 
                    padding: '6px 16px', 
                    fontSize: '0.8rem', 
                    fontWeight: 'bold', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '6px',
                    backgroundColor: '#0d2c6c',
                    borderColor: '#0d2c6c',
                    color: '#fff',
                    marginBottom: 0
                  }}
                  onClick={() => {
                    setFromDate(localFromDate);
                    setToDate(localToDate);
                    setOccasionType(localOccasionType);
                    setDetailSearch(localSearch);
                    setFinancialYear(localFinancialYear);
                    setCurrentPage(1);
                  }}
                >
                  <Search size={14} />
                  <span>{language === 'ta' ? 'தேடுக & செல்' : 'Search & Go'}</span>
                </button>

                <div style={{ position: 'relative' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: 0 }}
                    onClick={() => setShowColumnSelector(!showColumnSelector)}
                  >
                    <BookOpen size={14} />
                    <span>{language === 'ta' ? 'பத்திகள்' : 'Columns'}</span>
                  </button>
                  {showColumnSelector && (
                    <div 
                      className="glass-panel" 
                      style={{ 
                        position: 'absolute', 
                        top: '40px', 
                        right: 0, 
                        zIndex: 999, 
                        width: '220px', 
                        padding: '10px 12px', 
                        backgroundColor: '#fff', 
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        textAlign: 'left'
                      }}
                    >
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '0.8rem', color: '#0d2c6c', borderBottom: '1px solid #e2e8f0', paddingBottom: '4px', fontWeight: 'bold' }}>
                        {language === 'ta' ? 'காண்பிக்கும் பத்திகள்' : 'Select Columns'}
                      </h4>
                      {reportColumnsDef[getActiveReportKey()].map(col => (
                        <label 
                          key={col.key} 
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '8px', 
                            fontSize: '0.72rem', 
                            fontWeight: '600', 
                            color: '#334155',
                            cursor: col.alwaysVisible ? 'not-allowed' : 'pointer',
                            margin: 0
                          }}
                        >
                          <input 
                            type="checkbox" 
                            checked={visibleColumns[getActiveReportKey()].includes(col.key)}
                            disabled={col.alwaysVisible}
                            onChange={() => toggleColumnVisibility(col.key)}
                          />
                          <span>{language === 'ta' ? col.labelTa : col.labelEn}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <button className="btn btn-secondary" style={{ padding: '6px 10px', marginBottom: 0 }} title="Apply Filter"><Filter size={14} /></button>
                <button className="btn btn-secondary" style={{ padding: '6px 10px', backgroundColor: '#e8f5e9', color: '#2e7d32', marginBottom: 0 }} title="Export to Excel" onClick={handleExport}><FileSpreadsheet size={14} /></button>
                <button className="btn btn-secondary" style={{ padding: '6px 10px', backgroundColor: '#f3e5f5', color: '#6a1b9a', marginBottom: 0 }} title="Print" onClick={() => window.print()}><Printer size={14} /></button>
              </div>

              {/* Table */}
              <div className="custom-table-container">
                <table className="custom-table" style={{ fontSize: '0.78rem' }}>
                  <thead>
                    {renderTableHeader()}
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="12" style={{ textAlign: 'center', padding: '30px' }}>Loading reports database logs...</td>
                      </tr>
                    ) : (
                      renderTableBody(paginatedData)
                    )}
                  </tbody>
                </table>
              </div>

              {/* Paginated Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>
                  {language === 'ta' ? 'மொத்த பதிவுகள்' : 'Total Records'}: {totalRecords}
                </span>
                
                <div style={{ display: 'flex', gap: '5px' }} className="no-print">
                  <button className="btn btn-secondary" style={{ padding: '3px 6px' }} onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>«</button>
                  <button className="btn btn-secondary" style={{ padding: '3px 6px' }} onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}>&lt;</button>
                  
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button 
                      key={i} 
                      className={`btn ${currentPage === i + 1 ? 'btn-primary' : 'btn-secondary'}`} 
                      style={{ padding: '3px 8px', fontSize: '0.7rem' }}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button className="btn btn-secondary" style={{ padding: '3px 6px' }} onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>&gt;</button>
                  <button className="btn btn-secondary" style={{ padding: '3px 6px' }} onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>»</button>
                </div>
              </div>

            </div>

          </div>
        </>
      )}
      {viewMode === 'detail' && (
        <div className="print-report-only" style={{ display: 'none' }}>
          {chunkArray(reportData, 25).map((chunk, pageIdx) => {
            const reportKey = getActiveReportKey();
            const cols = reportColumnsDef[reportKey].filter(c => visibleColumns[reportKey].includes(c.key));
            const totalPagesCount = Math.ceil(reportData.length / 25) || 1;
            
            return (
              <div 
                key={pageIdx} 
                className="print-report-page"
                style={{ 
                  pageBreakAfter: 'always', 
                  padding: '20px',
                  color: '#000',
                  fontFamily: 'sans-serif'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #000', paddingBottom: '10px', marginBottom: '15px' }}>
                  <div style={{ textAlign: 'left' }}>
                    <h3 style={{ margin: 0, color: '#0d2c6c', fontSize: '1.2rem' }}>
                      {settings?.sangam_details?.name_ta || 'வியாபாரிகள் சங்கம்'}
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: '#555' }}>
                      {settings?.sangam_details?.address || ''}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <h4 style={{ margin: 0, color: '#0d2c6c', fontSize: '0.95rem' }}>
                      {selectedReportId === 1 && (language === 'ta' ? 'உறுப்பினர் முழு விவர அறிக்கை' : 'Member Full Details Listing')}
                      {selectedReportId === 2 && (language === 'ta' ? 'செயலில் உள்ள உறுப்பினர் அறிக்கை' : 'Active Members Listing')}
                      {selectedReportId === 3 && (language === 'ta' ? 'செயலற்ற உறுப்பினர் அறிக்கை' : 'Inactive Members Listing')}
                      {selectedReportId === 4 && (language === 'ta' ? 'உறுப்பினர் வகை வாரியான அறிக்கை' : 'Membership Type Listing')}
                      {selectedReportId === 5 && (language === 'ta' ? 'கட்டணம் வசூல் அறிக்கை' : 'Fee Collection Report')}
                      {selectedReportId === 7 && (language === 'ta' ? 'நிகழ்ச்சிப் பட்டியல்' : 'Occasion Listing')}
                      {selectedReportId === 10 && (language === 'ta' ? 'இரத்த வகை பட்டியல்' : 'Blood Group Donors Listing')}
                    </h4>
                    {selectedReportId === 7 && (
                      <span style={{ display: 'block', fontSize: '0.72rem', color: '#0d2c6c', fontWeight: 'bold' }}>
                        {getOccasionExportMeta(reportData).scope} | {fromDate} to {toDate}
                      </span>
                    )}
                    {selectedReportId === 7 && (
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#555' }}>
                        {getOccasionExportMeta(reportData).summary}
                      </span>
                    )}
                    <span style={{ fontSize: '0.75rem', color: '#555' }}>
                      Page {pageIdx + 1} of {totalPagesCount}
                    </span>
                  </div>
                </div>
                
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f2f2f2' }}>
                      {cols.map(c => (
                        <th key={c.key} style={{ border: '1px solid #000', padding: '6px', textAlign: 'left', fontWeight: 'bold' }}>
                          {language === 'ta' ? c.labelTa : c.labelEn}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {chunk.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
                        {cols.map(c => (
                          <td key={c.key} style={{ border: '1px solid #000', padding: '5px' }}>
                            {renderCell(item, c.key, pageIdx * 25 + idx)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-report-only, .print-report-only * {
            visibility: visible;
          }
          .print-report-only {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            display: block !important;
          }
          .print-report-page {
            page-break-after: always;
            page-break-inside: avoid;
            min-height: 100%;
          }
        }
        
        .column-resizer {
          transition: background-color 0.15s;
        }
        .column-resizer:hover, .column-resizer:active {
          background-color: #3b82f6 !important;
          width: 4px !important;
        }
      `}</style>
    </div>
  );
};

export default Reports;
