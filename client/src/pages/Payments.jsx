import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { escapeHtml, safeUrl } from '../utils/exportExcel';
import { Search, Printer, X, Edit as EditIcon, Trash2, Eye, Wallet } from 'lucide-react';

const Payments = ({ token, setCurrentPage, setEditingPayment }) => {
  const { t, language } = useLanguage();
  const [payments, setPayments] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);

  const [president, setPresident] = useState({ name: '', mobile: '' });
  const [vicePresident, setVicePresident] = useState({ name: '', mobile: '' });
  const [secretary, setSecretary] = useState({ name: '', mobile: '' });
  const [viceSecretary, setViceSecretary] = useState({ name: '', mobile: '' });
  const [treasurer, setTreasurer] = useState({ name: '', mobile: '', signature: '' });
  const [jointTreasurer, setJointTreasurer] = useState({ name: '', mobile: '' });
  const printLanguage = settings?.receipt_print_preference?.language || 'en';

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
        if (data?.financial_year?.current_fy) {
          setFinancialYear(data.financial_year.current_fy);
        }
      }
    } catch (err) {
      console.error('Failed to fetch settings:', err);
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
    fetchSettings();
    fetchExecutivesForPrint();
    const handleSettingsUpdate = () => {
      fetchSettings();
      fetchExecutivesForPrint();
    };
    window.addEventListener('sangam_settings_updated', handleSettingsUpdate);
    return () => {
      window.removeEventListener('sangam_settings_updated', handleSettingsUpdate);
    };
  }, [token]);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [financialYear, setFinancialYear] = useState('');
  const [feeType, setFeeType] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Modal States
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [, setShowEditModal] = useState(false);

  // Edit Form State
  
  const getReceiptItems = (payment) => {
    if (!payment) return [];
    try {
      if (payment.remarks && payment.remarks.trim().startsWith('{')) {
        const parsed = JSON.parse(payment.remarks);
        if (parsed && parsed.items && Array.isArray(parsed.items)) {
          return parsed.items.map((item, idx) => ({
            index: idx + 1,
            fee_type: item.feeType || item.fee_type || '',
            from_date: item.fromDate || item.from_date || '2024-04-01',
            to_date: item.toDate || item.to_date || '2025-03-31',
            amount: parseFloat(item.amount) || 0,
            concession: parseFloat(item.discount || item.concession) || 0,
            fine: parseFloat(item.fine) || 0,
            net_amount: (parseFloat(item.amount) || 0) - (parseFloat(item.discount || item.concession) || 0) + (parseFloat(item.fine) || 0)
          }));
        }
      }
    } catch (e) {
      console.warn('Failed to parse JSON remarks:', e);
    }
    
    // Fallback legacy format
    return [{
      index: 1,
      fee_type: payment.fee_type,
      from_date: payment.from_date,
      to_date: payment.to_date,
      amount: payment.amount,
      concession: payment.concession || 0,
      fine: payment.fine || 0,
      net_amount: (payment.amount || 0) + (payment.fine || 0) - (payment.concession || 0)
    }];
  };

  const getReceiptUserRemarks = (payment) => {
    if (!payment) return '-';
    try {
      if (payment.remarks && payment.remarks.trim().startsWith('{')) {
        const parsed = JSON.parse(payment.remarks);
        if (parsed && parsed.userRemarks !== undefined) {
          return parsed.userRemarks || '-';
        }
      }
    } catch {
      // Malformed JSON in the remarks column: fall back to the raw text below.
    }
    return payment.remarks || '-';
  };

  const formatDateToDDMMYYYY = (dateStr) => {
    if (!dateStr) return '-';
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return dateStr;
    const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      return `${match[3]}/${match[2]}/${match[1]}`;
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      return `${dd}/${mm}/${yyyy}`;
    }
    return dateStr;
  };

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (financialYear) params.append('financialYear', financialYear);
      if (feeType) params.append('feeType', feeType);
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`/api/fees?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        let data = await response.json();
        // Client-side filtering for dates and payment mode
        if (paymentMode) {
          data = data.filter(p => p.payment_mode === paymentMode);
        }
        if (fromDate) {
          data = data.filter(p => new Date(p.paid_date) >= new Date(fromDate));
        }
        if (toDate) {
          data = data.filter(p => new Date(p.paid_date) <= new Date(toDate));
        }
        setPayments(data);
      }
    } catch (err) {
      console.error('Failed to fetch payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [financialYear, feeType, searchQuery, paymentMode, fromDate, toDate]);

  // Keyboard shortcut keys
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowViewModal(false);
        setShowEditModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleView = (payment) => {
    setSelectedPayment(payment);
    setShowViewModal(true);
  };

  const handleEdit = (payment) => {
    setEditingPayment(payment);
    setCurrentPage('fees');
  };

  
  const handleDelete = async (id, receiptNo) => {
    if (window.confirm(`Are you sure you want to permanently delete receipt record: ${receiptNo}? This action cannot be undone.`)) {
      try {
        const response = await fetch(`/api/fees/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          alert('Receipt transaction deleted successfully.');
          fetchPayments();
        } else {
          alert('Failed to delete payment transaction.');
        }
      } catch (err) {
        console.error('Delete error:', err);
      }
    }
  };

  const handlePrint = (payment) => {
    const printWindow = window.open('', '_blank');
    // Everything below is written into a same-origin window, so any value that
    // came from the database is escaped before it can become markup.
    const escapePerson = (person) =>
      Object.fromEntries(
        Object.entries(person || {}).map(([key, value]) => [
          key,
          typeof value === 'string' ? (key === 'signature' ? safeUrl(value) : escapeHtml(value)) : value
        ])
      );
    const escapeRecord = (record) =>
      Object.fromEntries(
        Object.entries(record || {}).map(([key, value]) => [
          key,
          typeof value === 'string' ? (key === 'photo_url' ? safeUrl(value) : escapeHtml(value)) : value
        ])
      );
    const paymentS = escapeRecord(payment);
    const presidentS = escapePerson(president);
    const vicePresidentS = escapePerson(vicePresident);
    const secretaryS = escapePerson(secretary);
    const viceSecretaryS = escapePerson(viceSecretary);
    const treasurerS = escapePerson(treasurer);
    const jointTreasurerS = escapePerson(jointTreasurer);
    const computedTotal = (paymentS.amount || 0) + (paymentS.fine || 0) - (paymentS.concession || 0);
    const sangamNameTa = escapeHtml(settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம்');
    const sangamNameEn = escapeHtml(settings?.sangam_details?.name_en || 'MAIN BAZAAR VYABARIGAL SANGAM');
    const sangamAddress = escapeHtml(settings?.sangam_details?.address || '27, மெயின் பஜார், விருதுநகர் - 626 001.');
    
    // Logo element dynamic rendering
    const logoHtml = settings?.sangam_details?.logo_path
      ? `<img src="${safeUrl(settings.sangam_details.logo_path)}" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 1px solid #000;" />`
      : `<div style="width: 100px; height: 100px; border-radius: 50%; background-color: #000; color: white; display: flex; align-items: center; justify-content: center; font-size: 3rem; font-weight: bold;">⚖️</div>`;

    const photoHtml = paymentS.photo_url || settings?.sangam_details?.logo_path
      ? `<img src="${safeUrl(paymentS.photo_url || settings.sangam_details.logo_path)}" style="width: 100%; height: 100%; object-fit: cover;" />`
      : `<span style="font-size: 0.85rem; color: #888; text-align: center;">${printLanguage === 'ta' ? 'படம் இல்லை' : 'NO PHOTO'}</span>`;

    // 3 columns under header
    const executivesHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; font-size: 10px; padding: 2px 5px; line-height: 1.3; gap: 5px;">
        <div style="display: flex; flex-direction: column; gap: 4px; text-align: left;">
          <div>
            <strong>${printLanguage === 'ta' ? 'தலைவர்' : 'President (தலைவர்)'}</strong>
            <div style="font-weight: bold;">${presidentS.name || '-'}</div>
            ${presidentS.mobile ? `<div style="font-size: 9px; color: #000;">${printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: ${presidentS.mobile}</div>` : ''}
          </div>
          <div>
            <strong>${printLanguage === 'ta' ? 'துணைத் தலைவர்' : 'Vice President (துணைத் தலைவர்)'}</strong>
            <div style="font-weight: bold;">${vicePresidentS.name || '-'}</div>
            ${vicePresidentS.mobile ? `<div style="font-size: 9px; color: #000;">${printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: ${vicePresidentS.mobile}</div>` : ''}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px; text-align: center;">
          <div>
            <strong>${printLanguage === 'ta' ? 'செயலாளர்' : 'Secretary (செயலாளர்)'}</strong>
            <div style="font-weight: bold;">${secretaryS.name || '-'}</div>
            ${secretaryS.mobile ? `<div style="font-size: 9px; color: #000;">${printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: ${secretaryS.mobile}</div>` : ''}
          </div>
          <div>
            <strong>${printLanguage === 'ta' ? 'துணைச் செயலாளர்' : 'Joint Secretary (துணைச் செயலாளர்)'}</strong>
            <div style="font-weight: bold;">${viceSecretaryS.name || '-'}</div>
            ${viceSecretaryS.mobile ? `<div style="font-size: 9px; color: #000;">${printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: ${viceSecretaryS.mobile}</div>` : ''}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px; text-align: right;">
          <div>
            <strong>${printLanguage === 'ta' ? 'பொருளாளர்' : 'Treasurer (பொருளாளர்)'}</strong>
            <div style="font-weight: bold;">${treasurerS.name || '-'}</div>
            ${treasurerS.mobile ? `<div style="font-size: 9px; color: #000;">${printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: ${treasurerS.mobile}</div>` : ''}
          </div>
          <div>
            <strong>${printLanguage === 'ta' ? 'துணைப் பொருளாளர்' : 'Joint Treasurer (துணைப் பொருளாளர்)'}</strong>
            <div style="font-weight: bold;">${jointTreasurerS.name || '-'}</div>
            ${jointTreasurerS.mobile ? `<div style="font-size: 9px; color: #000;">${printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: ${jointTreasurerS.mobile}</div>` : ''}
          </div>
        </div>
      </div>
    `;

    // Ledger Items Table
    const itemsHtml = getReceiptItems(payment).map(item => {
      const feeType = escapeHtml(item.fee_type);
      return `
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; padding: 1px 0;">
        <span style="font-weight: bold;">
          ${printLanguage === 'ta' 
            ? (item.fee_type === 'Annual' ? 'ஆண்டு சந்தா (Annual Fee)' : item.fee_type === 'Life' ? 'ஆயுள் உறுப்பினர் கட்டணம் (Life Membership)' : `${feeType} Fee`)
            : `${feeType} Fee`
          }
          ${item.from_date && item.to_date ? ` (${formatDateToDDMMYYYY(item.from_date)} - ${formatDateToDDMMYYYY(item.to_date)})` : ''}
        </span>
        <span style="flex: 1; border-bottom: 1px dashed #000; margin: 0 8px; height: 8px;"></span>
        <span style="font-weight: bold;">Rs. ${Number(item.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
      </div>
    `;
    }).join('');

    // Signatures
    const treasurerSigHtml = treasurerS.signature
      ? `<img src="${treasurerS.signature}" style="height: 35px; object-fit: contain; margin-bottom: -5px; max-width: 130px;" />`
      : '';

    const receiptBodyText = printLanguage === 'ta' 
      ? `உறுப்பினர் <span style="font-size: 14.5px; font-weight: bold; text-decoration: underline;">${paymentS.name_ta || paymentS.name_en || '_______________________'}</span> (உறுப்பினர் எண்: <span style="font-size: 14.5px; font-weight: bold; text-decoration: underline;">${paymentS.member_no || '______'}</span> / அலைபேசி: <span style="font-size: 14.5px; font-weight: bold; text-decoration: underline;">${paymentS.mobile || '-'}</span>) என்பவரிடமிருந்து சங்கக் கட்டணமாகப் பெறப்பட்டது:`
      : `Received with thanks from Thiru/Tmt/Selvi <span style="font-size: 14.5px; font-weight: bold; text-decoration: underline;">${paymentS.name_en || '_______________________'}</span> (Member ID: <span style="font-size: 14.5px; font-weight: bold; text-decoration: underline;">${paymentS.member_no || '______'}</span> / Mobile: <span style="font-size: 14.5px; font-weight: bold; text-decoration: underline;">${paymentS.mobile || '-'}</span>) towards:`;

    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt ${paymentS.receipt_no}</title>
          <style>
            @media print {
              body { margin: 0; padding: 10px; }
              .print-area { border: 1.5px solid #000 !important; width: 100% !important; max-width: 100% !important; box-shadow: none !important; }
            }
            body { font-family: ${printLanguage === 'ta' ? 'Nirmala UI, Arial, sans-serif' : 'Segoe UI, Arial, sans-serif'}; padding: 20px; color: #000; }
            .print-area {
              border: 1.5px solid #000;
              padding: 20px;
              background-color: #fff;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              min-height: 4.9in;
              box-sizing: border-box;
              gap: 8px;
              text-align: left;
              max-width: 7.2in;
              margin: 0 auto;
            }
          </style>
        </head>
        <body>
          <div class="print-area">
            
            <!-- Header Banner -->
            <div style="display: flex; align-items: center; gap: 15px; padding-bottom: 6px;">
              <div style="flex-shrink: 0;">
                ${logoHtml}
              </div>

              <div style="flex: 1; text-align: center; line-height: 1.2;">
                <h3 style="margin: 0 0 4px 0; font-size: 1.35rem; color: #000; font-weight: bold; text-transform: uppercase;">
                  ${sangamNameTa}
                </h3>
                <h4 style="margin: 0 0 4px 0; font-size: 1.02rem; color: #000; font-weight: bold;">
                  ${sangamNameEn}
                </h4>
                <div style="font-size: 0.8rem; color: #000; font-weight: bold;">
                  ${sangamAddress}
                </div>
                <div style="font-size: 0.66rem; color: #000; font-weight: bold; margin-top: 3px;">
                  Ph: ${escapeHtml(settings?.sangam_details?.phone || '7871752020')}
                </div>
              </div>

              <div style="flex-shrink: 0;">
                <div style="width: 100px; height: 120px; border: 1.5px solid #000; border-radius: 3px; overflow: hidden; background-color: #f9f9f9; display: flex; align-items: center; justify-content: center;">
                  ${photoHtml}
                </div>
              </div>
            </div>

            <hr style="border: none; border-top: 1.5px solid #000; margin: 2px 0;" />

            <!-- Executives -->
            ${executivesHtml}

            <hr style="border: none; border-top: 1.5px solid #000; margin: 2px 0;" />

            <!-- Receipt No & Date -->
            <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: bold; padding: 2px 5px;">
              <span>${printLanguage === 'ta' ? 'ரசீது எண்:' : 'RECEIPT NO:'} ${paymentS.receipt_no}</span>
              <span>${printLanguage === 'ta' ? 'தேதி:' : 'DATE:'} ${formatDateToDDMMYYYY(paymentS.paid_date)}</span>
            </div>

            <hr style="border: none; border-top: 1.5px solid #000; margin: 2px 0;" />

            <!-- Received with thanks -->
            <div style="padding: 4px 5px; font-size: 11.5px; line-height: 1.4;">
              ${receiptBodyText}
            </div>

            <!-- Ledger Items -->
            <div style="padding: 6px 5px; display: flex; flex-direction: column; gap: 6px;">
              ${itemsHtml}
            </div>

            <hr style="border: none; border-top: 1.5px solid #000; margin: 4px 0;" />

            <!-- Totals -->
            <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 3px; padding: 2px 5px; font-size: 11px;">
              ${paymentS.concession > 0 ? `<div>${printLanguage === 'ta' ? 'தள்ளுபடி' : 'Concession'}: -Rs. ${paymentS.concession.toFixed(2)}</div>` : ''}
              ${paymentS.fine > 0 ? `<div>${printLanguage === 'ta' ? 'அபராதம்' : 'Fine'}: +Rs. ${paymentS.fine.toFixed(2)}</div>` : ''}
              <div style="font-size: 13px; font-weight: bold; border-top: 1.5px solid #000; padding-top: 4px; margin-top: 2px;">
                ${printLanguage === 'ta' ? 'மொத்தம் செலுத்தியது:' : 'TOTAL PAID:'} Rs. ${computedTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div style="padding: 2px 5px; font-size: 11px;">
              <strong>${printLanguage === 'ta' ? 'தொகை (எழுத்தால்):' : 'Rupees in Words:'}</strong> <span style="font-style: italic; text-decoration: underline;">${printLanguage === 'ta' ? numberToWordsTamil(computedTotal) : numberToWords(computedTotal)}</span>
            </div>

            <!-- Bottom -->
            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px; padding: 0 5px;">
              <div style="display: flex; flex-direction: column; align-items: flex-start; font-size: 10px; gap: 3px; margin-bottom: 4px;">
                <strong style="font-size: 10px;">${printLanguage === 'ta' ? 'வசூலிப்பவர் (Cashier)' : 'Cashier (வசூலிப்பவர்)'}</strong>
                <div style="margin-top: 2px;">${printLanguage === 'ta' ? 'பெயர் / Name: __________________' : 'Name / பெயர்: __________________'}</div>
                <div style="margin-top: 2px;">${printLanguage === 'ta' ? 'எண் / ID No: ___________________' : 'ID No / எண்: ___________________'}</div>
              </div>

              <div style="width: 80px; height: 50px; border: 1.5px dashed #000; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #000; font-weight: bold; transform: rotate(-4deg);">
                ${printLanguage === 'ta' ? 'முத்திரை' : 'Seal / Stamp'}
              </div>

              <div style="display: flex; flex-direction: column; align-items: center;">
                ${treasurerSigHtml}
                <div style="width: 130px; border-top: 1px solid #000; margin-top: ${treasurerSigHtml ? '5px' : '30px'};"></div>
                <span style="font-size: 11px; font-weight: bold; margin-top: 3px;">${printLanguage === 'ta' ? 'பொருளாளர் கையொப்பம்' : 'Treasurer Signature'}</span>
                ${treasurerS.name ? `<span style="font-size: 10px; font-weight: bold; margin-top: 2px;">${treasurerS.name}</span>` : ''}
                ${treasurerS.mobile ? `<span style="font-size: 10px; color: #000;">${printLanguage === 'ta' ? 'அலைபேசி:' : 'Mob:'} ${treasurerS.mobile}</span>` : ''}
              </div>
            </div>



          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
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

    const amt = Math.floor(num);
    const words = convertIndianSystem(amt);
    return words ? words + ' Rupees Only' : '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '15px 20px', backgroundColor: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ color: '#0d2c6c', display: 'flex', alignItems: 'center', gap: '8px', margin: 0, fontWeight: 700 }}>
          <Wallet size={20} />
          <span>{language === 'ta' ? 'கட்டண வசூல் பட்டியல்' : 'Fees Collection List'}</span>
        </h3>
        <button className="btn btn-secondary" onClick={() => setCurrentPage('dashboard')} style={{ marginBottom: 0 }}>
          Back to Dashboard
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', alignItems: 'center' }}>
          
          <div>
            <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Search Query</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Receipt, Member Name, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '30px', marginBottom: 0, fontSize: '0.75rem' }}
              />
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#888' }} />
            </div>
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Financial Year</label>
            <select className="form-control" value={financialYear} onChange={(e) => setFinancialYear(e.target.value)} style={{ marginBottom: 0, fontSize: '0.75rem', width: '130px' }}>
              <option value="">All Years</option>
              {settings && settings.financial_years && settings.financial_years.length > 0 ? (
                settings.financial_years.map(fy => (
                  <option key={fy.id} value={fy.year}>{fy.year}</option>
                ))
              ) : (
                <>
                  <option value="2024-2025">2024-2025</option>
                  <option value="2025-2026">2025-2026</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Fee Type</label>
            <select className="form-control" value={feeType} onChange={(e) => setFeeType(e.target.value)} style={{ marginBottom: 0, fontSize: '0.75rem' }}>
              <option value="">All Types</option>
              <option value="Annual">Annual Fee</option>
              <option value="Life">Life Membership</option>
              <option value="Special">Special Donation</option>
            </select>
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Payment Mode</label>
            <select className="form-control" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} style={{ marginBottom: 0, fontSize: '0.75rem' }}>
              <option value="">All Modes</option>
              <option value="Cash">Cash</option>
              <option value="Bank">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
              <option value="UPI">UPI / GPay</option>
            </select>
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>From Date</label>
            <input type="date" className="form-control" value={fromDate} onChange={(e) => setFromDate(e.target.value)} style={{ marginBottom: 0, fontSize: '0.75rem', padding: '5px' }} />
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 600 }}>To Date</label>
            <input type="date" className="form-control" value={toDate} onChange={(e) => setToDate(e.target.value)} style={{ marginBottom: 0, fontSize: '0.75rem', padding: '5px' }} />
          </div>

        </div>
      </div>

      {/* Payments List Table Card */}
      <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff' }}>
        <div className="custom-table-container">
          <table className="custom-table" style={{ fontSize: '0.78rem' }}>
            <thead>
              <tr>
                <th>{t('sno')}</th>
                <th>Receipt No</th>
                <th>Paid Date</th>
                <th>Member ID</th>
                <th>Member Name (Bilingual)</th>
                <th>Mobile Number</th>
                <th>Fee Type</th>
                <th>Paid Amount</th>
                <th>Payment Mode</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '30px' }}>Loading payments database ledger...</td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '30px' }}>No payments collected match the active filters.</td>
                </tr>
              ) : (
                payments.map((p, idx) => (
                  <tr key={p.id}>
                    <td>{idx + 1}</td>
                    <td><strong>{p.receipt_no}</strong></td>
                    <td>{formatDateToDDMMYYYY(p.paid_date)}</td>
                    <td><span className="badge badge-secondary">{p.member_no}</span></td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                        <span style={{ fontWeight: 700 }}>{p.name_ta}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{p.name_en}</span>
                      </div>
                    </td>
                    <td>{p.mobile || '-'}</td>
                    <td><span className={`badge ${p.fee_type === 'Life' ? 'badge-success' : 'badge-primary'}`}>{p.fee_type}</span></td>
                    <td><strong>Rs. {p.amount ? p.amount.toFixed(2) : '0.00'}</strong></td>
                    <td><span className="badge badge-secondary">{p.payment_mode}</span></td>
                    <td style={{ textAlign: 'left', fontSize: '0.72rem' }}>{getReceiptUserRemarks(p)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                        <button className="btn btn-secondary" style={{ padding: '4px 6px', marginBottom: 0 }} title="View Receipt" onClick={() => handleView(p)}>
                          <Eye size={12} style={{ color: '#0d2c6c' }} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '4px 6px', marginBottom: 0 }} title="Edit Record" onClick={() => handleEdit(p)}>
                          <EditIcon size={12} style={{ color: '#ff9800' }} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '4px 6px', marginBottom: 0 }} title="Print Receipt" onClick={() => handlePrint(p)}>
                          <Printer size={12} style={{ color: '#2e7d32' }} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '4px 6px', marginBottom: 0 }} title="Delete Record" onClick={() => handleDelete(p.id, p.receipt_no)}>
                          <Trash2 size={12} style={{ color: '#d32f2f' }} />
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

      {/* VIEW MODAL (Printable A5 Receipt Preview) */}
      {showViewModal && selectedPayment && (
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
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="glass-panel" style={{
            backgroundColor: '#fff',
            padding: '20px',
            borderRadius: '10px',
            maxWidth: '520px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
              <h4 style={{ margin: 0, color: '#0d2c6c', fontWeight: 700 }}>Receipt Details Preview</h4>
              <button className="btn btn-secondary" style={{ padding: '4px', marginBottom: 0 }} onClick={() => setShowViewModal(false)}>
                <X size={16} />
              </button>
            </div>

            <div className="print-area" style={{
              border: '1.5px solid #000',
              padding: '20px',
              backgroundColor: '#fff',
              fontFamily: printLanguage === 'ta' ? 'Nirmala UI, Arial, sans-serif' : 'Segoe UI, Arial, sans-serif',
              color: '#000',
              fontSize: '0.74rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '4.9in',
              boxSizing: 'border-box',
              gap: '8px',
              textAlign: 'left'
            }}>
              
              {/* Header Banner */}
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
                    {selectedPayment.photo_url || settings?.sangam_details?.logo_path ? (
                      <img src={selectedPayment.photo_url || settings.sangam_details.logo_path} alt="Member" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '0.85rem', color: '#888', textAlign: 'center' }}>
                        {printLanguage === 'ta' ? 'படம் இல்லை' : 'NO PHOTO'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

              {/* 3-Column Executive Layout */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontSize: '0.62rem', padding: '2px 5px', lineHeight: '1.3', gap: '5px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                  <div>
                    <strong>{printLanguage === 'ta' ? 'தலைவர்' : 'President (தலைவர்)'}</strong>
                    <div style={{ fontWeight: 'bold' }}>{president.name || '-'}</div>
                    {president.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>{printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: {president.mobile}</div>}
                  </div>
                  <div>
                    <strong>{printLanguage === 'ta' ? 'துணைத் தலைவர்' : 'Vice President (துணைத் தலைவர்)'}</strong>
                    <div style={{ fontWeight: 'bold' }}>{vicePresident.name || '-'}</div>
                    {vicePresident.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>{printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: {vicePresident.mobile}</div>}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'center' }}>
                  <div>
                    <strong>{printLanguage === 'ta' ? 'செயலாளர்' : 'Secretary (செயலாளர்)'}</strong>
                    <div style={{ fontWeight: 'bold' }}>{secretary.name || '-'}</div>
                    {secretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>{printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: {secretary.mobile}</div>}
                  </div>
                  <div>
                    <strong>{printLanguage === 'ta' ? 'துணைச் செயலாளர்' : 'Joint Secretary (துணைச் செயலாளர்)'}</strong>
                    <div style={{ fontWeight: 'bold' }}>{viceSecretary.name || '-'}</div>
                    {viceSecretary.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>{printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: {viceSecretary.mobile}</div>}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'right' }}>
                  <div>
                    <strong>{printLanguage === 'ta' ? 'பொருளாளர்' : 'Treasurer (பொருளாளர்)'}</strong>
                    <div style={{ fontWeight: 'bold' }}>{treasurer.name || '-'}</div>
                    {treasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>{printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: {treasurer.mobile}</div>}
                  </div>
                  <div>
                    <strong>{printLanguage === 'ta' ? 'துணைப் பொருளாளர்' : 'Joint Treasurer (துணைப் பொருளாளர்)'}</strong>
                    <div style={{ fontWeight: 'bold' }}>{jointTreasurer.name || '-'}</div>
                    {jointTreasurer.mobile && <div style={{ fontSize: '0.58rem', color: '#000' }}>{printLanguage === 'ta' ? 'அலைபேசி' : 'Ph'}: {jointTreasurer.mobile}</div>}
                  </div>
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 'bold', padding: '2px 5px' }}>
                <span>{printLanguage === 'ta' ? 'ரசீது எண்:' : 'RECEIPT NO:'} {selectedPayment.receipt_no}</span>
                <span>{printLanguage === 'ta' ? 'தேதி:' : 'DATE:'} {formatDateToDDMMYYYY(selectedPayment.paid_date)}</span>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

              <div style={{ padding: '2px 5px', fontSize: '0.72rem', lineHeight: '1.4' }}>
                {printLanguage === 'ta' ? (
                  <>உறுப்பினர் <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedPayment.name_ta || selectedPayment.name_en || '_______________________'}</span> (உறுப்பினர் எண்: <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedPayment.member_no || '______'}</span> / அலைபேசி: <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedPayment.mobile || '-'}</span>) என்பவரிடமிருந்து சங்கக் கட்டணமாகப் பெறப்பட்டது:</>
                ) : (
                  <>Received with thanks from Thiru/Tmt/Selvi <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedPayment.name_en || '_______________________'}</span> (Member ID: <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedPayment.member_no || '______'}</span> / Mobile: <span style={{ fontSize: '0.95rem', fontWeight: 'bold', textDecoration: 'underline' }}>{selectedPayment.mobile || '-'}</span>) towards:</>
                )}
              </div>

              {/* Ledger Items Table */}
              <div style={{ padding: '4px 5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {getReceiptItems(selectedPayment).map((item) => (
                  <div key={item.index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', padding: '1px 0' }}>
                    <span style={{ fontWeight: 'bold' }}>
                      {printLanguage === 'ta' 
                        ? (item.fee_type === 'Annual' ? 'ஆண்டு சந்தா (Annual Fee)' : item.fee_type === 'Life' ? 'ஆயுள் உறுப்பினர் கட்டணம் (Life Membership)' : `${item.fee_type} Fee`)
                        : `${item.fee_type} Fee`
                      }
                      {item.from_date && item.to_date && ` (${formatDateToDDMMYYYY(item.from_date)} - ${formatDateToDDMMYYYY(item.to_date)})`}
                    </span>
                    <span style={{ flex: 1, borderBottom: '1px dashed #000', margin: '0 8px', height: '8px' }}></span>
                    <span style={{ fontWeight: 'bold' }}>Rs. {item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))}
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '2px 0' }} />

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', padding: '2px 5px', fontSize: '0.72rem' }}>
                {selectedPayment.concession > 0 && (
                  <div style={{ color: '#d32f2f' }}>{printLanguage === 'ta' ? 'தள்ளுபடி' : 'Concession'}: -Rs. {selectedPayment.concession.toFixed(2)}</div>
                )}
                {selectedPayment.fine > 0 && (
                  <div style={{ color: '#2e7d32' }}>{printLanguage === 'ta' ? 'அபராதம்' : 'Fine'}: +Rs. {selectedPayment.fine.toFixed(2)}</div>
                )}
                <div style={{ fontSize: '0.8rem', fontWeight: 'bold', borderTop: '1px solid #000', paddingTop: '2px' }}>
                  {printLanguage === 'ta' ? 'மொத்தம் செலுத்தியது:' : 'TOTAL PAID:'} Rs. {((selectedPayment.amount || 0) + (selectedPayment.fine || 0) - (selectedPayment.concession || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>

              <div style={{ padding: '2px 5px', fontSize: '0.68rem' }}>
                <strong>{printLanguage === 'ta' ? 'தொகை (எழுத்தால்):' : 'Rupees in Words:'}</strong> <span style={{ fontStyle: 'italic', textDecoration: 'underline' }}>{printLanguage === 'ta' ? numberToWordsTamil((selectedPayment.amount || 0) + (selectedPayment.fine || 0) - (selectedPayment.concession || 0)) : numberToWords((selectedPayment.amount || 0) + (selectedPayment.fine || 0) - (selectedPayment.concession || 0))}</span>
              </div>

              {/* Sign and Stamp Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '15px', padding: '0 5px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', fontSize: '0.62rem', gap: '3px', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '0.66rem' }}>{printLanguage === 'ta' ? 'வசூலிப்பவர் (Cashier)' : 'Cashier (வசூலிப்பவர்)'}</strong>
                  <div style={{ marginTop: '2px' }}>{printLanguage === 'ta' ? 'பெயர் / Name: __________________' : 'Name / பெயர்: __________________'}</div>
                  <div style={{ marginTop: '2px' }}>{printLanguage === 'ta' ? 'எண் / ID No: ___________________' : 'ID No / எண்: ___________________'}</div>
                </div>

                <div style={{ width: '70px', height: '40px', border: '1px dashed #000', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.58rem', color: '#000', textTransform: 'uppercase', fontWeight: 'bold', transform: 'rotate(-4deg)' }}>
                  {printLanguage === 'ta' ? 'முத்திரை' : 'Seal / Stamp'}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {treasurer.signature && (
                    <img src={treasurer.signature} alt="Signature" style={{ height: '30px', objectFit: 'contain', marginBottom: '-5px', maxWidth: '110px' }} />
                  )}
                  <div style={{ width: '110px', borderTop: '1px solid #000', marginTop: treasurer.signature ? '5px' : '20px' }}></div>
                  <span style={{ fontSize: '0.66rem', fontWeight: 'bold', marginTop: '2px' }}>{printLanguage === 'ta' ? 'பொருளாளர் கையொப்பம்' : 'Treasurer Signature'}</span>
                  {treasurer.name && (
                    <span style={{ fontSize: '0.62rem', fontWeight: 'bold', marginTop: '1px' }}>{treasurer.name}</span>
                  )}
                  {treasurer.mobile && (
                    <span style={{ fontSize: '0.58rem', color: '#000' }}>{printLanguage === 'ta' ? 'அலைபேசி:' : 'Mob:'} {treasurer.mobile}</span>
                  )}
                </div>
              </div>
            </div>
            


            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" onClick={() => handlePrint(selectedPayment)} style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: 0 }}>
                <Printer size={14} /> Print Receipt
              </button>
              <button className="btn btn-secondary" onClick={() => setShowViewModal(false)} style={{ marginBottom: 0 }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Payments;
