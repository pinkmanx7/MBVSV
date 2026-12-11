import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Settings as SettingsIcon, Building, Calendar, Users, DollarSign, MessageCircle, MessageSquare, Mail, Gift, Heart,
  Megaphone, Bell, Printer, Database, UserCheck, Shield, FileBarChart, Globe, X, CheckCircle, Save, RotateCcw,
  Download, Upload, FileText, RefreshCw, Info, Edit2, Trash2, Plus, Lock, ArrowLeft, Eye, EyeOff, CheckCircle2, AlertTriangle, Link2, Link2Off, FolderOpen, Award
} from 'lucide-react';



const Settings = ({ token, subPage, setCurrentPage }) => {
  const { t, toggleLanguage, toggleTheme, theme, language } = useLanguage();
  const getActiveTab = () => {
    if (!subPage) return 'sangam';
    return subPage.replace('settings_', '');
  };
  const activeTab = getActiveTab();

  const [auditLogs, setAuditLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Folder picker state variables
  const [showFolderPicker, setShowFolderPicker] = useState(false);
  const [pickerPath, setPickerPath] = useState('');
  const [pickerDirs, setPickerDirs] = useState([]);
  const [pickerParent, setPickerParent] = useState('');
  const [pickerIsRoot, setPickerIsRoot] = useState(true);

  // Filter States for Audit Logs
  const [logFilter, setLogFilter] = useState({
    fromDate: '',
    toDate: '',
    user: 'All Users',
    module: 'All Modules',
    action: 'All Actions',
    status: 'All Status'
  });

  // User list state for Permissions tab
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    username: '',
    password: '',
    role: 'user',
    permissions: {
      members: { view: true, add: false, edit: false, delete: false },
      fees: { view: true, add: false, edit: false, delete: false },
      payments: { view: true, add: false, edit: false, delete: false },
      reminders: { view: true, add: false, edit: false, delete: false },
      events: { view: true, add: false, edit: false, delete: false },
      reports: { view: true, add: false, edit: false, delete: false },
      settings: { view: false, add: false, edit: false, delete: false },
      backup: { view: false, add: false, edit: false, delete: false }
    }
  });

  // Consolidated Settings State
  const [settings, setSettings] = useState({
    sangam_details: {
      name_ta: 'மெயின் பஜார் வியாபாரிகள் சங்கம்',
      name_en: 'MAIN BAZAAR VYABARIGAL SANGAM',
      reg_no: 'VRDN/27/2010',
      gst_no: '33ABCDE1234F1Z5',
      address: '27, மெயின் பஜார், விருதுநகர் - 626 001.',
      pan_no: 'ABCDE1234F',
      district: 'Virudhunagar',
      established_on: '2010-01-01',
      state: 'Tamil Nadu',
      website: 'www.mbvsangam.org',
      phone: '04562 - 123456',
      president: 'திரு. V.P.N.V. செந்தில் குமார்',
      mobile: '98421 42312',
      secretary: 'திரு. P.P.A. முருகேசன்',
      email: 'mbvsangam@gmail.com',
      language: 'Tamil',
      description: 'வியாபாரிகள் ஒற்றுமை, முன்னேற்றம் மற்றும் நலன் காக்க உருவாக்கப்பட்ட சங்கம்.',
      logo_path: ''
    },
    financial_year: {
      current_fy: '2024 - 2025',
      display_name: '2024 - 2025',
      start_date: '2024-04-01',
      end_date: '2025-03-31',
      start_month: 'April',
      start_day: '1',
      num_months: '12 Months',
      date_format_reports: '01/04/2024 (DD/MM/YYYY)',
      auto_change: true,
      show_in_reports: true,
      allow_prev_year_tx: false,
      lock_prev_years: true,
      show_in_dashboards: true,
      lock_before_date: '2024-03-31',
      lock_reason: 'Closing of accounts for the year 2023 - 2024'
    },
    membership: {
      auto_id: true,
      prefix: 'MBV',
      id_length: '6',
      example: 'MBV000001',
      default_type: 'General Member',
      new_member_approval: true,
      renewal_required: true,
      validity: 365,
      allow_multiple: false,
      allow_family: true,
      allow_activate: true,
      display_expiry: true,
      send_welcome_whatsapp: true,
      send_welcome_sms: false,
      allow_self_reg: false,
      show_type_in_directory: true,
      show_id_in_receipts: true,
      show_id_in_card: true,
      reminder_days_before: 30,
      reminder_interval: 15,
      send_whatsapp_reminder: true,
      send_sms_reminder: true,
      send_email_reminder: false,
      id_proof_required: 'Yes',
      address_proof_required: 'No',
      photo_required: 'Yes',
      attachment_mandatory: 'No',
      file_types: 'jpg, jpeg, png, pdf',
      max_file_size: 2
    },
    fees: {
      admission_fee: 500,
      annual_fee: 1000,
      life_fee: 10000,
      renewal_fee: 1000,
      late_fee: 200,
      re_entry_fee: 300,
      id_card_fee: 100,
      transfer_fee: 200,
      allow_partial: true,
      allow_advance: true,
      collect_gst: true,
      gst_applicable: true,
      gst_percentage: 18.00,
      gst_number: '33ABCDE1234F1Z5',
      pay_cash: true,
      pay_bank: true,
      pay_upi: true,
      pay_cheque: true,
      pay_card: false,
      pay_online: true
    },
    birthday: {
      reminder_days: 3,
      advance_wishes_days: 1,
      enable_reminder: true,
      send_whatsapp_reminder: true,
      send_sms_reminder: true,
      send_email_reminder: false,
      show_in_dashboard: true,
      auto_whatsapp_wishes: true,
      auto_sms_wishes: true,
      auto_email_wishes: false,
      include_photo: true,
      include_sangam_name: true,
      wishes_time: '09:00 AM',
      wishes_sent_by: 'Sangam Name',
      select_template: 'Birthday Template - 1',
      card_title: 'இனிய பிறந்தநாள் வாழ்த்துகள்',
      card_message_ta: 'உங்கள் பிறந்தநாள் இனிதாக அமைய இறைவனை பிரார்த்திக்கிறோம். இனிய பிறந்தநாள் வாழ்த்துகள்!',
      card_message_en: 'Wishing you a very Happy Birthday. May this day bring you happiness and success!',
      upcoming_birthdays: 'This Month',
      include_spouse_birthday: 'Yes',
      include_age: 'Yes',
      group_by: 'Date',
      sort_by: 'Date Ascending',
      whatsapp_message_ta: 'அன்புடையீர் {MEMBER_NAME}, உங்கள் பிறந்தநாளை முன்னிட்டு எங்கள் மனப்பூர்வமான வாழ்த்துகள்! 🎂 - {SANGAM_NAME}',
      sms_message_en: 'Happy Birthday {MEMBER_NAME}! Wishing you a great year ahead. - {SANGAM_NAME}',
      default_image: '',
      card_design: {
        bg_image: '',
        photo_x: 50,
        photo_y: 35,
        photo_w: 100,
        photo_h: 100,
        photo_radius: 50,
        photo_border_color: '#4f46e5',
        photo_border_width: 2,
        text_x: 50,
        text_y: 75,
        text_size: 20,
        text_color: '#1e293b',
        text_align: 'center',
        text_bold: true,
        text_italic: false
      }
    },
    anniversary: {
      reminder_days: 3,
      advance_wishes_days: 1,
      enable_reminder: true,
      send_whatsapp_reminder: true,
      send_sms_reminder: true,
      send_email_reminder: false,
      show_in_dashboard: true,
      auto_whatsapp_wishes: true,
      auto_sms_wishes: true,
      auto_email_wishes: false,
      include_photo: true,
      include_sangam_name: true,
      wishes_time: '09:00 AM',
      wishes_sent_by: 'Sangam Name',
      select_template: 'Anniversary Template - 1',
      card_title: 'திருமண ஆண்டு நினைவு நாள் வாழ்த்துகள்',
      card_message_ta: 'உங்கள் திருமண வாழ்வில் அன்பும், மகிழ்ச்சியும், அமைதியும் நிறைந்திருக்க வாழ்த்துகள்!',
      card_message_en: 'Wishing you a very Happy Wedding Anniversary! May your life be filled with love, happiness and prosperity!',
      upcoming_anniversaries: 'This Month',
      include_spouse_name: 'Yes',
      include_anniversary_date: 'Yes',
      group_by: 'Date',
      sort_by: 'Date Ascending',
      whatsapp_message_ta: 'அன்புடையீர் {MEMBER_NAME}, உங்கள் திருமண ஆண்டு நிறைவை முன்னிட்டு எங்கள் மனமார்ந்த வாழ்த்துகள்! 💐 - {SANGAM_NAME}',
      sms_message_en: 'Happy Wedding Anniversary {MEMBER_NAME}! Wishing you a wonderful and happy life together. - {SANGAM_NAME}',
      default_image: '',
      card_design: {
        bg_image: '',
        photo_x: 50,
        photo_y: 35,
        photo_w: 100,
        photo_h: 100,
        photo_radius: 50,
        photo_border_color: '#4f46e5',
        photo_border_width: 2,
        text_x: 50,
        text_y: 75,
        text_size: 20,
        text_color: '#1e293b',
        text_align: 'center',
        text_bold: true,
        text_italic: false
      }
    },
    reminders: {
      renewal_enable: true,
      renewal_before_1: 30,
      renewal_before_2: 15,
      renewal_before_3: 3,
      renewal_whatsapp: true,
      renewal_sms: true,
      renewal_email: false,
      fee_enable: true,
      fee_after: 7,
      fee_repeat: 15,
      fee_max_count: 5,
      fee_whatsapp: true,
      fee_sms: true,
      bday_enable: true,
      bday_show_dash: true,
      bday_whatsapp: true,
      bday_time: '09:00 AM',
      bday_template: 'Template-01',
      anniv_enable: true,
      anniv_whatsapp: true,
      anniv_time: '09:00 AM',
      anniv_template: 'Template-03',
      event_before_1: 7,
      event_before_2: 1,
      event_on_day: true,
      event_whatsapp: true,
      event_sms: true,
      wa_status: 'Connected',
      wa_sender: 'Main Bazaar Sangam',
      wa_limit: 1000,
      wa_delay: 5,
      sms_status: 'Connected',
      sms_sender: 'MBVSGM',
      sms_limit: 500,
      email_status: 'Connected',
      email_sender: 'info@mainbazaarsangam.org',
      email_limit: 500,
      msg_template_membership: 'அன்புள்ள {MEMBER_NAME}, தங்களது உறுப்பினர் காலாவதி ஆக உள்ளது. தயவுசெய்து புதுப்பிக்கவும். மெயின் பஜார் வியாபாரிகள் சங்கம்',
      msg_template_fees: 'அன்புள்ள {MEMBER_NAME}, தங்களது கட்டண நிலுவையில் உள்ளது. தயவுசெய்து செலுத்தவும். மெயின் பஜார் வியாபாரிகள் சங்கம்'
    },
    print: {
      letterhead_logo: '',
      letterhead_title_top: 'மெயின் பஜார் வியாபாரிகள் சங்கம்',
      letterhead_title_bottom: 'MAIN BAZAAR VYABARIGAL SANGAM',
      font: 'Nirmala UI',
      president_name: 'K. முருகேசன்',
      secretary_name: 'S. செல்வராஜ்',
      receipt_format: 'Receipt Format - 1',
      receipt_header: 'மெயின் பஜார் வியாபாரிகள் சங்கம் \n விருதுநகர் – 626 001.',
      receipt_footer: 'நன்றி! \n Thank You!',
      receipt_copies: 1,
      receipt_amount_words: true,
      receipt_show_sig: true,
      page_size: 'A4',
      orientation: 'Portrait',
      margin_top: 15,
      margin_bottom: 15,
      margin_left: 15,
      margin_right: 15,
      primary_color: '#0052cc',
      secondary_color: '#dc2626',
      print_date: true,
      print_time: true,
      show_page_number: true,
      id_template: 'ID Card Template - 1',
      id_size: 'PVC ( CR80 )',
      id_orientation: 'Horizontal',
      id_primary: '#0052cc',
      id_secondary: '#dc2626',
      id_show_barcode: true,
      id_show_qrcode: true,
      id_border: true,
      exec_id_template: 'Executive Template - 1',
      exec_id_size: 'PVC ( CR80 )',
      exec_id_orientation: 'Vertical',
      exec_id_primary: '#16a34a',
      exec_id_secondary: '#eab308',
      exec_id_show_barcode: true,
      exec_id_show_qrcode: true,
      exec_id_border: true,
      enable_watermark: true,
      watermark_text: 'MBV SANGAM',
      watermark_opacity: 'Light',
      watermark_position: 'Center',
      print_member_photo: true,
      print_membership_type: true,
      print_address: true,
      print_contact: true,
      print_validity: true
    },
    backup: {
      schedule: 'Daily',
      time: '10:30 PM',
      type: 'Full Backup',
      retention: 30,
      include_db: true,
      include_files: true,
      compress: true,
      email_notif: true,
      email_to: 'admin@mbvsangam.org',
      primary_location: '/storage/backups/'
    },
    reports_settings: {
      header_logo: true,
      footer_text: 'Thank you!',
      watermark: 'MBV SANGAM',
      language: 'தமிழ் (Tamil)',
      paper_size: 'A4 (210 x 297 mm)',
      print_header: true,
      print_footer: true,
      print_datetime: true,
      print_username: true,
      print_page_number: true,
      orientation: 'Portrait',
      pdf_enabled: true,
      pdf_logo: true,
      pdf_footer: 'Thank you!',
      pdf_watermark: 'MBV SANGAM',
      pdf_password: false,
      pdf_signature: false,
      excel_header: true,
      excel_logo: true,
      excel_filters: true,
      excel_autowidth: true,
      excel_sheet: 'Report',
      primary_color: '#0052cc',
      secondary_color: '#16a34a',
      font: 'Nirmala UI',
      font_size: '10',
      border_style: 'Solid',
      alternate_color: '#F5F9FF',
      hide_mobile: false,
      hide_aadhaar: false,
      hide_address: false,
      restrict_export: true,
      show_dash: true,
      dash_new_members: true,
      dash_birthday: true,
      dash_anniv: true,
      dash_fees: true,
      dash_payments: true,
      dash_events: true
    },
    other_preferences: {
      default_language: 'ta',
      date_format: 'DD/MM/YYYY',
      time_format: '24 Hours',
      theme_mode: 'light',
      primary_color: '#0052cc',
      secondary_color: '#dc2626',
      sidebar_style: 'expanded',
      show_birthdays: true,
      show_anniversaries: true,
      show_fee_due: true,
      show_recent_payments: true,
      show_upcoming_events: true,
      show_executive_board: true,
      enable_desktop_notif: true,
      enable_sound_alerts: true,
      show_popup_alerts: true,
      auto_refresh_dash: '5 Minutes',
      allow_mobile_login: true,
      allow_mobile_data_entry: true,
      enable_gps: false,
      mobile_dash_widgets: true,
      max_photo_size: 5,
      max_doc_size: 20,
      allowed_formats: { jpg: true, png: true, pdf: true },
      auto_qr_code: true,
      show_member_photo: true,
      show_membership_type: true,
      show_expiry_date: true,
      records_per_page: '25',
      auto_save_forms: true,
      enable_caching: true,
      fast_search: true,
      hide_mobile_reports: false,
      hide_aadhaar: false,
      restrict_export: false,
      show_watermark_pdf: true,
      enable_welcome_msg: true,
      enable_tour: true,
      auto_logout_minutes: 30,
      enable_activity_tracking: true
    }
  });

  // Local Table States
  const [feeTypes, setFeeTypes] = useState([
    { id: 1, type: 'Admission Fee', desc: 'One time admission fee', amount: 500, taxable: 'No', status: 'Active' },
    { id: 2, type: 'Annual Fee', desc: 'Yearly membership fee', amount: 1000, taxable: 'Yes', status: 'Active' },
    { id: 3, type: 'Life Membership Fee', desc: 'Life time membership fee', amount: 10000, taxable: 'Yes', status: 'Active' },
    { id: 4, type: 'Renewal Fee', desc: 'Membership renewal fee', amount: 1000, taxable: 'Yes', status: 'Active' },
    { id: 5, type: 'Late Fee', desc: 'Late payment fee', amount: 200, taxable: 'Yes', status: 'Active' },
    { id: 6, type: 'ID Card Fee', desc: 'ID card generation fee', amount: 100, taxable: 'Yes', status: 'Active' },
    { id: 7, type: 'Re-Entry Fee', desc: 'Re-entry membership fee', amount: 300, taxable: 'Yes', status: 'Active' },
    { id: 8, type: 'Transfer Fee', desc: 'Membership transfer fee', amount: 200, taxable: 'Yes', status: 'Active' }
  ]);

  const [membershipTypes, setMembershipTypes] = useState([
    { id: 1, type: 'General Member', desc: 'பொது உறுப்பினர்', isDefault: 'Yes', status: 'Active' },
    { id: 2, type: 'Life Member', desc: 'ஆயுள் உறுப்பினர்', isDefault: 'No', status: 'Active' },
    { id: 3, type: 'Honorary Member', desc: 'மரியாதை உறுப்பினர்', isDefault: 'No', status: 'Active' },
    { id: 4, type: 'Associate Member', desc: 'இணை உறுப்பினர்', isDefault: 'No', status: 'Active' },
    { id: 5, type: 'Corporate Member', desc: 'நிறுவன உறுப்பினர்', isDefault: 'No', status: 'Active' }
  ]);

  const [financialYears, setFinancialYears] = useState([
    { id: 1, year: '2024 - 2025', start: '01/04/2024', end: '31/03/2025', status: 'Current' },
    { id: 2, year: '2023 - 2024', start: '01/04/2023', end: '31/03/2024', status: 'Closed' },
    { id: 3, year: '2022 - 2023', start: '01/04/2022', end: '31/03/2023', status: 'Closed' },
    { id: 4, year: '2021 - 2022', start: '01/04/2021', end: '31/03/2022', status: 'Closed' },
    { id: 5, year: '2020 - 2021', start: '01/04/2020', end: '31/03/2021', status: 'Closed' }
  ]);

  const [fyHistory, setFyHistory] = useState([
    { id: 1, from: '2023 - 2024', to: '2024 - 2025', date: '01/04/2024 12:00 AM', by: 'Admin', note: 'New Financial Year Started' },
    { id: 2, from: '2022 - 2023', to: '2023 - 2024', date: '01/04/2023 12:00 AM', by: 'Admin', note: 'New Financial Year Started' }
  ]);

  // Backups History State
  const [backups, setBackups] = useState([]);
  const [selectedBackup, setSelectedBackup] = useState('');

  const [birthdayTemplates, setBirthdayTemplates] = useState([]);
  const [anniversaryTemplates, setAnniversaryTemplates] = useState([]);
  const [selectedBdayTemplateId, setSelectedBdayTemplateId] = useState('');
  const [selectedAnnivTemplateId, setSelectedAnnivTemplateId] = useState('');

  const fetchTemplates = async () => {
    try {
      const bRes = await fetch('/api/birthday-templates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (bRes.ok) {
        const data = await bRes.json();
        setBirthdayTemplates(data);
        if (data.length > 0) setSelectedBdayTemplateId(data[0].id.toString());
      }
      const aRes = await fetch('/api/anniversary-templates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (aRes.ok) {
        const data = await aRes.json();
        setAnniversaryTemplates(data);
        if (data.length > 0) setSelectedAnnivTemplateId(data[0].id.toString());
      }
    } catch (err) {
      console.error('Failed to fetch templates in Settings:', err);
    }
  };

  const getBdayPreviewBg = () => {
    const templateId = selectedBdayTemplateId;
    const template = birthdayTemplates.find(t => t.id.toString() === templateId);
    if (!template) return 'linear-gradient(135deg, #ffedd5 0%, #fee2e2 100%)';
    
    const imgPath = template.background_image;
    if (!imgPath) return 'linear-gradient(135deg, #ffedd5 0%, #fee2e2 100%)';
    if (imgPath.startsWith('data:') || imgPath.startsWith('http') || imgPath.startsWith('/')) {
      return `url(${imgPath.startsWith('http') || imgPath.startsWith('/') || imgPath.startsWith('data:') ? imgPath : window.location.origin + imgPath})`;
    }
    return `url(/uploads/${imgPath})`;
  };

  const getAnnivPreviewBg = () => {
    const templateId = selectedAnnivTemplateId;
    const template = anniversaryTemplates.find(t => t.id.toString() === templateId);
    if (!template) return 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)';
    
    const imgPath = template.template_image;
    if (!imgPath) return 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)';
    if (imgPath.startsWith('data:') || imgPath.startsWith('http') || imgPath.startsWith('/')) {
      return `url(${imgPath.startsWith('http') || imgPath.startsWith('/') || imgPath.startsWith('data:') ? imgPath : window.location.origin + imgPath})`;
    }
    return `url(/uploads/${imgPath})`;
  };

  const getBdayTemplateCoords = () => {
    const templateId = selectedBdayTemplateId || 'default';
    const coords = settings.birthday?.templates_coords?.[templateId] || {};
    
    // Default fallback coordinates matching the printed frames of standard templates
    const isFloralBalloons = templateId === '1' || (birthdayTemplates.find(t => t.id.toString() === templateId)?.template_name || '').includes('Floral Balloons');
    
    return {
      bg_image: coords.bg_image || '',
      photo_x: coords.photo_x ?? 50,
      photo_y: coords.photo_y ?? (isFloralBalloons ? 33.85 : 35),
      photo_w: coords.photo_w ?? (isFloralBalloons ? 140.7 : 100),
      photo_h: coords.photo_h ?? (isFloralBalloons ? 175.9 : 100),
      photo_radius: coords.photo_radius ?? (isFloralBalloons ? 0 : 50),
      photo_border_color: coords.photo_border_color ?? '#d4a017',
      photo_border_width: coords.photo_border_width ?? 2,
      text_x: coords.text_x ?? 50,
      text_y: coords.text_y ?? (isFloralBalloons ? 53 : 75),
      text_size: coords.text_size ?? 20,
      text_color: coords.text_color ?? (isFloralBalloons ? '#333333' : '#1e293b'),
      text_align: coords.text_align ?? 'center',
      text_bold: coords.text_bold ?? true,
      text_italic: coords.text_italic ?? false
    };
  };

  const getAnnivTemplateCoords = () => {
    const templateId = selectedAnnivTemplateId || 'default';
    const coords = settings.anniversary?.templates_coords?.[templateId] || {};
    
    // Default fallback coordinates matching printed frame of Anniversary theme
    const isGreenLantern = templateId === '1' || (anniversaryTemplates.find(t => t.id.toString() === templateId)?.template_name || '').includes('Green Lantern');
    
    return {
      bg_image: coords.bg_image || '',
      photo_x: coords.photo_x ?? 50,
      photo_y: coords.photo_y ?? (isGreenLantern ? 43.2 : 35),
      photo_w: coords.photo_w ?? (isGreenLantern ? 193.5 : 100),
      photo_h: coords.photo_h ?? (isGreenLantern ? 133.8 : 100),
      photo_radius: coords.photo_radius ?? (isGreenLantern ? 9 : 50),
      photo_border_color: coords.photo_border_color ?? '#be123c',
      photo_border_width: coords.photo_border_width ?? 2,
      text_x: coords.text_x ?? 50,
      text_y: coords.text_y ?? (isGreenLantern ? 65 : 75),
      text_size: coords.text_size ?? 20,
      text_color: coords.text_color ?? '#1e293b',
      text_align: coords.text_align ?? 'center',
      text_bold: coords.text_bold ?? true,
      text_italic: coords.text_italic ?? false
    };
  };

  const updateBdayCoord = (field, value) => {
    const templateId = selectedBdayTemplateId || 'default';
    const currentCoords = getBdayTemplateCoords();
    
    setSettings(prev => ({
      ...prev,
      birthday: {
        ...prev.birthday,
        templates_coords: {
          ...(prev.birthday?.templates_coords || {}),
          [templateId]: {
            ...currentCoords,
            [field]: value
          }
        }
      }
    }));
  };

  const updateAnnivCoord = (field, value) => {
    const templateId = selectedAnnivTemplateId || 'default';
    const currentCoords = getAnnivTemplateCoords();
    
    setSettings(prev => ({
      ...prev,
      anniversary: {
        ...prev.anniversary,
        templates_coords: {
          ...(prev.anniversary?.templates_coords || {}),
          [templateId]: {
            ...currentCoords,
            [field]: value
          }
        }
      }
    }));
  };

  const handleTemplateUpload = async (e, isAnniversary) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result;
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
          
          // Refetch templates
          const res = await fetch(endpoint, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            if (isAnniversary) {
              setAnniversaryTemplates(data);
              setSelectedAnnivTemplateId(newTemplate.id.toString());
            } else {
              setBirthdayTemplates(data);
              setSelectedBdayTemplateId(newTemplate.id.toString());
            }
          }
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

  const handleDeleteTemplate = async (templateId, isAnniversary) => {
    if (!templateId) return;
    const typeLabel = isAnniversary ? 'anniversary' : 'birthday';
    if (!window.confirm(`Delete this custom ${typeLabel} template? This cannot be undone.`)) return;

    try {
      const endpoint = isAnniversary
        ? '/api/anniversary-templates'
        : '/api/birthday-templates';

      const response = await fetch(`${endpoint}/${templateId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        alert(err.message || 'Failed to delete template.');
        return;
      }

      // Remove any saved coordinates for the deleted template
      setSettings(prev => {
        const section = isAnniversary ? 'anniversary' : 'birthday';
        const coords = { ...(prev[section]?.templates_coords || {}) };
        delete coords[templateId];
        return {
          ...prev,
          [section]: { ...prev[section], templates_coords: coords }
        };
      });

      // Reload the template list and select the first remaining template
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (isAnniversary) {
          setAnniversaryTemplates(data);
          setSelectedAnnivTemplateId(data.length ? data[0].id.toString() : '');
        } else {
          setBirthdayTemplates(data);
          setSelectedBdayTemplateId(data.length ? data[0].id.toString() : '');
        }
      }
      alert('Template deleted successfully.');
    } catch (err) {
      console.error('Error deleting template:', err);
      alert('Error connecting to template delete API.');
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSettings(prev => ({
        ...prev,
        sangam_details: {
          ...prev.sangam_details,
          logo_path: reader.result
        }
      }));
    };
    reader.readAsDataURL(file);
  };

  // Fetch Settings Config
  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (Object.keys(data).length > 0) {
          setSettings(prev => {
            const merged = { ...prev };
            Object.keys(data).forEach(key => {
              if (merged[key] && typeof merged[key] === 'object' && !Array.isArray(merged[key])) {
                const subMerged = { ...merged[key], ...data[key] };
                if (merged[key].card_design && data[key].card_design) {
                  subMerged.card_design = { ...merged[key].card_design, ...data[key].card_design };
                }
                merged[key] = subMerged;
              } else {
                merged[key] = data[key];
              }
            });

            
            return merged;
          });
          if (data.financial_years) {
            setFinancialYears(data.financial_years);
          }
          if (data.membership_types) {
            setMembershipTypes(data.membership_types);
          }
          if (data.fee_types) {
            setFeeTypes(data.fee_types);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  // Fetch Users for Permissions page
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  // Fetch Audit Logs
  const fetchAuditLogs = async () => {
    try {
      const response = await fetch('/api/audit-logs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAuditLogs(data);
        setFilteredLogs(data);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    }
  };

  // Fetch backups
  const fetchBackupsList = async () => {
    try {
      const response = await fetch('/api/backups', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setBackups(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSettings();
    fetchUsers();
    fetchAuditLogs();
    fetchBackupsList();
    fetchTemplates();
  }, [token]);

  const handleTestPath = async () => {
    try {
      const response = await fetch('/api/backups/test-path', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ path: settings.backup.primary_location })
      });
      const data = await response.json();
      if (response.ok) {
        alert(data.message);
      } else {
        alert('Validation failed: ' + data.message);
      }
    } catch (err) {
      alert('Error connecting to backend server.');
    }
  };

  const loadFolderDirs = async (folderPath) => {
    try {
      const response = await fetch('/api/backups/browse-dirs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPath: folderPath })
      });
      const data = await response.json();
      if (response.ok) {
        setPickerPath(data.currentPath);
        setPickerParent(data.parentPath);
        setPickerDirs(data.directories);
        setPickerIsRoot(data.isRoot);
      } else {
        alert(data.message || 'Failed to load folders.');
      }
    } catch (err) {
      alert('Error communicating with server directory picker.');
    }
  };

  const openFolderPicker = async () => {
    try {
      const response = await fetch('/api/backups/native-browse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.success && data.path) {
        const normalizedPath = data.path.replace(/\\/g, '/');
        const finalPath = normalizedPath.endsWith('/') ? normalizedPath : normalizedPath + '/';
        setSettings(prev => ({
          ...prev,
          backup: {
            ...prev.backup,
            primary_location: finalPath
          }
        }));
      } else if (data.message && data.message !== 'No folder selected') {
        alert(data.message);
      }
    } catch (err) {
      alert('Error opening native folder picker.');
    }
  };

  // Handle settings update
  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...settings,
        backup: {
          ...settings.backup
        },
        financial_years: financialYears,
        membership_types: membershipTypes,
        fee_types: feeTypes
      };
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        alert('All settings configured and saved successfully.');
        window.dispatchEvent(new Event('sangam_settings_updated'));
        fetchAuditLogs();
      } else {
        alert('Failed to save settings.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle locks for financial year
  const handleLockPreviousYears = () => {
    alert(`All transactions before ${settings.financial_year.lock_before_date} are locked.`);
  };

  const downloadSamplePDF = () => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Sample Member List Report</title>
  <style>
    @page {
      margin: 0;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      margin: 0;
      padding: 30px;
      color: #333;
    }
    @media print {
      body {
        margin: 1.6cm;
        padding: 0;
      }
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 15px;
      border-bottom: 2px solid ${settings.reports_settings.primary_color};
      padding-bottom: 10px;
      margin-bottom: 20px;
    }
    .title-area {
      text-align: center;
    }
    .title-ta {
      color: ${settings.reports_settings.primary_color};
      margin: 0;
      font-size: 1.4rem;
      font-weight: 800;
    }
    .title-en {
      color: #333;
      margin: 3px 0 0 0;
      font-size: 1rem;
      font-weight: 700;
    }
    .details {
      margin: 5px 0 0 0;
      font-size: 0.75rem;
      color: #666;
    }
    .report-title {
      font-size: 1.1rem;
      color: #0d2c6c;
      margin: 10px 0 15px;
      font-weight: bold;
      text-align: center;
    }
    table {
      width: 100%;
      font-size: 0.85rem;
      border-collapse: collapse;
      margin-top: 15px;
    }
    th {
      background-color: ${settings.reports_settings.primary_color};
      color: white;
      padding: 8px;
      border: 1px solid #ddd;
      font-weight: bold;
    }
    td {
      padding: 8px;
      border: 1px solid #eee;
    }
    .alternate {
      background-color: ${settings.reports_settings.alternate_color};
    }
    .footer {
      margin-top: 30px;
      display: flex;
      justify-content: space-between;
      font-size: 0.75rem;
      color: #888;
      border-top: 1px solid #eee;
      padding-top: 10px;
    }
    @media print {
      body {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  ${settings.reports_settings.pdf_watermark ? `
  <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 4rem; font-weight: bold; color: rgba(0,0,0,0.03); white-space: nowrap; pointer-events: none; user-select: none; z-index: -1;">
    ${settings.reports_settings.pdf_watermark}
  </div>
  ` : ''}
  
  <div class="header">
    <span style="font-size: 2.5rem;">⚖️</span>
    <div class="title-area">
      <h1 class="title-ta">மெயின் பஜார் வியாபாரிகள் சங்கம்</h1>
      <h2 class="title-en">MAIN BAZAAR VYABARIGAL SANGAM</h2>
      <div class="details">
        Reg No: MBV-VRD-9823 | GST: 33AAAAA0000A1Z1<br>
        Address: 27, மெயின் பஜார், விருதுநகர் - 626 001.
      </div>
    </div>
  </div>

  <div class="report-title">Sample Member List Report</div>

  <table>
    <thead>
      <tr>
        <th style="width: 50px;">S.No</th>
        <th>Member ID</th>
        <th style="text-align: left;">Member Name</th>
        <th>Mobile</th>
        <th>Type</th>
      </tr>
    </thead>
    <tbody>
      <tr class="alternate">
        <td style="text-align: center;">1</td>
        <td style="text-align: center; font-weight: bold;">MBV-1001</td>
        <td style="font-weight: bold;">R. ராஜேஸ்குமார்</td>
        <td style="text-align: center;">${settings.reports_settings.hide_mobile ? '******' : '9876543210'}</td>
        <td style="text-align: center;">General</td>
      </tr>
      <tr>
        <td style="text-align: center;">2</td>
        <td style="text-align: center; font-weight: bold;">MBV-1002</td>
        <td style="font-weight: bold;">K. முருகேசன்</td>
        <td style="text-align: center;">${settings.reports_settings.hide_mobile ? '******' : '9865321478'}</td>
        <td style="text-align: center;">Life</td>
      </tr>
      <tr class="alternate">
        <td style="text-align: center;">3</td>
        <td style="text-align: center; font-weight: bold;">MBV-1003</td>
        <td style="font-weight: bold;">S. சுப்புலட்சுமி</td>
        <td style="text-align: center;">${settings.reports_settings.hide_mobile ? '******' : '9789456123'}</td>
        <td style="text-align: center;">General</td>
      </tr>
      <tr>
        <td style="text-align: center;">4</td>
        <td style="text-align: center; font-weight: bold;">MBV-1004</td>
        <td style="font-weight: bold;">M. கணேஷ்</td>
        <td style="text-align: center;">${settings.reports_settings.hide_mobile ? '******' : '9443311220'}</td>
        <td style="text-align: center;">General</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    <span>${settings.reports_settings.footer_text}</span>
    <span>Page 1 of 1</span>
  </div>

  <script>
    window.onload = function() {
      window.print();
      setTimeout(function() { window.close(); }, 500);
    };
  </script>
</body>
</html>`);
    printWindow.document.close();
  };

  const downloadSampleExcel = () => {
    const headers = ["S.No", "Member ID", "Member Name", "Mobile", "Type"];
    const rows = [
      ["1", "MBV-1001", "R. ராஜேஸ்குமார்", settings.reports_settings.hide_mobile ? "******" : "9876543210", "General"],
      ["2", "MBV-1002", "K. முருகேசன்", settings.reports_settings.hide_mobile ? "******" : "9865321478", "Life"],
      ["3", "MBV-1003", "S. சுப்புலட்சுமி", settings.reports_settings.hide_mobile ? "******" : "9789456123", "General"],
      ["4", "MBV-1004", "M. கணேஷ்", settings.reports_settings.hide_mobile ? "******" : "9443311220", "General"]
    ];

    const BOM = "\uFEFF";
    let csvContent = BOM + headers.join(",") + "\n" + rows.map(r => r.map(cell => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Sample_Member_List_Report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };



  // Handle user addition/editing
  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!userForm.username) return alert('Username is required.');
    
    try {
      const isEdit = !!editingUser;
      const url = isEdit ? `/api/users/${editingUser.id}` : '/api/users';
      const method = isEdit ? 'PUT' : 'POST';
      
      const payload = {
        role: userForm.role,
        permissions: userForm.permissions
      };
      if (userForm.username && !isEdit) payload.username = userForm.username;
      if (userForm.password) payload.password = userForm.password;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert(isEdit ? 'User updated successfully.' : 'User created successfully.');
        setShowUserModal(false);
        setEditingUser(null);
        setUserForm({
          username: '',
          password: '',
          role: 'user',
          permissions: ensureModulePermissions(null)
        });
        fetchUsers();
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.message || 'Operation failed'}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const ensureModulePermissions = (perms) => {
    const defaultModules = {
      members: { view: true, add: false, edit: false, delete: false },
      fees: { view: true, add: false, edit: false, delete: false },
      payments: { view: true, add: false, edit: false, delete: false },
      reminders: { view: true, add: false, edit: false, delete: false },
      events: { view: true, add: false, edit: false, delete: false },
      executives: { view: true, add: false, edit: false, delete: false },
      reports: { view: true, add: false, edit: false, delete: false },
      settings: { view: false, add: false, edit: false, delete: false },
      backup: { view: false, add: false, edit: false, delete: false }
    };
    
    const merged = { ...defaultModules };
    if (perms && typeof perms === 'object') {
      Object.keys(perms).forEach(k => {
        if (merged[k]) {
          merged[k] = { ...merged[k], ...perms[k] };
        } else {
          merged[k] = perms[k];
        }
      });
    }
    return merged;
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setUserForm({
      username: user.username,
      password: '',
      role: user.role,
      permissions: ensureModulePermissions(user.permissions)
    });
    setShowUserModal(true);
  };

  // Handle Manual Backup
  const handleCreateBackup = async (type = 'Manual') => {
    try {
      const response = await fetch('/api/backups/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ type })
      });
      if (response.ok) {
        alert('Database backup created successfully. / தரவுத்தள காப்புப்பிரதி வெற்றிகரமாக உருவாக்கப்பட்டது.');
        fetchBackupsList();
        fetchAuditLogs();
      } else {
        alert('Backup creation failed.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Restore Backup
  const handleRestoreBackup = async () => {
    if (!selectedBackup) return alert('Select a backup file to restore.');
    if (!window.confirm('Warning: Restoring will overwrite all current system data. Are you sure you want to proceed?')) return;
    try {
      const response = await fetch('/api/backups/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ fileName: selectedBackup })
      });
      if (response.ok) {
        alert('Database restored successfully. The system will now reload.');
        window.location.reload();
      } else {
        alert('Failed to restore database.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Search/Filter Audit Logs
  const handleLogSearch = () => {
    let tempLogs = [...auditLogs];

    if (logFilter.fromDate) {
      tempLogs = tempLogs.filter(log => new Date(log.created_at) >= new Date(log.fromDate));
    }
    if (logFilter.toDate) {
      tempLogs = tempLogs.filter(log => new Date(log.created_at) <= new Date(log.toDate + 'T23:59:59'));
    }
    if (logFilter.user !== 'All Users') {
      tempLogs = tempLogs.filter(log => log.username.toLowerCase() === logFilter.user.toLowerCase());
    }
    if (logFilter.action !== 'All Actions') {
      tempLogs = tempLogs.filter(log => log.action.toLowerCase().includes(logFilter.action.toLowerCase()));
    }
    
    setFilteredLogs(tempLogs);
  };

  const handleLogClear = () => {
    setLogFilter({
      fromDate: '',
      toDate: '',
      user: 'All Users',
      module: 'All Modules',
      action: 'All Actions',
      status: 'All Status'
    });
    setFilteredLogs(auditLogs);
  };

  // Reusable Switch Toggle component
  const FormToggle = ({ checked, onChange }) => (
    <div 
      onClick={() => onChange(!checked)}
      style={{
        width: '44px',
        height: '24px',
        borderRadius: '12px',
        backgroundColor: checked ? '#16a34a' : '#cbd5e1',
        padding: '2px',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: checked ? 'flex-end' : 'flex-start',
        flexShrink: 0
      }}
    >
      <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }} />
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '10px 20px', height: 'calc(100vh - 100px)', overflowY: 'auto' }} className="settings-container">
      
      {/* 1. Header Toolbar Panel */}
      <div className="glass-panel no-print" style={{ padding: '15px 20px', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', borderRadius: '12px' }}>
        <div>
          <h2 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.4rem', textAlign: 'left' }}>
            {activeTab === 'audit_logs' ? 'System Audit Logs / தணிக்கை பதிவுகள்' : 
             activeTab === 'preferences' ? 'Other Preferences / பிற விருப்பங்கள்' : 
             activeTab === 'permissions' ? 'User & Role Permissions / அனுமதிகள்' : 
             'Settings / அமைப்புகள்'}
          </h2>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textAlign: 'left', fontWeight: 'bold' }}>
            {activeTab.toUpperCase().replace('_', ' ')} SETTINGS
          </span>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          {activeTab !== 'audit_logs' && activeTab !== 'permissions' && (
            <>
              <button 
                className="btn btn-success" 
                onClick={handleSave} 
                disabled={loading} 
                style={{ 
                  backgroundColor: '#16a34a', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '8px', 
                  padding: '8px 20px', 
                  fontSize: '0.82rem', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(22, 163, 74, 0.2)'
                }}
              >
                <Save size={15} />
                <span>{loading ? 'Saving...' : 'Save Changes / மாற்றங்களைச் சேமிக்கவும்'}</span>
              </button>
              <button className="btn btn-secondary" onClick={fetchSettings} style={{ backgroundColor: 'transparent', borderColor: '#16a34a', color: '#16a34a', borderStyle: 'solid', borderWidth: '1px', borderRadius: '8px', padding: '8px 20px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}>
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            </>
          )}
          {activeTab === 'audit_logs' && (
            <>
              <button className="btn btn-secondary" onClick={fetchAuditLogs} style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 20px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}>
                <RefreshCw size={15} />
                <span>Refresh</span>
              </button>
            </>
          )}
          <button className="btn btn-primary" onClick={() => setCurrentPage && setCurrentPage('dashboard')} style={{ backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 20px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}>
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>
        </div>
      </div>

      {/* 2. Main Page Content Swapper */}
      <div style={{ width: '100%' }}>

        {/* ----------------- TAB: SANGAM DETAILS ----------------- */}
        {activeTab === 'sangam' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2.7fr 1fr', gap: '20px' }}>
            <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '12px', textAlign: 'left' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                Sangam Information / சங்கத் தகவல்
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Sangam Name (Tamil) / சங்கம் பெயர் (தமிழ்) *</label>
                  <input type="text" className="form-control" value={settings.sangam_details.name_ta} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, name_ta: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Registration Number / பதிவு எண்</label>
                  <input type="text" className="form-control" value={settings.sangam_details.reg_no} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, reg_no: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Sangam Name (English) / சங்கம் பெயர் (English) *</label>
                  <input type="text" className="form-control" value={settings.sangam_details.name_en} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, name_en: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>GST Number / ஜிஎஸ்டி எண்</label>
                  <input type="text" className="form-control" value={settings.sangam_details.gst_no} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, gst_no: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Address / முகவரி *</label>
                  <textarea className="form-control" value={settings.sangam_details.address} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, address: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem', height: '60px' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>PAN Number / பான் எண்</label>
                  <input type="text" className="form-control" value={settings.sangam_details.pan_no} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, pan_no: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>District / மாவட்டம் *</label>
                  <select className="form-control" value={settings.sangam_details.district} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, district: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }}>
                    <option value="Virudhunagar">Virudhunagar</option>
                    <option value="Madurai">Madurai</option>
                    <option value="Chennai">Chennai</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Established On / நிறுவப்பட்ட தேதி</label>
                  <input type="date" className="form-control" value={settings.sangam_details.established_on} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, established_on: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>State / மாநிலம் *</label>
                  <select className="form-control" value={settings.sangam_details.state} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, state: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }}>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Website / இணையதளம்</label>
                  <input type="text" className="form-control" value={settings.sangam_details.website} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, website: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Phone Number / தொலைபேசி எண்</label>
                  <input type="text" className="form-control" value={settings.sangam_details.phone} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, phone: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>President Name / தலைவர் பெயர்</label>
                  <input type="text" className="form-control" value={settings.sangam_details.president} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, president: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Mobile Number / கைபேசி எண் *</label>
                  <input type="text" className="form-control" value={settings.sangam_details.mobile} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, mobile: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Secretary Name / செயலாளர் பெயர்</label>
                  <input type="text" className="form-control" value={settings.sangam_details.secretary} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, secretary: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Email ID / மின்னஞ்சல்</label>
                  <input type="email" className="form-control" value={settings.sangam_details.email} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, email: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Primary Language / முதன்மை மொழி</label>
                  <select className="form-control" value={settings.sangam_details.language} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, language: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }}>
                    <option value="Tamil">Tamil</option>
                    <option value="English">English</option>
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ marginTop: '10px' }}>
                <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Sangam Description / சங்கம் பற்றி</label>
                <textarea className="form-control" value={settings.sangam_details.description} onChange={(e) => setSettings({...settings, sangam_details: {...settings.sangam_details, description: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem', height: '60px' }} />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '15px', borderRadius: '12px' }}>
                <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1.05rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px', textAlign: 'left' }}>
                  Sangam Logo / சங்கம் லோகோ
                </h4>
                <div style={{ display: 'flex', justifyContent: 'center', margin: '15px 0' }}>
                  <div style={{ width: '180px', height: '180px', borderRadius: '50%', backgroundColor: '#fff', border: '5px double #0d2c6c', boxShadow: '0 0 0 3px #0d2c6c', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#0d2c6c', overflow: 'hidden' }}>
                    {settings.sangam_details.logo_path ? (
                      <img 
                        src={settings.sangam_details.logo_path.startsWith('data:') || settings.sangam_details.logo_path.startsWith('http') || settings.sangam_details.logo_path.startsWith('/') ? settings.sangam_details.logo_path : `/uploads/${settings.sangam_details.logo_path}`} 
                        alt="Logo" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    ) : (
                      <>
                        <span style={{ fontSize: '4.5rem' }}>⚖️</span>
                        <span style={{ fontSize: '0.55rem', fontWeight: 'bold' }}>மெயின் பஜார் சங்கம்</span>
                        <span style={{ fontSize: '0.45rem', opacity: 0.8 }}>விருதுநகர்</span>
                      </>
                    )}
                  </div>
                </div>
                <button 
                  onClick={() => setSettings(prev => ({
                    ...prev,
                    sangam_details: {
                      ...prev.sangam_details,
                      logo_path: ''
                    }
                  }))}
                  type="button"
                  className="btn btn-outline" 
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', borderColor: '#dc2626', color: '#dc2626', borderStyle: 'solid', borderWidth: '1px', alignSelf: 'center', borderRadius: '8px', fontSize: '0.8rem', padding: '6px 16px', backgroundColor: 'transparent', cursor: 'pointer' }}
                >
                  <Trash2 size={13} /> Remove Logo
                </button>
                <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '15px', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.78rem', fontWeight: 'bold' }}>Update Logo</label>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ fontSize: '0.75rem', marginTop: '6px', width: '100%' }} />
                </div>
              </div>
              <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start', textAlign: 'left' }}>
                <Info size={18} style={{ color: '#0284c7', flexShrink: 0 }} />
                <div style={{ fontSize: '0.8rem', color: '#0369a1' }}>
                  <strong style={{ fontSize: '0.85rem', color: '#0e7490' }}>குறிப்பு / Note :</strong>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    <li>Fields marked with * are mandatory.</li>
                    <li>Logo will be used in all letters, reports and ID cards.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- TAB: FINANCIAL YEAR SETTINGS ----------------- */}
        {activeTab === 'financial' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '20px', textAlign: 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', borderRadius: '12px' }}>
                <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1.05rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  Current Financial Year Details / தற்போதைய நிதியாண்டு விவரம்
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Current Financial Year *</label>
                    <select className="form-control" value={settings.financial_year.current_fy} onChange={(e) => {
                      const selectedYear = e.target.value;
                      const matchedFy = financialYears.find(f => f.year === selectedYear);
                      const start_d = matchedFy ? matchedFy.start.split('/').reverse().join('-') : settings.financial_year.start_date;
                      const end_d = matchedFy ? matchedFy.end.split('/').reverse().join('-') : settings.financial_year.end_date;
                      setSettings({
                        ...settings,
                        financial_year: {
                          ...settings.financial_year,
                          current_fy: selectedYear,
                          display_name: selectedYear,
                          start_date: start_d,
                          end_date: end_d
                        }
                      });
                    }} style={{ borderRadius: '8px', fontSize: '0.82rem' }}>
                      {financialYears.map(fy => (
                        <option key={fy.id} value={fy.year}>{fy.year}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Financial Year Name (Display) *</label>
                    <input type="text" className="form-control" value={settings.financial_year.display_name} onChange={(e) => setSettings({...settings, financial_year: {...settings.financial_year, display_name: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Year Start Date *</label>
                    <input type="date" className="form-control" value={settings.financial_year.start_date} onChange={(e) => setSettings({...settings, financial_year: {...settings.financial_year, start_date: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Year End Date *</label>
                    <input type="date" className="form-control" value={settings.financial_year.end_date} onChange={(e) => setSettings({...settings, financial_year: {...settings.financial_year, end_date: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Start Month *</label>
                    <select className="form-control" value={settings.financial_year.start_month} onChange={(e) => setSettings({...settings, financial_year: {...settings.financial_year, start_month: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }}>
                      <option value="April">April</option>
                      <option value="January">January</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Start Day *</label>
                    <select className="form-control" value={settings.financial_year.start_day} onChange={(e) => setSettings({...settings, financial_year: {...settings.financial_year, start_day: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }}>
                      <option value="1">1</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', borderRadius: '12px' }}>
                <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1.05rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  Financial Year Options / நிதியாண்டு விருப்பங்கள்
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { label: 'Auto Financial Year Change', value: settings.financial_year.auto_change, setter: (val) => setSettings({...settings, financial_year: {...settings.financial_year, auto_change: val}}) },
                    { label: 'Show Financial Year in Reports', value: settings.financial_year.show_in_reports, setter: (val) => setSettings({...settings, financial_year: {...settings.financial_year, show_in_reports: val}}) },
                    { label: 'Allow Transactions in Previous Year', value: settings.financial_year.allow_prev_year_tx, setter: (val) => setSettings({...settings, financial_year: {...settings.financial_year, allow_prev_year_tx: val}}) },
                    { label: 'Show Financial Year in Dashboards', value: settings.financial_year.show_in_dashboards, setter: (val) => setSettings({...settings, financial_year: {...settings.financial_year, show_in_dashboards: val}}) },
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f8fafc' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#334155' }}>{item.label}</span>
                      <FormToggle checked={item.value} onChange={item.setter} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', borderRadius: '12px' }}>
                <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1.05rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  Financial Year List / நிதியாண்டு பட்டியல்
                </h4>
                <div className="custom-table-container" style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                  <table className="custom-table" style={{ fontSize: '0.78rem', width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#0d2c6c', color: 'white' }}>
                        <th style={{ padding: '8px' }}>S.No</th>
                        <th style={{ padding: '8px', textAlign: 'left' }}>Financial Year</th>
                        <th style={{ padding: '8px', textAlign: 'left' }}>Receipt Prefix (e.g. REC-2026)</th>
                        <th style={{ padding: '8px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financialYears.map((fy, idx) => (
                        <tr key={fy.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '8px', textAlign: 'center' }}>{idx + 1}</td>
                          <td style={{ fontWeight: 'bold', padding: '8px' }}>{fy.year}</td>
                          <td style={{ padding: '8px' }}>
                            <input 
                              type="text" 
                              value={fy.receipt_prefix || `REC-${fy.year.split(' ')[0]}`}
                              onChange={(e) => {
                                const newPrefix = e.target.value;
                                const updatedList = financialYears.map(item => {
                                  if (item.id === fy.id) {
                                    return { ...item, receipt_prefix: newPrefix };
                                  }
                                  return item;
                                });
                                setFinancialYears(updatedList);
                              }}
                              style={{
                                padding: '2px 6px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                border: '1.5px solid #cbd5e1',
                                width: '150px',
                                fontWeight: 'bold',
                                color: '#0d2c6c'
                              }}
                            />
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <select
                              value={fy.status}
                              onChange={(e) => {
                                const newStatus = e.target.value;
                                let updatedList = financialYears.map(item => {
                                  if (item.id === fy.id) {
                                    return { ...item, status: newStatus };
                                  }
                                  if (newStatus === 'Current' && item.status === 'Current') {
                                    return { ...item, status: 'Closed' };
                                  }
                                  return item;
                                });
                                setFinancialYears(updatedList);
                                
                                if (newStatus === 'Current') {
                                  const start_d = fy.start.split('/').reverse().join('-');
                                  const end_d = fy.end.split('/').reverse().join('-');
                                  setSettings(prev => ({
                                    ...prev,
                                    financial_year: {
                                      ...prev.financial_year,
                                      current_fy: fy.year,
                                      display_name: fy.year,
                                      start_date: start_d,
                                      end_date: end_d
                                    }
                                  }));
                                }
                              }}
                              style={{
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontSize: '0.72rem',
                                border: '1px solid #cbd5e1',
                                backgroundColor: fy.status === 'Current' ? '#ecfdf5' : fy.status === 'Active' ? '#eff6ff' : '#f1f5f9',
                                color: fy.status === 'Current' ? '#15803d' : fy.status === 'Active' ? '#1d4ed8' : '#334155',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                outline: 'none'
                              }}
                            >
                              <option value="Current">Current</option>
                              <option value="Active">Active</option>
                              <option value="Closed">Closed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Form to Add Financial Year */}
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', marginTop: '10px', backgroundColor: '#f8fafc' }}>
                  <h5 style={{ margin: '0 0 10px 0', fontSize: '0.82rem', fontWeight: 'bold', color: '#0d2c6c' }}>Add Financial Year / புதிய நிதியாண்டை சேர்க்கவும்</h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.72rem', fontWeight: 'bold' }}>Year Name * (e.g. 2026 - 2027)</label>
                        <input type="text" id="new-fy-year" placeholder="e.g. 2026 - 2027" className="form-control" style={{ padding: '4px 8px', fontSize: '0.75rem', height: '28px', marginBottom: 0 }} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.72rem', fontWeight: 'bold' }}>Receipt Prefix (e.g. REC-2026)</label>
                        <input type="text" id="new-fy-prefix" placeholder="e.g. REC-2026" className="form-control" style={{ padding: '4px 8px', fontSize: '0.75rem', height: '28px', marginBottom: 0 }} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.72rem', fontWeight: 'bold' }}>Status</label>
                        <select id="new-fy-status" className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '28px', marginBottom: 0 }}>
                          <option value="Closed">Closed</option>
                          <option value="Current">Current</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.72rem', fontWeight: 'bold' }}>Start Date *</label>
                        <input type="date" id="new-fy-start" className="form-control" style={{ padding: '4px 8px', fontSize: '0.75rem', height: '28px', marginBottom: 0 }} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.72rem', fontWeight: 'bold' }}>End Date *</label>
                        <input type="date" id="new-fy-end" className="form-control" style={{ padding: '4px 8px', fontSize: '0.75rem', height: '28px', marginBottom: 0 }} />
                      </div>
                    </div>
                    <button 
                      type="button"
                      className="btn btn-success"
                      onClick={() => {
                        const yearInput = document.getElementById('new-fy-year');
                        const prefixInput = document.getElementById('new-fy-prefix');
                        const statusInput = document.getElementById('new-fy-status');
                        const startInput = document.getElementById('new-fy-start');
                        const endInput = document.getElementById('new-fy-end');
                        
                        if (!yearInput.value.trim() || !startInput.value || !endInput.value) {
                          alert('Please fill in all fields (Year Name, Start Date, End Date).');
                          return;
                        }
                        
                        const newFy = {
                          id: Date.now(),
                          year: yearInput.value.trim(),
                          start: startInput.value.split('-').reverse().join('/'),
                          end: endInput.value.split('-').reverse().join('/'),
                          status: statusInput.value,
                          receipt_prefix: prefixInput.value.trim() || ('REC-' + yearInput.value.trim().split(' ')[0])
                        };
                        
                        let updatedList = [...financialYears];
                        if (newFy.status === 'Current') {
                          updatedList = updatedList.map(item => ({ ...item, status: 'Closed' }));
                        }
                        
                        updatedList = [newFy, ...updatedList];
                        setFinancialYears(updatedList);
                        
                        if (newFy.status === 'Current') {
                          setSettings(prev => ({
                            ...prev,
                            financial_year: {
                              ...prev.financial_year,
                              current_fy: newFy.year,
                              display_name: newFy.year,
                              start_date: startInput.value,
                              end_date: endInput.value
                            }
                          }));
                        }
                        
                        yearInput.value = '';
                        prefixInput.value = '';
                        startInput.value = '';
                        endInput.value = '';
                        statusInput.value = 'Closed';
                        
                        alert('Financial year added to the list. Click "Save Settings" to persist.');
                      }}
                      style={{ 
                        backgroundColor: '#16a34a', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '6px', 
                        padding: '6px 12px', 
                        fontSize: '0.76rem', 
                        fontWeight: 'bold', 
                        cursor: 'pointer',
                        alignSelf: 'flex-start',
                        marginTop: '5px'
                      }}
                    >
                      Add Year / சேர்க்கவும்
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- TAB: MEMBERSHIP SETTINGS ----------------- */}
        {activeTab === 'membership' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '20px', textAlign: 'left' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', borderRadius: '12px' }}>
                <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1.05rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  Membership Configuration / உறுப்பினர் அமைப்பு
                </h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f8fafc' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: '500' }}>Auto Member ID Generation</span>
                  <FormToggle checked={settings.membership.auto_id} onChange={(val) => setSettings({...settings, membership: {...settings.membership, auto_id: val}})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Member ID Prefix</label>
                    <input type="text" className="form-control" value={settings.membership.prefix} onChange={(e) => setSettings({...settings, membership: {...settings.membership, prefix: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.8rem' }}>Member ID Number Length</label>
                    <select className="form-control" value={settings.membership.id_length} onChange={(e) => setSettings({...settings, membership: {...settings.membership, id_length: e.target.value}})} style={{ borderRadius: '8px', fontSize: '0.82rem' }}>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="5">5</option>
                      <option value="6">6</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { label: 'New Member Approval Required', value: settings.membership.new_member_approval, setter: (val) => setSettings({...settings, membership: {...settings.membership, new_member_approval: val}}) },
                    { label: 'Renewal Required Annually', value: settings.membership.renewal_required, setter: (val) => setSettings({...settings, membership: {...settings.membership, renewal_required: val}}) }
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f8fafc' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: '500', color: '#334155' }}>{item.label}</span>
                      <FormToggle checked={item.value} onChange={item.setter} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', borderRadius: '12px' }}>
                <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1.05rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  Membership Types / உறுப்பினர் வகைகள்
                </h4>
                <div className="custom-table-container" style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                  <table className="custom-table" style={{ fontSize: '0.78rem', width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#0d2c6c', color: 'white' }}>
                        <th style={{ padding: '8px' }}>S.No</th>
                        <th style={{ padding: '8px', textAlign: 'left' }}>Membership Type</th>
                        <th style={{ padding: '8px' }}>Status</th>
                        <th style={{ padding: '8px' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {membershipTypes.map((m, idx) => (
                        <tr key={m.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '8px', textAlign: 'center' }}>{idx + 1}</td>
                          <td style={{ padding: '8px' }}>
                            <input
                              type="text"
                              className="form-control"
                              value={m.type}
                              onChange={(e) => {
                                const val = e.target.value;
                                setMembershipTypes(prev => prev.map(item => item.id === m.id ? { ...item, type: val } : item));
                              }}
                              style={{
                                padding: '4px 8px',
                                fontSize: '0.8rem',
                                borderRadius: '4px',
                                width: '100%',
                                fontWeight: 'bold',
                                border: '1px solid #cbd5e1',
                                marginBottom: 0
                              }}
                            />
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <select
                              value={m.status}
                              onChange={(e) => {
                                const val = e.target.value;
                                setMembershipTypes(prev => prev.map(item => item.id === m.id ? { ...item, status: val } : item));
                              }}
                              style={{
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: 'bold',
                                border: '1px solid',
                                backgroundColor: m.status === 'Active' ? '#f0fdf4' : '#fef2f2',
                                borderColor: m.status === 'Active' ? '#bbf7d0' : '#fecaca',
                                color: m.status === 'Active' ? '#16a34a' : '#dc2626',
                                cursor: 'pointer'
                              }}
                            >
                              <option value="Active">Active</option>
                              <option value="Inactive">Inactive</option>
                            </select>
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete "${m.type}"?`)) {
                                  setMembershipTypes(prev => prev.filter(item => item.id !== m.id));
                                }
                              }}
                              className="btn btn-secondary"
                              style={{
                                padding: '5px 8px',
                                backgroundColor: 'transparent',
                                border: '1px solid #dc2626',
                                borderRadius: '6px',
                                color: '#dc2626',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Add Membership Type form */}
                <div style={{ marginTop: '10px', paddingTop: '15px', borderTop: '1px dashed #e2e8f0', textAlign: 'left' }}>
                  <h5 style={{ color: '#0d2c6c', margin: '0 0 10px 0', fontWeight: 700, fontSize: '0.9rem' }}>
                    Add Membership Type / புதிய வகை சேர்க்கவும்
                  </h5>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontWeight: '600', fontSize: '0.75rem' }}>Membership Type Name *</label>
                      <input 
                        type="text" 
                        id="new-membership-type-input"
                        placeholder="e.g. Associate Member"
                        className="form-control" 
                        style={{ borderRadius: '8px', fontSize: '0.82rem', height: '32px' }} 
                      />
                    </div>
                    <button 
                      type="button"
                      onClick={() => {
                        const inputEl = document.getElementById('new-membership-type-input');
                        const val = inputEl ? inputEl.value.trim() : '';
                        if (!val) {
                          alert('Please enter a membership type name.');
                          return;
                        }
                        if (membershipTypes.some(m => m.type.toLowerCase() === val.toLowerCase())) {
                          alert('This membership type already exists.');
                          return;
                        }
                        const newType = {
                          id: Date.now(),
                          type: val,
                          desc: val,
                          isDefault: 'No',
                          status: 'Active'
                        };
                        setMembershipTypes(prev => [...prev, newType]);
                        if (inputEl) inputEl.value = '';
                        alert('Membership type added. Click "Save Settings" at the bottom to persist changes.');
                      }}
                      className="btn btn-success"
                      style={{ 
                        backgroundColor: '#16a34a', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '6px', 
                        padding: '6px 12px', 
                        fontSize: '0.78rem', 
                        fontWeight: 'bold', 
                        cursor: 'pointer',
                        height: '32px'
                      }}
                    >
                      Add / சேர்க்கவும்
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- TAB: FEE SETTINGS ----------------- */}
        {activeTab === 'fees' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            
            {/* Fee Types / கட்டண வகைகள் (TOP) */}
            <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', borderRadius: '12px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1.05rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                Fee Types / கட்டண வகைகள்
              </h4>
              <div className="custom-table-container" style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                <table className="custom-table" style={{ fontSize: '0.78rem', width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0d2c6c', color: 'white' }}>
                      <th style={{ padding: '8px' }}>S.No</th>
                      <th style={{ padding: '8px', textAlign: 'left' }}>Fee Type</th>
                      <th style={{ padding: '8px' }}>Amount (₹)</th>
                      <th style={{ padding: '8px' }}>Status</th>
                      <th style={{ padding: '8px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeTypes.map((f, idx) => (
                      <tr key={f.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '8px', textAlign: 'center' }}>{idx + 1}</td>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="text"
                            className="form-control"
                            value={f.type}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFeeTypes(prev => prev.map(item => item.id === f.id ? { ...item, type: val } : item));
                            }}
                            style={{
                              padding: '4px 8px',
                              fontSize: '0.8rem',
                              borderRadius: '4px',
                              width: '100%',
                              fontWeight: 'bold',
                              border: '1px solid #cbd5e1',
                              marginBottom: 0
                            }}
                          />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <input
                            type="number"
                            className="form-control"
                            value={f.amount}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setFeeTypes(prev => prev.map(item => item.id === f.id ? { ...item, amount: val } : item));
                              
                              let settingsKey = '';
                              if (f.type === 'Admission Fee') settingsKey = 'admission_fee';
                              else if (f.type === 'Annual Fee') settingsKey = 'annual_fee';
                              else if (f.type === 'Life Membership Fee') settingsKey = 'life_fee';
                              else if (f.type === 'Renewal Fee') settingsKey = 'renewal_fee';
                              
                              if (settingsKey) {
                                setSettings(prev => ({
                                  ...prev,
                                  fees: {
                                    ...prev.fees,
                                    [settingsKey]: val
                                  }
                                }));
                              }
                            }}
                            style={{
                              padding: '4px 8px',
                              fontSize: '0.8rem',
                              borderRadius: '4px',
                              width: '100px',
                              textAlign: 'right',
                              margin: '0 auto',
                              fontWeight: 'bold',
                              color: '#0d2c6c',
                              border: '1px solid #cbd5e1',
                              marginBottom: 0
                            }}
                          />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <select
                            value={f.status}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFeeTypes(prev => prev.map(item => item.id === f.id ? { ...item, status: val } : item));
                            }}
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              border: '1px solid',
                              backgroundColor: f.status === 'Active' ? '#f0fdf4' : '#fef2f2',
                              borderColor: f.status === 'Active' ? '#bbf7d0' : '#fecaca',
                              color: f.status === 'Active' ? '#16a34a' : '#dc2626',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to delete "${f.type}"?`)) {
                                setFeeTypes(prev => prev.filter(item => item.id !== f.id));
                              }
                            }}
                            className="btn btn-secondary"
                            style={{
                              padding: '5px 8px',
                              backgroundColor: 'transparent',
                              border: '1px solid #dc2626',
                              borderRadius: '6px',
                              color: '#dc2626',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add Fee Type form */}
              <div style={{ marginTop: '10px', paddingTop: '15px', borderTop: '1px dashed #e2e8f0', textAlign: 'left' }}>
                <h5 style={{ color: '#0d2c6c', margin: '0 0 10px 0', fontWeight: 700, fontSize: '0.9rem' }}>
                  Add Fee Type / புதிய கட்டண வகை சேர்க்கவும்
                </h5>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '15px', alignItems: 'flex-end', maxWidth: '800px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.75rem' }}>Fee Type Name *</label>
                    <input 
                      type="text" 
                      id="new-fee-type-input"
                      placeholder="e.g. Late Fee"
                      className="form-control" 
                      style={{ borderRadius: '8px', fontSize: '0.82rem', height: '32px' }} 
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontWeight: '600', fontSize: '0.75rem' }}>Amount (₹) *</label>
                    <input 
                      type="number" 
                      id="new-fee-amount-input"
                      placeholder="200"
                      className="form-control" 
                      style={{ borderRadius: '8px', fontSize: '0.82rem', height: '32px' }} 
                    />
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      const typeInput = document.getElementById('new-fee-type-input');
                      const amountInput = document.getElementById('new-fee-amount-input');
                      const typeVal = typeInput ? typeInput.value.trim() : '';
                      const amountVal = amountInput ? parseFloat(amountInput.value) || 0 : 0;
                      if (!typeVal) {
                        alert('Please enter a fee type name.');
                        return;
                      }
                      if (feeTypes.some(f => f.type.toLowerCase() === typeVal.toLowerCase())) {
                        alert('This fee type already exists.');
                        return;
                      }
                      const newFee = {
                        id: Date.now(),
                        type: typeVal,
                        desc: typeVal,
                        amount: amountVal,
                        taxable: 'Yes',
                        status: 'Active'
                      };
                      setFeeTypes(prev => [...prev, newFee]);
                      if (typeInput) typeInput.value = '';
                      if (amountInput) amountInput.value = '';
                      alert('Fee type added. Click "Save Changes" at the bottom to persist changes.');
                    }}
                    className="btn btn-success"
                    style={{ 
                      backgroundColor: '#16a34a', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '6px', 
                      padding: '6px 12px', 
                      fontSize: '0.78rem', 
                      fontWeight: 'bold', 
                      cursor: 'pointer',
                      height: '32px'
                    }}
                  >
                    Add / சேர்க்கவும்
                  </button>
                </div>
              </div>
            </div>

            {/* GST Settings / வரி (GST) அமைப்புகள் (BOTTOM) */}
            <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '15px', borderRadius: '12px', maxWidth: '600px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '1.05rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                GST Settings / வரி (GST) அமைப்புகள்
              </h4>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f8fafc' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: '500' }}>GST Applicable</span>
                <FormToggle checked={settings.fees.gst_applicable} onChange={(val) => setSettings({...settings, fees: {...settings.fees, gst_applicable: val}})} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '15px', alignItems: 'center' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>GST Percentage (%)</label>
                <input type="number" className="form-control" value={settings.fees.gst_percentage} onChange={(e) => setSettings({...settings, fees: {...settings.fees, gst_percentage: parseFloat(e.target.value) || 0}})} style={{ borderRadius: '8px', fontSize: '0.82rem', marginBottom: 0 }} />
              </div>
            </div>
          </div>
        )}

        {/* ----------------- TAB: BIRTHDAY SETTINGS ----------------- */}
        {activeTab === 'birthday' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            <div className="glass-panel" style={{ padding: '15px 20px', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '12px', flexWrap: 'wrap', gap: '20px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>
                Birthday Reminder Settings / பிறந்தநாள் நினைவூட்டல் அமைப்புகள்
              </h4>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '25px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#475569' }}>Birthday Reminder Days (Before):</span>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={settings.birthday.reminder_days} 
                    onChange={(e) => setSettings({...settings, birthday: {...settings.birthday, reminder_days: parseInt(e.target.value) || 0}})} 
                    style={{ borderRadius: '8px', fontSize: '0.82rem', marginBottom: 0, width: '80px', textAlign: 'right', fontWeight: 'bold' }} 
                  />
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '15px', borderLeft: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#475569' }}>Enable Birthday Reminder:</span>
                  <FormToggle checked={settings.birthday.enable_reminder} onChange={(val) => setSettings({...settings, birthday: {...settings.birthday, enable_reminder: val}})} />
                </div>
              </div>
            </div>

            {/* Visual Card Designer Section */}
            <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', marginTop: '10px' }}>
              <h3 style={{ color: '#0d2c6c', margin: '0 0 20px 0', fontWeight: 700, fontSize: '1.1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={20} /> Card Layout Editor & Live Preview / அட்டை வடிவமைப்பு திருத்தி மற்றும் நேரடி முன்னோட்டம்
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
                {/* Left Column: Controls */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Select Template & Background Upload */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', backgroundColor: '#f8fafc' }}>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.88rem', fontWeight: 600, color: '#1e293b' }}>
                      1. Template Selection & Upload / டெம்ப்ளேட் தேர்வு மற்றும் பதிவேற்றம்
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#475569', marginBottom: '8px', fontWeight: '500' }}>
                          Select Template to Configure / வடிவமைக்க வேண்டிய டெம்ப்ளேட்டை தேர்ந்தெடுக்கவும்:
                        </label>
                        <div style={{ 
                          display: 'grid', 
                          gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', 
                          gap: '10px', 
                          maxHeight: '180px', 
                          overflowY: 'auto', 
                          padding: '4px',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          backgroundColor: '#fff'
                        }}>
                          {birthdayTemplates.map(t => {
                            const isSelected = selectedBdayTemplateId === t.id.toString();
                            const imgPath = t.background_image;
                            const srcUrl = imgPath ? (imgPath.startsWith('data:') || imgPath.startsWith('http') || imgPath.startsWith('/') ? imgPath : `/uploads/${imgPath}`) : '';
                            return (
                              <div 
                                key={t.id} 
                                onClick={() => setSelectedBdayTemplateId(t.id.toString())}
                                style={{
                                  border: isSelected ? '3px solid #0052cc' : '1px solid #cbd5e1',
                                  borderRadius: '6px',
                                  padding: '4px',
                                  cursor: 'pointer',
                                  backgroundColor: isSelected ? '#eff6ff' : '#fff',
                                  transition: 'all 0.2s ease',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  position: 'relative'
                                }}
                              >
                                <div style={{ 
                                  width: '100%', 
                                  height: '70px', 
                                  backgroundImage: `url(${srcUrl})`,
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center',
                                  borderRadius: '4px',
                                  backgroundColor: '#f1f5f9'
                                }} />
                                <span style={{ 
                                  fontSize: '0.65rem', 
                                  textAlign: 'center', 
                                  marginTop: '4px', 
                                  color: isSelected ? '#0052cc' : '#475569',
                                  fontWeight: isSelected ? 'bold' : 'normal',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  width: '100%'
                                }}>
                                  {t.template_name}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginTop: '5px' }}>
                        <div style={{ flex: 1 }}>
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={(e) => handleTemplateUpload(e, false)} 
                            style={{ display: 'none' }}
                            id="birthday-bg-upload"
                          />
                          <label 
                            htmlFor="birthday-bg-upload" 
                            className="btn" 
                            style={{ 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              gap: '8px', 
                              backgroundColor: '#0052cc', 
                              color: '#fff', 
                              padding: '8px 16px', 
                              borderRadius: '6px', 
                              fontSize: '0.8rem', 
                              fontWeight: 600,
                              cursor: 'pointer',
                              border: 'none',
                              margin: 0
                            }}
                          >
                            <Upload size={14} /> Upload Custom Template / டெம்ப்ளேட் பதிவேற்றவும்
                          </label>
                        </div>
                        {selectedBdayTemplateId && !['1','2','3'].includes(selectedBdayTemplateId) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTemplate(selectedBdayTemplateId, false)}
                            className="btn btn-secondary"
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.76rem',
                              borderColor: '#be123c',
                              color: '#be123c',
                              borderStyle: 'solid',
                              borderWidth: '1px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              backgroundColor: 'transparent'
                            }}
                          >
                            Delete Template
                          </button>
                        )}
                      </div>
                    </div>
                    <p style={{ margin: '8px 0 0 0', fontSize: '0.72rem', color: '#64748b' }}>
                      Recommended Aspect Ratio: 1:1 Square (e.g. 800x800px) or 4:5 Portrait.
                    </p>
                  </div>

                  {/* Member Photo Position Controls */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.88rem', fontWeight: 600, color: '#1e293b' }}>
                      2. Member Photo Positioning / உறுப்பினர் புகைப்படம் நிலை
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      {/* X coordinate */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>X Position (Horizontal)</span>
                          <strong>{getBdayTemplateCoords().photo_x}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={getBdayTemplateCoords().photo_x} 
                          onChange={(e) => updateBdayCoord('photo_x', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Y coordinate */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>Y Position (Vertical)</span>
                          <strong>{getBdayTemplateCoords().photo_y}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={getBdayTemplateCoords().photo_y} 
                          onChange={(e) => updateBdayCoord('photo_y', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Width */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>Photo Width</span>
                          <strong>{getBdayTemplateCoords().photo_w}px</strong>
                        </label>
                        <input 
                          type="range" 
                          min="30" 
                          max="250" 
                          value={getBdayTemplateCoords().photo_w} 
                          onChange={(e) => updateBdayCoord('photo_w', parseFloat(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Height */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>Photo Height</span>
                          <strong>{getBdayTemplateCoords().photo_h}px</strong>
                        </label>
                        <input 
                          type="range" 
                          min="30" 
                          max="250" 
                          value={getBdayTemplateCoords().photo_h} 
                          onChange={(e) => updateBdayCoord('photo_h', parseFloat(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Border Radius */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>Border Radius (Circle)</span>
                          <strong>{getBdayTemplateCoords().photo_radius}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="50" 
                          value={getBdayTemplateCoords().photo_radius} 
                          onChange={(e) => updateBdayCoord('photo_radius', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Border Width */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>Border Width</span>
                          <strong>{getBdayTemplateCoords().photo_border_width}px</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="10" 
                          value={getBdayTemplateCoords().photo_border_width} 
                          onChange={(e) => updateBdayCoord('photo_border_width', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Border Color */}
                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          Border Color
                        </label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <input 
                            type="color" 
                            value={getBdayTemplateCoords().photo_border_color} 
                            onChange={(e) => updateBdayCoord('photo_border_color', e.target.value)}
                            style={{ width: '40px', height: '30px', border: '1px solid #ccc', borderRadius: '4px', padding: 0, cursor: 'pointer' }}
                          />
                          <span style={{ fontSize: '0.8rem', color: '#475569', fontFamily: 'monospace' }}>{getBdayTemplateCoords().photo_border_color}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Greeting Text Controls */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.88rem', fontWeight: 600, color: '#1e293b' }}>
                      3. Greeting Text Positioning & Styling / வாழ்த்து உரை நிலை மற்றும் வடிவம்
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      {/* X coordinate */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>X Position (Horizontal)</span>
                          <strong>{getBdayTemplateCoords().text_x}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={getBdayTemplateCoords().text_x} 
                          onChange={(e) => updateBdayCoord('text_x', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Y coordinate */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>Y Position (Vertical)</span>
                          <strong>{getBdayTemplateCoords().text_y}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={getBdayTemplateCoords().text_y} 
                          onChange={(e) => updateBdayCoord('text_y', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Font Size */}
                      <div>
                        <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          <span>Font Size</span>
                          <strong>{getBdayTemplateCoords().text_size}px</strong>
                        </label>
                        <input 
                          type="range" 
                          min="10" 
                          max="40" 
                          value={getBdayTemplateCoords().text_size} 
                          onChange={(e) => updateBdayCoord('text_size', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Text Color */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          Text Color
                        </label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <input 
                            type="color" 
                            value={getBdayTemplateCoords().text_color} 
                            onChange={(e) => updateBdayCoord('text_color', e.target.value)}
                            style={{ width: '40px', height: '30px', border: '1px solid #ccc', borderRadius: '4px', padding: 0, cursor: 'pointer' }}
                          />
                          <span style={{ fontSize: '0.8rem', color: '#475569', fontFamily: 'monospace' }}>{getBdayTemplateCoords().text_color}</span>
                        </div>
                      </div>
                      {/* Alignment */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          Alignment
                        </label>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          {['left', 'center', 'right'].map((align) => (
                            <button
                              type="button"
                              key={align}
                              onClick={() => updateBdayCoord('text_align', align)}
                              style={{
                                flex: 1,
                                padding: '6px',
                                fontSize: '0.75rem',
                                borderRadius: '4px',
                                border: '1px solid #cbd5e1',
                                backgroundColor: getBdayTemplateCoords().text_align === align ? '#0052cc' : '#fff',
                                color: getBdayTemplateCoords().text_align === align ? '#fff' : '#0f172a',
                                cursor: 'pointer',
                                fontWeight: 600,
                                textTransform: 'capitalize'
                              }}
                            >
                              {align}
                            </button>
                          ))}
                        </div>
                      </div>
                      {/* Formatting */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#475569', marginBottom: '4px' }}>
                          Format
                        </label>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          <button
                            type="button"
                            onClick={() => updateBdayCoord('text_bold', !getBdayTemplateCoords().text_bold)}
                            style={{
                              flex: 1,
                              padding: '6px',
                              fontSize: '0.75rem',
                              borderRadius: '4px',
                              border: '1px solid #cbd5e1',
                              backgroundColor: getBdayTemplateCoords().text_bold ? '#0052cc' : '#fff',
                              color: getBdayTemplateCoords().text_bold ? '#fff' : '#0f172a',
                              cursor: 'pointer',
                              fontWeight: 'bold'
                            }}
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() => updateBdayCoord('text_italic', !getBdayTemplateCoords().text_italic)}
                            style={{
                              flex: 1,
                              padding: '6px',
                              fontSize: '0.75rem',
                              borderRadius: '4px',
                              border: '1px solid #cbd5e1',
                              backgroundColor: getBdayTemplateCoords().text_italic ? '#0052cc' : '#fff',
                              color: getBdayTemplateCoords().text_italic ? '#fff' : '#0f172a',
                              cursor: 'pointer',
                              fontStyle: 'italic'
                            }}
                          >
                            I
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Live Card Preview */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', gap: '15px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.88rem', fontWeight: 600, color: '#0d2c6c', alignSelf: 'flex-start' }}>
                    Live Card Preview / நேரடி அட்டை முன்னோட்டம்
                  </h4>
                  <div 
                    style={{ 
                      width: '360px', 
                      height: '640px', 
                      position: 'relative', 
                      overflow: 'hidden', 
                      borderRadius: '12px', 
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
                      backgroundImage: getBdayPreviewBg(),
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundColor: '#fff'
                    }}
                  >
                    {/* Sample Member Photo */}
                    <div 
                      style={{
                        position: 'absolute',
                        left: `${getBdayTemplateCoords().photo_x}%`,
                        top: `${getBdayTemplateCoords().photo_y}%`,
                        width: `${getBdayTemplateCoords().photo_w}px`,
                        height: `${getBdayTemplateCoords().photo_h}px`,
                        borderRadius: `${getBdayTemplateCoords().photo_radius}%`,
                        border: `${getBdayTemplateCoords().photo_border_width}px solid ${getBdayTemplateCoords().photo_border_color}`,
                        transform: 'translate(-50%, -50%)',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        backgroundColor: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <img 
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150" 
                        alt="Sample Member" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>

                    {/* Greeting Text */}
                    <div 
                      style={{
                        position: 'absolute',
                        left: `${getBdayTemplateCoords().text_x}%`,
                        top: `${getBdayTemplateCoords().text_y}%`,
                        width: '90%',
                        transform: 'translate(-50%, -50%)',
                        textAlign: getBdayTemplateCoords().text_align,
                        fontSize: `${getBdayTemplateCoords().text_size}px`,
                        color: getBdayTemplateCoords().text_color,
                        fontWeight: getBdayTemplateCoords().text_bold ? 'bold' : 'normal',
                        fontStyle: getBdayTemplateCoords().text_italic ? 'italic' : 'normal',
                        lineHeight: '1.4',
                        wordWrap: 'break-word',
                        padding: '5px',
                        textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)'
                      }}
                    >
                      அன்பார்ந்த<br />
                      <span style={{ color: '#0052cc' }}>{t ? t('NAME') || 'உறுப்பினர்' : 'உறுப்பினர்'}</span><br />
                      அவர்களுக்கு
                    </div>
                  </div>
                  
                  <span style={{ fontSize: '0.74rem', color: '#64748b', textAlign: 'center', maxWidth: '350px' }}>
                    Note: The <code>{"{NAME}"}</code> placeholder will be replaced with the actual member's name when generating the card.
                  </span>
                  
                  <button
                    type="button"
                    onClick={handleSave}
                    className="btn btn-success"
                    style={{
                      marginTop: '15px',
                      backgroundColor: '#16a34a',
                      color: '#fff',
                      padding: '8px 20px',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 'bold',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Save size={15} /> Save Layout Settings / லேஅவுட் சேமிக்கவும்
                  </button>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Info size={18} style={{ color: '#0284c7', flexShrink: 0 }} />
              <div style={{ fontSize: '0.8rem', color: '#0369a1' }}>
                <strong style={{ fontSize: '0.85rem', color: '#0e7490' }}>Note / குறிப்பு :</strong>
                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                  <li>குறிப்பிட்ட நாட்களுக்கு முன் நினைவூட்டல்கள் அனுப்பப்படும்.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- TAB: MARRIAGE ANNIVERSARY SETTINGS ----------------- */}
        {activeTab === 'anniversary' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            <div className="glass-panel" style={{ padding: '15px 20px', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '12px', flexWrap: 'wrap', gap: '20px' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>
                Anniversary Reminder Settings / திருமண ஆண்டு நினைவு நாள் அமைப்புகள்
              </h4>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '25px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#475569' }}>Anniversary Reminder Days (Before):</span>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={settings.anniversary.reminder_days} 
                    onChange={(e) => setSettings({...settings, anniversary: {...settings.anniversary, reminder_days: parseInt(e.target.value) || 0}})} 
                    style={{ borderRadius: '8px', fontSize: '0.82rem', marginBottom: 0, width: '80px', textAlign: 'right', fontWeight: 'bold' }} 
                  />
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '15px', borderLeft: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#475569' }}>Enable Anniversary Reminder:</span>
                  <FormToggle checked={settings.anniversary.enable_reminder} onChange={(val) => setSettings({...settings, anniversary: {...settings.anniversary, enable_reminder: val}})} />
                </div>
              </div>
            </div>

            {/* Visual Card Designer Section for Anniversary */}
            <div className="glass-panel" style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '12px', marginTop: '10px' }}>
              <h3 style={{ color: '#be123c', margin: '0 0 20px 0', fontWeight: 700, fontSize: '1.1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Heart size={20} /> Card Layout Editor & Live Preview / திருமண நாள் அட்டை வடிவமைப்பு திருத்தி மற்றும் நேரடி முன்னோட்டம்
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
                {/* Left Column: Controls */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Select Template & Background Upload */}
                  <div style={{ border: '1px solid #fbcfe8', borderRadius: '8px', padding: '16px', backgroundColor: '#fff5f7' }}>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.88rem', fontWeight: 600, color: '#be123c' }}>
                      1. Template Selection & Upload / டெம்ப்ளேட் தேர்வு மற்றும் பதிவேற்றம்
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '8px', fontWeight: '500' }}>
                          Select Template to Configure / வடிவமைப்பு செய்ய வேண்டிய டெம்ப்ளேட்டை தேர்ந்தெடுக்கவும்:
                        </label>
                        <div style={{ 
                          display: 'grid', 
                          gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', 
                          gap: '10px', 
                          maxHeight: '180px', 
                          overflowY: 'auto', 
                          padding: '4px',
                          border: '1px solid #fbcfe8',
                          borderRadius: '6px',
                          backgroundColor: '#fff'
                        }}>
                          {anniversaryTemplates.map(t => {
                            const isSelected = selectedAnnivTemplateId === t.id.toString();
                            const imgPath = t.template_image;
                            const srcUrl = imgPath ? (imgPath.startsWith('data:') || imgPath.startsWith('http') || imgPath.startsWith('/') ? imgPath : `/uploads/${imgPath}`) : '';
                            return (
                              <div 
                                key={t.id} 
                                onClick={() => setSelectedAnnivTemplateId(t.id.toString())}
                                style={{
                                  border: isSelected ? '3px solid #be123c' : '1px solid #fbcfe8',
                                  borderRadius: '6px',
                                  padding: '4px',
                                  cursor: 'pointer',
                                  backgroundColor: isSelected ? '#fff5f7' : '#fff',
                                  transition: 'all 0.2s ease',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  position: 'relative'
                                }}
                              >
                                <div style={{ 
                                  width: '100%', 
                                  height: '70px', 
                                  backgroundImage: `url(${srcUrl})`,
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center',
                                  borderRadius: '4px',
                                  backgroundColor: '#f1f5f9'
                                }} />
                                <span style={{ 
                                  fontSize: '0.65rem', 
                                  textAlign: 'center', 
                                  marginTop: '4px', 
                                  color: isSelected ? '#be123c' : '#475569',
                                  fontWeight: isSelected ? 'bold' : 'normal',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  width: '100%'
                                }}>
                                  {t.template_name}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginTop: '5px' }}>
                        <div style={{ flex: 1 }}>
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={(e) => handleTemplateUpload(e, true)} 
                            style={{ display: 'none' }}
                            id="anniversary-bg-upload"
                          />
                          <label 
                            htmlFor="anniversary-bg-upload" 
                            className="btn" 
                            style={{ 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              gap: '8px', 
                              backgroundColor: '#be123c', 
                              color: '#fff', 
                              padding: '6px 12px', 
                              borderRadius: '6px', 
                              fontSize: '0.76rem', 
                              fontWeight: 'bold', 
                              cursor: 'pointer' 
                            }}
                          >
                            <Upload size={14} /> Upload Custom BG (.jpg / .png)
                          </label>
                        </div>
                        {selectedAnnivTemplateId && !['1','2','3'].includes(selectedAnnivTemplateId) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTemplate(selectedAnnivTemplateId, true)}
                            className="btn btn-secondary"
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.76rem',
                              borderColor: '#be123c',
                              color: '#be123c',
                              borderStyle: 'solid',
                              borderWidth: '1px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              backgroundColor: 'transparent'
                            }}
                          >
                            Delete Template
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Coordinate Settings Controls */}
                  <div style={{ border: '1px solid #fbcfe8', borderRadius: '8px', padding: '16px', backgroundColor: '#fff5f7' }}>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.88rem', fontWeight: 600, color: '#be123c' }}>
                      2. Spouse Photo Settings / மனைவி புகைப்பட அமைப்புகள்
                    </h4>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      {/* Photo X coordinate */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Horizontal Position (X): <strong>{getAnnivTemplateCoords().photo_x}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={getAnnivTemplateCoords().photo_x} 
                          onChange={(e) => updateAnnivCoord('photo_x', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Photo Y coordinate */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Vertical Position (Y): <strong>{getAnnivTemplateCoords().photo_y}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={getAnnivTemplateCoords().photo_y} 
                          onChange={(e) => updateAnnivCoord('photo_y', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Photo Width */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Photo Width: <strong>{getAnnivTemplateCoords().photo_w}px</strong>
                        </label>
                        <input 
                          type="range" 
                          min="50" 
                          max="300" 
                          value={getAnnivTemplateCoords().photo_w} 
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            updateAnnivCoord('photo_w', val);
                            updateAnnivCoord('photo_h', val);
                          }}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Photo Border Color */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Border Color
                        </label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <input 
                            type="color" 
                            value={getAnnivTemplateCoords().photo_border_color} 
                            onChange={(e) => updateAnnivCoord('photo_border_color', e.target.value)}
                            style={{ width: '40px', height: '30px', border: '1px solid #ccc', borderRadius: '4px', padding: 0, cursor: 'pointer' }}
                          />
                          <span style={{ fontSize: '0.8rem', color: '#be123c', fontFamily: 'monospace' }}>{getAnnivTemplateCoords().photo_border_color}</span>
                        </div>
                      </div>
                      {/* Photo Border Width */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Border Width: <strong>{getAnnivTemplateCoords().photo_border_width}px</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="10" 
                          value={getAnnivTemplateCoords().photo_border_width} 
                          onChange={(e) => updateAnnivCoord('photo_border_width', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Photo Roundness */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Roundness: <strong>{getAnnivTemplateCoords().photo_radius}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="50" 
                          value={getAnnivTemplateCoords().photo_radius} 
                          onChange={(e) => updateAnnivCoord('photo_radius', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Text Style Controls */}
                  <div style={{ border: '1px solid #fbcfe8', borderRadius: '8px', padding: '16px', backgroundColor: '#fff5f7' }}>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.88rem', fontWeight: 600, color: '#be123c' }}>
                      3. Wishes Text Styling / வாழ்த்து உரை வடிவமைப்பு
                    </h4>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      {/* Text X position */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Horizontal Position (X): <strong>{getAnnivTemplateCoords().text_x}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={getAnnivTemplateCoords().text_x} 
                          onChange={(e) => updateAnnivCoord('text_x', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Text Y position */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Vertical Position (Y): <strong>{getAnnivTemplateCoords().text_y}%</strong>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={getAnnivTemplateCoords().text_y} 
                          onChange={(e) => updateAnnivCoord('text_y', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Font Size */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Font Size: <strong>{getAnnivTemplateCoords().text_size}px</strong>
                        </label>
                        <input 
                          type="range" 
                          min="10" 
                          max="40" 
                          value={getAnnivTemplateCoords().text_size} 
                          onChange={(e) => updateAnnivCoord('text_size', parseInt(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      {/* Text Color */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Text Color
                        </label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <input 
                            type="color" 
                            value={getAnnivTemplateCoords().text_color} 
                            onChange={(e) => updateAnnivCoord('text_color', e.target.value)}
                            style={{ width: '40px', height: '30px', border: '1px solid #ccc', borderRadius: '4px', padding: 0, cursor: 'pointer' }}
                          />
                          <span style={{ fontSize: '0.8rem', color: '#be123c', fontFamily: 'monospace' }}>{getAnnivTemplateCoords().text_color}</span>
                        </div>
                      </div>
                      {/* Alignment */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Alignment
                        </label>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          {['left', 'center', 'right'].map((align) => (
                            <button
                              type="button"
                              key={align}
                              onClick={() => updateAnnivCoord('text_align', align)}
                              style={{
                                flex: 1,
                                padding: '6px',
                                fontSize: '0.75rem',
                                borderRadius: '4px',
                                border: '1px solid #fbcfe8',
                                backgroundColor: getAnnivTemplateCoords().text_align === align ? '#be123c' : '#fff',
                                color: getAnnivTemplateCoords().text_align === align ? '#fff' : '#0f172a',
                                cursor: 'pointer',
                                fontWeight: 600,
                                textTransform: 'capitalize'
                              }}
                            >
                              {align}
                            </button>
                          ))}
                        </div>
                      </div>
                      {/* Formatting */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#be123c', marginBottom: '4px' }}>
                          Format
                        </label>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          <button
                            type="button"
                            onClick={() => updateAnnivCoord('text_bold', !getAnnivTemplateCoords().text_bold)}
                            style={{
                              flex: 1,
                              padding: '6px',
                              fontSize: '0.75rem',
                              borderRadius: '4px',
                              border: '1px solid #fbcfe8',
                              backgroundColor: getAnnivTemplateCoords().text_bold ? '#be123c' : '#fff',
                              color: getAnnivTemplateCoords().text_bold ? '#fff' : '#0f172a',
                              cursor: 'pointer',
                              fontWeight: 'bold'
                            }}
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() => updateAnnivCoord('text_italic', !getAnnivTemplateCoords().text_italic)}
                            style={{
                              flex: 1,
                              padding: '6px',
                              fontSize: '0.75rem',
                              borderRadius: '4px',
                              border: '1px solid #fbcfe8',
                              backgroundColor: getAnnivTemplateCoords().text_italic ? '#be123c' : '#fff',
                              color: getAnnivTemplateCoords().text_italic ? '#fff' : '#0f172a',
                              cursor: 'pointer',
                              fontStyle: 'italic'
                            }}
                          >
                            I
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Right Column: Live Card Preview */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', gap: '15px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.88rem', fontWeight: 600, color: '#be123c', alignSelf: 'flex-start' }}>
                    Live Card Preview / திருமண நாள் நேரடி அட்டை முன்னோட்டம்
                  </h4>
                  
                  <div 
                    style={{ 
                      width: '360px', 
                      height: '640px', 
                      position: 'relative', 
                      overflow: 'hidden', 
                      borderRadius: '12px', 
                      border: '1px solid #fbcfe8',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
                      backgroundImage: getAnnivPreviewBg(),
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundColor: '#fff'
                    }}
                  >
                    {/* Sample Spouse Photo */}
                    <div 
                      style={{
                        position: 'absolute',
                        left: `${getAnnivTemplateCoords().photo_x}%`,
                        top: `${getAnnivTemplateCoords().photo_y}%`,
                        width: `${getAnnivTemplateCoords().photo_w}px`,
                        height: `${getAnnivTemplateCoords().photo_h}px`,
                        borderRadius: `${getAnnivTemplateCoords().photo_radius}%`,
                        border: `${getAnnivTemplateCoords().photo_border_width}px solid ${getAnnivTemplateCoords().photo_border_color}`,
                        transform: 'translate(-50%, -50%)',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        backgroundColor: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <img 
                        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" 
                        alt="Sample Couple" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>

                    {/* Greeting Text */}
                    <div 
                      style={{
                        position: 'absolute',
                        left: `${getAnnivTemplateCoords().text_x}%`,
                        top: `${getAnnivTemplateCoords().text_y}%`,
                        width: '90%',
                        transform: 'translate(-50%, -50%)',
                        textAlign: getAnnivTemplateCoords().text_align,
                        fontSize: `${getAnnivTemplateCoords().text_size}px`,
                        color: getAnnivTemplateCoords().text_color,
                        fontWeight: getAnnivTemplateCoords().text_bold ? 'bold' : 'normal',
                        fontStyle: getAnnivTemplateCoords().text_italic ? 'italic' : 'normal',
                        lineHeight: '1.4',
                        wordWrap: 'break-word',
                        padding: '5px',
                        textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)'
                      }}
                    >
                      அன்பார்ந்த<br />
                      <span style={{ color: '#be123c' }}>{t ? t('NAME') || 'உறுப்பினர்' : 'உறுப்பினர்'} & {t ? t('SPOUSE_NAME') || 'துணைவியார்' : 'துணைவியார்'}</span><br />
                      இருவருக்கும்
                    </div>
                  </div>
                  
                  <span style={{ fontSize: '0.74rem', color: '#64748b', textAlign: 'center', maxWidth: '350px' }}>
                    Note: The <code>{"{NAME}"}</code> and <code>{"{SPOUSE_NAME}"}</code> placeholders will be replaced dynamically when generating the card.
                  </span>
                  
                  <button
                    type="button"
                    onClick={handleSave}
                    className="btn btn-success"
                    style={{
                      marginTop: '15px',
                      backgroundColor: '#16a34a',
                      color: '#fff',
                      padding: '8px 20px',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 'bold',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Save size={15} /> Save Layout Settings / லேஅவுட் சேமிக்கவும்
                  </button>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Info size={18} style={{ color: '#0284c7', flexShrink: 0 }} />
              <div style={{ fontSize: '0.8rem', color: '#0369a1' }}>
                <strong style={{ fontSize: '0.85rem', color: '#0e7490' }}>குறிப்பு / Note :</strong>
                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                  <li>குறிப்பிட்ட நாட்களுக்கு முன் நினைவூட்டல்கள் அனுப்பப்படும்.</li>
                  <li>தானியங்கி வாழ்த்துகள் நள்ளிரவிற்கு பிறகு சரியாக இயக்கப்பட வேண்டும்.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- TAB: REMINDER SETTINGS ----------------- */}
        {activeTab === 'reminders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
              
              {/* Membership Renewal Reminder */}
              <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '10px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Membership Renewal Reminder</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem' }}>Enable Renewal Reminder</span>
                  <FormToggle checked={settings.reminders.renewal_enable} onChange={(val) => setSettings({...settings, reminders: {...settings.reminders, renewal_enable: val}})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Reminder Before Expiry</span>
                  <input type="number" className="form-control" style={{ padding: '2px 5px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reminders.renewal_before_1} onChange={(e) => setSettings({...settings, reminders: {...settings.reminders, renewal_before_1: parseInt(e.target.value) || 0}})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Second Reminder</span>
                  <input type="number" className="form-control" style={{ padding: '2px 5px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reminders.renewal_before_2} onChange={(e) => setSettings({...settings, reminders: {...settings.reminders, renewal_before_2: parseInt(e.target.value) || 0}})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Final Reminder</span>
                  <input type="number" className="form-control" style={{ padding: '2px 5px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reminders.renewal_before_3} onChange={(e) => setSettings({...settings, reminders: {...settings.reminders, renewal_before_3: parseInt(e.target.value) || 0}})} />
                </div>
              </div>

              {/* Fee Due Reminder */}
              <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '10px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Fee Due Reminder</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem' }}>Enable Fee Reminder</span>
                  <FormToggle checked={settings.reminders.fee_enable} onChange={(val) => setSettings({...settings, reminders: {...settings.reminders, fee_enable: val}})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Reminder After Due Date</span>
                  <input type="number" className="form-control" style={{ padding: '2px 5px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reminders.fee_after} onChange={(e) => setSettings({...settings, reminders: {...settings.reminders, fee_after: parseInt(e.target.value) || 0}})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Repeat Reminder Every</span>
                  <input type="number" className="form-control" style={{ padding: '2px 5px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reminders.fee_repeat} onChange={(e) => setSettings({...settings, reminders: {...settings.reminders, fee_repeat: parseInt(e.target.value) || 0}})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Max Reminder Count</span>
                  <input type="number" className="form-control" style={{ padding: '2px 5px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reminders.fee_max_count} onChange={(e) => setSettings({...settings, reminders: {...settings.reminders, fee_max_count: parseInt(e.target.value) || 0}})} />
                </div>
              </div>

              {/* Birthday Reminder */}
              <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '10px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Birthday Reminder</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem' }}>Enable Birthday Reminder</span>
                  <FormToggle checked={settings.reminders.bday_enable} onChange={(val) => setSettings({...settings, reminders: {...settings.reminders, bday_enable: val}})} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Show in Dashboard</span>
                  <FormToggle checked={settings.reminders.bday_show_dash} onChange={(val) => setSettings({...settings, reminders: {...settings.reminders, bday_show_dash: val}})} />
                </div>
              </div>

              {/* Marriage Anniversary Reminder */}
              <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '10px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Marriage Anniversary Reminder</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem' }}>Enable Anniversary Reminder</span>
                  <FormToggle checked={settings.reminders.anniv_enable} onChange={(val) => setSettings({...settings, reminders: {...settings.reminders, anniv_enable: val}})} />
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ----------------- TAB: PRINT & ID CARD SETTINGS ----------------- */}
        {activeTab === 'print' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            
            {/* Top row: letterhead, signature, receipt, general print */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
              
              {/* Letterhead Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '10px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Letterhead Settings</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '45px', height: '45px', borderRadius: '50%', border: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>⚖️</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <button className="btn" style={{ fontSize: '0.62rem', padding: '2px 8px', border: '1px solid #ccc', backgroundColor: '#fff', borderRadius: '4px' }}>Change</button>
                    <button className="btn" style={{ fontSize: '0.62rem', padding: '2px 8px', border: '1px solid #d32f2f', color: '#d32f2f', backgroundColor: '#fff', borderRadius: '4px' }}>Remove</button>
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Letterhead Title (Top)</label>
                  <input type="text" className="form-control" style={{ padding: '4px 6px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.print.letterhead_title_top} onChange={(e) => setSettings({...settings, print: {...settings.print, letterhead_title_top: e.target.value}})} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Letterhead Title (Bottom)</label>
                  <input type="text" className="form-control" style={{ padding: '4px 6px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.print.letterhead_title_bottom} onChange={(e) => setSettings({...settings, print: {...settings.print, letterhead_title_bottom: e.target.value}})} />
                </div>
              </div>

              {/* Signature Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Signature Settings</span>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>President Signature</label>
                  <div style={{ height: '32px', border: '1px dashed #ccc', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#888', fontStyle: 'italic', backgroundColor: '#fafafa', marginBottom: '4px' }}>
                    {settings.print.president_name} (Signature Attached)
                  </div>
                  <input type="text" className="form-control" style={{ padding: '4px 6px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.print.president_name} onChange={(e) => setSettings({...settings, print: {...settings.print, president_name: e.target.value}})} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Secretary Signature</label>
                  <div style={{ height: '32px', border: '1px dashed #ccc', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#888', fontStyle: 'italic', backgroundColor: '#fafafa', marginBottom: '4px' }}>
                    {settings.print.secretary_name} (Signature Attached)
                  </div>
                  <input type="text" className="form-control" style={{ padding: '4px 6px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.print.secretary_name} onChange={(e) => setSettings({...settings, print: {...settings.print, secretary_name: e.target.value}})} />
                </div>
              </div>

              {/* Receipt Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Receipt Settings</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Receipt Format</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.receipt_format} onChange={(e) => setSettings({...settings, print: {...settings.print, receipt_format: e.target.value}})}>
                    <option value="Receipt Format - 1">Receipt Format - 1</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Receipt Header</label>
                  <textarea className="form-control" style={{ fontSize: '0.74rem', height: '38px', padding: '2px 4px' }} value={settings.print.receipt_header} onChange={(e) => setSettings({...settings, print: {...settings.print, receipt_header: e.target.value}})} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Receipt Footer</label>
                  <textarea className="form-control" style={{ fontSize: '0.74rem', height: '38px', padding: '2px 4px' }} value={settings.print.receipt_footer} onChange={(e) => setSettings({...settings, print: {...settings.print, receipt_footer: e.target.value}})} />
                </div>
              </div>

              {/* General Print Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>General Print Settings</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr', gap: '8px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>Page Size</label>
                    <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.page_size} onChange={(e) => setSettings({...settings, print: {...settings.print, page_size: e.target.value}})}>
                      <option value="A4">A4</option>
                      <option value="Letter">Letter</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>Orientation</label>
                    <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.orientation} onChange={(e) => setSettings({...settings, print: {...settings.print, orientation: e.target.value}})}>
                      <option value="Portrait">Portrait</option>
                      <option value="Landscape">Landscape</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '5px' }}>
                  <span style={{ fontSize: '0.72rem' }}>Print Date</span>
                  <FormToggle checked={settings.print.print_date} onChange={(val) => setSettings({...settings, print: {...settings.print, print_date: val}})} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Print Time</span>
                  <FormToggle checked={settings.print.print_time} onChange={(val) => setSettings({...settings, print: {...settings.print, print_time: val}})} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Show Page Number</span>
                  <FormToggle checked={settings.print.show_page_number} onChange={(val) => setSettings({...settings, print: {...settings.print, show_page_number: val}})} />
                </div>
              </div>

            </div>

            {/* Middle Row: ID Card Design, Previews */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', alignItems: 'stretch' }}>
              
              {/* ID Card Design Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>ID Card Design Settings</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Template</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.id_template} onChange={(e) => setSettings({...settings, print: {...settings.print, id_template: e.target.value}})}>
                    <option value="ID Card Template - 1">ID Card Template - 1</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Card Size</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.id_size} onChange={(e) => setSettings({...settings, print: {...settings.print, id_size: e.target.value}})}>
                    <option value="PVC ( CR80 )">PVC ( CR80 )</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Orientation</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.id_orientation} onChange={(e) => setSettings({...settings, print: {...settings.print, id_orientation: e.target.value}})}>
                    <option value="Horizontal">Horizontal</option>
                    <option value="Vertical">Vertical</option>
                  </select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '5px' }}>
                  <span style={{ fontSize: '0.72rem' }}>Show Barcode</span>
                  <FormToggle checked={settings.print.id_show_barcode} onChange={(val) => setSettings({...settings, print: {...settings.print, id_show_barcode: val}})} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Show QR Code</span>
                  <FormToggle checked={settings.print.id_show_qrcode} onChange={(val) => setSettings({...settings, print: {...settings.print, id_show_qrcode: val}})} />
                </div>
              </div>

              {/* ID Card Preview */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px', width: '100%' }}>ID Card Preview</span>
                <div style={{ 
                  width: '100%', 
                  height: '135px', 
                  border: settings.print.id_border ? `1px solid ${settings.print.id_primary}` : 'none', 
                  borderRadius: '6px', 
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: '#fff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                  <div style={{ backgroundColor: settings.print.id_primary, color: 'white', padding: '3px 5px', fontSize: '0.52rem', textAlign: 'center', fontWeight: 'bold', lineHeight: 1.1 }}>
                    மெயின் பஜார் வியாபாரிகள் சங்கம், விருதுநகர்
                    <div style={{ fontSize: '0.42rem', fontWeight: 'normal', opacity: 0.9 }}>MAIN BAZAAR VYABARIGAL SANGAM</div>
                  </div>
                  <div style={{ display: 'flex', padding: '5px', gap: '8px', flexGrow: 1 }}>
                    <div style={{ width: '45px', height: '55px', border: '1px solid #ccc', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', backgroundColor: '#f9f9f9', flexShrink: 0 }}>👤</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '0.55rem', textAlign: 'left', lineHeight: 1.2 }}>
                      <div><strong style={{ color: '#555' }}>பெயர்:</strong> R. ராஜேஸ்குமார்</div>
                      <div><strong style={{ color: '#555' }}>உறுப்பினர் எண்:</strong> MBV-1001</div>
                      <div><strong style={{ color: '#555' }}>வகை:</strong> General Member</div>
                      <div><strong style={{ color: '#555' }}>கைபேசி:</strong> 9787654321</div>
                    </div>
                  </div>
                  {settings.print.id_show_barcode && (
                    <div style={{ borderTop: '1px dashed #ddd', padding: '3px', textAlign: 'center', fontSize: '0.45rem', letterSpacing: '2px', fontFamily: 'monospace', color: '#333', backgroundColor: '#fafafa', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '80%', height: '10px', backgroundColor: '#000', margin: '0 auto 1px' }}></div>
                      *MBV1001*
                    </div>
                  )}
                </div>
              </div>

              {/* Executive ID Card Design Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Executive Card Settings</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Template</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.exec_id_template} onChange={(e) => setSettings({...settings, print: {...settings.print, exec_id_template: e.target.value}})}>
                    <option value="Executive Template - 1">Executive Template - 1</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Card Size</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.exec_id_size} onChange={(e) => setSettings({...settings, print: {...settings.print, exec_id_size: e.target.value}})}>
                    <option value="PVC ( CR80 )">PVC ( CR80 )</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Orientation</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.exec_id_orientation} onChange={(e) => setSettings({...settings, print: {...settings.print, exec_id_orientation: e.target.value}})}>
                    <option value="Vertical">Vertical</option>
                    <option value="Horizontal">Horizontal</option>
                  </select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '5px' }}>
                  <span style={{ fontSize: '0.72rem' }}>Show Barcode</span>
                  <FormToggle checked={settings.print.exec_id_show_barcode} onChange={(val) => setSettings({...settings, print: {...settings.print, exec_id_show_barcode: val}})} />
                </div>
              </div>

              {/* Executive ID Card Preview */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px', width: '100%' }}>Executive Card Preview</span>
                <div style={{ 
                  width: '95px', 
                  height: '135px', 
                  border: settings.print.exec_id_border ? `1px solid ${settings.print.exec_id_primary}` : 'none', 
                  borderRadius: '6px', 
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: '#fff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                  <div style={{ backgroundColor: settings.print.exec_id_primary, color: 'white', padding: '3px', fontSize: '0.44rem', textAlign: 'center', fontWeight: 'bold', lineHeight: 1.1 }}>
                    மெயின் பஜார்
                    <div style={{ fontSize: '0.38rem', fontWeight: 'normal', opacity: 0.9 }}>வியாபாரிகள் சங்கம்</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4px', flexGrow: 1, gap: '2px' }}>
                    <div style={{ width: '30px', height: '35px', border: '1px solid #ccc', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', backgroundColor: '#f9f9f9', flexShrink: 0 }}>👤</div>
                    <div style={{ fontSize: '0.52rem', fontWeight: 'bold', color: '#111' }}>K. முருகேசன்</div>
                    <div style={{ fontSize: '0.46rem', color: settings.print.exec_id_secondary, fontWeight: 'bold', backgroundColor: '#f0fdf4', padding: '1px 4px', borderRadius: '3px' }}>President</div>
                    <div style={{ fontSize: '0.44rem', color: '#555' }}>EMP: MBV-EX-001</div>
                  </div>
                  {settings.print.exec_id_show_barcode && (
                    <div style={{ borderTop: '1px dashed #ddd', padding: '2px', textAlign: 'center', fontSize: '0.4rem', fontFamily: 'monospace', color: '#333', backgroundColor: '#fafafa' }}>
                      |||||||||||||||
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Bottom Row: Watermark, Print Options, Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
              
              {/* Watermark Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Watermark Settings</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Enable Watermark</span>
                  <FormToggle checked={settings.print.enable_watermark} onChange={(val) => setSettings({...settings, print: {...settings.print, enable_watermark: val}})} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Watermark Text</label>
                  <input type="text" className="form-control" style={{ padding: '4px 6px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.print.watermark_text} onChange={(e) => setSettings({...settings, print: {...settings.print, watermark_text: e.target.value}})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Opacity</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.watermark_opacity} onChange={(e) => setSettings({...settings, print: {...settings.print, watermark_opacity: e.target.value}})}>
                    <option value="Light">Light</option>
                    <option value="Medium">Medium</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Position</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.75rem', height: '26px', marginBottom: 0 }} value={settings.print.watermark_position} onChange={(e) => setSettings({...settings, print: {...settings.print, watermark_position: e.target.value}})}>
                    <option value="Center">Center</option>
                  </select>
                </div>
              </div>

              {/* Watermark Preview */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px', width: '100%' }}>Watermark Preview</span>
                <div style={{ 
                  width: '100%', 
                  height: '115px', 
                  border: '1px dashed #ccc', 
                  borderRadius: '6px', 
                  backgroundColor: '#fcfcfc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {settings.print.enable_watermark && (
                    <div style={{ 
                      fontSize: '1.5rem', 
                      fontWeight: 'bold', 
                      color: '#000', 
                      opacity: settings.print.watermark_opacity === 'Light' ? 0.08 : 0.18, 
                      transform: 'rotate(-25deg)',
                      whiteSpace: 'nowrap',
                      pointerEvents: 'none',
                      userSelect: 'none'
                    }}>
                      {settings.print.watermark_text}
                    </div>
                  )}
                  <span style={{ position: 'absolute', bottom: '5px', right: '5px', fontSize: '0.55rem', color: '#888' }}>rotated preview</span>
                </div>
              </div>

              {/* Other Print Options */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Other Print Options</span>
                {[
                  { label: 'Print Member Photo', value: settings.print.print_member_photo, setter: (val) => setSettings({...settings, print: {...settings.print, print_member_photo: val}}) },
                  { label: 'Print Membership Type', value: settings.print.print_membership_type, setter: (val) => setSettings({...settings, print: {...settings.print, print_membership_type: val}}) },
                  { label: 'Print Address Details', value: settings.print.print_address, setter: (val) => setSettings({...settings, print: {...settings.print, print_address: val}}) },
                  { label: 'Print Contact Details', value: settings.print.print_contact, setter: (val) => setSettings({...settings, print: {...settings.print, print_contact: val}}) },
                  { label: 'Print Validity details', value: settings.print.print_validity, setter: (val) => setSettings({...settings, print: {...settings.print, print_validity: val}}) }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '3px 0' }}>
                    <span style={{ fontSize: '0.74rem', fontWeight: '500', color: '#475569' }}>{item.label}</span>
                    <FormToggle checked={item.value} onChange={item.setter} />
                  </div>
                ))}
              </div>

            </div>



          </div>
        )}

        {/* ----------------- TAB: USER & ROLE PERMISSIONS ----------------- */}
        {activeTab === 'permissions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            
            {/* Top row controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.05rem' }}>System User Directory / பயனர் பட்டியல்</h4>
              <button 
                className="btn" 
                onClick={() => {
                  setEditingUser(null);
                  setUserForm({
                    username: '',
                    password: '',
                    role: 'user',
                    permissions: ensureModulePermissions(null)
                  });
                  setShowUserModal(true);
                }} 
                style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                <Plus size={14} /> Add New User
              </button>
            </div>

            {/* Users list table */}
            <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', borderRadius: '12px' }}>
              <div className="custom-table-container" style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                <table className="custom-table" style={{ fontSize: '0.78rem', width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0d2c6c', color: 'white' }}>
                      <th style={{ padding: '10px' }}>S.No</th>
                      <th style={{ padding: '10px', textAlign: 'left' }}>User Name</th>
                      <th style={{ padding: '10px' }}>Role</th>
                      <th style={{ padding: '10px' }}>Created Date</th>
                      <th style={{ padding: '10px', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, idx) => (
                      <tr key={user.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '10px', textAlign: 'center' }}>{idx + 1}</td>
                        <td style={{ padding: '10px', fontWeight: 'bold', color: '#0d2c6c' }}>{user.username.toUpperCase()}</td>
                        <td style={{ padding: '10px', textAlign: 'center' }}>
                          <span style={{ 
                            backgroundColor: user.role === 'super_admin' ? '#fef2f2' : user.role === 'admin' ? '#eff6ff' : '#f1f5f9',
                            border: user.role === 'super_admin' ? '1px solid #fca5a5' : user.role === 'admin' ? '1px solid #93c5fd' : '1px solid #cbd5e1',
                            color: user.role === 'super_admin' ? '#b91c1c' : user.role === 'admin' ? '#1d4ed8' : '#475569',
                            padding: '2px 8px', borderRadius: '4px', fontSize: '0.68rem', fontWeight: 'bold' 
                          }}>
                            {user.role.toUpperCase().replace('_', ' ')}
                          </span>
                        </td>
                        <td style={{ padding: '10px' }}>{new Date(user.created_at).toLocaleDateString()}</td>
                        <td style={{ padding: '10px' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            <button className="btn" onClick={() => handleEditUser(user)} style={{ padding: '4px 8px', fontSize: '0.68rem', backgroundColor: '#e2e8f0', color: '#333', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Edit</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Permissions Modal overlay */}
            {showUserModal && (
              <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="glass-panel" style={{ width: '650px', backgroundColor: 'white', padding: '24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative' }}>
                  <button onClick={() => setShowUserModal(false)} style={{ position: 'absolute', top: '15px', right: '15px', border: 'none', background: 'none', cursor: 'pointer', color: '#666' }}>
                    <X size={20} />
                  </button>

                  <h3 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.2rem', borderBottom: '1px solid #eee', paddingBottom: '8px' }}>
                    {editingUser ? `Edit User: ${editingUser.username.toUpperCase()}` : 'Create New User Account'}
                  </h3>

                  <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.74rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Username *</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          disabled={!!editingUser} 
                          value={userForm.username} 
                          onChange={(e) => setUserForm({...userForm, username: e.target.value})} 
                          style={{ borderRadius: '6px', fontSize: '0.8rem', height: '32px' }} 
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.74rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Password {editingUser ? '(leave blank to keep current)' : '*'}</label>
                        <input 
                          type="password" 
                          className="form-control" 
                          value={userForm.password} 
                          onChange={(e) => setUserForm({...userForm, password: e.target.value})} 
                          style={{ borderRadius: '6px', fontSize: '0.8rem', height: '32px' }} 
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label style={{ fontSize: '0.74rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>Role level</label>
                        <select 
                          className="form-control" 
                          value={userForm.role} 
                          onChange={(e) => setUserForm({...userForm, role: e.target.value})} 
                          style={{ borderRadius: '6px', fontSize: '0.8rem', height: '32px' }}
                        >
                          <option value="user">User / Data Entry</option>
                          <option value="admin">Administrator</option>
                          <option value="super_admin">Super Administrator</option>
                        </select>
                      </div>
                    </div>

                    {/* Permissions checklist matrix */}
                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', marginTop: '5px' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 'bold', display: 'block', color: '#0d2c6c', borderBottom: '1px solid #f1f5f9', paddingBottom: '4px', marginBottom: '8px' }}>Module Access Matrix</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                        {Object.keys(userForm.permissions).map(module => (
                          <div key={module} style={{ display: 'grid', gridTemplateColumns: '1.5fr repeat(4, 1fr)', alignItems: 'center', borderBottom: '1px solid #f8fafc', padding: '3px 0' }}>
                            <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', textTransform: 'capitalize' }}>{module}</span>
                            {['view', 'add', 'edit', 'delete'].map(action => (
                              <label key={action} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', cursor: 'pointer', margin: 0 }}>
                                <input 
                                  type="checkbox" 
                                  checked={userForm.permissions[module][action]} 
                                  onChange={(e) => {
                                    const updatedPerms = { ...userForm.permissions };
                                    updatedPerms[module][action] = e.target.checked;
                                    setUserForm({ ...userForm, permissions: updatedPerms });
                                  }} 
                                />
                                <span style={{ textTransform: 'capitalize' }}>{action}</span>
                              </label>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setShowUserModal(false)} style={{ borderRadius: '6px', padding: '6px 16px', fontSize: '0.78rem', cursor: 'pointer' }}>Cancel</button>
                      <button type="submit" className="btn" style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '6px', padding: '6px 16px', fontSize: '0.78rem', fontWeight: 'bold', cursor: 'pointer' }}>Save User</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ----------------- TAB: REPORT SETTINGS ----------------- */}
        {activeTab === 'reports' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '20px', textAlign: 'left' }}>
            
            {/* Left Options panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Top row box */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '15px' }}>
                
                {/* General & Print Settings */}
                <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '10px', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>General Report Settings</span>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem' }}>Report Header Logo</span>
                    <FormToggle checked={settings.reports_settings.header_logo} onChange={(val) => setSettings({...settings, reports_settings: {...settings.reports_settings, header_logo: val}})} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>Report Footer Text</label>
                    <input type="text" className="form-control" style={{ padding: '4px 6px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.footer_text} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, footer_text: e.target.value}})} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>Report Watermark</label>
                    <input type="text" className="form-control" style={{ padding: '4px 6px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.watermark} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, watermark: e.target.value}})} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem' }}>Report Language</span>
                    <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '26px', marginBottom: 0 }} value={settings.reports_settings.language} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, language: e.target.value}})}>
                      <option value="தமிழ் (Tamil)">தமிழ் (Tamil)</option>
                      <option value="English">English</option>
                    </select>
                  </div>
                </div>

                {/* Print and Paper Setup */}
                <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '6px', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Print Settings</span>
                  {[
                    { label: 'Print Header', value: settings.reports_settings.print_header, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, print_header: val}}) },
                    { label: 'Print Footer', value: settings.reports_settings.print_footer, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, print_footer: val}}) },
                    { label: 'Print Date & Time', value: settings.reports_settings.print_datetime, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, print_datetime: val}}) },
                    { label: 'Print User Name', value: settings.reports_settings.print_username, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, print_username: val}}) },
                    { label: 'Print Page Number', value: settings.reports_settings.print_page_number, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, print_page_number: val}}) }
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 0' }}>
                      <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                      <FormToggle checked={item.value} onChange={item.setter} />
                    </div>
                  ))}
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center', marginTop: '3px' }}>
                    <span style={{ fontSize: '0.72rem' }}>Orientation</span>
                    <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.orientation} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, orientation: e.target.value}})}>
                      <option value="Portrait">Portrait</option>
                      <option value="Landscape">Landscape</option>
                    </select>
                  </div>
                </div>

              </div>

              {/* Middle row details: PDF export & Excel export */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                
                {/* PDF settings */}
                <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>PDF Export Settings</span>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem' }}>Enable PDF Export</span>
                    <FormToggle checked={settings.reports_settings.pdf_enabled} onChange={(val) => setSettings({...settings, reports_settings: {...settings.reports_settings, pdf_enabled: val}})} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem' }}>PDF Header Logo</span>
                    <FormToggle checked={settings.reports_settings.pdf_logo} onChange={(val) => setSettings({...settings, reports_settings: {...settings.reports_settings, pdf_logo: val}})} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>PDF Footer Text</label>
                    <input type="text" className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.pdf_footer} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, pdf_footer: e.target.value}})} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>PDF Watermark</label>
                    <input type="text" className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.pdf_watermark} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, pdf_watermark: e.target.value}})} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem' }}>Password Protection</span>
                    <FormToggle checked={settings.reports_settings.pdf_password} onChange={(val) => setSettings({...settings, reports_settings: {...settings.reports_settings, pdf_password: val}})} />
                  </div>
                </div>

                {/* Excel Settings */}
                <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Excel Export Settings</span>
                  {[
                    { label: 'Export with Header', value: settings.reports_settings.excel_header, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, excel_header: val}}) },
                    { label: 'Export with Logo', value: settings.reports_settings.excel_logo, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, excel_logo: val}}) },
                    { label: 'Export with Filters', value: settings.reports_settings.excel_filters, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, excel_filters: val}}) },
                    { label: 'Auto Column Width', value: settings.reports_settings.excel_autowidth, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, excel_autowidth: val}}) }
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 0' }}>
                      <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                      <FormToggle checked={item.value} onChange={item.setter} />
                    </div>
                  ))}
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>Excel Sheet Name</label>
                    <input type="text" className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.excel_sheet} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, excel_sheet: e.target.value}})} />
                  </div>
                </div>

              </div>

              {/* Bottom design setup options */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '15px' }}>
                
                {/* Colors Setup */}
                <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Report Design</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem' }}>Primary Color</span>
                    <select className="form-control" style={{ padding: '2px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.primary_color} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, primary_color: e.target.value}})}>
                      <option value="#0052cc">Blue</option>
                      <option value="#dc2626">Red</option>
                    </select>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem' }}>Secondary Color</span>
                    <select className="form-control" style={{ padding: '2px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.secondary_color} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, secondary_color: e.target.value}})}>
                      <option value="#16a34a">Green</option>
                      <option value="#eab308">Yellow</option>
                    </select>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem' }}>Report Font</span>
                    <select className="form-control" style={{ padding: '2px', fontSize: '0.75rem', height: '24px', marginBottom: 0 }} value={settings.reports_settings.font} onChange={(e) => setSettings({...settings, reports_settings: {...settings.reports_settings, font: e.target.value}})}>
                      <option value="Nirmala UI">Nirmala UI</option>
                    </select>
                  </div>
                </div>

                {/* Security Settings */}
                <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Security Settings</span>
                  {[
                    { label: 'Hide Mobile Number', value: settings.reports_settings.hide_mobile, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, hide_mobile: val}}) },
                    { label: 'Hide Aadhaar Number', value: settings.reports_settings.hide_aadhaar, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, hide_aadhaar: val}}) },
                    { label: 'Hide Address details', value: settings.reports_settings.hide_address, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, hide_address: val}}) }
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 0' }}>
                      <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                      <FormToggle checked={item.value} onChange={item.setter} />
                    </div>
                  ))}
                </div>

                {/* Dashboard Report Widgets */}
                <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Dashboard Widgets</span>
                  {[
                    { label: 'New Members', value: settings.reports_settings.dash_new_members, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, dash_new_members: val}}) },
                    { label: 'Birthday Members', value: settings.reports_settings.dash_birthday, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, dash_birthday: val}}) },
                    { label: 'Anniversary Members', value: settings.reports_settings.dash_anniv, setter: (val) => setSettings({...settings, reports_settings: {...settings.reports_settings, dash_anniv: val}}) }
                  ].map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 0' }}>
                      <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                      <FormToggle checked={item.value} onChange={item.setter} />
                    </div>
                  ))}
                </div>

              </div>

            </div>

            {/* Right Column: Live Report Preview */}
            <div className="glass-panel" style={{ padding: '16px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px', overflow: 'hidden' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Report Preview</span>
              
              <div style={{ 
                border: '1px solid #ccc', 
                borderRadius: '6px', 
                padding: '12px', 
                backgroundColor: 'white', 
                display: 'flex', 
                flexDirection: 'column', 
                height: '100%',
                maxHeight: '400px',
                overflowY: 'auto',
                position: 'relative'
              }}>
                {/* Watermark in background */}
                {settings.reports_settings.pdf_watermark && (
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%) rotate(-35deg)',
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    color: 'rgba(0,0,0,0.04)',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    userSelect: 'none',
                    zIndex: 0
                  }}>
                    {settings.reports_settings.pdf_watermark}
                  </div>
                )}

                <div style={{ zIndex: 1 }}>
                  {settings.reports_settings.header_logo && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContext: 'center', borderBottom: `2px solid ${settings.reports_settings.primary_color}`, paddingBottom: '6px', marginBottom: '8px', gap: '8px' }}>
                      <span style={{ fontSize: '1.8rem' }}>⚖️</span>
                      <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: 1.1 }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: settings.reports_settings.primary_color }}>மெயின் பஜார் வியாபாரிகள் சங்கம்</span>
                        <span style={{ fontSize: '0.52rem', fontWeight: 'bold', color: '#333' }}>MAIN BAZAAR VYABARIGAL SANGAM</span>
                        <span style={{ fontSize: '0.45rem', color: '#666' }}>27, மெயின் பஜார், விருதுநகர் - 626 001.</span>
                      </div>
                    </div>
                  )}

                  <h5 style={{ fontSize: '0.74rem', color: '#0d2c6c', margin: '4px 0 8px', fontWeight: 'bold', textAlign: 'center' }}>Member List Report</h5>
                  
                  <table style={{ width: '100%', fontSize: '0.55rem', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: settings.reports_settings.primary_color, color: 'white' }}>
                        <th style={{ padding: '4px', border: '1px solid #ddd' }}>S.No</th>
                        <th style={{ padding: '4px', border: '1px solid #ddd' }}>Member ID</th>
                        <th style={{ padding: '4px', border: '1px solid #ddd', textAlign: 'left' }}>Member Name</th>
                        <th style={{ padding: '4px', border: '1px solid #ddd' }}>Mobile</th>
                        <th style={{ padding: '4px', border: '1px solid #ddd' }}>Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { id: 'MBV-1001', name: 'R. ராஜேஸ்குமார்', phone: '9876543210', type: 'General' },
                        { id: 'MBV-1002', name: 'K. முருகேசன்', phone: '9865321478', type: 'Life' },
                        { id: 'MBV-1003', name: 'S. சுப்புலட்சுமி', phone: '9789456123', type: 'General' },
                        { id: 'MBV-1004', name: 'M. கணேஷ்', phone: '9443311220', type: 'General' }
                      ].map((item, idx) => (
                        <tr key={idx} style={{ 
                          backgroundColor: idx % 2 === 1 ? settings.reports_settings.alternate_color : 'transparent',
                          borderBottom: '1px solid #eee'
                        }}>
                          <td style={{ padding: '4px', border: '1px solid #eee', textAlign: 'center' }}>{idx + 1}</td>
                          <td style={{ padding: '4px', border: '1px solid #eee', textAlign: 'center', fontWeight: 'bold' }}>{item.id}</td>
                          <td style={{ padding: '4px', border: '1px solid #eee', fontWeight: 'bold' }}>{item.name}</td>
                          <td style={{ padding: '4px', border: '1px solid #eee', textAlign: 'center' }}>
                            {settings.reports_settings.hide_mobile ? '******' : item.phone}
                          </td>
                          <td style={{ padding: '4px', border: '1px solid #eee', textAlign: 'center' }}>{item.type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', fontSize: '0.48rem', color: '#888', borderTop: '1px solid #eee', paddingTop: '4px' }}>
                    <span>{settings.reports_settings.footer_text}</span>
                    <span>Page 1 of 25</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '5px' }}>
                <button className="btn" onClick={downloadSamplePDF} style={{ backgroundColor: '#be123c', color: 'white', border: 'none', padding: '6px', fontSize: '0.74rem', borderRadius: '4px', cursor: 'pointer' }}>Download Sample PDF</button>
                <button className="btn" onClick={downloadSampleExcel} style={{ backgroundColor: '#15803d', color: 'white', border: 'none', padding: '6px', fontSize: '0.74rem', borderRadius: '4px', cursor: 'pointer' }}>Download Sample Excel</button>
              </div>
            </div>

          </div>
        )}

        {/* ----------------- TAB: OTHER PREFERENCES ----------------- */}
        {activeTab === 'preferences' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
              
              {/* Language Preferences */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Language Preferences</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Default Language</span>
                <div style={{ display: 'flex', gap: '10px', fontSize: '0.74rem' }}>
                  <label><input type="radio" checked={settings.other_preferences.default_language === 'ta'} onChange={() => setSettings({...settings, other_preferences: {...settings.other_preferences, default_language: 'ta'}})} /> தமிழ் (Tamil)</label>
                  <label><input type="radio" checked={settings.other_preferences.default_language === 'en'} onChange={() => setSettings({...settings, other_preferences: {...settings.other_preferences, default_language: 'en'}})} /> English</label>
                </div>
                <span style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Date Format</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '0.74rem' }}>
                  <label><input type="radio" checked={settings.other_preferences.date_format === 'DD/MM/YYYY'} onChange={() => setSettings({...settings, other_preferences: {...settings.other_preferences, date_format: 'DD/MM/YYYY'}})} /> DD/MM/YYYY</label>
                  <label><input type="radio" checked={settings.other_preferences.date_format === 'YYYY-MM-DD'} onChange={() => setSettings({...settings, other_preferences: {...settings.other_preferences, date_format: 'YYYY-MM-DD'}})} /> YYYY-MM-DD</label>
                </div>
                <span style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Time Format</span>
                <div style={{ display: 'flex', gap: '10px', fontSize: '0.74rem' }}>
                  <label><input type="radio" checked={settings.other_preferences.time_format === '12 Hours'} onChange={() => setSettings({...settings, other_preferences: {...settings.other_preferences, time_format: '12 Hours'}})} /> 12 Hours</label>
                  <label><input type="radio" checked={settings.other_preferences.time_format === '24 Hours'} onChange={() => setSettings({...settings, other_preferences: {...settings.other_preferences, time_format: '24 Hours'}})} /> 24 Hours</label>
                </div>
              </div>

              {/* Theme Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Theme Settings</span>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn" onClick={() => {
                    if (theme !== 'light') toggleTheme();
                  }} style={{ flex: 1, fontSize: '0.72rem', padding: '6px', borderRadius: '6px', border: theme === 'light' ? '2px solid #0052cc' : '1px solid #ccc', backgroundColor: theme === 'light' ? '#eff6ff' : '#fff', cursor: 'pointer' }}>☀️ Light Theme</button>
                  <button className="btn" onClick={() => {
                    if (theme !== 'dark') toggleTheme();
                  }} style={{ flex: 1, fontSize: '0.72rem', padding: '6px', borderRadius: '6px', border: theme === 'dark' ? '2px solid #0052cc' : '1px solid #ccc', backgroundColor: theme === 'dark' ? '#1e293b' : '#fff', color: theme === 'dark' ? 'white' : '#333', cursor: 'pointer' }}>🌙 Dark Theme</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center', marginTop: '5px' }}>
                  <span style={{ fontSize: '0.72rem' }}>Primary Color</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.other_preferences.primary_color} onChange={(e) => setSettings({...settings, other_preferences: {...settings.other_preferences, primary_color: e.target.value}})}>
                    <option value="#0052cc">Blue</option>
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Sidebar Style</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.other_preferences.sidebar_style} onChange={(e) => setSettings({...settings, other_preferences: {...settings.other_preferences, sidebar_style: e.target.value}})}>
                    <option value="expanded">Expanded</option>
                    <option value="collapsed">Collapsed</option>
                  </select>
                </div>
              </div>

              {/* Dashboard Preferences */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '6px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Dashboard Preferences</span>
                {[
                  { label: "Show Today's Birthdays", value: settings.other_preferences.show_birthdays, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_birthdays: val}}) },
                  { label: "Show Anniversary Alerts", value: settings.other_preferences.show_anniversaries, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_anniversaries: val}}) },
                  { label: "Show Fee Due Alerts", value: settings.other_preferences.show_fee_due, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_fee_due: val}}) },
                  { label: "Show Upcoming Events", value: settings.other_preferences.show_upcoming_events, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_upcoming_events: val}}) },
                  { label: "Show Executive Board", value: settings.other_preferences.show_executive_board, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_executive_board: val}}) }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1px 0' }}>
                    <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                    <FormToggle checked={item.value} onChange={item.setter} />
                  </div>
                ))}
              </div>

            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
              
              {/* Notification Preferences */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Notification Preferences</span>
                {[
                  { label: "Enable Desktop Notifications", value: settings.other_preferences.enable_desktop_notif, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, enable_desktop_notif: val}}) },
                  { label: "Enable Sound Alerts", value: settings.other_preferences.enable_sound_alerts, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, enable_sound_alerts: val}}) },
                  { label: "Show Popup Alerts", value: settings.other_preferences.show_popup_alerts, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_popup_alerts: val}}) }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '3px 0' }}>
                    <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                    <FormToggle checked={item.value} onChange={item.setter} />
                  </div>
                ))}
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr', gap: '5px', alignItems: 'center', marginTop: '5px' }}>
                  <span style={{ fontSize: '0.72rem' }}>Refresh Dashboard</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.other_preferences.auto_refresh_dash} onChange={(e) => setSettings({...settings, other_preferences: {...settings.other_preferences, auto_refresh_dash: e.target.value}})}>
                    <option value="5 Minutes">5 Minutes</option>
                  </select>
                </div>
              </div>

              {/* File Upload Preferences */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>File Upload Preferences</span>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Member Photo Max Size</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input type="number" className="form-control" style={{ padding: '2px 5px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.other_preferences.max_photo_size} onChange={(e) => setSettings({...settings, other_preferences: {...settings.other_preferences, max_photo_size: parseInt(e.target.value) || 0}})} />
                    <span style={{ fontSize: '0.64rem', fontWeight: 'bold' }}>MB</span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Document Max Size</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input type="number" className="form-control" style={{ padding: '2px 5px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.other_preferences.max_doc_size} onChange={(e) => setSettings({...settings, other_preferences: {...settings.other_preferences, max_doc_size: parseInt(e.target.value) || 0}})} />
                    <span style={{ fontSize: '0.64rem', fontWeight: 'bold' }}>MB</span>
                  </div>
                </div>
              </div>

              {/* ID Card Preferences */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>ID Card Preferences</span>
                {[
                  { label: "Auto Generate QR Code", value: settings.other_preferences.auto_qr_code, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, auto_qr_code: val}}) },
                  { label: "Show Member Photo", value: settings.other_preferences.show_member_photo, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_member_photo: val}}) },
                  { label: "Show Membership Type", value: settings.other_preferences.show_membership_type, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_membership_type: val}}) },
                  { label: "Show Expiry Date", value: settings.other_preferences.show_expiry_date, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_expiry_date: val}}) }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '3px 0' }}>
                    <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                    <FormToggle checked={item.value} onChange={item.setter} />
                  </div>
                ))}
              </div>

            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
              
              {/* Performance Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Performance Settings</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '5px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem' }}>Records Per Page</span>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.74rem', height: '24px', marginBottom: 0 }} value={settings.other_preferences.records_per_page} onChange={(e) => setSettings({...settings, other_preferences: {...settings.other_preferences, records_per_page: e.target.value}})}>
                    <option value="25">25</option>
                    <option value="50">50</option>
                  </select>
                </div>
                {[
                  { label: "Auto Save Forms", value: settings.other_preferences.auto_save_forms, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, auto_save_forms: val}}) },
                  { label: "Enable Data Caching", value: settings.other_preferences.enable_caching, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, enable_caching: val}}) },
                  { label: "Fast Search Mode", value: settings.other_preferences.fast_search, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, fast_search: val}}) }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '3px 0' }}>
                    <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                    <FormToggle checked={item.value} onChange={item.setter} />
                  </div>
                ))}
              </div>

              {/* Privacy Settings */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>Privacy Settings</span>
                {[
                  { label: "Hide Mobile Number", value: settings.other_preferences.hide_mobile_reports, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, hide_mobile_reports: val}}) },
                  { label: "Hide Aadhaar Number", value: settings.other_preferences.hide_aadhaar, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, hide_aadhaar: val}}) },
                  { label: "Restrict Data Export", value: settings.other_preferences.restrict_export, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, restrict_export: val}}) },
                  { label: "Show Watermark in PDF", value: settings.other_preferences.show_watermark_pdf, setter: (val) => setSettings({...settings, other_preferences: {...settings.other_preferences, show_watermark_pdf: val}}) }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '3px 0' }}>
                    <span style={{ fontSize: '0.72rem' }}>{item.label}</span>
                    <FormToggle checked={item.value} onChange={item.setter} />
                  </div>
                ))}
              </div>

              {/* System Information */}
              <div className="glass-panel" style={{ padding: '15px', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '6px', borderRadius: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#0d2c6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>System Information</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '3px' }}>
                  <span>System Time Zone</span>
                  <strong style={{ color: '#475569' }}>(UTC +05:30) Chennai</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '3px' }}>
                  <span>Date</span>
                  <strong style={{ color: '#475569' }}>21/10/2024</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '3px' }}>
                  <span>Data Sync</span>
                  <strong style={{ color: '#16a34a' }}>Enabled</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '3px' }}>
                  <span>Last Backup</span>
                  <strong style={{ color: '#475569' }}>20/10/24 10:30 PM</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem' }}>
                  <span>App Version</span>
                  <strong style={{ color: '#1d4ed8' }}>v2.3.1 (Latest)</strong>
                </div>
              </div>

            </div>

            <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <Info size={18} style={{ color: '#0284c7', flexShrink: 0 }} />
              <div style={{ fontSize: '0.8rem', color: '#0369a1' }}>
                <strong style={{ fontSize: '0.85rem', color: '#0e7490' }}>Note / குறிப்பு :</strong>
                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                  <li>These preferences will be applied across the system. Changes may require page refresh to take effect.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- TAB: SYSTEM AUDIT LOGS ----------------- */}
        {activeTab === 'audit_logs' && (() => {
          const todayStr = new Date().toISOString().split('T')[0];
          const todayLogsCount = auditLogs.filter(log => log.created_at && log.created_at.includes(todayStr)).length;
          const failedLogsCount = auditLogs.filter(log => log.action && log.action.toLowerCase().includes('failed')).length;
          const successfulLogsCount = auditLogs.length - failedLogsCount;
          const successRate = auditLogs.length ? ((successfulLogsCount / auditLogs.length) * 100).toFixed(2) : '100.00';
          const failureRate = auditLogs.length ? ((failedLogsCount / auditLogs.length) * 100).toFixed(2) : '0.00';
          const securityEventsCount = auditLogs.filter(log => {
            const act = (log.action || '').toLowerCase();
            return act.includes('failed') || act.includes('security') || act.includes('unauthorized') || act.includes('login');
          }).length;

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
              
              {/* Top row stats cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '15px' }}>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', backgroundColor: 'white', display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#f3e8ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>📋</div>
                  <div>
                    <span style={{ fontSize: '0.66rem', color: '#64748b', display: 'block', fontWeight: 'bold' }}>TOTAL LOGS</span>
                    <strong style={{ fontSize: '1.1rem', color: '#0d2c6c' }}>{auditLogs.length}</strong>
                    <span style={{ fontSize: '0.58rem', color: '#888', display: 'block' }}>All Time</span>
                  </div>
                </div>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', backgroundColor: 'white', display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>👤</div>
                  <div>
                    <span style={{ fontSize: '0.66rem', color: '#64748b', display: 'block', fontWeight: 'bold' }}>TODAY'S LOGS</span>
                    <strong style={{ fontSize: '1.1rem', color: '#166534' }}>{todayLogsCount}</strong>
                    <span style={{ fontSize: '0.58rem', color: '#888', display: 'block' }}>{new Date().toLocaleDateString('en-GB')}</span>
                  </div>
                </div>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', backgroundColor: 'white', display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>⚡</div>
                  <div>
                    <span style={{ fontSize: '0.66rem', color: '#64748b', display: 'block', fontWeight: 'bold' }}>SUCCESSFUL ACTIONS</span>
                    <strong style={{ fontSize: '1.1rem', color: '#1d4ed8' }}>{successfulLogsCount}</strong>
                    <span style={{ fontSize: '0.58rem', color: '#888', display: 'block' }}>{successRate}%</span>
                  </div>
                </div>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', backgroundColor: 'white', display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>⚠️</div>
                  <div>
                    <span style={{ fontSize: '0.66rem', color: '#64748b', display: 'block', fontWeight: 'bold' }}>FAILED ACTIONS</span>
                    <strong style={{ fontSize: '1.1rem', color: '#b91c1c' }}>{failedLogsCount}</strong>
                    <span style={{ fontSize: '0.58rem', color: '#888', display: 'block' }}>{failureRate}%</span>
                  </div>
                </div>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', backgroundColor: 'white', display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🛡️</div>
                  <div>
                    <span style={{ fontSize: '0.66rem', color: '#64748b', display: 'block', fontWeight: 'bold' }}>SECURITY EVENTS</span>
                    <strong style={{ fontSize: '1.1rem', color: '#b45309' }}>{securityEventsCount}</strong>
                    <span style={{ fontSize: '0.58rem', color: '#0066da', display: 'block', cursor: 'pointer', fontWeight: 'bold' }}>View Details</span>
                  </div>
                </div>
              </div>

            {/* Filter Panel */}
            <div className="glass-panel" style={{ padding: '16px 20px', backgroundColor: '#fff', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#0d2c6c', display: 'block', borderBottom: '1px solid #eee', paddingBottom: '4px', marginBottom: '12px' }}>Filter Audit Logs</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '10px', alignItems: 'end' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>From Date</label>
                  <input type="date" className="form-control" style={{ padding: '4px 6px', fontSize: '0.76rem', height: '28px', marginBottom: 0 }} value={logFilter.fromDate} onChange={(e) => setLogFilter({...logFilter, fromDate: e.target.value})} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>To Date</label>
                  <input type="date" className="form-control" style={{ padding: '4px 6px', fontSize: '0.76rem', height: '28px', marginBottom: 0 }} value={logFilter.toDate} onChange={(e) => setLogFilter({...logFilter, toDate: e.target.value})} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>User</label>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.76rem', height: '28px', marginBottom: 0 }} value={logFilter.user} onChange={(e) => setLogFilter({...logFilter, user: e.target.value})}>
                    <option value="All Users">All Users</option>
                    <option value="Admin">Admin</option>
                    <option value="Karthik">Karthik</option>
                    <option value="Meena">Meena</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>Module</label>
                  <select className="form-control" style={{ padding: '2px 4px', fontSize: '0.76rem', height: '28px', marginBottom: 0 }} value={logFilter.module} onChange={(e) => setLogFilter({...logFilter, module: e.target.value})}>
                    <option value="All Modules">All Modules</option>
                    <option value="Members">Members</option>
                    <option value="Payments">Payments</option>
                    <option value="Accounts">Accounts</option>
                    <option value="Users">Users</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.66rem', fontWeight: 'bold' }}>Action Search</label>
                  <input type="text" className="form-control" style={{ padding: '4px 6px', fontSize: '0.76rem', height: '28px', marginBottom: 0 }} placeholder="Action text..." value={logFilter.action} onChange={(e) => setLogFilter({...logFilter, action: e.target.value})} />
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn" onClick={handleLogSearch} style={{ flex: 1, backgroundColor: '#0257c7', color: 'white', border: 'none', borderRadius: '6px', height: '28px', fontSize: '0.74rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', cursor: 'pointer' }}><SearchIcon size={12} /> Search</button>
                  <button className="btn btn-outline" onClick={handleLogClear} style={{ flex: 1, height: '28px', fontSize: '0.74rem', borderRadius: '6px', cursor: 'pointer' }}>Clear</button>
                </div>
              </div>
            </div>

            {/* Audit log history table */}
            <div className="glass-panel" style={{ padding: '20px', backgroundColor: '#fff', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#0d2c6c', display: 'block', borderBottom: '1px solid #eee', paddingBottom: '4px', marginBottom: '12px' }}>Audit Log History</span>
              <div className="custom-table-container" style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                <table className="custom-table" style={{ fontSize: '0.74rem', width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0d2c6c', color: 'white' }}>
                      <th style={{ padding: '10px', width: '40px' }}>#</th>
                      <th style={{ padding: '10px' }}>Date & Time</th>
                      <th style={{ padding: '10px', textAlign: 'left' }}>User Name</th>
                      <th style={{ padding: '10px', textAlign: 'left' }}>Activity Description</th>
                      <th style={{ padding: '10px' }}>IP Address</th>
                      <th style={{ padding: '10px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.length === 0 ? (
                      <tr><td colSpan="6" style={{ textAlign: 'center', padding: '15px' }}>No audit trail logs found matching criteria.</td></tr>
                    ) : (
                      filteredLogs.map((log, idx) => (
                        <tr key={log.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '10px', textAlign: 'center' }}>{idx + 1}</td>
                          <td style={{ padding: '10px' }}>{new Date(log.created_at).toLocaleString()}</td>
                          <td style={{ padding: '10px', fontWeight: 'bold', color: '#0d2c6c' }}>{log.username.toUpperCase()}</td>
                          <td style={{ padding: '10px', textAlign: 'left', fontWeight: 'bold' }}>{log.action}</td>
                          <td style={{ padding: '10px', fontFamily: 'monospace' }}>{log.ip_address}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <span style={{ backgroundColor: '#e8f5e9', color: '#2e7d32', padding: '2px 8px', borderRadius: '4px', fontSize: '0.66rem', fontWeight: 'bold' }}>Success</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ); })()}

        {/* ----------------- FOLDER PICKER MODAL ----------------- */}
        {showFolderPicker && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ width: '500px', backgroundColor: 'white', padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative', textAlign: 'left' }}>
              
              <button 
                onClick={() => setShowFolderPicker(false)} 
                style={{ position: 'absolute', top: '15px', right: '15px', border: 'none', background: 'none', cursor: 'pointer', color: '#666' }}
              >
                <X size={18} />
              </button>

              <h3 style={{ color: '#0d2c6c', margin: 0, fontWeight: 800, fontSize: '1.05rem', borderBottom: '1px solid #eee', paddingBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FolderOpen size={18} /> Choose Backup Folder / அடைவை தேர்ந்தெடுக்கவும்
              </h3>

              {/* Current Path Bar */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#475569' }}>Selected Directory Path</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={pickerPath} 
                  onChange={(e) => setPickerPath(e.target.value)} 
                  style={{ borderRadius: '6px', fontSize: '0.78rem', height: '30px', fontFamily: 'monospace', marginBottom: 0 }} 
                />
              </div>

              {/* Folder List Window */}
              <div style={{ border: '1px solid #cbd5e1', borderRadius: '6px', height: '220px', overflowY: 'auto', backgroundColor: '#f8fafc' }}>
                
                {/* Back / Up link if not root drives */}
                {!pickerIsRoot && (
                  <div 
                    onClick={() => loadFolderDirs(pickerParent)} 
                    style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', cursor: 'pointer', fontSize: '0.74rem', display: 'flex', alignItems: 'center', gap: '6px', color: '#0f172a', fontWeight: 'bold', backgroundColor: '#f1f5f9' }}
                  >
                    <span>📁 ..</span>
                    <span style={{ color: '#64748b' }}>[Go Up / மேலே செல்ல]</span>
                  </div>
                )}

                {/* List of sub directories */}
                {pickerDirs.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '0.74rem' }}>
                    No subdirectories found here.
                  </div>
                ) : (
                  pickerDirs.map((dirName) => {
                    const clickPath = pickerIsRoot ? dirName : (pickerPath.endsWith('/') || pickerPath.endsWith('\\') ? pickerPath + dirName : pickerPath + '/' + dirName);
                    return (
                      <div 
                        key={dirName}
                        onClick={() => loadFolderDirs(clickPath)}
                        style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', cursor: 'pointer', fontSize: '0.74rem', display: 'flex', alignItems: 'center', gap: '6px', color: '#0f172a' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#eff6ff'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <span style={{ color: '#eab308' }}>📁</span>
                        <span style={{ fontFamily: pickerIsRoot ? 'monospace' : 'inherit', fontWeight: pickerIsRoot ? 'bold' : 'normal' }}>{dirName}</span>
                      </div>
                    );
                  })
                )}

              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '5px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowFolderPicker(false)} 
                  style={{ borderRadius: '6px', padding: '6px 14px', fontSize: '0.74rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn" 
                  onClick={async () => {
                    const newBackupSettings = {
                      ...settings.backup,
                      primary_location: pickerPath
                    };
                    
                    setSettings({
                      ...settings,
                      backup: newBackupSettings
                    });
                    setShowFolderPicker(false);
                    
                    try {
                      const payload = {
                        ...settings,
                        backup: newBackupSettings,
                        financial_years: financialYears
                      };
                      await fetch('/api/settings', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify(payload)
                      });
                      window.dispatchEvent(new Event('sangam_settings_updated'));
                    } catch (err) {
                      console.error('Failed to auto-save backup location:', err);
                    }
                  }}
                  style={{ backgroundColor: '#0d2c6c', color: 'white', border: 'none', borderRadius: '6px', padding: '6px 14px', fontSize: '0.74rem', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Select Folder
                </button>
              </div>

            </div>
          </div>
        )}

      </div>

    </div>
  );
};

// Simple search icon helper
const SearchIcon = ({ size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

export default Settings;
