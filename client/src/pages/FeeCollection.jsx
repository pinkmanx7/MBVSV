import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Search, 
  Printer, 
  Save, 
  RotateCcw, 
  FileText, 
  MessageSquare, 
  X, 
  Edit, 
  Trash2, 
  CheckCircle,
  ExternalLink,
  Phone,
  Smartphone,
  Mail
} from 'lucide-react';

const FeeCollection = ({ token, setCurrentPage = () => {}, editingPayment, setEditingPayment }) => {
  const { t, language } = useLanguage();
  
  // App Data list states
  const [members, setMembers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [feesHistory, setFeesHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Payment Details state
  const [receiptNo, setReceiptNo] = useState('');
  const [receiptDate, setReceiptDate] = useState('');
  const [paymentType, setPaymentType] = useState('Fee Collection');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [referenceNo, setReferenceNo] = useState('-');
  const [remarks, setRemarks] = useState('Annual Membership Fee');
  const [collectedBy, setCollectedBy] = useState('ADMIN');

  // 2. Member Details state
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [selectedFinancialYear, setSelectedFinancialYear] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberName, setMemberName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [membershipType, setMembershipType] = useState('Annual Member');
  const [memberStatus, setMemberStatus] = useState('Active');
  const [memberAddress, setMemberAddress] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [memberPhoto, setMemberPhoto] = useState('');
  const [president, setPresident] = useState({ name: '', mobile: '' });
  const [vicePresident, setVicePresident] = useState({ name: '', mobile: '' });
  const [secretary, setSecretary] = useState({ name: '', mobile: '' });
  const [viceSecretary, setViceSecretary] = useState({ name: '', mobile: '' });
  const [treasurer, setTreasurer] = useState({ name: '', mobile: '', signature: '' });
  const [jointTreasurer, setJointTreasurer] = useState({ name: '', mobile: '' });

  // 3. Fees Table state
  const [feeItems, setFeeItems] = useState([{
    id: 1,
    feeType: '',
    fromDate: '01/04/2024',
    toDate: '31/03/2025',
    amount: 0,
    discount: 0,
    fine: 0,
    netAmount: 0
  }]);
  
  // 4. Payment Summary state
  const [discountPercent, setDiscountPercent] = useState(0);
  const [fineAmount, setFineAmount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);

  // Derived Summary States
  const [totalAnnualFee, setTotalAnnualFee] = useState(0);
  const [totalLifeFee, setTotalLifeFee] = useState(0);
  const [otherFees, setOtherFees] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [balanceAmount, setBalanceAmount] = useState(0);
  
  // Custom print language preference
  const [printLanguage, setPrintLanguage] = useState('en'); // 'en' or 'ta'

  // Tamil translation helper
  const translateFeeType = (type) => {
    if (!type) return '';
    const t = type.toLowerCase();
    if (t.includes('annual')) return 'ஆண்டு சந்தா (Annual Fee)';
    if (t.includes('life')) return 'ஆயுள் உறுப்பினர் கட்டணம் (Life Membership)';
    if (t.includes('admission')) return 'சேர்க்கை கட்டணம் (Admission Fee)';
    if (t.includes('renewal')) return 'புதுப்பித்தல் கட்டணம் (Renewal Fee)';
    if (t.includes('late')) return 'அபராத கட்டணம் (Late Fee)';
    if (t.includes('id card') || t.includes('identity')) return 'அடையாள அட்டை கட்டணம் (ID Card Fee)';
    if (t.includes('donation') || t.includes('நன்கொடை')) return 'நன்கொடை (Donation)';
    return type;
  };

  const numberToWordsTamil = (num) => {
    const val = Math.floor(num);
    if (val === 0) return 'பூஜ்யம் ரூபாய் மட்டும்';
    const units = ['', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது'];
    const teens = ['பத்து', 'பதினொன்று', 'பன்னிரண்டு', 'பதின்மூன்று', 'பதினான்கு', 'பதினைந்து', 'பதினாறு', 'பதினேழு', 'பதினெட்டு', 'பத்தொன்பது'];
    const tens = ['', '', 'இருபது', 'முப்பது', 'நாற்பது', 'ஐம்பது', 'அறுபது', 'எழுபது', 'எண்பது', 'தொண்ணூறு'];
    const hundreds = ['', 'நூறு', 'இருநூறு', 'முந்நூறு', 'நானூறு', 'ஐந்நூறு', 'அறுநூறு', 'எழுநூறு', 'எண்ணூறு', 'தொள்ளாயிரம்'];
    
    let n = val;
    let words = '';
    
    if (n >= 100000) {
      const lakhs = Math.floor(n / 100000);
      words += numberToWordsTamil(lakhs).replace(' ரூபாய் மட்டும்', '') + ' லட்சம் ';
      n %= 100000;
    }
    if (n >= 1000) {
      const thousands = Math.floor(n / 1000);
      if (thousands === 1) {
        words += 'ஆயிரம் ';
      } else {
        const tWords = numberToWordsTamil(thousands).replace(' ரூபாய் மட்டும்', '');
        if (tWords.endsWith('இரண்டு')) {
          words += tWords.slice(0, -5) + 'ண்டாயிரம் ';
        } else if (tWords.endsWith('மூன்று')) {
          words += tWords.slice(0, -5) + 'ன்றாயிரம் ';
        } else if (tWords.endsWith('நான்கு')) {
          words += tWords.slice(0, -5) + 'ன்காயிரம் ';
        } else if (tWords.endsWith('ஐந்து')) {
          words += tWords.slice(0, -4) + 'ந்தாயிரம் ';
        } else if (tWords.endsWith('ஆறு')) {
          words += tWords.slice(0, -3) + 'றாயிரம் ';
        } else if (tWords.endsWith('ஏழு')) {
          words += tWords.slice(0, -3) + 'ழாயிரம் ';
        } else if (tWords.endsWith('எட்டு')) {
          words += tWords.slice(0, -4) + 'ட்டாயிரம் ';
        } else if (tWords.endsWith('ஒன்பது')) {
          words += tWords.slice(0, -5) + 'பதாயிரம் ';
        } else {
          words += tWords + ' ஆயிரம் ';
        }
      }
      n %= 1000;
    }
    if (n >= 100) {
      const hunds = Math.floor(n / 100);
      words += hundreds[hunds] + ' ';
      n %= 100;
    }
    if (n >= 20) {
      const t = Math.floor(n / 10);
      const u = n % 10;
      words += tens[t] + ' ' + units[u];
    } else if (n >= 10) {
      words += teens[n - 10];
    } else if (n > 0) {
      words += units[n];
    }
    
    return words.trim() + ' ரூபாய் மட்டும்';
  };

  // Number to Words Converter
  const numberToWords = (num) => {
    if (num === 0) return 'Zero Rupees Only';
    const a = [
      '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
    ];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
    const convertIndianSystem = (n) => {
      if (n === 0) return '';
      let str = '';
      if (n >= 10000000) {
        str += convertIndianSystem(Math.floor(n / 10000000)) + ' Crore ';
        n %= 10000000;
      }
      if (n >= 100000) {
        str += convertIndianSystem(Math.floor(n / 100000)) + ' Lakh ';
        n %= 100000;
      }
      if (n >= 1000) {
        str += convertIndianSystem(Math.floor(n / 1000)) + ' Thousand ';
        n %= 1000;
      }
      if (n >= 100) {
        str += a[Math.floor(n / 100)] + ' Hundred ';
        n %= 100;
      }
      if (n > 0) {
        if (str !== '' && n < 100) str += 'and ';
        if (n < 20) {
          str += a[n];
        } else {
          str += b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
        }
      }
      return str.trim();
    };

    const words = convertIndianSystem(Math.floor(num));
    return `${words} Rupees Only`;
  };

  // Helper date formatter: DD/MM/YYYY
  const formatDateToDDMMYYYY = (dateStr) => {
    if (!dateStr) return '';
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

  // Initial Data Fetching
  const loadInitialData = async () => {
    setLoading(true);
    try {
      let membersList = [];
      // Fetch active members list
      const resMembers = await fetch('/api/members', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resMembers.ok) {
        membersList = await resMembers.json();
        setMembers(membersList);
      }

      // Fetch payment ledger history
      const resFees = await fetch('/api/fees', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resFees.ok) {
        const feesData = await resFees.json();
        setFeesHistory(feesData);
      }

      // Fetch settings
      const resSettings = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resSettings.ok) {
        const settingsData = await resSettings.json();
        setSettings(settingsData);
        if (settingsData?.receipt_print_preference?.language) {
          setPrintLanguage(settingsData.receipt_print_preference.language);
        }
        let defaultFy = settingsData?.financial_year?.current_fy || '';
        setSelectedFinancialYear(defaultFy);
      }

      if (editingPayment) {
        loadSelectedReceipt(editingPayment, membersList);
      } else {
        // Default Receipt Date is today (YYYY-MM-DD for native input date picker)
        const today = new Date();
        const dd = String(today.getDate()).padStart(2, '0');
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const yyyy = today.getFullYear();
        setReceiptDate(`${yyyy}-${mm}-${dd}`);
      }

    } catch (err) {
      console.error('Failed to load database records:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettingsOnly = async () => {
    try {
      const resSettings = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (resSettings.ok) {
        const settingsData = await resSettings.json();
        setSettings(settingsData);
        if (settingsData?.receipt_print_preference?.language) {
          setPrintLanguage(settingsData.receipt_print_preference.language);
        }
        let defaultFy = settingsData?.financial_year?.current_fy || '';
        setSelectedFinancialYear(defaultFy);
      }
    } catch (err) {
      console.error('Failed to refetch settings:', err);
    }
  };

  const handleSavePrintPreference = async () => {
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          receipt_print_preference: { language: printLanguage }
        })
      });
      if (response.ok) {
        setSettings(prev => ({
          ...prev,
          receipt_print_preference: { language: printLanguage }
        }));
        alert(language === 'ta' ? 'அச்சு மொழி விருப்பம் வெற்றிகரமாக சேமிக்கப்பட்டது.' : 'Print language preference saved successfully.');
        window.dispatchEvent(new Event('sangam_settings_updated'));
      } else {
        alert(language === 'ta' ? 'அச்சு மொழி விருப்பத்தை சேமிக்க முடியவில்லை.' : 'Failed to save print language preference.');
      }
    } catch (err) {
      console.error(err);
      alert(language === 'ta' ? 'அச்சு மொழி விருப்பத்தை சேமிக்க முடியவில்லை.' : 'Failed to save print language preference.');
    }
  };

  const fetchExecutivesForPrint = async () => {
    try {
      const res = await fetch('/api/executives/assignments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        
        // 1. President
        const pres = data.find(e => 
          e.designation_english?.toLowerCase() === 'president' || 
          e.designation_tamil === 'தலைவர்'
        );
        if (pres) {
          setPresident({
            name: pres.member_name_ta || pres.member_name_en,
            mobile: pres.mobile_number || pres.whatsapp_number
          });
        }

        // 2. Vice President
        const vp = data.find(e => 
          e.designation_english?.toLowerCase() === 'vice president' || 
          e.designation_tamil === 'துணை தலைவர்'
        );
        if (vp) {
          setVicePresident({
            name: vp.member_name_ta || vp.member_name_en,
            mobile: vp.mobile_number || vp.whatsapp_number
          });
        }

        // 3. Secretary
        const sec = data.find(e => 
          e.designation_english?.toLowerCase() === 'secretary' || 
          e.designation_tamil === 'செயலாளர்'
        );
        if (sec) {
          setSecretary({
            name: sec.member_name_ta || sec.member_name_en,
            mobile: sec.mobile_number || sec.whatsapp_number
          });
        }

        // 4. Joint Secretary (Vice Secretary)
        const vsec = data.find(e => 
          e.designation_english?.toLowerCase() === 'joint secretary' || 
          e.designation_tamil === 'துணை செயலாளர்'
        );
        if (vsec) {
          setViceSecretary({
            name: vsec.member_name_ta || vsec.member_name_en,
            mobile: vsec.mobile_number || vsec.whatsapp_number
          });
        }

        // 5. Treasurer
        const treas = data.find(e => 
          e.designation_english?.toLowerCase() === 'treasurer' || 
          e.designation_tamil === 'பொருளாளர்'
        );
        if (treas) {
          setTreasurer({
            name: treas.member_name_ta || treas.member_name_en,
            mobile: treas.mobile_number || treas.whatsapp_number,
            signature: treas.signature_path ? (treas.signature_path.startsWith('/') ? treas.signature_path : `/uploads/${treas.signature_path}`) : ''
          });
        }

        // 6. Joint Treasurer
        const jtreas = data.find(e => 
          e.designation_english?.toLowerCase() === 'joint treasurer' || 
          e.designation_tamil === 'துணை பொருளாளர்'
        );
        if (jtreas) {
          setJointTreasurer({
            name: jtreas.member_name_ta || jtreas.member_name_en,
            mobile: jtreas.mobile_number || jtreas.whatsapp_number
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch executives for print:', err);
    }
  };

  useEffect(() => {
    loadInitialData();
    fetchExecutivesForPrint();
  }, [token]);

  // Auto-generate next receipt number based on selected financial year and receipt history count
  useEffect(() => {
    if (selectedFinancialYear && feesHistory.length >= 0) {
      const filtered = feesHistory.filter(f => f.financial_year === selectedFinancialYear);
      const nextNum = filtered.length + 1;
      
      // Look up custom configured prefix in settings
      let prefix = '';
      if (settings?.financial_years) {
        const found = settings.financial_years.find(fy => fy.year === selectedFinancialYear);
        if (found && found.receipt_prefix) {
          prefix = found.receipt_prefix;
        }
      }
      
      // Fallback format
      if (!prefix) {
        const startYear = selectedFinancialYear.split('-')[0] || '2024';
        prefix = `REC-${startYear}`;
      }
      
      setReceiptNo(`${prefix}-${String(nextNum).padStart(4, '0')}`);
    }
  }, [selectedFinancialYear, feesHistory, settings]);

  useEffect(() => {
    window.addEventListener('sangam_settings_updated', fetchSettingsOnly);
    return () => {
      window.removeEventListener('sangam_settings_updated', fetchSettingsOnly);
    };
  }, [token]);

  // Recalculate summary metrics whenever fee items change
  useEffect(() => {
    let annualSum = 0;
    let lifeSum = 0;
    let otherSum = 0;
    let netTotalSum = 0;

    feeItems.forEach(item => {
      const amt = parseFloat(item.amount) || 0;
      const netAmt = parseFloat(item.netAmount) || 0;
      netTotalSum += netAmt;
      if (item.feeType.includes('Annual')) {
        annualSum += amt;
      } else if (item.feeType.includes('Life')) {
        lifeSum += amt;
      } else {
        otherSum += amt;
      }
    });

    setTotalAnnualFee(annualSum);
    setTotalLifeFee(lifeSum);
    setOtherFees(otherSum);
    setTotalAmount(netTotalSum);
    setPaidAmount(netTotalSum); // Auto-pay in full
    setBalanceAmount(0); // Zero balance
  }, [feeItems]);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Auto-search effect for query input changes
  useEffect(() => {
    if (!memberSearchQuery) {
      setSuggestions([]);
      return;
    }
    
    const q = memberSearchQuery.trim().toLowerCase();
    if (selectedMember && selectedMember.member_no === memberSearchQuery) {
      setSuggestions([]);
      return;
    }

    const filtered = members.filter(m => 
      m.member_no.toLowerCase().includes(q) ||
      (m.name_ta && m.name_ta.toLowerCase().includes(q)) ||
      (m.name_en && m.name_en.toLowerCase().includes(q)) ||
      (m.mobile && m.mobile.toLowerCase().includes(q))
    ).slice(0, 8);

    setSuggestions(filtered);
  }, [memberSearchQuery, members, selectedMember]);

  // Click outside listener to close suggestions
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.suggestions-container')) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const selectMember = (match) => {
    setSelectedMember(match);
    setMemberSearchQuery(match.member_no);
    setMemberName(match.name_ta || match.name_en);
    setMobileNumber(match.mobile || '');
    setMembershipType(match.membership_type === 'Life' ? 'Life Member' : 'Annual Member');
    setMemberStatus(match.status === 'active' ? 'Active' : 'Inactive');
    setMemberAddress(match.address || 'Virudhunagar');
    setFatherName(match.father_name || '');
    setBloodGroup(match.blood_group || '');
    setMemberPhoto(match.photo_url || '');

    // Populate default fee table rows
    const isLife = match.membership_type === 'Life';
    let defaultAmount = isLife ? 10000 : 1000;
    let defaultType = isLife ? 'Life Membership Fee' : 'Annual Fee';
    
    if (settings?.fee_types && settings.fee_types.length > 0) {
      const matchKey = isLife ? 'life' : 'annual';
      const found = settings.fee_types.find(f => f.type.toLowerCase().includes(matchKey) && f.status === 'Active');
      if (found) {
        defaultAmount = found.amount;
        defaultType = found.type;
      }
    }
    
    setRemarks(defaultType);
    
    const defaultItem = {
      id: 1,
      feeType: defaultType,
      fromDate: '01/04/2024',
      toDate: '31/03/2025',
      amount: defaultAmount,
      discount: 0,
      fine: 0,
      netAmount: defaultAmount
    };
    setFeeItems([defaultItem]);
    setPaidAmount(defaultAmount);
    setDiscountPercent(0);
    setFineAmount(0);
    setShowSuggestions(false);
  };

  // Member Search
  const handleMemberSearch = (queryStr = memberSearchQuery) => {
    if (!queryStr) return;
    const q = queryStr.trim().toLowerCase();
    
    const match = members.find(m => 
      m.member_no.toLowerCase().includes(q) ||
      (m.name_ta && m.name_ta.toLowerCase().includes(q)) ||
      (m.name_en && m.name_en.toLowerCase().includes(q)) ||
      (m.mobile && m.mobile.toLowerCase().includes(q))
    );

    if (match) {
      selectMember(match);
    } else {
      alert('No matching member found in database!');
      setSelectedMember(null);
      setFeeItems([]);
    }
  };

  // Receipt Search
  const handleReceiptSearch = () => {
    if (!receiptNo) return;
    const match = feesHistory.find(f => f.receipt_no.toLowerCase().includes(receiptNo.trim().toLowerCase()));
    if (match) {
      loadSelectedReceipt(match);
    } else {
      alert('Receipt number not found!');
    }
  };

  // Load selected history receipt into form fields
  const loadSelectedReceipt = (feeRecord, membersList = members) => {
    setReceiptNo(feeRecord.receipt_no);
    setReceiptDate(feeRecord.paid_date ? feeRecord.paid_date.split('T')[0] : '');
    setPaymentType(feeRecord.fee_type?.includes('Life') ? 'Life Membership' : 'Fee Collection');
    setPaymentMode(feeRecord.payment_mode || 'Cash');
    setReferenceNo(feeRecord.transaction_no || '-');
    setCollectedBy('ADMIN');

    // Member Details
    setMemberSearchQuery(feeRecord.member_no);
    setMemberName(feeRecord.name_ta || feeRecord.name_en);
    setMobileNumber(feeRecord.mobile || '');
    setMembershipType(feeRecord.fee_type?.includes('Life') ? 'Life Member' : 'Annual Member');
    setMemberStatus('Active');
    setMemberAddress(feeRecord.address || 'Virudhunagar');
    setFatherName(feeRecord.father_name || '');
    setBloodGroup(feeRecord.blood_group || '');
    setMemberPhoto(feeRecord.photo_url || '');

    // Map selectedMember
    if (membersList && membersList.length > 0) {
      const match = membersList.find(m => m.member_no === feeRecord.member_no);
      if (match) {
        setSelectedMember(match);
      }
    }

    // Try to parse multiple items from remarks
    let parsedItems = [];
    let userRemarksText = feeRecord.remarks || '';
    
    try {
      if (feeRecord.remarks && feeRecord.remarks.trim().startsWith('{')) {
        const parsed = JSON.parse(feeRecord.remarks);
        if (parsed && parsed.items && Array.isArray(parsed.items)) {
          parsedItems = parsed.items.map((item, idx) => ({
            id: idx + 1,
            feeType: item.feeType || item.fee_type || '',
            fromDate: item.fromDate || item.from_date || '2024-04-01',
            toDate: item.toDate || item.to_date || '2025-03-31',
            amount: parseFloat(item.amount) || 0,
            discount: parseFloat(item.discount || item.concession) || 0,
            fine: parseFloat(item.fine) || 0,
            netAmount: (parseFloat(item.amount) || 0) - (parseFloat(item.discount || item.concession) || 0) + (parseFloat(item.fine) || 0)
          }));
          userRemarksText = parsed.userRemarks || '';
        }
      }
    } catch (e) {
      console.warn('Failed to parse remarks JSON, falling back to legacy single item format:', e);
    }

    setRemarks(userRemarksText || 'Annual Membership Fee');

    if (parsedItems.length > 0) {
      setFeeItems(parsedItems);
      const totalDisc = parsedItems.reduce((acc, item) => acc + item.discount, 0);
      const totalFn = parsedItems.reduce((acc, item) => acc + item.fine, 0);
      const totalNet = parsedItems.reduce((acc, item) => acc + item.netAmount, 0);
      setDiscountPercent(totalDisc);
      setFineAmount(totalFn);
      setPaidAmount(totalNet);
    } else {
      // Legacy fallback
      const baseAmt = parseFloat(feeRecord.amount) || 0;
      const conc = parseFloat(feeRecord.concession) || 0;
      const fn = parseFloat(feeRecord.fine) || 0;
      const net = baseAmt - conc + fn;

      const loadedItem = {
        id: 1,
        feeType: feeRecord.fee_type,
        fromDate: feeRecord.from_date ? (feeRecord.from_date.includes('T') ? feeRecord.from_date.split('T')[0] : feeRecord.from_date) : '2024-04-01',
        toDate: feeRecord.to_date ? (feeRecord.to_date.includes('T') ? feeRecord.to_date.split('T')[0] : feeRecord.to_date) : '2025-03-31',
        amount: baseAmt,
        discount: conc,
        fine: fn,
        netAmount: net
      };
      setFeeItems([loadedItem]);
      setDiscountPercent(conc);
      setFineAmount(fn);
      setPaidAmount(net);
    }
  };

  // Add / Edit Fee items locally in table
  const handleAddFeeItem = () => {
    const newId = feeItems.length + 1;
    const newItem = {
      id: newId,
      feeType: '',
      fromDate: '01/04/2024',
      toDate: '31/03/2025',
      amount: 0,
      discount: 0,
      fine: 0,
      netAmount: 0
    };
    setFeeItems([...feeItems, newItem]);
  };

  const handleDeleteFeeItem = (id) => {
    setFeeItems(feeItems.filter(item => item.id !== id));
  };

  // Save payment to DB (handles POST for new entry and PUT for editing details)
  const handleSavePayment = async (shouldPrint = false) => {
    if (!selectedMember && !memberSearchQuery) {
      alert('Please select or search a member first!');
      return;
    }

    try {
      const parsedPaidDate = receiptDate; // Already YYYY-MM-DD
      const url = editingPayment 
        ? `/api/fees/${editingPayment.id}`
        : '/api/fees';
      const method = editingPayment ? 'PUT' : 'POST';

      const remarksJSON = JSON.stringify({
        userRemarks: remarks,
        items: feeItems.map(item => ({
          feeType: item.feeType,
          fromDate: item.fromDate,
          toDate: item.toDate,
          amount: parseFloat(item.amount) || 0,
          discount: parseFloat(item.discount) || 0,
          fine: parseFloat(item.fine) || 0
        }))
      });

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          member_id: selectedMember?.id || 3, // Fallback to index if dummy
          fee_type: feeItems[0]?.feeType || remarks,
          amount: parseFloat(feeItems.reduce((acc, item) => acc + (parseFloat(item.amount) || 0), 0)),
          paid_date: parsedPaidDate,
          financial_year: selectedFinancialYear || '2024-2025',
          payment_mode: paymentMode,
          transaction_no: referenceNo,
          from_date: feeItems[0] ? (feeItems[0].fromDate.includes('/') ? feeItems[0].fromDate.split('/').reverse().join('-') : feeItems[0].fromDate) : (settings?.financial_year?.start_date || '2024-04-01'),
          to_date: feeItems[0] ? (feeItems[0].toDate.includes('/') ? feeItems[0].toDate.split('/').reverse().join('-') : feeItems[0].toDate) : (settings?.financial_year?.end_date || '2025-03-31'),
          due_date: settings?.financial_year?.end_date || '2025-03-31',
          concession: parseFloat(discountPercent),
          fine: parseFloat(fineAmount),
          remarks: remarksJSON
        })
      });

      if (response.ok) {
        alert(editingPayment ? 'Receipt details updated successfully!' : 'Payment ledger saved successfully!');
        if (shouldPrint) {
          window.print();
        }
        if (editingPayment) {
          setEditingPayment(null);
          handleClear();
          setCurrentPage('payments');
        } else {
          handleClear(); // Clear all old receipt entry details
          loadInitialData(); // Reload table logs
        }
      } else {
        const err = await response.json();
        alert('Error saving details: ' + err.message);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to backend api database.');
    }
  };

  // Clear Form fields
  const handleClear = () => {
    setSelectedMember(null);
    setMemberSearchQuery('');
    setMemberName('');
    setMobileNumber('');
    setMembershipType('Annual Member');
    setMemberStatus('Active');
    setMemberAddress('');
    setFatherName('');
    setBloodGroup('');
    setMemberPhoto('');
    setFeeItems([{
      id: 1,
      feeType: '',
      fromDate: '01/04/2024',
      toDate: '31/03/2025',
      amount: 0,
      discount: 0,
      fine: 0,
      netAmount: 0
    }]);
    setDiscountPercent(0);
    setFineAmount(0);
    setPaidAmount(0);
    setReferenceNo('-');
    setRemarks('Annual Membership Fee');
    if (editingPayment) {
      setEditingPayment(null);
      setCurrentPage('payments');
    }
  };

  // Trigger WhatsApp greeting simulator
  const handleSendWhatsApp = () => {
    if (!mobileNumber) return alert('Mobile number not available!');
    const associationName = settings?.sangam_details?.name_en || 'Main Bazaar Merchants Association';
    const msgText = `Dear ${memberName}, we have received your payment of Rs.${paidAmount} towards ${remarks}. Receipt No: ${receiptNo}. Thank you! - ${associationName}.`;
    const waUrl = `https://api.whatsapp.com/send?phone=91${mobileNumber}&text=${encodeURIComponent(msgText)}`;
    window.open(waUrl, '_blank');
  };

  // Global Keyboard Shortcuts (F2, F3, F5, F6, ESC)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        handleSavePayment(false);
      } else if (e.key === 'F3') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'F5') {
        e.preventDefault();
        handleSavePayment(true);
      } else if (e.key === 'F6') {
        e.preventDefault();
        window.print();
      } else if (e.key === 'Escape') {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedMember, receiptDate, paidAmount, paymentMode, referenceNo, remarks, feeItems, discountPercent, fineAmount]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '10px 15px', backgroundColor: '#f4f6fa', minHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
      
      {editingPayment && (
        <div className="no-print" style={{ backgroundColor: '#fff3cd', color: '#856404', padding: '10px 15px', borderRadius: '8px', border: '1px solid #ffeeba', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
          <span>⚠️ EDIT MODE: Modifying Receipt Details for {editingPayment.receipt_no} / ரசீது திருத்தப் பயன்முறை</span>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '3px 10px', fontSize: '0.72rem', color: '#856404', borderColor: '#ffeeba', marginBottom: 0 }}
            onClick={handleClear}
          >
            Cancel Edit / ரத்து செய்
          </button>
        </div>
      )}

      {/* Title & Quick Navigation Top Row */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '10px 15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <FileText size={18} style={{ color: '#0d2c6c' }} />
          <h3 style={{ color: '#0d2c6c', margin: 0, fontWeight: 850, fontSize: '1.02rem' }}>Payments / Collection Entry</h3>
        </div>
        <button className="btn btn-secondary" onClick={() => setCurrentPage('dashboard')} style={{ marginBottom: 0, padding: '5px 12px', fontSize: '0.78rem' }}>
          Back to Dashboard
        </button>
      </div>

      {/* Row 1: Quick Member Search bar (Full width) */}
      <div className="glass-panel suggestions-container no-print" style={{ padding: '12px 15px', backgroundColor: '#fff', position: 'relative', display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#0d2c6c', margin: 0 }}>உறுப்பினர் தேடல் / Quick Member Search (Name, ID, Phone)</label>
        <div style={{ position: 'relative', width: '100%' }}>
          <input 
            type="text" 
            className="form-control" 
            style={{ paddingLeft: '35px', paddingRight: '40px', fontSize: '0.88rem', height: '38px', marginBottom: 0, width: '100%', borderRadius: '6px', border: '1.5px solid #cbd5e1' }} 
            value={memberSearchQuery} 
            onChange={(e) => { setMemberSearchQuery(e.target.value); setShowSuggestions(true); }} 
            placeholder="உறுப்பினர் பெயர், எண் அல்லது மொபைல் எண்ணை உள்ளிடவும் (e.g. ராஜேஷ், MBV-1001, 987654...)" 
            onKeyDown={(e) => e.key === 'Enter' && handleMemberSearch()}
            onFocus={() => setShowSuggestions(true)}
          />
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '10px', color: '#64748b' }} />
          {memberSearchQuery && (
            <button 
              type="button" 
              onClick={() => { setMemberSearchQuery(''); setSelectedMember(null); setFeeItems([]); }} 
              style={{ position: 'absolute', right: '12px', top: '9px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '1rem' }}
            >
              ✕
            </button>
          )}
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '64px',
            left: '15px',
            right: '15px',
            backgroundColor: '#fff',
            border: '1.5px solid #cbd5e1',
            borderRadius: '8px',
            boxShadow: '0 8px 24px rgba(15, 32, 66, 0.18)',
            zIndex: 1000,
            maxHeight: '260px',
            overflowY: 'auto'
          }}>
            {suggestions.map((m) => (
              <div 
                key={m.id}
                onClick={() => selectMember(m)}
                style={{
                  padding: '10px 15px',
                  borderBottom: '1px solid #f1f5f9',
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fff'}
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
            ))}
          </div>
        )}
      </div>

      {/* Row 2: Billing & Member Headers (Horizontal Grid Row) */}
      <div className="glass-panel no-print" style={{ padding: '15px', backgroundColor: '#fff', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', textAlign: 'left', fontSize: '0.78rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        
        {/* Member fields */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Member ID</label>
          <input type="text" className="form-control" style={{ padding: '4px 8px', fontSize: '0.78rem', height: '28px', backgroundColor: '#f1f5f9', border: '1.5px solid #cbd5e1' }} readOnly value={selectedMember ? selectedMember.member_no : ''} placeholder="Auto" />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Member Name</label>
          <input type="text" className="form-control" style={{ padding: '4px 8px', fontSize: '0.78rem', height: '28px', border: '1.5px solid #cbd5e1' }} value={memberName} onChange={(e) => setMemberName(e.target.value)} />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Mobile Number</label>
          <input type="text" className="form-control" style={{ padding: '4px 8px', fontSize: '0.78rem', height: '28px', border: '1.5px solid #cbd5e1' }} value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Membership Type</label>
          <input type="text" className="form-control" style={{ padding: '4px 8px', fontSize: '0.78rem', height: '28px', backgroundColor: '#f1f5f9', border: '1.5px solid #cbd5e1' }} readOnly value={membershipType} />
        </div>

        {/* Invoice details */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Financial Year</label>
          <select className="form-control" style={{ padding: '2px 6px', fontSize: '0.78rem', height: '28px', border: '1.5px solid #cbd5e1' }} value={selectedFinancialYear} onChange={(e) => setSelectedFinancialYear(e.target.value)}>
            {(settings?.financial_years || []).length > 0 ? (
              settings.financial_years.map(fy => (
                <option key={fy.id} value={fy.year}>{fy.year}</option>
              ))
            ) : (
              <option value="2024-2025">2024-2025</option>
            )}
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Receipt No *</label>
          <div style={{ display: 'flex', gap: '3px' }}>
            <input type="text" className="form-control" style={{ padding: '4px 8px', fontSize: '0.78rem', height: '28px', border: '1.5px solid #cbd5e1' }} value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} />
            <button type="button" className="btn btn-primary" style={{ padding: '3px 6px', height: '28px', marginBottom: 0 }} onClick={handleReceiptSearch}><Search size={12} /></button>
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Receipt Date</label>
          <input type="date" className="form-control" style={{ padding: '4px 8px', fontSize: '0.78rem', height: '28px', border: '1.5px solid #cbd5e1' }} value={receiptDate} onChange={(e) => setReceiptDate(e.target.value)} />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Payment Mode</label>
          <select className="form-control" style={{ padding: '2px 6px', fontSize: '0.78rem', height: '28px', border: '1.5px solid #cbd5e1' }} value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Cheque">Cheque</option>
            <option value="UPI">UPI</option>
          </select>
        </div>

      </div>

      {/* Row 3: Fees Details Grid Table Section (Full Width!) */}
      <div className="glass-panel no-print" style={{ padding: '15px', backgroundColor: '#fff', textAlign: 'left', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid #eee', paddingBottom: '5px' }}>
          <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.82rem' }}>Fees details list (Horizontal Billing Table)</h4>
          <button className="btn btn-success" style={{ padding: '3px 12px', fontSize: '0.72rem', backgroundColor: '#2e7d32', marginBottom: 0 }} onClick={handleAddFeeItem}>+ Add Row</button>
        </div>

        <div className="custom-table-container" style={{ maxHeight: 'none', overflowY: 'visible' }}>
          <table className="custom-table" style={{ fontSize: '0.78rem' }}>
            <thead style={{ backgroundColor: '#0d2c6c', color: 'white' }}>
              <tr>
                <th style={{ width: '50px', textAlign: 'center', padding: '10px 8px' }}>#</th>
                <th style={{ width: '45%', padding: '10px 12px' }}>Fee Type / கட்டண வகை</th>
                <th style={{ textAlign: 'right', width: '180px', padding: '10px 12px' }}>Amount / தொகை (₹)</th>
                <th style={{ textAlign: 'right', width: '140px', padding: '10px 12px' }}>Discount / தள்ளுபடி (₹)</th>
                <th style={{ textAlign: 'right', width: '140px', padding: '10px 12px' }}>Fine / அபராதம் (₹)</th>
                <th style={{ textAlign: 'right', width: '180px', padding: '10px 12px' }}>Net Amount / நிகரத் தொகை (₹)</th>
                <th style={{ width: '80px', textAlign: 'center', padding: '10px 8px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {feeItems.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: '#888', padding: '15px' }}>No fees added. Select a member or click + Add Row.</td></tr>
              ) : (
                feeItems.map((item, idx) => (
                  <tr key={item.id}>
                    <td style={{ verticalAlign: 'middle', fontSize: '0.85rem' }}>{idx + 1}</td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <select 
                        style={{ border: '1.5px solid #cbd5e1', borderRadius: '6px', padding: '6px 10px', fontSize: '0.82rem', height: '36px', width: '100%', fontWeight: '600', color: '#0d2c6c', outline: 'none' }}
                        value={item.feeType}
                        onChange={(e) => {
                          const selectedType = e.target.value;
                          const updated = [...feeItems];
                          updated[idx].feeType = selectedType;
                          
                          let matchedAmount = 0;
                          let isDonation = selectedType.includes('நன்கொடை') || selectedType.toLowerCase().includes('donation') || selectedType.includes('Nankodai');
                          
                          if (!isDonation && settings?.fee_types) {
                            const found = settings.fee_types.find(f => f.type === selectedType);
                            if (found) {
                              matchedAmount = found.amount;
                            }
                          }
                          
                          updated[idx].amount = matchedAmount;
                          updated[idx].netAmount = matchedAmount - updated[idx].discount + updated[idx].fine;
                          setFeeItems(updated);
                        }}
                      >
                        <option value="">-- select fee --</option>
                        {(settings?.fee_types || []).filter(f => f.status === 'Active').map(f => (
                          <option key={f.id} value={f.type}>{f.type}</option>
                        ))}
                        <option value="நன்கொடை / Donation">நன்கொடை / Donation</option>
                      </select>
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <input 
                        type="number" 
                        style={{ 
                          border: '1.5px solid #cbd5e1', 
                          borderRadius: '6px', 
                          width: '100%', 
                          textAlign: 'right', 
                          fontSize: '0.82rem',
                          fontWeight: '600',
                          height: '36px',
                          padding: '6px 10px',
                          outline: 'none',
                          backgroundColor: (item.feeType.includes('நன்கொடை') || item.feeType.toLowerCase().includes('donation') || item.feeType.includes('Nankodai')) ? '#fff' : '#f1f5f9'
                        }} 
                        value={item.amount} 
                        readOnly={!(item.feeType.includes('நன்கொடை') || item.feeType.toLowerCase().includes('donation') || item.feeType.includes('Nankodai'))}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          const updated = [...feeItems];
                          updated[idx].amount = val;
                          updated[idx].netAmount = val - updated[idx].discount + updated[idx].fine;
                          setFeeItems(updated);
                        }} 
                      />
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>
                       <input 
                         type="number" 
                         style={{ 
                           border: '1.5px solid #cbd5e1', 
                           borderRadius: '6px', 
                           width: '100%', 
                           textAlign: 'right', 
                           fontSize: '0.82rem',
                           fontWeight: '600',
                           height: '36px',
                           padding: '6px 10px',
                           outline: 'none'
                         }} 
                         value={item.discount} 
                         onChange={(e) => {
                           const val = parseFloat(e.target.value) || 0;
                           const updated = [...feeItems];
                           updated[idx].discount = val;
                           updated[idx].netAmount = updated[idx].amount - val + updated[idx].fine;
                           setFeeItems(updated);
                         }} 
                       />
                     </td>
                     <td style={{ verticalAlign: 'middle' }}>
                       <input 
                         type="number" 
                         style={{ 
                           border: '1.5px solid #cbd5e1', 
                           borderRadius: '6px', 
                           width: '100%', 
                           textAlign: 'right', 
                           fontSize: '0.82rem',
                           fontWeight: '600',
                           height: '36px',
                           padding: '6px 10px',
                           outline: 'none'
                         }} 
                         value={item.fine} 
                         onChange={(e) => {
                           const val = parseFloat(e.target.value) || 0;
                           const updated = [...feeItems];
                           updated[idx].fine = val;
                           updated[idx].netAmount = updated[idx].amount - updated[idx].discount + val;
                           setFeeItems(updated);
                         }} 
                       />
                     </td>
                     <td style={{ verticalAlign: 'middle', textAlign: 'right', fontSize: '0.88rem' }}><strong>{item.netAmount.toFixed(2)}</strong></td>
                    <td style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                      <button className="btn btn-secondary" style={{ padding: '6px 8px', height: '36px', marginBottom: 0 }} onClick={() => handleDeleteFeeItem(item.id)}><Trash2 size={13} style={{ color: 'var(--danger)' }} /></button>
                    </td>
                  </tr>
                ))
              )}
              {feeItems.length > 0 && (
                <tr style={{ fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>
                  <td colSpan="2">Total</td>
                  <td style={{ textAlign: 'right' }}>{feeItems.reduce((acc, item) => acc + (parseFloat(item.amount) || 0), 0).toFixed(2)}</td>
                  <td style={{ textAlign: 'right' }}>{discountPercent.toFixed(2)}</td>
                  <td style={{ textAlign: 'right' }}>{fineAmount.toFixed(2)}</td>
                  <td style={{ textAlign: 'right' }}>{totalAmount.toFixed(2)}</td>
                  <td></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 4: Remarks, Reference No & Primary Action Buttons (Full Width Layout) */}
      <div className="no-print" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        backgroundColor: '#fff', 
        padding: '15px 20px', 
        borderRadius: '12px', 
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)',
        border: '1px solid #f1f5f9',
        marginTop: '15px',
        textAlign: 'left',
        gap: '20px'
      }}>
        
        {/* Left Side: Remarks & Reference No (Stretch remarks to max possible length) */}
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flex: 1 }}>
          <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
            <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 700, margin: 0, color: '#0d2c6c', whiteSpace: 'nowrap' }}>Remarks:</label>
            <input 
              type="text" 
              className="form-control" 
              style={{ padding: '6px 12px', fontSize: '0.82rem', height: '36px', border: '1.5px solid #cbd5e1', borderRadius: '6px', width: '100%', outline: 'none' }} 
              value={remarks} 
              onChange={(e) => setRemarks(e.target.value)} 
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '10px', width: '280px' }}>
            <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 700, margin: 0, color: '#0d2c6c', whiteSpace: 'nowrap' }}>Ref No / Txn ID:</label>
            <input 
              type="text" 
              className="form-control" 
              style={{ padding: '6px 12px', fontSize: '0.82rem', height: '36px', border: '1.5px solid #cbd5e1', borderRadius: '6px', width: '100%', outline: 'none' }} 
              value={referenceNo} 
              onChange={(e) => setReferenceNo(e.target.value)} 
            />
          </div>
        </div>

        {/* Right Side: The 3 requested primary billing buttons */}
        <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
          {/* CANCEL */}
          <button 
            className="btn" 
            style={{ 
              backgroundColor: '#ef4444', 
              color: 'white', 
              padding: '8px 24px', 
              fontSize: '0.85rem', 
              fontWeight: 'bold', 
              borderRadius: '6px', 
              border: 'none', 
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              height: '38px', 
              marginBottom: 0,
              boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)',
              transition: 'background-color 0.2s'
            }} 
            onClick={handleClear}
          >
            <X size={16} />
            {editingPayment ? 'CANCEL EDIT' : 'CANCEL'}
          </button>
          
          {/* SAVE */}
          <button 
            className="btn" 
            style={{ 
              backgroundColor: '#3b82f6', 
              color: 'white', 
              padding: '8px 24px', 
              fontSize: '0.85rem', 
              fontWeight: 'bold', 
              borderRadius: '6px', 
              border: 'none', 
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              height: '38px', 
              marginBottom: 0,
              boxShadow: '0 2px 4px rgba(59, 130, 246, 0.2)',
              transition: 'background-color 0.2s'
            }} 
            onClick={() => handleSavePayment(false)}
          >
            <Save size={16} />
            {editingPayment ? 'UPDATE' : 'SAVE'}
          </button>
          
          {/* SAVE AND PRINT */}
          <button 
            className="btn" 
            style={{ 
              backgroundColor: '#22c55e', 
              color: 'white', 
              padding: '8px 24px', 
              fontSize: '0.85rem', 
              fontWeight: 'bold', 
              borderRadius: '6px', 
              border: 'none', 
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              height: '38px', 
              marginBottom: 0,
              boxShadow: '0 2px 4px rgba(34, 197, 94, 0.2)',
              transition: 'background-color 0.2s'
            }} 
            onClick={() => handleSavePayment(true)}
          >
            <Printer size={16} />
            {editingPayment ? 'UPDATE AND PRINT' : 'SAVE AND PRINT'}
          </button>
        </div>

      </div>

      {/* Live Print Preview Section below the buttons */}
      <div className="no-print" style={{ marginTop: '25px', display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'left' }}>
        
        {/* Language Selection Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0d2c6c', paddingBottom: '8px' }}>
          <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>Receipt Live Print Previews / ரசீது அச்சு முன்னோட்டம்</h4>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#475569' }}>Print Language / அச்சு மொழி:</span>
            <button 
              onClick={() => setPrintLanguage('en')} 
              style={{ 
                padding: '4px 12px', 
                fontSize: '0.76rem', 
                fontWeight: 'bold', 
                borderRadius: '6px', 
                border: '1.5px solid #3b82f6', 
                cursor: 'pointer',
                backgroundColor: printLanguage === 'en' ? '#3b82f6' : '#fff',
                color: printLanguage === 'en' ? '#fff' : '#3b82f6',
                transition: 'all 0.2s',
                marginBottom: 0
              }}
            >
              ENGLISH / ஆங்கிலம்
            </button>
            <button 
              onClick={() => setPrintLanguage('ta')} 
              style={{ 
                padding: '4px 12px', 
                fontSize: '0.76rem', 
                fontWeight: 'bold', 
                borderRadius: '6px', 
                border: '1.5px solid #3b82f6', 
                cursor: 'pointer',
                backgroundColor: printLanguage === 'ta' ? '#3b82f6' : '#fff',
                color: printLanguage === 'ta' ? '#fff' : '#3b82f6',
                transition: 'all 0.2s',
                marginBottom: 0
              }}
            >
              TAMIL / தமிழ்
            </button>
            <button 
              onClick={handleSavePrintPreference}
              style={{ 
                padding: '4px 14px', 
                fontSize: '0.76rem', 
                fontWeight: 'bold', 
                borderRadius: '6px', 
                border: settings?.receipt_print_preference?.language === printLanguage ? '1.5px solid #cbd5e1' : '1.5px solid #22c55e', 
                cursor: 'pointer',
                backgroundColor: settings?.receipt_print_preference?.language === printLanguage ? '#f8fafc' : '#22c55e',
                color: settings?.receipt_print_preference?.language === printLanguage ? '#64748b' : '#fff',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                pointerEvents: settings?.receipt_print_preference?.language === printLanguage ? 'none' : 'auto',
                opacity: settings?.receipt_print_preference?.language === printLanguage ? 0.7 : 1
              }}
            >
              💾 Save Changes / சேமிக்கவும்
            </button>
          </div>
        </div>

        {/* Side-by-Side Dual Previews */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', backgroundColor: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1.5px dashed #cbd5e1' }}>
          
          {/* 1. English Preview Panel */}
          <div 
            onClick={() => setPrintLanguage('en')}
            style={{
              position: 'relative',
              cursor: 'pointer',
              border: printLanguage === 'en' ? '2.5px solid #3b82f6' : '1.5px solid #cbd5e1',
              borderRadius: '8px',
              padding: '20px',
              backgroundColor: '#fff',
              fontFamily: 'Segoe UI, Arial, sans-serif',
              color: '#000',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '4.9in',
              boxSizing: 'border-box',
              gap: '8px',
              boxShadow: printLanguage === 'en' ? '0 10px 15px -3px rgba(59, 130, 246, 0.15)' : 'none',
              transform: printLanguage === 'en' ? 'scale(1.01)' : 'scale(1)',
              transition: 'all 0.2s'
            }}
          >
            {printLanguage === 'en' && (
              <span style={{ position: 'absolute', top: '-10px', left: '15px', backgroundColor: '#3b82f6', color: '#fff', fontSize: '0.62rem', fontWeight: 'bold', padding: '2px 8px', borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Selected for Print / அச்சிட தேர்ந்தெடுக்கப்பட்டது
              </span>
            )}
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', paddingBottom: '6px' }}>
              <div style={{ flexShrink: 0 }}>
                {settings?.sangam_details?.logo_path ? (
                  <img 
                    src={settings.sangam_details.logo_path} 
                    alt="Logo" 
                    style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #000' }}
                  />
                ) : (
                  <div style={{ width: '90px', height: '90px', borderRadius: '50%', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.4rem', color: '#fff' }}>⚖️</div>
                )}
              </div>

              <div style={{ flex: 1, textAlign: 'center', lineHeight: '1.2' }}>
                <h3 style={{ margin: '0 0 2px 0', fontSize: '1.25rem', color: '#000', fontWeight: 'bold', textTransform: 'uppercase' }}>
                  {settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்'}
                </h3>
                <h4 style={{ margin: '0 0 2px 0', fontSize: '0.92rem', color: '#000', fontWeight: 'bold' }}>
                  {settings?.sangam_details?.name_en || 'MAIN BAZAAR VYABARIGAL SANGAM'}
                </h4>
                <div style={{ fontSize: '0.72rem', color: '#000', fontWeight: 'bold' }}>
                  {settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'}
                </div>
                <div style={{ fontSize: '0.66rem', color: '#000', fontWeight: 'bold', marginTop: '3px' }}>
                  Ph: {settings?.sangam_details?.phone || '7871752020'}
                </div>
              </div>

              <div style={{ flexShrink: 0 }}>
                <div style={{ width: '100px', height: '120px', border: '1px solid #000', borderRadius: '3px', overflow: 'hidden', backgroundColor: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {memberPhoto ? (
                    <img src={memberPhoto.startsWith('http') || memberPhoto.startsWith('/') || memberPhoto.startsWith('data:') ? memberPhoto : `${window.location.origin}${memberPhoto}`} alt="Member" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '0.85rem', color: '#888', textAlign: 'center' }}>NO PHOTO</span>
                  )}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontSize: '0.62rem', padding: '2px 5px', lineHeight: '1.3', gap: '5px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                <div>
                  <strong>President (தலைவர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{president.name || '-'}</div>
                  {president.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {president.mobile}</div>}
                </div>
                <div>
                  <strong>Vice President (துணைத் தலைவர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{vicePresident.name || '-'}</div>
                  {vicePresident.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {vicePresident.mobile}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'center' }}>
                <div>
                  <strong>Secretary (செயலாளர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{secretary.name || '-'}</div>
                  {secretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {secretary.mobile}</div>}
                </div>
                <div>
                  <strong>Joint Secretary (துணைச் செயலாளர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{viceSecretary.name || '-'}</div>
                  {viceSecretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {viceSecretary.mobile}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'right' }}>
                <div>
                  <strong>Treasurer (பொருளாளர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{treasurer.name || '-'}</div>
                  {treasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {treasurer.mobile}</div>}
                </div>
                <div>
                  <strong>Joint Treasurer (துணைப் பொருளாளர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{jointTreasurer.name || '-'}</div>
                  {jointTreasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {jointTreasurer.mobile}</div>}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 'bold', padding: '2px 5px' }}>
              <span>RECEIPT NO: {receiptNo}</span>
              <span>DATE: {receiptDate ? receiptDate.split('-').reverse().join('/') : ''}</span>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

            <div style={{ padding: '2px 5px', fontSize: '0.72rem', lineHeight: '1.4' }}>
              Received with thanks from Thiru/Tmt/Selvi <span style={{ fontSize: '0.92rem', fontWeight: 'bold', textDecoration: 'underline' }}>{memberName || '_______________________'}</span> (Member ID: <span style={{ fontSize: '0.92rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedMember?.member_no || '______'}</span> / Mobile: <span style={{ fontSize: '0.92rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedMember?.mobile_number || selectedMember?.whatsapp_number || '__________'}</span>) towards:
            </div>

            <div style={{ padding: '4px 5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {feeItems.length === 0 ? (
                <div style={{ color: '#888', fontStyle: 'italic', fontSize: '0.7rem' }}>No fees collected.</div>
              ) : (
                feeItems.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', padding: '1px 0' }}>
                    <span style={{ fontWeight: 'bold' }}>{item.feeType || 'Fee Item'}</span>
                    <span style={{ flex: 1, borderBottom: '1px dashed #000', margin: '0 8px', height: '8px' }}></span>
                    <span style={{ fontWeight: 'bold' }}>Rs. {parseFloat(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))
              )}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', padding: '2px 5px', fontSize: '0.72rem' }}>
              {discountPercent > 0 && (
                <div style={{ color: '#d32f2f' }}>Discount: -Rs. {discountPercent.toFixed(2)}</div>
              )}
              {fineAmount > 0 && (
                <div style={{ color: '#2e7d32' }}>Fine: +Rs. {fineAmount.toFixed(2)}</div>
              )}
              <div style={{ fontSize: '0.8rem', fontWeight: 'bold', borderTop: '1px solid #000', paddingTop: '2px' }}>
                TOTAL PAID: Rs. {parseFloat(paidAmount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div style={{ padding: '2px 5px', fontSize: '0.68rem' }}>
              <strong>Rupees in Words:</strong> <span style={{ fontStyle: 'italic', textDecoration: 'underline' }}>{numberToWords(paidAmount)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '15px', padding: '0 5px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '0.62rem', gap: '3px', marginBottom: '4px' }}>
                <strong style={{ textTransform: 'uppercase', fontSize: '0.66rem' }}>Cashier (வசூலிப்பவர்)</strong>
                <div style={{ marginTop: '2px' }}>Name / பெயர்: __________________</div>
                <div style={{ marginTop: '2px' }}>ID No / எண்: ___________________</div>
              </div>

              <div style={{ width: '70px', height: '40px', border: '1px dashed #000', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.58rem', color: '#000', textTransform: 'uppercase', fontWeight: 'bold', transform: 'rotate(-4deg)' }}>Seal / Stamp</div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {treasurer.signature && (
                  <img src={treasurer.signature} alt="Signature" style={{ height: '30px', objectFit: 'contain', marginBottom: '-5px', maxWidth: '110px' }} />
                )}
                <div style={{ width: '110px', borderTop: '1px solid #000', marginTop: treasurer.signature ? '5px' : '20px' }}></div>
                <span style={{ fontSize: '0.66rem', fontWeight: 'bold', marginTop: '2px' }}>Treasurer Signature</span>
                {treasurer.name && (
                  <span style={{ fontSize: '0.62rem', fontWeight: 'bold', marginTop: '1px' }}>{treasurer.name}</span>
                )}
                {treasurer.mobile && (
                  <span style={{ fontSize: '0.58rem', color: '#000' }}>Mob: {treasurer.mobile}</span>
                )}
              </div>
            </div>
          </div>

          {/* 2. Tamil Preview Panel */}
          <div 
            onClick={() => setPrintLanguage('ta')}
            style={{
              position: 'relative',
              cursor: 'pointer',
              border: printLanguage === 'ta' ? '2.5px solid #3b82f6' : '1.5px solid #cbd5e1',
              borderRadius: '8px',
              padding: '20px',
              backgroundColor: '#fff',
              fontFamily: 'Nirmala UI, Arial, sans-serif',
              color: '#000',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '4.9in',
              boxSizing: 'border-box',
              gap: '8px',
              boxShadow: printLanguage === 'ta' ? '0 10px 15px -3px rgba(59, 130, 246, 0.15)' : 'none',
              transform: printLanguage === 'ta' ? 'scale(1.01)' : 'scale(1)',
              transition: 'all 0.2s'
            }}
          >
            {printLanguage === 'ta' && (
              <span style={{ position: 'absolute', top: '-10px', left: '15px', backgroundColor: '#3b82f6', color: '#fff', fontSize: '0.62rem', fontWeight: 'bold', padding: '2px 8px', borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Selected for Print / அச்சிட தேர்ந்தெடுக்கப்பட்டது
              </span>
            )}
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', paddingBottom: '6px' }}>
              <div style={{ flexShrink: 0 }}>
                {settings?.sangam_details?.logo_path ? (
                  <img 
                    src={settings.sangam_details.logo_path} 
                    alt="Logo" 
                    style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #000' }}
                  />
                ) : (
                  <div style={{ width: '90px', height: '90px', borderRadius: '50%', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.4rem', color: '#fff' }}>⚖️</div>
                )}
              </div>

              <div style={{ flex: 1, textAlign: 'center', lineHeight: '1.2' }}>
                <h3 style={{ margin: '0 0 2px 0', fontSize: '1.25rem', color: '#000', fontWeight: 'bold' }}>
                  {settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்'}
                </h3>
                <h4 style={{ margin: '0 0 2px 0', fontSize: '0.92rem', color: '#000', fontWeight: 'bold' }}>
                  விருதுநகர் - 626 001.
                </h4>
                <div style={{ fontSize: '0.72rem', color: '#000', fontWeight: 'bold' }}>
                  {settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'}
                </div>
                <div style={{ fontSize: '0.66rem', color: '#000', fontWeight: 'bold', marginTop: '3px' }}>
                  Ph: {settings?.sangam_details?.phone || '7871752020'}
                </div>
              </div>

              <div style={{ flexShrink: 0 }}>
                <div style={{ width: '100px', height: '120px', border: '1px solid #000', borderRadius: '3px', overflow: 'hidden', backgroundColor: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {memberPhoto ? (
                    <img src={memberPhoto.startsWith('http') || memberPhoto.startsWith('/') || memberPhoto.startsWith('data:') ? memberPhoto : `${window.location.origin}${memberPhoto}`} alt="Member" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '0.85rem', color: '#888', textAlign: 'center' }}>படம் இல்லை</span>
                  )}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontSize: '0.62rem', padding: '2px 5px', lineHeight: '1.3', gap: '5px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                <div>
                  <strong>தலைவர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{president.name || '-'}</div>
                  {president.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {president.mobile}</div>}
                </div>
                <div>
                  <strong>துணைத் தலைவர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{vicePresident.name || '-'}</div>
                  {vicePresident.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {vicePresident.mobile}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'center' }}>
                <div>
                  <strong>செயலாளர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{secretary.name || '-'}</div>
                  {secretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {secretary.mobile}</div>}
                </div>
                <div>
                  <strong>துணைச் செயலாளர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{viceSecretary.name || '-'}</div>
                  {viceSecretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {viceSecretary.mobile}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'right' }}>
                <div>
                  <strong>பொருளாளர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{treasurer.name || '-'}</div>
                  {treasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {treasurer.mobile}</div>}
                </div>
                <div>
                  <strong>துணைப் பொருளாளர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{jointTreasurer.name || '-'}</div>
                  {jointTreasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {jointTreasurer.mobile}</div>}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 'bold', padding: '2px 5px' }}>
              <span>ரசீது எண்: {receiptNo}</span>
              <span>தேதி: {receiptDate ? receiptDate.split('-').reverse().join('/') : ''}</span>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

            <div style={{ padding: '2px 5px', fontSize: '0.72rem', lineHeight: '1.4' }}>
              உறுப்பினர் <span style={{ fontSize: '0.92rem', fontWeight: 'bold', textDecoration: 'underline' }}>{memberName || '_______________________'}</span> (உறுப்பினர் எண்: <span style={{ fontSize: '0.92rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedMember?.member_no || '______'}</span> / அலைபேசி: <span style={{ fontSize: '0.92rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedMember?.mobile_number || selectedMember?.whatsapp_number || '__________'}</span>) என்பவரிடமிருந்து சங்கக் கட்டணமாகப் பெறப்பட்டது:
            </div>

            <div style={{ padding: '4px 5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {feeItems.length === 0 ? (
                <div style={{ color: '#888', fontStyle: 'italic', fontSize: '0.7rem' }}>கட்டண விவரங்கள் இல்லை.</div>
              ) : (
                feeItems.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', padding: '1px 0' }}>
                    <span style={{ fontWeight: 'bold' }}>{translateFeeType(item.feeType) || 'கட்டண வகை'}</span>
                    <span style={{ flex: 1, borderBottom: '1px dashed #000', margin: '0 8px', height: '8px' }}></span>
                    <span style={{ fontWeight: 'bold' }}>ரூ. {parseFloat(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))
              )}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', padding: '2px 5px', fontSize: '0.72rem' }}>
              {discountPercent > 0 && (
                <div style={{ color: '#d32f2f' }}>தள்ளுபடி: -ரூ. {discountPercent.toFixed(2)}</div>
              )}
              {fineAmount > 0 && (
                <div style={{ color: '#2e7d32' }}>அபராதம்: +ரூ. {fineAmount.toFixed(2)}</div>
              )}
              <div style={{ fontSize: '0.8rem', fontWeight: 'bold', borderTop: '1px solid #000', paddingTop: '2px' }}>
                மொத்தம் செலுத்தியது: ரூ. {parseFloat(paidAmount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div style={{ padding: '2px 5px', fontSize: '0.68rem' }}>
              <strong>தொகை (எழுத்தால்):</strong> <span style={{ fontStyle: 'italic', textDecoration: 'underline', fontWeight: '600' }}>{numberToWordsTamil(paidAmount)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '15px', padding: '0 5px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '0.62rem', gap: '3px', marginBottom: '4px' }}>
                <strong style={{ fontSize: '0.66rem' }}>வசூலிப்பவர் (Cashier)</strong>
                <div style={{ marginTop: '2px' }}>பெயர் / Name: __________________</div>
                <div style={{ marginTop: '2px' }}>எண் / ID No: ___________________</div>
              </div>

              <div style={{ width: '70px', height: '40px', border: '1px dashed #000', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.58rem', color: '#000', fontWeight: 'bold', transform: 'rotate(-4deg)' }}>முத்திரை</div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {treasurer.signature && (
                  <img src={treasurer.signature} alt="Signature" style={{ height: '30px', objectFit: 'contain', marginBottom: '-5px', maxWidth: '110px' }} />
                )}
                <div style={{ width: '110px', borderTop: '1px solid #000', marginTop: treasurer.signature ? '5px' : '20px' }}></div>
                <span style={{ fontSize: '0.66rem', fontWeight: 'bold', marginTop: '2px' }}>பொருளாளர் கையொப்பம்</span>
                {treasurer.name && (
                  <span style={{ fontSize: '0.62rem', fontWeight: 'bold', marginTop: '1px' }}>{treasurer.name}</span>
                )}
                {treasurer.mobile && (
                  <span style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {treasurer.mobile}</span>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Hidden print container: Only rendered and shown during printing */}
      <div className="print-only-container">
        {printLanguage === 'ta' ? (
          /* Tamil Printable Template */
          <div className="print-area" style={{
            border: '1.5px solid #000',
            padding: '20px',
            backgroundColor: '#fff',
            fontFamily: 'Nirmala UI, Arial, sans-serif',
            color: '#000',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '4.9in',
            boxSizing: 'border-box',
            gap: '8px',
            textAlign: 'left'
          }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', paddingBottom: '6px' }}>
              <div style={{ flexShrink: 0 }}>
                {settings?.sangam_details?.logo_path ? (
                  <img 
                    src={settings.sangam_details.logo_path} 
                    alt="Logo" 
                    style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #000' }}
                  />
                ) : (
                  <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', color: '#fff' }}>⚖️</div>
                )}
              </div>

              <div style={{ flex: 1, textAlign: 'center', lineHeight: '1.2' }}>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.35rem', color: '#000', fontWeight: 'bold' }}>
                  {settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்'}
                </h3>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '1.02rem', color: '#000', fontWeight: 'bold' }}>
                  விருதுநகர் - 626 001.
                </h4>
                <div style={{ fontSize: '0.8rem', color: '#000', fontWeight: 'bold' }}>
                  {settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'}
                </div>
                <div style={{ fontSize: '0.66rem', color: '#000', fontWeight: 'bold', marginTop: '3px' }}>
                  Ph: {settings?.sangam_details?.phone || '7871752020'}
                </div>
              </div>

              <div style={{ flexShrink: 0 }}>
                <div style={{
                  width: '100px', height: '120px', border: '1.5px solid #000', borderRadius: '3px', overflow: 'hidden', backgroundColor: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {memberPhoto ? (
                    <img src={memberPhoto.startsWith('http') || memberPhoto.startsWith('/') || memberPhoto.startsWith('data:') ? memberPhoto : `${window.location.origin}${memberPhoto}`} alt="Member" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '0.85rem', color: '#888', textAlign: 'center', padding: '2px' }}>படம் இல்லை</span>
                  )}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1.5px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontSize: '0.62rem', padding: '2px 5px', lineHeight: '1.3', gap: '5px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                <div>
                  <strong>தலைவர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{president.name || '-'}</div>
                  {president.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {president.mobile}</div>}
                </div>
                <div>
                  <strong>துணைத் தலைவர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{vicePresident.name || '-'}</div>
                  {vicePresident.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {vicePresident.mobile}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'center' }}>
                <div>
                  <strong>செயலாளர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{secretary.name || '-'}</div>
                  {secretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {secretary.mobile}</div>}
                </div>
                <div>
                  <strong>துணைச் செயலாளர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{viceSecretary.name || '-'}</div>
                  {viceSecretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {viceSecretary.mobile}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'right' }}>
                <div>
                  <strong>பொருளாளர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{treasurer.name || '-'}</div>
                  {treasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {treasurer.mobile}</div>}
                </div>
                <div>
                  <strong>துணைப் பொருளாளர்</strong>
                  <div style={{ fontWeight: 'bold' }}>{jointTreasurer.name || '-'}</div>
                  {jointTreasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>அலைபேசி: {jointTreasurer.mobile}</div>}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1.5px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 'bold', padding: '2px 5px' }}>
              <span>ரசீது எண்: {receiptNo}</span>
              <span>தேதி: {receiptDate ? receiptDate.split('-').reverse().join('/') : ''}</span>
            </div>

            <hr style={{ border: 'none', borderTop: '1.5px solid #000', margin: '2px 0' }} />

            <div style={{ padding: '4px 5px', fontSize: '0.75rem', lineHeight: '1.4' }}>
              உறுப்பினர் <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{memberName || '_______________________'}</span> (உறுப்பினர் எண்: <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedMember?.member_no || '______'}</span> / அலைபேசி: <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedMember?.mobile_number || selectedMember?.whatsapp_number || '__________'}</span>) என்பவரிடமிருந்து சங்கக் கட்டணமாகப் பெறப்பட்டது:
            </div>

            <div style={{ padding: '6px 5px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {feeItems.length === 0 ? (
                <div style={{ color: '#888', fontStyle: 'italic', fontSize: '0.72rem' }}>கட்டண விவரங்கள் இல்லை.</div>
              ) : (
                feeItems.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', padding: '2px 0' }}>
                    <span style={{ fontWeight: 'bold' }}>{translateFeeType(item.feeType) || 'கட்டண வகை'}</span>
                    <span style={{ flex: 1, borderBottom: '1px dashed #000', margin: '0 10px', height: '10px' }}></span>
                    <span style={{ fontWeight: 'bold' }}>ரூ. {parseFloat(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))
              )}
            </div>

            <hr style={{ border: 'none', borderTop: '1.5px solid #000', margin: '4px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px', padding: '2px 5px', fontSize: '0.74rem' }}>
              {discountPercent > 0 && (
                <div>தள்ளுபடி: -ரூ. {discountPercent.toFixed(2)}</div>
              )}
              {fineAmount > 0 && (
                <div>அபராதம்: +ரூ. {fineAmount.toFixed(2)}</div>
              )}
              <div style={{ fontSize: '0.88rem', fontWeight: 'bold', borderTop: '1.5px solid #000', paddingTop: '4px', marginTop: '2px' }}>
                மொத்தம் செலுத்தியது: ரூ. {parseFloat(paidAmount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div style={{ padding: '2px 5px', fontSize: '0.72rem' }}>
              <strong>தொகை (எழுத்தால்):</strong> <span style={{ fontStyle: 'italic', textDecoration: 'underline', fontWeight: '600' }}>{numberToWordsTamil(paidAmount)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '20px', padding: '0 5px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '0.62rem', gap: '3px', marginBottom: '4px' }}>
                <strong style={{ fontSize: '0.66rem' }}>வசூலிப்பவர் (Cashier)</strong>
                <div style={{ marginTop: '2px' }}>பெயர் / Name: __________________</div>
                <div style={{ marginTop: '2px' }}>எண் / ID No: ___________________</div>
              </div>

              <div style={{
                width: '80px', height: '50px', border: '1.5px dashed #000', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', color: '#000', fontWeight: 'bold', transform: 'rotate(-4deg)'
              }}>முத்திரை</div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {treasurer.signature && (
                  <img src={treasurer.signature} alt="Signature" style={{ height: '35px', objectFit: 'contain', marginBottom: '-5px', maxWidth: '130px' }} />
                )}
                <div style={{ width: '130px', borderTop: '1px solid #000', marginTop: treasurer.signature ? '5px' : '30px' }}></div>
                <span style={{ fontSize: '0.7rem', fontWeight: 'bold', marginTop: '3px' }}>பொருளாளர் கையொப்பம்</span>
                {treasurer.name && (
                  <span style={{ fontSize: '0.66rem', fontWeight: 'bold', marginTop: '2px' }}>{treasurer.name}</span>
                )}
                {treasurer.mobile && (
                  <span style={{ fontSize: '0.62rem', color: '#000' }}>அலைபேசி: {treasurer.mobile}</span>
                )}
              </div>
            </div>



          </div>
        ) : (
          /* English Printable Template */
          <div className="print-area" style={{
            border: '1.5px solid #000',
            padding: '20px',
            backgroundColor: '#fff',
            fontFamily: 'Segoe UI, Arial, sans-serif',
            color: '#000',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '4.9in',
            boxSizing: 'border-box',
            gap: '8px',
            textAlign: 'left'
          }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', paddingBottom: '6px' }}>
              <div style={{ flexShrink: 0 }}>
                {settings?.sangam_details?.logo_path ? (
                  <img 
                    src={settings.sangam_details.logo_path} 
                    alt="Logo" 
                    style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #000' }}
                  />
                ) : (
                  <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', color: '#fff' }}>⚖️</div>
                )}
              </div>

              <div style={{ flex: 1, textAlign: 'center', lineHeight: '1.2' }}>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.35rem', color: '#000', fontWeight: 'bold', textTransform: 'uppercase' }}>
                  {settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்'}
                </h3>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '1.02rem', color: '#000', fontWeight: 'bold' }}>
                  {settings?.sangam_details?.name_en || 'MAIN BAZAAR VYABARIGAL SANGAM'}
                </h4>
                <div style={{ fontSize: '0.8rem', color: '#000', fontWeight: 'bold' }}>
                  {settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.'}
                </div>
                <div style={{ fontSize: '0.66rem', color: '#000', fontWeight: 'bold', marginTop: '3px' }}>
                  Ph: {settings?.sangam_details?.phone || '7871752020'}
                </div>
              </div>

              <div style={{ flexShrink: 0 }}>
                <div style={{
                  width: '100px', height: '120px', border: '1.5px solid #000', borderRadius: '3px', overflow: 'hidden', backgroundColor: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {memberPhoto ? (
                    <img src={memberPhoto.startsWith('http') || memberPhoto.startsWith('/') || memberPhoto.startsWith('data:') ? memberPhoto : `${window.location.origin}${memberPhoto}`} alt="Member" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '0.85rem', color: '#888', textAlign: 'center', padding: '2px' }}>NO PHOTO</span>
                  )}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1.5px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontSize: '0.62rem', padding: '2px 5px', lineHeight: '1.3', gap: '5px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                <div>
                  <strong>President (தலைவர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{president.name || '-'}</div>
                  {president.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {president.mobile}</div>}
                </div>
                <div>
                  <strong>Vice President (துணைத் தலைவர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{vicePresident.name || '-'}</div>
                  {vicePresident.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {vicePresident.mobile}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'center' }}>
                <div>
                  <strong>Secretary (செயலாளர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{secretary.name || '-'}</div>
                  {secretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {secretary.mobile}</div>}
                </div>
                <div>
                  <strong>Joint Secretary (துணைச் செயலாளர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{viceSecretary.name || '-'}</div>
                  {viceSecretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {viceSecretary.mobile}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'right' }}>
                <div>
                  <strong>Treasurer (பொருளாளர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{treasurer.name || '-'}</div>
                  {treasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {treasurer.mobile}</div>}
                </div>
                <div>
                  <strong>Joint Treasurer (துணைப் பொருளாளர்)</strong>
                  <div style={{ fontWeight: 'bold' }}>{jointTreasurer.name || '-'}</div>
                  {jointTreasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>Ph: {jointTreasurer.mobile}</div>}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1.5px solid #000', margin: '2px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 'bold', padding: '2px 5px' }}>
              <span>RECEIPT NO: {receiptNo}</span>
              <span>DATE: {receiptDate ? receiptDate.split('-').reverse().join('/') : ''}</span>
            </div>

            <hr style={{ border: 'none', borderTop: '1.5px solid #000', margin: '2px 0' }} />

            <div style={{ padding: '4px 5px', fontSize: '0.75rem', lineHeight: '1.4' }}>
              Received with thanks from Thiru/Tmt/Selvi <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{memberName || '_______________________'}</span> (Member ID: <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedMember?.member_no || '______'}</span> / Mobile: <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedMember?.mobile_number || selectedMember?.whatsapp_number || '__________'}</span>) towards:
            </div>

            <div style={{ padding: '6px 5px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {feeItems.length === 0 ? (
                <div style={{ color: '#888', fontStyle: 'italic', fontSize: '0.72rem' }}>No fees collected.</div>
              ) : (
                feeItems.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', padding: '2px 0' }}>
                    <span style={{ fontWeight: 'bold' }}>{item.feeType || 'Fee Item'}</span>
                    <span style={{ flex: 1, borderBottom: '1px dashed #000', margin: '0 10px', height: '10px' }}></span>
                    <span style={{ fontWeight: 'bold' }}>Rs. {parseFloat(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))
              )}
            </div>

            <hr style={{ border: 'none', borderTop: '1.5px solid #000', margin: '4px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px', padding: '2px 5px', fontSize: '0.74rem' }}>
              {discountPercent > 0 && (
                <div>Discount: -Rs. {discountPercent.toFixed(2)}</div>
              )}
              {fineAmount > 0 && (
                <div>Fine: +Rs. {fineAmount.toFixed(2)}</div>
              )}
              <div style={{ fontSize: '0.88rem', fontWeight: 'bold', borderTop: '1.5px solid #000', paddingTop: '4px', marginTop: '2px' }}>
                TOTAL PAID: Rs. {parseFloat(paidAmount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div style={{ padding: '2px 5px', fontSize: '0.72rem' }}>
              <strong>Rupees in Words:</strong> <span style={{ fontStyle: 'italic', textDecoration: 'underline' }}>{numberToWords(paidAmount)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '20px', padding: '0 5px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '0.62rem', gap: '3px', marginBottom: '4px' }}>
                <strong style={{ textTransform: 'uppercase', fontSize: '0.66rem' }}>Cashier (வசூலிப்பவர்)</strong>
                <div style={{ marginTop: '2px' }}>Name / பெயர்: __________________</div>
                <div style={{ marginTop: '2px' }}>ID No / எண்: ___________________</div>
              </div>

              <div style={{
                width: '80px', height: '50px', border: '1.5px dashed #000', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', color: '#000', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold', transform: 'rotate(-4deg)'
              }}>Seal / Stamp</div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {treasurer.signature && (
                  <img src={treasurer.signature} alt="Signature" style={{ height: '35px', objectFit: 'contain', marginBottom: '-5px', maxWidth: '130px' }} />
                )}
                <div style={{ width: '130px', borderTop: '1px solid #000', marginTop: treasurer.signature ? '5px' : '30px' }}></div>
                <span style={{ fontSize: '0.7rem', fontWeight: 'bold', marginTop: '3px' }}>Treasurer Signature</span>
                {treasurer.name && (
                  <span style={{ fontSize: '0.66rem', fontWeight: 'bold', marginTop: '2px' }}>{treasurer.name}</span>
                )}
                {treasurer.mobile && (
                  <span style={{ fontSize: '0.62rem', color: '#000' }}>Mob: {treasurer.mobile}</span>
                )}
              </div>
            </div>



          </div>
        )}
      </div>

    </div>
  );
};

export default FeeCollection;
