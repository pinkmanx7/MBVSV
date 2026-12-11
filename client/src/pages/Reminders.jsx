import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { downloadExcel } from '../utils/exportExcel';
import { formatMemberNo, getMemberSno } from '../utils/memberId';
import { 
  Bell, 
  Search, 
  RefreshCw, 
  Printer, 
  Download, 
  MessageCircle, 
  Send, 
  Phone, 
  X, 
  Cake, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check
} from 'lucide-react';

const Reminders = ({ token }) => {
  const { t, language } = useLanguage();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState(null);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (err) {
      console.error('Failed to load settings in Reminders:', err);
    }
  };
  
  // Date Range Filters (Default: Today to Today + 6 Days)
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return d.toISOString().split('T')[0];
  });

  // Filters State
  const [occasionType, setOccasionType] = useState('All'); // 'All' | 'Birthday' | 'Anniversary'
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'calendar'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected Occasion for Details Sidebar
  const [selectedOccasion, setSelectedOccasion] = useState(null);
  
  // Auto Reminder Settings State
  const [autoReminderDays, setAutoReminderDays] = useState('1 Day Before');
  const [sendTime, setSendTime] = useState('09:00 AM');
  const [sendViaWhatsApp, setSendViaWhatsApp] = useState(true);
  const [sendViaSMS, setSendViaSMS] = useState(true);
  const [sendViaCall, setSendViaCall] = useState(false);

  // Calendar State
  const [calendarDate, setCalendarDate] = useState(new Date());

  // Dynamic message template modification
  const [customMessageText, setCustomMessageText] = useState('');

  // Card Creator Modal States
  const cardCanvasRef = useRef(null);
  const bgFileInputRef = useRef(null);
  const [showCardCreator, setShowCardCreator] = useState(false);
  const [cardTemplates, setCardTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [cardMemberName, setCardMemberName] = useState('');
  const [cardSpouseName, setCardSpouseName] = useState('');
  const [cardMemberPhoto, setCardMemberPhoto] = useState('');
  const [cardMemberDob, setCardMemberDob] = useState('');
  const [cardMemberAge, setCardMemberAge] = useState('');
  const [cardMemberMobile, setCardMemberMobile] = useState('');
  const [cardMessageTemplate, setCardMessageTemplate] = useState('');

  // Helper to load image for canvas with Promise
  const loadImage = (src) => {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => {
        console.warn("Failed to load image:", src);
        resolve(null);
      };
      img.src = src;
    });
  };

  // Helper to draw rounded rectangle on canvas
  const roundRect = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Helper to wrap text centered on canvas
  const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
    if (!text) return y;
    const words = text.split(" ");
    let line = "";

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + " ";
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
    return y + lineHeight;
  };

  const replaceVariables = (text, memberObj) => {
    if (!text) return '';
    const today = new Date().toLocaleDateString('en-GB'); // DD/MM/YYYY
    return text
      .replace(/{MEMBER_NAME}/g, memberObj.name || '')
      .replace(/{SPOUSE_NAME}/g, memberObj.spouseName || '')
      .replace(/{COMPANY_NAME}/g, memberObj.companyName || '')
      .replace(/{DOB}/g, memberObj.dob || '')
      .replace(/{AGE}/g, memberObj.age || '')
      .replace(/{TODAY_DATE}/g, today);
  };

  const loadTemplates = async (type) => {
    const endpoint = type === 'Anniversary' 
      ? '/api/anniversary-templates'
      : '/api/birthday-templates';
    try {
      const response = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCardTemplates(data);
        if (data.length > 0) {
          setSelectedTemplateId(data[0].id.toString());
        } else {
          setSelectedTemplateId('');
        }
      }
    } catch (err) {
      console.error(`Failed to load ${type} templates:`, err);
      setCardTemplates([]);
      setSelectedTemplateId('');
    }
  };

  const renderGreetingCard = async () => {
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // 1080 x 1920 layout
    canvas.width = 1080;
    canvas.height = 1920;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isAnniversary = selectedOccasion?.type === 'Anniversary';
    const templateId = selectedTemplateId || 'default';
    const savedCoords = isAnniversary 
      ? settings?.anniversary?.templates_coords?.[templateId]
      : settings?.birthday?.templates_coords?.[templateId];
      
    // Default fallback coordinates matching the printed frames/designs of standard templates
    const isFloralBalloons = !isAnniversary && (templateId === '1' || (cardTemplates.find(t => t.id.toString() === templateId)?.template_name || '').includes('Floral Balloons'));
    const isGreenLantern = isAnniversary && (templateId === '1' || (cardTemplates.find(t => t.id.toString() === templateId)?.template_name || '').includes('Green Lantern'));

    const cardDesign = {
      photo_x: savedCoords?.photo_x ?? 50,
      photo_y: savedCoords?.photo_y ?? (isAnniversary ? (isGreenLantern ? 43.2 : 35) : (isFloralBalloons ? 33.85 : 35)),
      photo_w: savedCoords?.photo_w ?? (isAnniversary ? (isGreenLantern ? 193.5 : 100) : (isFloralBalloons ? 140.7 : 100)),
      photo_h: savedCoords?.photo_h ?? (isAnniversary ? (isGreenLantern ? 133.8 : 100) : (isFloralBalloons ? 175.9 : 100)),
      photo_radius: savedCoords?.photo_radius ?? (isAnniversary ? (isGreenLantern ? 9 : 50) : (isFloralBalloons ? 0 : 50)),
      photo_border_color: savedCoords?.photo_border_color ?? (isAnniversary ? '#be123c' : '#d4a017'),
      photo_border_width: savedCoords?.photo_border_width ?? 2,
      text_x: savedCoords?.text_x ?? 50,
      text_y: savedCoords?.text_y ?? (isAnniversary ? (isGreenLantern ? 65 : 75) : (isFloralBalloons ? 53 : 75)),
      text_size: savedCoords?.text_size ?? 20,
      text_color: savedCoords?.text_color ?? (isAnniversary ? '#1e293b' : (isFloralBalloons ? '#333333' : '#1e293b')),
      text_align: savedCoords?.text_align ?? 'center',
      text_bold: savedCoords?.text_bold ?? true,
      text_italic: savedCoords?.text_italic ?? false,
      bg_image: savedCoords?.bg_image || ''
    };

    // Load background image (prioritize custom uploaded background in card design settings, else load selected template)
    let bgImg = null;
    if (cardDesign?.bg_image) {
      bgImg = await loadImage(cardDesign.bg_image);
    } else {
      const selectedTemplate = cardTemplates.find(t => t.id.toString() === selectedTemplateId) || {
        template_name: isAnniversary ? 'Green Lantern & Heart Theme' : 'Birthday Floral Balloons Theme',
        template_image: isAnniversary ? '/uploads/anniversary_theme_1.jpg' : '',
        background_image: isAnniversary ? '' : '/uploads/birthday_theme_1.jpg'
      };

      const bgType = selectedTemplate.template_image || selectedTemplate.background_image;

      if (bgType && (bgType.startsWith('/') || bgType.startsWith('http') || bgType.startsWith('data:') || bgType.includes('.'))) {
        bgImg = await loadImage(bgType.startsWith('http') || bgType.startsWith('/') || bgType.startsWith('data:') ? bgType : `${window.location.origin}${bgType}`);
      }
    }

    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, 1080, 1920);
    } else {
      // Background gradient fallback
      const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
      if (isAnniversary) {
        gradient.addColorStop(0, '#fce7f3');
        gradient.addColorStop(1, '#fbcfe8');
      } else {
        gradient.addColorStop(0, '#ffedd5');
        gradient.addColorStop(1, '#fee2e2');
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Coordinates conversion
    const designPhotoX = cardDesign?.photo_x ?? (isAnniversary ? 50 : 50);
    const designPhotoY = cardDesign?.photo_y ?? (isAnniversary ? 43.2 : 33.85);
    const designPhotoW = cardDesign?.photo_w ?? (isAnniversary ? 193.5 : 140.7);
    const designPhotoH = cardDesign?.photo_h ?? (isAnniversary ? 133.8 : 175.9);
    const designPhotoRadius = cardDesign?.photo_radius ?? (isAnniversary ? 9 : 0);
    const designBorderWidth = cardDesign?.photo_border_width ?? 2;
    const designBorderColor = cardDesign?.photo_border_color ?? '#d4a017';

    // Convert photo to canvas coordinates (1080 x 1920)
    const photoW = (designPhotoW / 360) * 1080;
    const photoH = (designPhotoH / 360) * 1080;
    const photoCenterX = (designPhotoX / 100) * 1080;
    const photoCenterY = (designPhotoY / 100) * 1920;
    const photoX = photoCenterX - (photoW / 2);
    const photoY = photoCenterY - (photoH / 2);
    const maxR = Math.min(photoW, photoH) / 2;
    const photoR = (designPhotoRadius / 50) * maxR;

    // Draw Photo
    let photoUrlToLoad = '';
    if (cardMemberPhoto) {
      photoUrlToLoad = cardMemberPhoto.startsWith('http') || cardMemberPhoto.startsWith('/') || cardMemberPhoto.startsWith('data:') 
        ? cardMemberPhoto 
        : `${window.location.origin}${cardMemberPhoto}`;
    }

    const memberImg = await loadImage(photoUrlToLoad);
    ctx.save();
    if (photoR > 0) {
      roundRect(ctx, photoX, photoY, photoW, photoH, photoR);
      ctx.clip();
    }
    if (memberImg) {
      ctx.drawImage(memberImg, photoX, photoY, photoW, photoH);
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(photoX, photoY, photoW, photoH);
      ctx.fillStyle = '#a0aec0';
      ctx.font = `${photoH * 0.4}px sans-serif`;
      ctx.fillText('👤', photoX + (photoW / 2), photoY + (photoH / 2) + (photoH * 0.12));
      ctx.font = `bold ${photoH * 0.08}px sans-serif`;
      ctx.fillStyle = '#4a5568';
      ctx.fillText('No Image', photoX + (photoW / 2), photoY + (photoH / 2) + (photoH * 0.28));
    }
    ctx.restore();

    // Border around photo
    const borderW = (designBorderWidth / 360) * 1080;
    if (borderW > 0) {
      ctx.strokeStyle = designBorderColor;
      ctx.lineWidth = borderW;
      if (photoR > 0) {
        roundRect(ctx, photoX, photoY, photoW, photoH, photoR);
        ctx.stroke();
      } else {
        ctx.strokeRect(photoX, photoY, photoW, photoH);
      }
    }

    // Greetings text details
    const variables = {
      name: cardMemberName,
      spouseName: cardSpouseName,
      dob: cardMemberDob,
      age: cardMemberAge
    };

    const finalGreeting = replaceVariables(cardMessageTemplate, variables);
    const greetingLines = finalGreeting.split('\n');

    // Text style details from designer settings
    const designTextX = cardDesign?.text_x ?? 50;
    const designTextY = cardDesign?.text_y ?? (isAnniversary ? 65 : 53);
    const designTextSize = cardDesign?.text_size ?? 20;
    const designTextColor = cardDesign?.text_color ?? '#1e293b';
    const designTextAlign = cardDesign?.text_align ?? 'center';
    const designTextBold = cardDesign?.text_bold ?? true;
    const designTextItalic = cardDesign?.text_italic ?? false;

    // Convert coordinates to canvas
    const textCenterX = (designTextX / 100) * 1080;
    const textCenterY = (designTextY / 100) * 1920;
    const textSize = (designTextSize / 360) * 1080;

    ctx.textAlign = designTextAlign;
    ctx.fillStyle = designTextColor;
    
    const fontStyle = `${designTextItalic ? 'italic' : ''} ${designTextBold ? 'bold' : ''} ${textSize}px 'Noto Sans Tamil', 'Latha', 'Arial Unicode MS', sans-serif`.trim();
    ctx.font = fontStyle;

    let currentY = textCenterY;
    const lineHeight = textSize * 1.35;
    
    greetingLines.forEach(line => {
      if (!line.trim()) {
        currentY += lineHeight * 0.5;
        return;
      }
      currentY = wrapText(ctx, line, textCenterX, currentY, 950, lineHeight);
    });

    // Draw default footer if card design is default and not anniversary
    if (!bgImg && !isAnniversary) {
      ctx.fillStyle = '#0d2c6c';
      ctx.font = "bold 46px 'Noto Sans Tamil', 'Latha', 'Arial Unicode MS', sans-serif";
      const footerName = settings?.sangam_details?.name_ta || "மெயின் பஜார் வியாபாரிகள் சங்கம்";
      ctx.fillText(footerName, 540, 1720);
      ctx.font = "36px 'Noto Sans Tamil', 'Latha', 'Arial Unicode MS', sans-serif";
      const footerAddress = settings?.sangam_details?.district || settings?.sangam_details?.address?.split(',').pop()?.trim() || "விருதுநகர்.";
      ctx.fillText(footerAddress, 540, 1780);
    }
  };

  const downloadCard = (format = 'png') => {
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    
    const mimeType = format === 'jpg' || format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const extension = format === 'jpg' || format === 'jpeg' ? 'jpg' : 'png';
    
    const link = document.createElement('a');
    link.download = `${cardMemberName.replace(/\s+/g, '_')}_wishes_card.${extension}`;
    link.href = canvas.toDataURL(mimeType, 0.95);
    link.click();
  };

  const handleSendWhatsAppWithCard = () => {
    downloadCard('png');
    const formattedMobile = cardMemberMobile ? cardMemberMobile.replace(/[^0-9]/g, '') : '';
    const variables = {
      name: cardMemberName,
      spouseName: cardSpouseName,
      dob: cardMemberDob,
      age: cardMemberAge
    };
    const textMsg = encodeURIComponent(replaceVariables(cardMessageTemplate, variables));
    const waUrl = `https://api.whatsapp.com/send?phone=${formattedMobile.startsWith('91') ? formattedMobile : '91' + formattedMobile}&text=${textMsg}`;
    window.open(waUrl, '_blank');
  };

  const handleBackgroundUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result;
      const isAnniversary = selectedOccasion?.type === 'Anniversary';
      const typeLabel = isAnniversary ? 'Anniversary' : 'Birthday';
      
      const templateName = prompt('Enter a name for this custom template:', `Uploaded ${typeLabel} Template`);
      if (!templateName) return;

      try {
        const endpoint = isAnniversary 
          ? '/api/anniversary-templates'
          : '/api/birthday-templates';
        
        const payload = isAnniversary 
          ? { template_name: templateName, template_image: base64Data }
          : { template_name: templateName, background_image: base64Data };

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const newTemplate = await response.json();
          alert('Template background uploaded successfully!');
          // Reload templates list
          await loadTemplates(selectedOccasion.type);
          // Auto select the new template
          setSelectedTemplateId(newTemplate.id.toString());
        } else {
          alert('Failed to save background template.');
        }
      } catch (err) {
        console.error('Error uploading background template:', err);
        alert('Error connecting to template upload API.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDesignClick = (o) => {
    setSelectedOccasion(o);
    setShowCardCreator(true);
  };

  const handleCardMemberChange = (memberId) => {
    const selectedM = members.find(m => m.id === parseInt(memberId));
    if (selectedM) {
      const isAnniversary = selectedOccasion?.type === 'Anniversary';
      setCardMemberName(selectedM.nameEn || selectedM.nameTa);
      setCardSpouseName(isAnniversary ? (selectedM.spouse_name_ta || selectedM.spouse_name_en || selectedM.spouse_name || '') : '');
      setCardMemberPhoto(isAnniversary ? (selectedM.family_photo_url || selectedM.photo_url || '') : (selectedM.photo_url || ''));
      setCardMemberDob(formatDateToDDMMYYYY(isAnniversary ? selectedM.marriage_date : selectedM.dob));
      setCardMemberMobile(selectedM.mobile || '');
      
      let age = '';
      const dateStr = isAnniversary ? selectedM.marriage_date : selectedM.dob;
      if (dateStr) {
        const parsed = parseDateString(dateStr);
        if (parsed) {
          age = new Date().getFullYear() - parsed.year;
        }
      }
      setCardMemberAge(age);
    }
  };

  // Fetch all active members
  const loadMembers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/members', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const activeOnly = data.filter(m => m.status === 'active');
        setMembers(activeOnly);
      }
    } catch (err) {
      console.error('Failed to load active members list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
    fetchSettings();
    const handleUpdate = () => fetchSettings();
    window.addEventListener('sangam_settings_updated', handleUpdate);
    return () => {
      window.removeEventListener('sangam_settings_updated', handleUpdate);
    };
  }, [token]);

  // Load templates dynamically when Card Creator Modal triggers open
  useEffect(() => {
    if (showCardCreator && selectedOccasion) {
      loadTemplates(selectedOccasion.type);
    }
  }, [showCardCreator, selectedOccasion]);

  // Sync card creator input fields when selected member occasion changes
  useEffect(() => {
    if (selectedOccasion) {
      const isAnniversary = selectedOccasion.type === 'Anniversary';
      setCardMemberName(selectedOccasion.nameEn || selectedOccasion.nameTa);
      setCardSpouseName(isAnniversary ? selectedOccasion.spouseName || '' : '');
      setCardMemberPhoto(selectedOccasion.photoUrl || '');
      setCardMemberDob(formatDateToDDMMYYYY(selectedOccasion.dateStr));
      setCardMemberAge(selectedOccasion.completedYears || '');
      setCardMemberMobile(selectedOccasion.mobile || '');
      
      if (isAnniversary) {
        setCardMessageTemplate(`அன்பார்ந்த
{MEMBER_NAME} & {SPOUSE_NAME}
இருவருக்கும்`);
      } else {
        setCardMessageTemplate(`அன்பார்ந்த
{MEMBER_NAME}
அவர்களுக்கு`);
      }
    }
  }, [selectedOccasion]);

  // Canvas render trigger
  useEffect(() => {
    if (showCardCreator) {
      renderGreetingCard();
    }
  }, [
    showCardCreator,
    cardMemberName,
    cardSpouseName,
    cardMemberPhoto,
    cardMemberDob,
    cardMemberAge,
    selectedTemplateId,
    cardMessageTemplate,
    cardTemplates
  ]);

  // Sync custom message text when selection changes
  useEffect(() => {
    if (selectedOccasion) {
      setCustomMessageText(generateWishesMessage(selectedOccasion));
    }
  }, [selectedOccasion]);

  // Robust Date String Parser (handles YYYY-MM-DD and DD/MM/YYYY)
  const parseDateString = (str) => {
    if (!str) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const parts = str.split('-');
      return { year: parseInt(parts[0]), month: parseInt(parts[1]), day: parseInt(parts[2]) };
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
      const parts = str.split('/');
      return { year: parseInt(parts[2]), month: parseInt(parts[1]), day: parseInt(parts[0]) };
    }
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
    }
    return null;
  };

  // Double-digit Date Formatter: DD/MM/YYYY
  const formatDateToDDMMYYYY = (dateStr) => {
    const parsed = parseDateString(dateStr);
    if (!parsed) return '-';
    const dd = String(parsed.day).padStart(2, '0');
    const mm = String(parsed.month).padStart(2, '0');
    return `${dd}/${mm}/${parsed.year}`;
  };

  // Get month name abbreviation
  const getMonthAbbr = (monthNum) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[monthNum - 1] || '';
  };

  // Calculate Days Left (annual recurring calculation)
  const getDaysLeft = (month, day) => {
    const today = new Date();
    const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    let occ = new Date(today.getFullYear(), month - 1, day);
    if (occ < todayZero) {
      occ = new Date(today.getFullYear() + 1, month - 1, day);
    }
    const diffTime = occ.getTime() - todayZero.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Get all birthdays & anniversaries falling within selected date range
  const getOccasionsInRange = (fromDateVal, toDateVal) => {
    if (members.length === 0) return [];
    const from = new Date(fromDateVal);
    const to = new Date(toDateVal);
    
    // Set hours to zero for accurate date comparison
    from.setHours(0,0,0,0);
    to.setHours(23,59,59,999);

    const list = [];
    members.forEach((m, memberIndex) => {
      // Birthdays check
      if (m.dob) {
        const parsed = parseDateString(m.dob);
        if (parsed) {
          const startYear = from.getFullYear();
          const endYear = to.getFullYear();
          for (let y = startYear; y <= endYear; y++) {
            const occ = new Date(y, parsed.month - 1, parsed.day);
            if (occ >= from && occ <= to) {
              const daysLeft = getDaysLeft(parsed.month, parsed.day);
              list.push({
                id: `b-${m.id}-${y}`,
                memberId: m.id,
                sno: getMemberSno(m.member_no, memberIndex),
                memberNo: formatMemberNo(m.member_no, memberIndex + 1),
                nameTa: m.name_ta,
                nameEn: m.name_en,
                mobile: m.mobile,
                type: 'Birthday',
                occasionLabelTa: 'Birthday (பிறந்தநாள்)',
                occasionLabelEn: 'Birthday',
                spouseName: '-',
                companyName: (m.business_name && m.business_name.trim()) || (m.occupation && m.occupation.trim()) || '-',
                dateStr: m.dob,
                month: parsed.month,
                day: parsed.day,
                originalYear: parsed.year,
                occDate: occ,
                completedYears: y - parsed.year,
                photoUrl: m.photo_url,
                daysLeft: daysLeft,
                status: daysLeft === 0 ? 'Today' : 'Upcoming'
              });
            }
          }
        }
      }

      // Anniversaries check
      if (m.marriage_date) {
        const parsed = parseDateString(m.marriage_date);
        if (parsed) {
          const startYear = from.getFullYear();
          const endYear = to.getFullYear();
          for (let y = startYear; y <= endYear; y++) {
            const occ = new Date(y, parsed.month - 1, parsed.day);
            if (occ >= from && occ <= to) {
              const daysLeft = getDaysLeft(parsed.month, parsed.day);
              list.push({
                id: `a-${m.id}-${y}`,
                memberId: m.id,
                sno: getMemberSno(m.member_no, memberIndex),
                memberNo: formatMemberNo(m.member_no, memberIndex + 1),
                nameTa: m.name_ta,
                nameEn: m.name_en,
                mobile: m.mobile,
                type: 'Anniversary',
                occasionLabelTa: 'Anniversary (திருமண நாள்)',
                occasionLabelEn: 'Anniversary',
                spouseName: m.spouse_name_ta || m.spouse_name_en || m.spouse_name || '-',
                companyName: (m.business_name && m.business_name.trim()) || (m.occupation && m.occupation.trim()) || '-',
                dateStr: m.marriage_date,
                month: parsed.month,
                day: parsed.day,
                originalYear: parsed.year,
                occDate: occ,
                completedYears: y - parsed.year,
                photoUrl: m.family_photo_url || m.photo_url,
                daysLeft: daysLeft,
                status: daysLeft === 0 ? 'Today' : 'Upcoming'
              });
            }
          }
        }
      }
    });

    // Sort by occurrence date ascending
    list.sort((a, b) => a.occDate - b.occDate);
    return list;
  };

  // Compile full occurrences for top metrics & summaries
  const allOccasions = getOccasionsInRange(fromDate, toDate);

  // Filtered occurrences based on filters
  const filteredOccasions = allOccasions.filter(o => {
    // Type Filter
    if (occasionType === 'Birthday' && o.type !== 'Birthday') return false;
    if (occasionType === 'Anniversary' && o.type !== 'Anniversary') return false;
    
    // Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = (o.nameEn && o.nameEn.toLowerCase().includes(q)) || (o.nameTa && o.nameTa.toLowerCase().includes(q));
      const mobileMatch = o.mobile && o.mobile.includes(q);
      const noMatch = o.memberNo && o.memberNo.toLowerCase().includes(q);
      const companyMatch = o.companyName && o.companyName.toLowerCase().includes(q);
      return nameMatch || mobileMatch || noMatch || companyMatch;
    }
    return true;
  });

  // Calculate Metrics Row values
  const getSummaryMetrics = () => {
    const today = new Date();
    const todayMonth = today.getMonth() + 1;
    const todayDate = today.getDate();
    
    // This Week range
    const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const weekEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 6);
    
    // Next Month logic
    let nextMonthNum = todayMonth + 1;
    let nextMonthYear = today.getFullYear();
    if (nextMonthNum > 12) {
      nextMonthNum = 1;
      nextMonthYear += 1;
    }

    let bToday = 0;
    let aToday = 0;
    let wCount = 0;
    let mCount = 0;
    let nCount = 0;

    members.forEach(m => {
      // DOB checks
      if (m.dob) {
        const parsed = parseDateString(m.dob);
        if (parsed) {
          if (parsed.month === todayMonth && parsed.day === todayDate) bToday++;
          if (parsed.month === todayMonth) mCount++;
          if (parsed.month === nextMonthNum) nCount++;

          const occ = new Date(today.getFullYear(), parsed.month - 1, parsed.day);
          if (occ >= weekStart && occ <= weekEnd) wCount++;
        }
      }
      
      // Marriage Date checks
      if (m.marriage_date) {
        const parsed = parseDateString(m.marriage_date);
        if (parsed) {
          if (parsed.month === todayMonth && parsed.day === todayDate) aToday++;
          if (parsed.month === todayMonth) mCount++;
          if (parsed.month === nextMonthNum) nCount++;

          const occ = new Date(today.getFullYear(), parsed.month - 1, parsed.day);
          if (occ >= weekStart && occ <= weekEnd) wCount++;
        }
      }
    });

    return {
      todayBirthdays: bToday,
      todayAnniversaries: aToday,
      thisWeek: wCount,
      thisMonth: mCount,
      nextMonth: nCount
    };
  };

  const metrics = getSummaryMetrics();

  // Days Left Summary (for bottom summary)
  const getDaysLeftSummary = () => {
    let todayCount = 0;
    let next7Days = 0;
    let next30Days = 0;
    let after30Days = 0;

    members.forEach(m => {
      // Birthday
      if (m.dob) {
        const parsed = parseDateString(m.dob);
        if (parsed) {
          const days = getDaysLeft(parsed.month, parsed.day);
          if (days === 0) todayCount++;
          else if (days >= 1 && days <= 7) next7Days++;
          else if (days >= 8 && days <= 30) next30Days++;
          else after30Days++;
        }
      }
      // Anniversary
      if (m.marriage_date) {
        const parsed = parseDateString(m.marriage_date);
        if (parsed) {
          const days = getDaysLeft(parsed.month, parsed.day);
          if (days === 0) todayCount++;
          else if (days >= 1 && days <= 7) next7Days++;
          else if (days >= 8 && days <= 30) next30Days++;
          else after30Days++;
        }
      }
    });

    return { todayCount, next7Days, next30Days, after30Days };
  };

  const daysLeftSummary = getDaysLeftSummary();

  // Generate dynamic Tamil wishes templates
  const generateWishesMessage = (occasion) => {
    if (!occasion) return '';
    const name = language === 'ta' ? occasion.nameTa : occasion.nameEn;
    if (occasion.type === 'Birthday') {
      return `அன்பார்ந்த ${name} அவர்களுக்கு,\nஉங்களுக்கு எங்களது இனிய பிறந்தநாள் நல்வாழ்த்துக்கள். நீங்கள் நீண்ட ஆயுள், நிறைந்த செல்வம், உயர் புகழ் பெற்று வாழ இறைவனை வேண்டுகிறோம்.`;
    } else {
      const spouse = occasion.spouseName && occasion.spouseName !== '-' ? ` & ${occasion.spouseName}` : '';
      return `அன்பார்ந்த ${name}${spouse} அவர்களுக்கு,\nஉங்கள் திருமண நாளுக்கு மனமார்ந்த வாழ்த்துக்கள். இனிய வாழ்வு, நீண்ட ஆயுள், ஆரோக்கியம் மற்றும் வளமான வாழ்க்கை கிடைக்க இறைவனை வேண்டுகிறோம்.`;
    }
  };

  // Dispatches wishes mockup via API
  const handleSendWishes = async (occasion, channel) => {
    try {
      const message = customMessageText || generateWishesMessage(occasion);
      const response = await fetch('/api/reminders/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          type: occasion.type,
          channel: channel,
          recipientName: occasion.nameEn,
          mobile: occasion.mobile || '1234567890',
          message: message
        })
      });

      if (response.ok) {
        alert(`Wishes successfully dispatched to ${occasion.nameEn} via ${channel.toUpperCase()}!`);
      } else {
        alert('Failed to send wishes message.');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to backend API.');
    }
  };

  // Bulk wishes actions
  const handleBulkAction = async (channel) => {
    if (filteredOccasions.length === 0) return alert('No members in the filtered date range queue.');
    
    const confirmMsg = `Do you want to send bulk ${occasionType === 'All' ? 'Birthday & Anniversary' : occasionType} wishes to ${filteredOccasions.length} members via ${channel.toUpperCase()}?`;
    if (window.confirm(confirmMsg)) {
      try {
        const targets = filteredOccasions.map(o => ({
          id: o.memberId,
          name_en: o.nameEn,
          name_ta: o.nameTa,
          mobile: o.mobile
        }));

        const defaultTemplate = occasionType === 'Anniversary' 
          ? `அன்பார்ந்த {name} அவர்களுக்கு,\nஉங்கள் திருமண நாளுக்கு மனமார்ந்த வாழ்த்துக்கள். இனிய வாழ்வு, நீண்ட ஆயுள், ஆரோக்கியம் மற்றும் வளமான வாழ்க்கை கிடைக்க இறைவனை வேண்டுகிறோம்.`
          : `அன்பார்ந்த {name} அவர்களுக்கு,\nஉங்களுக்கு எங்களது இனிய பிறந்தநாள் நல்வாழ்த்துக்கள். நீங்கள் நீண்ட ஆயுள், நிறைந்த செல்வம், உயர் புகழ் பெற்று வாழ இறைவனை வேண்டுகிறோம்.`;

        const response = await fetch('/api/reminders/bulk', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            targets,
            channel,
            type: occasionType === 'All' ? 'Wishes' : occasionType,
            messageTemplate: defaultTemplate
          })
        });

        if (response.ok) {
          const res = await response.json();
          alert(`Successfully sent wishes to ${res.count} members!`);
        } else {
          alert('Bulk sending failed.');
        }
      } catch (err) {
        console.error(err);
        alert('Bulk dispatch failed.');
      }
    }
  };

  // Auto Settings Update mockup
  const handleUpdateAutoSettings = () => {
    alert(`Auto reminder settings saved: Offset: ${autoReminderDays}, Time: ${sendTime}, Channels: WhatsApp(${sendViaWhatsApp}), SMS(${sendViaSMS}), Call(${sendViaCall})`);
  };

  // Clear scope / title / file name for the birthday & anniversary export menu
  const getWishesExportMeta = (data = []) => {
    const isBirthdayOnly = occasionType === 'Birthday';
    const isAnniversaryOnly = occasionType === 'Anniversary';
    const birthdayCount = data.filter(o => o.type === 'Birthday').length;
    const anniversaryCount = data.filter(o => o.type === 'Anniversary').length;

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
      sheetName: isBirthdayOnly
        ? 'Birthday Wishes'
        : isAnniversaryOnly
          ? 'Anniversary Wishes'
          : 'Birthday & Anniversary',
      summary: `Total: ${data.length} | Birthdays: ${birthdayCount} | Anniversaries: ${anniversaryCount}`
    };
  };

  // Export listed birthday / anniversary wishes to Excel (.xls)
  // Spouse Name, Days Left and Status columns are intentionally not exported.
  const handleExportExcel = () => {
    if (filteredOccasions.length === 0) return alert('No records to export!');

    const meta = getWishesExportMeta(filteredOccasions);

    const headers = [
      'S.No',
      'Occasion',
      'Member ID',
      'Member Name',
      'Company Name',
      'Date',
      'Mobile No'
    ];

    const rows = filteredOccasions.map(o => [
      o.sno,
      o.type === 'Birthday' ? 'Birthday (பிறந்தநாள்)' : 'Anniversary (திருமண நாள்)',
      o.memberNo || '',
      o.nameTa || o.nameEn || '',
      o.companyName || '-',
      formatDateToDDMMYYYY(o.dateStr),
      o.mobile || ''
    ]);

    downloadExcel({
      fileName: `${meta.fileNamePrefix}_${fromDate}_to_${toDate}`,
      sheetName: meta.sheetName,
      title: `${meta.scope} | ${formatDateToDDMMYYYY(fromDate)} to ${formatDateToDDMMYYYY(toDate)} | ${meta.summary}`,
      headers,
      rows,
      // Keep Member ID, Date and Mobile No as text so Excel does not mangle them
      textColumns: [2, 5, 6]
    });
  };

  // Print report (PDF)
  // Spouse Name, Days Left and Status columns are intentionally not printed.
  const handlePrintReport = () => {
    const meta = getWishesExportMeta(filteredOccasions);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>${meta.scope}</title>
          <style>
            body { font-family: sans-serif; padding: 20px; }
            h2 { color: #0d2c6c; text-align: center; }
            h4 { text-align: center; color: #555; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
            th { background-color: #0d2c6c; color: white; }
            tr:nth-child(even) { background-color: #f9f9f9; }
          </style>
        </head>
        <body>
          <h2>${settings?.sangam_details?.name_ta || 'மெயின் பஜார் வியாபாரிகள் சங்கம், விருதுநகர்.'}</h2>
          <h4>${meta.scope}</h4>
          <p style="text-align:center; color:#555; margin:4px 0 0 0; font-size:12px;">
            ${formatDateToDDMMYYYY(fromDate)} - ${formatDateToDDMMYYYY(toDate)}<br>
            ${meta.summary}
          </p>
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Occasion</th>
                <th>Member ID</th>
                <th>Member Name</th>
                <th>Company Name</th>
                <th>Date</th>
                <th>Mobile Number</th>
              </tr>
            </thead>
            <tbody>
              ${filteredOccasions.map(o => `
                <tr>
                  <td>${o.sno}</td>
                  <td>${o.type === 'Birthday' ? 'Birthday (பிறந்தநாள்)' : 'Anniversary (திருமண நாள்)'}</td>
                  <td>${o.memberNo}</td>
                  <td>${o.nameEn} / ${o.nameTa}</td>
                  <td>${o.companyName || '-'}</td>
                  <td>${formatDateToDDMMYYYY(o.dateStr)}</td>
                  <td>${o.mobile || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Calendar View month grid generator
  const getCalendarDays = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();

    const days = [];
    // Leading empty cells
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    // Days in month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const calendarDays = getCalendarDays();
  const calendarMonthLabel = calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Filter occasions for a specific calendar cell
  const getOccasionsForDate = (dateObj) => {
    if (!dateObj) return [];
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();
    
    const list = [];
    members.forEach(m => {
      const company = (m.business_name && m.business_name.trim()) || (m.occupation && m.occupation.trim()) || '-';
      if (m.dob) {
        const parsed = parseDateString(m.dob);
        if (parsed && parsed.month === month && parsed.day === day) {
          list.push({ ...m, type: 'Birthday', companyName: company });
        }
      }
      if (m.marriage_date) {
        const parsed = parseDateString(m.marriage_date);
        if (parsed && parsed.month === month && parsed.day === day) {
          list.push({ ...m, type: 'Anniversary', companyName: company });
        }
      }
    });
    return list;
  };

  // Pagination index slicing
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOccasions = filteredOccasions.slice(startIndex, startIndex + itemsPerPage);
  const totalPages = Math.ceil(filteredOccasions.length / itemsPerPage) || 1;

  // Occasions counts within current range
  const rangeBirthdays = filteredOccasions.filter(o => o.type === 'Birthday').length;
  const rangeAnniversaries = filteredOccasions.filter(o => o.type === 'Anniversary').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* 5-Metrics Cards Header Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
        
        {/* Card 1: Birthdays Today */}
        <div className="glass-panel" style={{ padding: '8px 12px', backgroundColor: '#fff', borderLeft: '4px solid #d32f2f', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#ffebee', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#d32f2f', flexShrink: 0, fontSize: '1.2rem' }}>
            🎂
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
            <span style={{ fontSize: '0.68rem', color: '#d32f2f', fontWeight: 'bold' }}>இன்று பிறந்தநாள் (Today's Birthdays)</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#d32f2f' }}>{metrics.todayBirthdays}</span>
              <button 
                style={{ 
                  fontSize: '0.6rem', 
                  color: '#fff', 
                  backgroundColor: '#d32f2f', 
                  border: 'none', 
                  borderRadius: '4px', 
                  padding: '3px 8px', 
                  fontWeight: 'bold', 
                  cursor: 'pointer', 
                  marginBottom: 0,
                  transition: 'opacity 0.2s'
                }} 
                onClick={() => { setOccasionType('Birthday'); setFromDate(new Date().toISOString().split('T')[0]); setToDate(new Date().toISOString().split('T')[0]); setSearchQuery(''); }}
                onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                View
              </button>
            </div>
          </div>
        </div>

        {/* Card 2: Anniversaries Today */}
        <div className="glass-panel" style={{ padding: '8px 12px', backgroundColor: '#fff', borderLeft: '4px solid #e65100', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#fff3e0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e65100', flexShrink: 0, fontSize: '1.2rem' }}>
            💍
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
            <span style={{ fontSize: '0.68rem', color: '#e65100', fontWeight: 'bold' }}>இன்று திருமண நாள் (Today's Anniversaries)</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#e65100' }}>{metrics.todayAnniversaries}</span>
              <button 
                style={{ 
                  fontSize: '0.6rem', 
                  color: '#fff', 
                  backgroundColor: '#e65100', 
                  border: 'none', 
                  borderRadius: '4px', 
                  padding: '3px 8px', 
                  fontWeight: 'bold', 
                  cursor: 'pointer', 
                  marginBottom: 0,
                  transition: 'opacity 0.2s'
                }} 
                onClick={() => { setOccasionType('Anniversary'); setFromDate(new Date().toISOString().split('T')[0]); setToDate(new Date().toISOString().split('T')[0]); setSearchQuery(''); }}
                onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                View
              </button>
            </div>
          </div>
        </div>

        {/* Card 3: This Week */}
        <div className="glass-panel" style={{ padding: '8px 12px', backgroundColor: '#fff', borderLeft: '4px solid #673ab7', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#f3e5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#673ab7', flexShrink: 0, fontSize: '1.2rem' }}>
            🎂
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
            <span style={{ fontSize: '0.68rem', color: '#673ab7', fontWeight: 'bold' }}>இந்த வாரம் (This Week)</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#673ab7' }}>{metrics.thisWeek}</span>
              <button 
                style={{ 
                  fontSize: '0.6rem', 
                  color: '#fff', 
                  backgroundColor: '#673ab7', 
                  border: 'none', 
                  borderRadius: '4px', 
                  padding: '3px 8px', 
                  fontWeight: 'bold', 
                  cursor: 'pointer', 
                  marginBottom: 0,
                  transition: 'opacity 0.2s'
                }} 
                onClick={() => { 
                  setOccasionType('All'); 
                  const d = new Date();
                  setFromDate(d.toISOString().split('T')[0]);
                  d.setDate(d.getDate() + 6);
                  setToDate(d.toISOString().split('T')[0]);
                  setSearchQuery('');
                }}
                onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                View
              </button>
            </div>
          </div>
        </div>

        {/* Card 4: This Month */}
        <div className="glass-panel" style={{ padding: '8px 12px', backgroundColor: '#fff', borderLeft: '4px solid #2e7d32', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#e8f5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2e7d32', flexShrink: 0, fontSize: '1.2rem' }}>
            💍
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
            <span style={{ fontSize: '0.68rem', color: '#2e7d32', fontWeight: 'bold' }}>இந்த மாதம் (This Month)</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#2e7d32' }}>{metrics.thisMonth}</span>
              <button 
                style={{ 
                  fontSize: '0.6rem', 
                  color: '#fff', 
                  backgroundColor: '#2e7d32', 
                  border: 'none', 
                  borderRadius: '4px', 
                  padding: '3px 8px', 
                  fontWeight: 'bold', 
                  cursor: 'pointer', 
                  marginBottom: 0,
                  transition: 'opacity 0.2s'
                }} 
                onClick={() => {
                  setOccasionType('All');
                  const today = new Date();
                  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
                  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
                  setFromDate(firstDay);
                  setToDate(lastDay);
                  setSearchQuery('');
                }}
                onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                View
              </button>
            </div>
          </div>
        </div>

        {/* Card 5: Next Month */}
        <div className="glass-panel" style={{ padding: '8px 12px', backgroundColor: '#fff', borderLeft: '4px solid #1565c0', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#e3f2fd', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1565c0', flexShrink: 0, fontSize: '1.2rem' }}>
            📅
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
            <span style={{ fontSize: '0.68rem', color: '#1565c0', fontWeight: 'bold' }}>அடுத்த மாதம் (Next Month)</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1565c0' }}>{metrics.nextMonth}</span>
              <button 
                style={{ 
                  fontSize: '0.6rem', 
                  color: '#fff', 
                  backgroundColor: '#1565c0', 
                  border: 'none', 
                  borderRadius: '4px', 
                  padding: '3px 8px', 
                  fontWeight: 'bold', 
                  cursor: 'pointer', 
                  marginBottom: 0,
                  transition: 'opacity 0.2s'
                }} 
                onClick={() => {
                  setOccasionType('All');
                  const today = new Date();
                  const firstDay = new Date(today.getFullYear(), today.getMonth() + 1, 1).toISOString().split('T')[0];
                  const lastDay = new Date(today.getFullYear(), today.getMonth() + 2, 0).toISOString().split('T')[0];
                  setFromDate(firstDay);
                  setToDate(lastDay);
                  setSearchQuery('');
                }}
                onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                View
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* TOP COMPONENT: Full width Search Filter + Tabs + List Table or Calendar Grid */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        {/* Search/Filter Controls Bar */}
        <div className="glass-panel" style={{ padding: '12px 18px', backgroundColor: '#fff', display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center', fontSize: '0.76rem', textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <strong style={{ color: '#0d2c6c' }}>From Date :</strong>
            <input type="date" className="form-control" style={{ width: '125px', padding: '5px 8px', fontSize: '0.75rem', marginBottom: 0 }} value={fromDate} onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <strong style={{ color: '#0d2c6c' }}>To Date :</strong>
            <input type="date" className="form-control" style={{ width: '125px', padding: '5px 8px', fontSize: '0.75rem', marginBottom: 0 }} value={toDate} onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <strong style={{ color: '#0d2c6c' }}>Occasion Type :</strong>
            <select className="form-control" style={{ width: '175px', padding: '5px 8px', fontSize: '0.75rem', marginBottom: 0 }} value={occasionType} onChange={(e) => { setOccasionType(e.target.value); setCurrentPage(1); }}>
              <option value="All">All (Birthday + Anniversary)</option>
              <option value="Birthday">Birthdays Only</option>
              <option value="Anniversary">Anniversaries Only</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexGrow: 1 }}>
            <strong style={{ color: '#0d2c6c' }}>Search :</strong>
            <div style={{ display: 'flex', gap: '4px', flexGrow: 1 }}>
              <input type="text" className="form-control" placeholder="Type name or mobile number..." style={{ padding: '5px 8px', fontSize: '0.75rem', marginBottom: 0 }} value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
              <button className="btn btn-primary" style={{ padding: '5px 10px', backgroundColor: '#0d2c6c', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 0 }}><Search size={14} /></button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="btn btn-secondary" style={{ padding: '5px 10px', display: 'flex', alignItems: 'center', gap: '4px', border: '1px solid #ddd', backgroundColor: '#fff', color: '#333', marginBottom: 0 }} onClick={() => {
              setOccasionType('All');
              setSearchQuery('');
              setSelectedOccasion(null);
              const d = new Date();
              setFromDate(d.toISOString().split('T')[0]);
              d.setDate(d.getDate() + 6);
              setToDate(d.toISOString().split('T')[0]);
            }} title="Reset Filters"><RefreshCw size={12} /> Filter</button>

            <button className="btn btn-success" style={{ padding: '5px 10px', display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#fff', border: '1px solid #2e7d32', color: '#2e7d32', marginBottom: 0 }} onClick={handleExportExcel} title="Export to Excel">📥 Export</button>

            <button className="btn btn-secondary" style={{ padding: '5px 10px', display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#fff', border: '1px solid #0d2c6c', color: '#0d2c6c', marginBottom: 0 }} onClick={handlePrintReport} title="Print Details"><Printer size={12} /> Print</button>
          </div>
        </div>

        {/* Tab Selection Header Banner */}
        <div style={{ display: 'flex', borderBottom: '2.5px solid #0d2c6c', backgroundColor: '#e2e8f0', borderRadius: '4px 4px 0 0' }}>
          <button 
            style={{
              padding: '10px 20px',
              backgroundColor: activeTab === 'list' ? '#0d2c6c' : 'transparent',
              color: activeTab === 'list' ? '#fff' : '#0d2c6c',
              border: 'none',
              fontWeight: 'bold',
              fontSize: '0.82rem',
              cursor: 'pointer',
              borderRadius: '4px 4px 0 0',
              transition: 'all 0.2s'
            }}
            onClick={() => setActiveTab('list')}
          >
            {occasionType === 'Birthday' ? 'பிறந்தநாள் நினைவுட்டல் பட்டியல் (Upcoming Birthday List)' : 
             occasionType === 'Anniversary' ? 'திருமண நாள் நினைவுட்டல் பட்டியல் (Upcoming Marriage Anniversary List)' : 
             'பிறந்தநாள் & திருமண நாள் பட்டியல் (Birthdays & Marriage Anniversaries)'}
          </button>
          <button 
            style={{
              padding: '10px 20px',
              backgroundColor: activeTab === 'calendar' ? '#0d2c6c' : 'transparent',
              color: activeTab === 'calendar' ? '#fff' : '#0d2c6c',
              border: 'none',
              fontWeight: 'bold',
              fontSize: '0.82rem',
              cursor: 'pointer',
              borderRadius: '4px 4px 0 0',
              transition: 'all 0.2s'
            }}
            onClick={() => setActiveTab('calendar')}
          >
            Calendar View
          </button>
        </div>

        {/* TAB CONTENT 1: List Table */}
        {activeTab === 'list' && (
          <div className="glass-panel" style={{ padding: '15px 20px', backgroundColor: '#fff', borderRadius: '0 0 8px 8px' }}>
            <div className="custom-table-container" style={{ overflowX: 'auto' }}>
              <table className="custom-table" style={{ fontSize: '0.78rem', width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#0d2c6c', color: '#fff' }}>
                    <th style={{ padding: '8px' }}>S.No</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Occasion (வகை)</th>
                    <th style={{ padding: '8px' }}>Member ID (உறுப்பினர் ID)</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Member Name (உறுப்பினரின் பெயர்)</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Company Name (நிறுவனத்தின் பெயர்)</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Date (தேதி)</th>
                    <th style={{ padding: '8px' }}>Mobile No. (தொலைபேசி எண்)</th>
                    <th style={{ padding: '8px' }}>Action (செயல்)</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="8" style={{ padding: '25px', color: '#888' }}>Loading member database records...</td></tr>
                  ) : paginatedOccasions.length === 0 ? (
                    <tr><td colSpan="8" style={{ padding: '25px', color: '#888' }}>No occasions match this date filter and search query.</td></tr>
                  ) : (
                    paginatedOccasions.map((o, idx) => {
                      const isSelected = selectedOccasion && selectedOccasion.id === o.id;
                      return (
                        <tr 
                          key={o.id} 
                          style={{ 
                            backgroundColor: isSelected ? '#e8f5e9' : 'transparent',
                            cursor: 'pointer',
                            borderBottom: '1px solid #eee'
                          }}
                          onClick={() => setSelectedOccasion(o)}
                        >
                          <td style={{ padding: '8px' }}>{o.sno}</td>
                          <td style={{ padding: '8px', textAlign: 'left' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                              <span>{o.type === 'Birthday' ? '🎂' : '💍'}</span>
                              <span style={{ color: o.type === 'Birthday' ? '#c62828' : '#e65100' }}>
                                {o.type === 'Birthday' ? 'Birthday (பிறந்தநாள்)' : 'Anniversary (திருமண நாள்)'}
                              </span>
                            </span>
                          </td>
                          <td style={{ padding: '8px' }}><span className="badge badge-secondary">{o.memberNo}</span></td>
                          <td style={{ padding: '8px', textAlign: 'left', fontWeight: 600 }}>{o.nameTa || o.nameEn}</td>
                          <td style={{ padding: '8px', textAlign: 'left', fontWeight: 500 }}>{o.companyName || '-'}</td>
                          <td style={{ padding: '8px', textAlign: 'left' }}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span>{formatDateToDDMMYYYY(o.dateStr)}</span>
                              <span style={{ fontSize: '0.68rem', color: '#666' }}>({o.day} {getMonthAbbr(o.month)})</span>
                            </div>
                          </td>
                          <td style={{ padding: '8px' }}>{o.mobile || '-'}</td>
                          <td style={{ padding: '8px' }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                              <button 
                                className="btn" 
                                style={{ 
                                  padding: '4px 10px', 
                                  backgroundColor: '#0d2c6c', 
                                  color: '#fff', 
                                  border: 'none', 
                                  borderRadius: '4px', 
                                  fontSize: '0.7rem', 
                                  fontWeight: 'bold', 
                                  cursor: 'pointer', 
                                  marginBottom: 0,
                                  boxShadow: '0 2px 4px rgba(13, 44, 108, 0.2)',
                                  transition: 'opacity 0.2s'
                                }} 
                                onClick={() => handleDesignClick(o)}
                                onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                                onMouseLeave={(e) => e.target.style.opacity = '1'}
                              >
                                Design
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

            {/* Table Pagination footer block */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', fontSize: '0.72rem', color: '#555' }}>
              <div>
                <strong>Total Records : {filteredOccasions.length}</strong>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button className="btn btn-secondary" style={{ padding: '2px 5px', fontSize: '0.7rem', marginBottom: 0 }} onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>«</button>
                  <button className="btn btn-secondary" style={{ padding: '2px 5px', fontSize: '0.7rem', marginBottom: 0 }} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1}>&lt;</button>
                  
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button 
                      key={i} 
                      className={`btn ${currentPage === i + 1 ? 'btn-primary' : 'btn-secondary'}`} 
                      style={{ padding: '2px 8px', fontSize: '0.7rem', marginBottom: 0, backgroundColor: currentPage === i + 1 ? '#0d2c6c' : '' }} 
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button className="btn btn-secondary" style={{ padding: '2px 5px', fontSize: '0.7rem', marginBottom: 0 }} onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages}>&gt;</button>
                  <button className="btn btn-secondary" style={{ padding: '2px 5px', fontSize: '0.7rem', marginBottom: 0 }} onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>»</button>
                </div>
                <span>Showing {filteredOccasions.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, filteredOccasions.length)} of {filteredOccasions.length}</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT 2: Calendar View */}
        {activeTab === 'calendar' && (
          <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', borderRadius: '0 0 8px 8px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700 }}>{calendarMonthLabel}</h4>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button className="btn btn-secondary" style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', marginBottom: 0 }} onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>
                <button className="btn btn-secondary" style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', marginBottom: 0 }} onClick={() => setCalendarDate(new Date())}>Today</button>
                <button className="btn btn-secondary" style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', marginBottom: 0 }} onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1))}><ChevronRight size={16} /></button>
              </div>
            </div>

            {/* Day of Week Headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center', fontWeight: 'bold', fontSize: '0.74rem', borderBottom: '1px solid #ddd', paddingBottom: '6px', marginBottom: '8px' }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} style={{ color: d === 'Sun' ? '#d32f2f' : '#333' }}>{d}</div>
              ))}
            </div>

            {/* Day Cells Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', minHeight: '300px' }}>
              {calendarDays.map((dateObj, idx) => {
                if (!dateObj) return <div key={`empty-${idx}`} style={{ backgroundColor: '#f9f9f9', borderRadius: '4px' }}></div>;
                
                const cellDate = dateObj.getDate();
                const isToday = dateObj.toDateString() === new Date().toDateString();
                const cellOccasions = getOccasionsForDate(dateObj);

                return (
                  <div 
                    key={idx} 
                    style={{
                      border: '1px solid #eee',
                      borderRadius: '4px',
                      padding: '6px',
                      backgroundColor: isToday ? '#e8eaf6' : '#fff',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minHeight: '60px',
                      cursor: cellOccasions.length > 0 ? 'pointer' : 'default',
                      transition: 'all 0.15s',
                      boxShadow: isToday ? 'inset 0 0 0 1.5px #1565c0' : 'none'
                    }}
                    onClick={() => {
                      if (cellOccasions.length > 0) {
                        // Filter list view to this date and switch tab
                        const formattedDate = dateObj.toISOString().split('T')[0];
                        setFromDate(formattedDate);
                        setToDate(formattedDate);
                        setOccasionType('All');
                        setSearchQuery('');
                        setActiveTab('list');
                      }
                    }}
                  >
                    <div style={{ fontSize: '0.78rem', fontWeight: 'bold', color: isToday ? '#1565c0' : '#333' }}>{cellDate}</div>
                    
                    {/* Occasions markers inside cell */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {cellOccasions.slice(0, 2).map((o, oidx) => (
                        <div 
                          key={oidx} 
                          style={{ 
                            fontSize: '0.55rem', 
                            backgroundColor: o.type === 'Birthday' ? '#ffebee' : '#fff3e0',
                            color: o.type === 'Birthday' ? '#c62828' : '#e65100',
                            padding: '1px 3px', 
                            borderRadius: '2px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 600
                          }}
                          title={`${o.type === 'Birthday' ? '🎂 Birthday' : '💍 Anniversary'} - ${o.nameEn}`}
                        >
                          {o.type === 'Birthday' ? '🎂' : '💍'} {o.nameEn}
                        </div>
                      ))}
                      {cellOccasions.length > 2 && (
                        <div style={{ fontSize: '0.5rem', color: '#666', textAlign: 'right', fontWeight: 'bold' }}>+{cellOccasions.length - 2} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* BOTTOM SECTION: Rendered below listing. Changes state based on row selections. */}
      {!selectedOccasion ? null : (
        
        /* STATE B: Row is selected. Displays details wishes and statistics cards side-by-side. */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '10px' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
            
            {/* Member Details Wishes Card */}
            <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', textAlign: 'left', fontSize: '0.76rem', border: '1px solid #ddd', position: 'relative' }}>
              
              {/* Close/Clear Selection Button */}
              <button 
                style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}
                onClick={() => setSelectedOccasion(null)}
              >
                <X size={18} />
              </button>

              <h4 style={{ color: '#0d2c6c', margin: '0 0 12px 0', fontSize: '0.82rem', fontWeight: 800, borderBottom: '2px solid #0d2c6c', paddingBottom: '6px' }}>Member Details</h4>

              {/* Profile Grid (Photo left, Metadata fields right) */}
              <div style={{ display: 'flex', gap: '15px', marginBottom: '12px' }}>
                {/* Photo Thumbnail */}
                <div style={{
                  width: '85px',
                  height: '105px',
                  border: '1.5px solid #0d2c6c',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  backgroundColor: '#f5f5f5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {selectedOccasion.photoUrl ? (
                    <img 
                      src={selectedOccasion.photoUrl.startsWith('http') || selectedOccasion.photoUrl.startsWith('/') || selectedOccasion.photoUrl.startsWith('data:') ? selectedOccasion.photoUrl : `${window.location.origin}${selectedOccasion.photoUrl}`} 
                      alt="Profile" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : (
                    <div style={{ fontSize: '2.5rem', color: '#ccc' }}>👤</div>
                  )}
                </div>

                {/* Metadata fields list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.76rem' }}>
                  <div><strong>பெயர் (Name) :</strong> {selectedOccasion.nameTa || selectedOccasion.nameEn}</div>
                  {selectedOccasion.type === 'Anniversary' && (
                    <div><strong>கணவர்/மனைவி :</strong> {selectedOccasion.spouseName}</div>
                  )}
                  <div><strong>நிறுவனம் (Company) :</strong> {selectedOccasion.companyName || '-'}</div>
                  <div><strong>{selectedOccasion.type === 'Birthday' ? 'பிறந்த நாள்' : 'திருமண நாள்'} :</strong> {formatDateToDDMMYYYY(selectedOccasion.dateStr)}</div>
                  <div><strong>{selectedOccasion.type === 'Birthday' ? 'வயது (Age)' : 'திருமண ஆண்டு'} :</strong> {selectedOccasion.completedYears} {selectedOccasion.type === 'Birthday' ? 'ஆண்டு' : 'ஆண்டு'}</div>
                  <div><strong>Mobile No. :</strong> {selectedOccasion.mobile || '-'}</div>
                </div>
              </div>

              {/* Wishes Banner */}
              <div style={{
                backgroundColor: '#fce4ec',
                color: '#e91e63',
                textAlign: 'center',
                padding: '6px',
                borderRadius: '4px',
                fontWeight: 'bold',
                fontSize: '0.8rem',
                border: '1px dashed #e91e63',
                marginBottom: '10px'
              }}>
                {selectedOccasion.type === 'Birthday' ? '🎂 Happy Birthday ! 🎂' : '💖 Happy Marriage Anniversary ! 💖'}
              </div>

              {selectedOccasion.type === 'Birthday' ? (
                <button 
                  className="btn" 
                  style={{ 
                    backgroundColor: '#e91e63', 
                    color: '#fff', 
                    width: '100%', 
                    padding: '8px', 
                    fontSize: '0.76rem', 
                    fontWeight: 'bold', 
                    border: 'none', 
                    borderRadius: '4px', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '6px', 
                    marginBottom: '10px',
                    boxShadow: '0 2px 4px rgba(233, 30, 99, 0.2)'
                  }} 
                  onClick={() => setShowCardCreator(true)}
                >
                  🎨 Generate Birthday Wish Card
                </button>
              ) : (
                <button 
                  className="btn" 
                  style={{ 
                    backgroundColor: '#e91e63', 
                    color: '#fff', 
                    width: '100%', 
                    padding: '8px', 
                    fontSize: '0.76rem', 
                    fontWeight: 'bold', 
                    border: 'none', 
                    borderRadius: '4px', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '6px', 
                    marginBottom: '10px',
                    boxShadow: '0 2px 4px rgba(233, 30, 99, 0.2)'
                  }} 
                  onClick={() => setShowCardCreator(true)}
                >
                  🎨 Generate Anniversary Wish Card
                </button>
              )}

              {/* Dispatch wishes buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '10px' }}>
                <button className="btn" style={{ backgroundColor: '#2e7d32', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px', padding: '6px 2px', fontSize: '0.7rem', border: 'none', borderRadius: '4px', cursor: 'pointer', marginBottom: 0 }} onClick={() => handleSendWishes(selectedOccasion, 'whatsapp')}>
                  <MessageCircle size={12} /> WhatsApp
                </button>
                <button className="btn" style={{ backgroundColor: '#e65100', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px', padding: '6px 2px', fontSize: '0.7rem', border: 'none', borderRadius: '4px', cursor: 'pointer', marginBottom: 0 }} onClick={() => handleSendWishes(selectedOccasion, 'sms')}>
                  <Send size={12} /> SMS
                </button>
                <button className="btn" style={{ backgroundColor: '#1565c0', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px', padding: '6px 2px', fontSize: '0.7rem', border: 'none', borderRadius: '4px', cursor: 'pointer', marginBottom: 0 }} onClick={() => alert(`Calling ${selectedOccasion.nameEn} at ${selectedOccasion.mobile}...`)}>
                  <Phone size={12} /> Call
                </button>
              </div>

              {/* WhatsApp Auto Text Textarea */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ fontSize: '0.72rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>
                  WhatsApp Message (Auto Text)
                </label>
                <div style={{ position: 'relative' }}>
                  <textarea 
                    className="form-control" 
                    rows="4" 
                    style={{ fontSize: '0.74rem', padding: '8px', lineHeight: '1.4', resize: 'none', fontFamily: 'sans-serif' }}
                    value={customMessageText}
                    onChange={(e) => setCustomMessageText(e.target.value)}
                  ></textarea>
                  
                  {/* Flower design mock emoji vector overlay */}
                  <div style={{ position: 'absolute', right: '8px', bottom: '8px', opacity: 0.6, fontSize: '0.9rem', pointerEvents: 'none' }}>
                    🌸🌺
                  </div>
                </div>
              </div>

            </div>

            {/* Statistics Card (Dynamic Birthday or Anniversary Stats) */}
            <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', textAlign: 'left', fontSize: '0.76rem' }}>
              <h4 style={{ color: '#0d2c6c', margin: '0 0 12px 0', fontSize: '0.82rem', fontWeight: 800, borderBottom: '2px solid #0d2c6c', paddingBottom: '6px' }}>
                {selectedOccasion.type === 'Birthday' ? 'Birthday Statistics' : 'Anniversary Statistics'}
              </h4>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', textAlign: 'center', marginTop: '6px' }}>
                <div style={{ backgroundColor: '#f9f9f9', padding: '6px 2px', borderRadius: '4px', border: '1px solid #eee' }}>
                  <span style={{ fontSize: '0.62rem', color: '#666', display: 'block' }}>Today</span>
                  <strong style={{ fontSize: '0.9rem', color: '#0d2c6c' }}>
                    {selectedOccasion.type === 'Birthday' ? metrics.todayBirthdays : metrics.todayAnniversaries}
                  </strong>
                </div>
                
                <div style={{ backgroundColor: '#f9f9f9', padding: '6px 2px', borderRadius: '4px', border: '1px solid #eee' }}>
                  <span style={{ fontSize: '0.62rem', color: '#666', display: 'block' }}>This Week</span>
                  <strong style={{ fontSize: '0.9rem', color: '#0d2c6c' }}>
                    {selectedOccasion.type === 'Birthday' ? rangeBirthdays : rangeAnniversaries}
                  </strong>
                </div>

                <div style={{ backgroundColor: '#f9f9f9', padding: '6px 2px', borderRadius: '4px', border: '1px solid #eee' }}>
                  <span style={{ fontSize: '0.62rem', color: '#666', display: 'block' }}>This Month</span>
                  <strong style={{ fontSize: '0.9rem', color: '#0d2c6c' }}>
                    {selectedOccasion.type === 'Birthday' ? rangeBirthdays * 1.5 : rangeAnniversaries * 1.5}
                  </strong>
                </div>

                <div style={{ backgroundColor: '#f9f9f9', padding: '6px 2px', borderRadius: '4px', border: '1px solid #eee' }}>
                  <span style={{ fontSize: '0.62rem', color: '#666', display: 'block' }}>Next Month</span>
                  <strong style={{ fontSize: '0.9rem', color: '#0d2c6c' }}>
                    {selectedOccasion.type === 'Birthday' ? rangeBirthdays * 1.2 : rangeAnniversaries * 1.2}
                  </strong>
                </div>

                <div style={{ backgroundColor: '#f9f9f9', padding: '6px 2px', borderRadius: '4px', border: '1px solid #eee' }}>
                  <span style={{ fontSize: '0.62rem', color: '#666', display: 'block' }}>Total Year</span>
                  <strong style={{ fontSize: '0.9rem', color: '#2e7d32' }}>
                    {selectedOccasion.type === 'Birthday' ? rangeBirthdays * 6 : rangeAnniversaries * 6}
                  </strong>
                </div>
              </div>
            </div>

          </div>

          {/* Auto Reminder Settings Bar */}
          <div className="glass-panel" style={{ padding: '12px 20px', backgroundColor: '#e8f5e9', border: '1.5px solid #2e7d32', borderRadius: '8px', display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', justifyItems: 'left', textAlign: 'left', fontSize: '0.78rem' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '1.15rem' }}>⚙️</span>
              <strong style={{ color: '#2e7d32', fontSize: '0.82rem' }}>Auto Reminder Settings :</strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Auto Reminder :</span>
              <select className="form-control" style={{ width: '135px', padding: '5px', fontSize: '0.76rem', marginBottom: 0 }} value={autoReminderDays} onChange={(e) => setAutoReminderDays(e.target.value)}>
                <option value="Today">Today</option>
                <option value="1 Day Before">1 Day Before</option>
                <option value="3 Days Before">3 Days Before</option>
                <option value="7 Days Before">7 Days Before</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Send Time :</span>
              <select className="form-control" style={{ width: '110px', padding: '5px', fontSize: '0.76rem', marginBottom: 0 }} value={sendTime} onChange={(e) => setSendTime(e.target.value)}>
                <option value="09:00 AM">09:00 AM</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="06:00 PM">06:00 PM</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span>Send Via :</span>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', marginBottom: 0 }}>
                <input type="checkbox" checked={sendViaWhatsApp} onChange={(e) => setSendViaWhatsApp(e.target.checked)} />
                <span>WhatsApp</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', marginBottom: 0 }}>
                <input type="checkbox" checked={sendViaSMS} onChange={(e) => setSendViaSMS(e.target.checked)} />
                <span>SMS</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', marginBottom: 0 }}>
                <input type="checkbox" checked={sendViaCall} onChange={(e) => setSendViaCall(e.target.checked)} />
                <span>Call</span>
              </label>
            </div>

            <button className="btn btn-success" style={{ padding: '6px 15px', backgroundColor: '#2e7d32', border: 'none', display: 'flex', alignItems: 'center', gap: '5px', marginLeft: 'auto', marginBottom: 0 }} onClick={handleUpdateAutoSettings}>
              <Check size={14} /> Update Settings
            </button>

          </div>

        </div>
      )}

      {/* Birthday Card Creator Modal */}
      {showCardCreator && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '1050px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '90vh'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#0d2c6c',
              color: '#ffffff'
            }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {selectedOccasion?.type === 'Anniversary' 
                  ? '💍 Anniversary Wish Creator (திருமண நாள் வாழ்த்து அட்டை வடிவமைப்பு)' 
                  : '🎂 Birthday Wish Creator (பிறந்தநாள் வாழ்த்து அட்டை வடிவமைப்பு)'}
              </h3>
              <button 
                onClick={() => setShowCardCreator(false)}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '400px 1fr',
              overflowY: 'auto',
              flexGrow: 1
            }}>
              
              {/* Left Column: Canvas Preview */}
              <div style={{
                padding: '20px',
                backgroundColor: '#f8fafc',
                borderRight: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px'
              }}>
                <div style={{
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  width: '324px',
                  height: '576px',
                  backgroundColor: '#ffffff',
                  border: '4px solid #fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <canvas 
                    ref={cardCanvasRef} 
                    style={{ 
                      width: '320px', 
                      height: '568px',
                      display: 'block'
                    }} 
                  />
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 'bold' }}>
                  Preview (Canvas Size: 1080 x 1920 px)
                </div>
              </div>

              {/* Right Column: Controls */}
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'left', overflowY: 'auto' }}>
                
                {/* Form fields */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0d2c6c' }}>Select Member</label>
                    <select 
                      className="form-control"
                      style={{ fontSize: '0.78rem', padding: '6px' }}
                      value={members.find(m => (m.nameEn || m.nameTa) === cardMemberName)?.id || ''}
                      onChange={(e) => handleCardMemberChange(e.target.value)}
                    >
                      <option value="">-- Choose Member --</option>
                      {members.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.member_no} - {m.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0d2c6c' }}>Template Design</label>
                    <select 
                      className="form-control"
                      style={{ fontSize: '0.78rem', padding: '6px' }}
                      value={selectedTemplateId}
                      onChange={(e) => {
                        if (e.target.value === 'ADD_NEW') {
                          bgFileInputRef.current.click();
                        } else {
                          setSelectedTemplateId(e.target.value);
                        }
                      }}
                    >
                      {cardTemplates.map(t => (
                        <option key={t.id} value={t.id.toString()}>
                          {t.template_name}
                        </option>
                      ))}
                      <option value="ADD_NEW">+ Add New Theme</option>
                    </select>
                  </div>
                </div>

                <input 
                  type="file" 
                  ref={bgFileInputRef}
                  accept="image/*" 
                  style={{ display: 'none' }}
                  onChange={handleBackgroundUpload}
                />

                <div style={{ display: 'grid', gridTemplateColumns: selectedOccasion?.type === 'Anniversary' ? '1fr 1fr' : '1fr 1fr 1fr', gap: '15px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0d2c6c' }}>Member Name</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ fontSize: '0.78rem', padding: '6px' }}
                      value={cardMemberName} 
                      onChange={(e) => setCardMemberName(e.target.value)} 
                    />
                  </div>

                  {selectedOccasion?.type === 'Anniversary' && (
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0d2c6c' }}>Spouse Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        style={{ fontSize: '0.78rem', padding: '6px' }}
                        value={cardSpouseName} 
                        onChange={(e) => setCardSpouseName(e.target.value)} 
                      />
                    </div>
                  )}

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0d2c6c' }}>
                      {selectedOccasion?.type === 'Anniversary' ? 'Marriage Date' : 'Date of Birth'}
                    </label>
                    <input 
                      type="text" 
                      className="form-control" 
                      style={{ fontSize: '0.78rem', padding: '6px' }}
                      value={cardMemberDob} 
                      onChange={(e) => setCardMemberDob(e.target.value)} 
                    />
                  </div>

                  {selectedOccasion?.type !== 'Anniversary' && (
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0d2c6c' }}>Age</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        style={{ fontSize: '0.78rem', padding: '6px' }}
                        value={cardMemberAge} 
                        onChange={(e) => setCardMemberAge(e.target.value)} 
                      />
                    </div>
                  )}
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0d2c6c' }}>Custom Message Template</label>
                  <textarea 
                    className="form-control" 
                    rows="4" 
                    style={{ fontSize: '0.78rem', padding: '8px', lineHeight: '1.4', fontFamily: 'sans-serif' }}
                    value={cardMessageTemplate}
                    onChange={(e) => setCardMessageTemplate(e.target.value)}
                  />
                  <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '3px' }}>
                    Available tags: <code>{`{MEMBER_NAME}`}</code>{selectedOccasion?.type === 'Anniversary' && <>, <code>{`{SPOUSE_NAME}`}</code></>}, <code>{`{DOB}`}</code>, <code>{`{AGE}`}</code>, <code>{`{TODAY_DATE}`}</code>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontWeight: 'bold', fontSize: '0.75rem', color: '#0d2c6c' }}>Member Photo Path</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    style={{ fontSize: '0.78rem', padding: '6px' }}
                    value={cardMemberPhoto} 
                    onChange={(e) => setCardMemberPhoto(e.target.value)} 
                    placeholder="/uploads/..."
                  />
                </div>

                {/* Modal Actions */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: '10px', marginTop: '15px' }}>
                  <button 
                    className="btn"
                    style={{ backgroundColor: '#1e293b', color: '#ffffff', fontWeight: 'bold', padding: '10px', fontSize: '0.78rem', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: 0 }}
                    onClick={() => downloadCard('png')}
                  >
                    📥 Download PNG
                  </button>

                  <button 
                    className="btn"
                    style={{ backgroundColor: '#475569', color: '#ffffff', fontWeight: 'bold', padding: '10px', fontSize: '0.78rem', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: 0 }}
                    onClick={() => downloadCard('jpg')}
                  >
                    📥 Download JPG
                  </button>

                  <button 
                    className="btn"
                    style={{ backgroundColor: '#25d366', color: '#ffffff', fontWeight: 'bold', padding: '10px', fontSize: '0.78rem', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: 0 }}
                    onClick={handleSendWhatsAppWithCard}
                  >
                    <MessageCircle size={16} /> Send WhatsApp
                  </button>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Reminders;
