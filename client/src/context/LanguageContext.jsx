import { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    // Sidebar Navigation
    dashboard: 'Dashboard',
    members: 'Members',
    feeCollection: 'Fee Collection',
    payments: 'Fees Collection List',
    reports: 'Reports',
    reminder: 'Reminder',
    events: 'Events',
    backup: 'Backup & Restore',
    settings: 'Settings',
    logout: 'Logout',
    associationExecutives: 'Executives',
    executiveDashboard: 'Executive Dashboard',
    addExecutive: 'Add Executive',
    executiveList: 'Executive List',
    executiveIdCard: 'Executive ID Card',
    executiveReport: 'Executive Report',
    executiveSettings: 'Executive Settings',
    settingsSangam: 'Sangam Details',
    settingsFinancial: 'Financial Year Settings',
    settingsMembership: 'Membership Settings',
    settingsFees: 'Fee Settings',
    settingsBirthday: 'Birthday Settings',
    settingsAnniversary: 'Marriage Anniversary Settings',
    settingsReminders: 'Reminder Settings',
    settingsPrint: 'Print & ID Card Settings',
    settingsBackup: 'Backup Settings',
    settingsPermissions: 'User & Role Permissions',
    settingsReports: 'Report Settings',
    settingsPreferences: 'Other Preferences',
    settingsAuditLogs: 'System Audit Logs',


    
    // Header & Info
    welcome: 'Welcome',
    welcomeSub: 'Welcome to Association Management!',
    regNo: 'Reg. No.',
    finYear: 'Financial Year',
    activeConn: 'Active Connection',
    user: 'User',
    version: 'Version',
    
    // Dashboard Cards
    totalMembers: 'Total Members',
    maleMembers: 'Male Members',
    femaleMembers: 'Female Members',
    newMembers: 'New Members (Today)',
    activeMembers: 'Active Members',
    totalRevenue: 'Total Revenue (FY)',
    collectedFees: 'Collected Fees',
    pendingFees: 'Pending Fees',
    monthlyRevenue: 'This Month Revenue',
    monthlyPending: 'This Month Pending',
    viewDetails: 'View Details',
    
    // Dashboard Sections
    quickSummary: 'Quick Summary',
    bloodDonors: 'Blood Donors',
    marriedMembers: 'Married Members',
    hasWhatsApp: 'WhatsApp Active',
    hasEmail: 'Email ID Registered',
    hasAadhaar: 'Aadhaar Registered',
    outstationMembers: 'Outstation Members',
    
    feeStatus: 'Fee Collection Status',
    collected: 'Collected',
    partial: 'Partial Payment',
    pending: 'Pending',
    viewFullReport: 'View Full Report',
    
    importantReminders: 'Important Reminders',
    birthdaysToday: 'Birthdays (Today)',
    anniversariesToday: 'Anniversaries (Today)',
    dueOver30: 'Fees Overdue (> 30 days)',
    expiringSoon: 'Memberships Expiring (30 days)',
    eventsNext7: 'Events (Next 7 days)',
    viewAllReminders: 'View All Reminders',
    
    recentRegistrations: 'Recent Registrations',
    recentCollections: 'Recent Collections',
    upcomingEvents: 'Upcoming Events',
    viewAll: 'View All',
    
    // Login Screen
    loginTitle: 'Welcome Back!',
    loginSub: 'Please login to access your account',
    username: 'User Name',
    password: 'Password',
    loginAs: 'Login As',
    rememberMe: 'Remember Me',
    forgotPassword: 'Forgot Password?',
    changeDb: 'Change Database',
    loginBtn: 'LOGIN',
    newUserAdmin: 'New User? Contact System Administrator',
    allRightsReserved: 'All Rights Reserved.',
    support: 'Support',
    
    // Settings Screens & Tabs
    saveAll: 'Save All Settings',
    resetDefault: 'Reset to Default',
    importSettings: 'Import Settings',
    exportSettings: 'Export Settings',
    systemLogs: 'System Logs',
    checkUpdate: 'Check for Update',
    softwareVersion: 'Software Version',
    database: 'Database',
    lastUpdated: 'Last Updated',
    updatedBy: 'Updated By',
    recentActivities: 'Recent Activities',
    dateTime: 'Date & Time',
    activity: 'Activity',
    ipAddress: 'IP Address',
    
    // Settings Sections
    generalSettings: 'General Settings',
    sangamDetails: 'Sangam Details',
    financialYearSettings: 'Financial Year Settings',
    membershipSettings: 'Membership Settings',
    feeSettings: 'Fee Settings',
    whatsappSettings: 'WhatsApp Settings',
    smsSettings: 'SMS Settings',
    emailSettings: 'Email Settings',
    birthdaySettings: 'Birthday Settings',
    anniversarySettings: 'Anniversary Settings',
    eventSettings: 'Event Settings',
    reminderSettings: 'Reminder Settings',
    printIdSettings: 'Print & ID Card Settings',
    backupSettings: 'Backup Settings',
    userRolePermissions: 'User & Role Permissions',
    securitySettings: 'Security Settings',
    reportSettings: 'Report Settings',
    languageSettings: 'Language Settings',
    themeSettings: 'Theme Settings',
    
    // Buttons & Labels
    saveDetails: 'Save Details',
    saveSettings: 'Save Settings',
    browse: 'Browse',
    view: 'View',
    
    // Backup & Restore
    backupInfo: 'Backup Information',
    lastBackupDate: 'Last Backup Date & Time',
    lastBackupBy: 'Last Backup By',
    totalBackupFiles: 'Total Backup Files',
    totalBackupSize: 'Total Backup Size',
    backupLocation: 'Backup Location',
    nextScheduledBackup: 'Next Scheduled Backup',
    backupHistory: 'Backup History',
    createBackup: 'Create New Backup',
    backupType: 'Backup Type',
    description: 'Description',
    createBackupNow: 'Create Backup Now',
    restoreBackup: 'Restore Backup',
    selectBackupFile: 'Select Backup File',
    restoreNow: 'Restore Now',
    backupIncludes: 'Backup Includes',
    backupOptions: 'Backup Options',
    backupSummary: 'Backup Summary',
    compressBackup: 'Compress Backup File',
    verifyBackup: 'Verify Backup After Creation',
    deleteOlderThan: 'Delete Backup Files Older Than',
    backupEmail: 'Backup Notification Email',
    dbName: 'Database Name',
    dbSize: 'Database Size',
    totalRecords: 'Total Records',
    lastUpdatedOn: 'Last Updated On',
    restoreWarn: 'Important: Current data will be replaced with selected backup data. Please take a new backup before restore. Ensure no user is working in the system.',
    refreshList: 'Refresh List',
    openBackupFolder: 'Open Backup Folder',
    uploadToCloud: 'Upload to Cloud',
    exportBackupList: 'Export Backup List',
    manualBackup: 'Manual Backup',
    scheduledBackup: 'Scheduled Backup',
    success: 'Success',
    failed: 'Failed',
    action: 'Action',
    sno: 'S.No',
    fileName: 'File Name',
    size: 'Size',
    status: 'Status',
    
    // Reminders Screen
    reminderList: 'Reminder List',
    fromDate: 'From Date',
    toDate: 'To Date',
    reminderType: 'Reminder Type',
    searchPlaceholder: 'Type name or mobile number...',
    refresh: 'Refresh',
    sendWhatsAppAll: 'Send WhatsApp to All',
    sendSMSAll: 'Send SMS to All',
    callAllMembers: 'Call All Members',
    sendEmailAll: 'Send Email to All',
    printReminder: 'Print Reminder',
    autoReminderSettings: 'Auto Reminder Settings',
    enableWhatsAppAuto: 'Enable WhatsApp Auto Send',
    enableSMSAuto: 'Enable SMS Auto Send',
    reminderTime: 'Reminder Time',
    daysBeforeReminder: 'Days Before Reminder',
    day: '1 Day',
    days3: '3 Days',
    days7: '7 Days',
    reminderTypesCount: 'Reminder Types Count',
    reminderSummaryMonth: 'Reminder Summary (This Month)',
    reminderHistoryMonth: 'Reminder History (This Month)',
    quickSend: 'Quick Send Messages',
    recentActivity: 'Recent Activity',
    deliveryStatus: 'Delivery Status (Today)',
    totalReminders: 'Total Reminders',
    sentSuccessfully: 'Sent Successfully',
    failedNotSent: 'Failed / Not Sent',
    successRate: 'Success Rate',
    whatsappWishes: 'Birthday Wishes',
    anniversaryWishes: 'Anniversary Wishes',
    feeReminders: 'Fee Reminder',
    eventReminders: 'Event Reminder',
    membershipExpiries: 'Membership Expiry',
    customMessages: 'Custom Message',
    sent: 'Sent',
    delivered: 'Delivered',
    
    // Member Management
    memberReg: 'Member Registration',
    memberList: 'Member List',
    memberSearch: 'Member Search',
    memberProfile: 'Member Profile',
    photoUpload: 'Photo Upload',
    aadhaar: 'Aadhaar Number',
    bloodGroup: 'Blood Group',
    occupation: 'Occupation',
    address: 'Address',
    mobileNumber: 'Mobile Number',
    whatsAppNumber: 'WhatsApp Number',
    dob: 'Date of Birth',
    marriageDate: 'Marriage Date',
    introducer: 'Introducer',
    membershipType: 'Membership Type',
    activeStatus: 'Active / Inactive Status',
    actions: 'Actions',
    addMember: 'Add Member',
    editMember: 'Edit Member',
    deleteMember: 'Delete Member',
    active: 'Active',
    inactive: 'Inactive',
    
    // ID Card Management
    pvcCardDesign: 'PVC ID Card Design',
    frontSide: 'Front Side',
    backSide: 'Back Side',
    qrCode: 'QR Code',
    barcode: 'Barcode',
    printPreview: 'Print Preview',
    exportPdf: 'Export PDF',
    idLayout: 'ID Card Layout',
    
    // Fee Module
    annualFee: 'Annual Membership Fee',
    lifeFee: 'Life Membership Fee',
    customFee: 'Custom Fees',
    feeEntry: 'Fee Collection Entry',
    receiptPrint: 'Receipt Printing',
    feeHistory: 'Fee History',
    pendingFeeTracking: 'Pending Fee Tracking',
    receiptNo: 'Receipt No',
    amount: 'Amount',
    paidDate: 'Paid Date',
    remarks: 'Remarks',
    collectFee: 'Collect Fee',
    
    // Special Day screen
    specialDaysTitle: 'Special Days Management',
    todayList: 'Today\'s List',
    thisWeek: 'This Week',
    thisMonth: 'This Month',
    upcoming: 'Upcoming',
    call: 'Call',
    bulkWish: 'Bulk Wish Sending',
    
    // Events
    eventCreation: 'Event Creation',
    annualDay: 'Annual Day',
    generalBody: 'General Body Meeting',
    executiveCommittee: 'Executive Committee Meeting',
    bloodCamp: 'Blood Donation Camp',
    culturalPrograms: 'Cultural Programs',
    chiefGuest: 'Chief Guest Details',
    venue: 'Venue',
    gallery: 'Event Gallery',
    calendar: 'Event Calendar',
    eventReports: 'Event Reports'
  },
  ta: {
    // Sidebar Navigation
    dashboard: 'முகப்புப்பலகை',
    members: 'உறுப்பினர்கள்',
    feeCollection: 'கட்டண வசூல்',
    payments: 'கட்டண வசூல் பட்டியல்',
    reports: 'அறிக்கைகள்',
    reminder: 'நினைவூட்டல்',
    events: 'நிகழ்ச்சிகள்',
    backup: 'தரவு காப்பு நகல்',
    settings: 'அமைப்புகள்',
    logout: 'வெளியேறு',
    associationExecutives: 'நிர்வாகிகள்',
    executiveDashboard: 'நிர்வாகிகள் முகப்பு',
    addExecutive: 'நிர்வாகி சேர்க்க',
    executiveList: 'நிர்வாகிகள் பட்டியல்',
    executiveIdCard: 'நிர்வாகி அடையாள அட்டை',
    executiveReport: 'நிர்வாகிகள் அறிக்கை',
    executiveSettings: 'நிர்வாகிகள் அமைப்புகள்',
    settingsSangam: 'சங்க விவரங்கள்',
    settingsFinancial: 'நிதியாண்டு அமைப்புகள்',
    settingsMembership: 'உறுப்பினர் அமைப்புகள்',
    settingsFees: 'கட்டண அமைப்புகள்',
    settingsBirthday: 'பிறந்தநாள் அமைப்புகள்',
    settingsAnniversary: 'திருமண நாள் அமைப்புகள்',
    settingsReminders: 'நினைவூட்டல் அமைப்புகள்',
    settingsPrint: 'அச்சு & அடையாள அட்டை அமைப்புகள்',
    settingsBackup: 'காப்பு நகல் அமைப்புகள்',
    settingsPermissions: 'பயனர் & பங்கு அனுமதிகள்',
    settingsReports: 'அறிக்கை அமைப்புகள்',
    settingsPreferences: 'பிற விருப்பங்கள்',
    settingsAuditLogs: 'கணினி தணிக்கை பதிவுகள்',


    
    // Header & Info
    welcome: 'வணக்கம்',
    welcomeSub: 'சங்க மேலாண்மை அமைப்பிற்கு வரவேற்கிறோம்!',
    regNo: 'பதிவு எண்',
    finYear: 'நிதியாண்டு',
    activeConn: 'செயலில் உள்ள இணைப்பு',
    user: 'பயனர்',
    version: 'பதிப்பு',
    
    // Dashboard Cards
    totalMembers: 'மொத்த உறுப்பினர்கள்',
    maleMembers: 'ஆண் உறுப்பினர்கள்',
    femaleMembers: 'பெண் உறுப்பினர்கள்',
    newMembers: 'இன்று புதிய உறுப்பினர்கள்',
    activeMembers: 'செயலில் உள்ள உறுப்பினர்கள்',
    totalRevenue: 'மொத்த வருவாய் (இந்த நிதியாண்டு)',
    collectedFees: 'கட்டணம் வசூலிக்கப்பட்டது',
    pendingFees: 'நிலுவைத் தொகை',
    monthlyRevenue: 'இந்த மாத வருவாய்',
    monthlyPending: 'இந்த மாத நிலுவை',
    viewDetails: 'விவரங்களை காண்க',
    
    // Dashboard Sections
    quickSummary: 'விரைவு தகவல்கள்',
    bloodDonors: 'இரத்த தானதார்கள்',
    marriedMembers: 'திருமணமான உறுப்பினர்கள்',
    hasWhatsApp: 'WhatsApp எண் உள்ளவர்கள்',
    hasEmail: 'Email ID உள்ளவர்கள்',
    hasAadhaar: 'ஆதார் எண் உள்ளவர்கள்',
    outstationMembers: 'நகரம் / வெளிநாடு உறுப்பினர்கள்',
    
    feeStatus: 'கட்டண நிலை',
    collected: 'வசூலிக்கப்பட்டது',
    partial: 'பகுதி தொகை',
    pending: 'நிலுவை',
    viewFullReport: 'முழு அறிக்கை காண்க',
    
    importantReminders: 'முக்கிய நினைவூட்டல்கள்',
    birthdaysToday: 'பிறந்தநாட்கள் (இன்று)',
    anniversariesToday: 'திருமண நாட்கள் (இன்று)',
    dueOver30: 'கட்டண நிலுவை (30 நாட்களுக்கு மேல்)',
    expiringSoon: 'உறுப்பினர் காலாவுதி (அடுத்த 30 நாட்களில்)',
    eventsNext7: 'நிகழ்ச்சிகள் (அடுத்த 7 நாட்களில்)',
    viewAllReminders: 'அனைத்து நினைவூட்டல்களும்',
    
    recentRegistrations: 'சமீபத்திய பதிவுகள்',
    recentCollections: 'சமீபத்திய கட்டணங்கள்',
    upcomingEvents: 'அடுத்த நிகழ்வுகள்',
    viewAll: 'அனைத்தும் காண்க',
    
    // Login Screen
    loginTitle: 'நல்வரவு!',
    loginSub: 'உங்கள் கணக்கில் நுழைய உள்நுழையவும்',
    username: 'பயனர் பெயர்',
    password: 'கடவுச்சொல்',
    loginAs: 'உள்நுழையவும்',
    rememberMe: 'என்னை நினைவில் கொள்',
    forgotPassword: 'கடவுச்சொல் மறந்துவிட்டதா?',
    changeDb: 'தரவுத்தளத்தை மாற்று',
    loginBtn: 'உள்நுழை',
    newUserAdmin: 'புதிய பயனரா? கணினி நிர்வாகியைத் தொடர்பு கொள்ளவும்',
    allRightsReserved: 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    support: 'ஆதரவு',
    
    // Settings Screens & Tabs
    saveAll: 'அமைப்புகளை சேமி',
    resetDefault: 'இயல்பு நிலைக்கு மீட்டமை',
    importSettings: 'அமைப்புகள் இறக்குமதி',
    exportSettings: 'அமைப்புகள் ஏற்றுமதி',
    systemLogs: 'கணினி பதிவுகள்',
    checkUpdate: 'மேம்படுத்தல்களைச் சரிபார்க்கவும்',
    softwareVersion: 'மென்பொருள் பதிப்பு',
    database: 'தரவுத்தளம்',
    lastUpdated: 'கடைசியாக புதுப்பிக்கப்பட்டது',
    updatedBy: 'புதுப்பித்தவர்',
    recentActivities: 'சமீபத்திய நடவடிக்கைகள்',
    dateTime: 'தேதி & நேரம்',
    activity: 'நடவடிக்கை',
    ipAddress: 'IP முகவரி',
    
    // Settings Sections
    generalSettings: 'பொது அமைப்புகள்',
    sangamDetails: 'சங்க விவரங்கள்',
    financialYearSettings: 'நிதியாண்டு அமைப்புகள்',
    membershipSettings: 'உறுப்பினர் அமைப்புகள்',
    feeSettings: 'கட்டண அமைப்புகள்',
    whatsappSettings: 'WhatsApp அமைப்புகள்',
    smsSettings: 'SMS அமைப்புகள்',
    emailSettings: 'Email அமைப்புகள்',
    birthdaySettings: 'பிறந்தநாள் அமைப்புகள்',
    anniversarySettings: 'திருமண நாள் அமைப்புகள்',
    eventSettings: 'நிகழ்வு அமைப்புகள்',
    reminderSettings: 'நினைவூட்டல் அமைப்புகள்',
    printIdSettings: 'அச்சு & அடையாள அட்டை அமைப்புகள்',
    backupSettings: 'காப்பு நகல் அமைப்புகள்',
    userRolePermissions: 'பயனர் & பங்கு அனுமதிகள்',
    securitySettings: 'பாதுகாப்பு அமைப்புகள்',
    reportSettings: 'அறிக்கை அமைப்புகள்',
    languageSettings: 'மொழி அமைப்புகள்',
    themeSettings: 'தீம் அமைப்புகள்',
    
    // Buttons & Labels
    saveDetails: 'விவரங்களைச் சேமி',
    saveSettings: 'அமைப்புகளைச் சேமி',
    browse: 'தேர்ந்தெடு',
    view: 'காண்க',
    
    // Backup & Restore
    backupInfo: 'காப்பு நகல் விவரம்',
    lastBackupDate: 'கடைசி காப்பு நகல் தேதி & நேரம்',
    lastBackupBy: 'கடைசி காப்பு நகல் செய்தவர்',
    totalBackupFiles: 'மொத்த காப்பு கோப்புகள்',
    totalBackupSize: 'மொத்த காப்பு அளவு',
    backupLocation: 'காப்பு அமைவிடம்',
    nextScheduledBackup: 'அடுத்த திட்டமிடப்பட்ட காப்பு',
    backupHistory: 'காப்பு வரலாற்று பட்டியல்',
    createBackup: 'புதிய காப்பு நகல் உருவாக்கு',
    backupType: 'காப்பு வகை',
    description: 'விளக்கம்',
    createBackupNow: 'இப்போதே காப்பு நகல் உருவாக்கு',
    restoreBackup: 'காப்பை மீட்டமை',
    selectBackupFile: 'காப்பு கோப்பைத் தேர்ந்தெடு',
    restoreNow: 'இப்போதே மீட்டமை',
    backupIncludes: 'காப்பில் உள்ளவை',
    backupOptions: 'காப்பு விருப்பங்கள்',
    backupSummary: 'காப்பு சுருக்கம்',
    compressBackup: 'கோப்பை சுருக்குக',
    verifyBackup: 'உருவாக்கிய பின் காப்பை சரிபார்',
    deleteOlderThan: 'முந்தைய காப்பு கோப்புகளை நீக்கு',
    backupEmail: 'காப்பு அறிவிப்பு மின்னஞ்சல்',
    dbName: 'தரவுத்தள பெயர்',
    dbSize: 'தரவுத்தள அளவு',
    totalRecords: 'மொத்த பதிவுகள்',
    lastUpdatedOn: 'கடைசியாக புதுப்பிக்கப்பட்டது',
    restoreWarn: 'முக்கியம்: தற்போதைய தரவு தேர்ந்தெடுக்கப்பட்ட காப்பு தரவுகளுடன் மாற்றப்படும். மீட்டமைப்பதற்கு முன் புதிய காப்பு நகலை எடுக்கவும். கணினியில் யாரும் வேலை செய்யவில்லை என்பதை உறுதிப்படுத்தவும்.',
    refreshList: 'பட்டியலை புதுப்பி',
    openBackupFolder: 'காப்பு கோப்புறையை திறக்கவும்',
    uploadToCloud: 'கிளவுடில் பதிவேற்றவும்',
    exportBackupList: 'காப்பு பட்டியலை ஏற்றுமதி செய்',
    manualBackup: 'கைமுறை காப்பு',
    scheduledBackup: 'திட்டமிடப்பட்ட காப்பு',
    success: 'வெற்றி',
    failed: 'தோல்வி',
    action: 'செயல்',
    sno: 'வ.எண்',
    fileName: 'கோப்பு பெயர்',
    size: 'அளவு',
    status: 'நிலை',
    
    // Reminders Screen
    reminderList: 'நினைவூட்டல் பட்டியல்',
    fromDate: 'தொடக்க தேதி',
    toDate: 'முடிவு தேதி',
    reminderType: 'நினைவூட்டல் வகை',
    searchPlaceholder: 'பெயர் அல்லது மொபைல் எண்ணை தட்டச்சு செய்யவும்...',
    refresh: 'புதுப்பி',
    sendWhatsAppAll: 'அனைவருக்கும் WhatsApp அனுப்பு',
    sendSMSAll: 'அனைவருக்கும் SMS அனுப்பு',
    callAllMembers: 'அனைத்து உறுப்பினர்களையும் அழைக்கவும்',
    sendEmailAll: 'அனைவருக்கும் Email அனுப்பு',
    printReminder: 'நினைவூட்டலை அச்சிடு',
    autoReminderSettings: 'தானியங்கி நினைவூட்டல் அமைப்புகள்',
    enableWhatsAppAuto: 'WhatsApp தானியங்கி அனுப்பலை இயக்கு',
    enableSMSAuto: 'SMS தானியங்கி அனுப்பலை இயக்கு',
    reminderTime: 'நினைவூட்டல் நேரம்',
    daysBeforeReminder: 'நினைவூட்டலுக்கு முந்தைய நாட்கள்',
    day: '1 நாள்',
    days3: '3 நாட்கள்',
    days7: '7 நாட்கள்',
    reminderTypesCount: 'நினைவூட்டல் வகை எண்ணிக்கைகள்',
    reminderSummaryMonth: 'நினைவூட்டல் சுருக்கம் (இந்த மாதம்)',
    reminderHistoryMonth: 'நினைவூட்டல் வரலாறு (இந்த மாதம்)',
    quickSend: 'விரைவு செய்திகள் அனுப்புதல்',
    recentActivity: 'சமீபத்திய நடவடிக்கை',
    deliveryStatus: 'அனுப்பப்பட்ட நிலை (இன்று)',
    totalReminders: 'மொத்த நினைவூட்டல்கள்',
    sentSuccessfully: 'வெற்றிகரமாக அனுப்பப்பட்டது',
    failedNotSent: 'தோல்வி / அனுப்பப்படவில்லை',
    successRate: 'வெற்றி விகிதம்',
    whatsappWishes: 'பிறந்தநாள் வாழ்த்துகள்',
    anniversaryWishes: 'திருமண நாள் வாழ்த்துகள்',
    feeReminders: 'கட்டண நினைவூட்டல்',
    eventReminders: 'நிகழ்வு நினைவூட்டல்',
    membershipExpiries: 'உறுப்பினர் காலம் முடிவு',
    customMessages: 'தனிப்பயன் செய்தி',
    sent: 'அனுப்பப்பட்டது',
    delivered: 'வழங்கப்பட்டது',
    
    // Member Management
    memberReg: 'உறுப்பினர் பதிவு',
    memberList: 'உறுப்பினர் பட்டியல்',
    memberSearch: 'உறுப்பினர் தேடல்',
    memberProfile: 'உறுப்பினர் சுயவிவரம்',
    photoUpload: 'புகைப்படம் பதிவேற்றம்',
    aadhaar: 'ஆதார் எண்',
    bloodGroup: 'இரத்த பிரிவு',
    occupation: 'தொழில்',
    address: 'முகவரி',
    mobileNumber: 'மொபைல் எண்',
    whatsAppNumber: 'WhatsApp எண்',
    dob: 'பிறந்த தேதி',
    marriageDate: 'திருமண தேதி',
    introducer: 'அறிமுகப்படுத்துபவர்',
    membershipType: 'உறுப்பினர் வகை',
    activeStatus: 'செயலில் / செயலிழந்த நிலை',
    actions: 'செயல்கள்',
    addMember: 'உறுப்பினர் சேர்க்க',
    editMember: 'உறுப்பினர் திருத்த',
    deleteMember: 'உறுப்பினர் நீக்க',
    active: 'செயலில்',
    inactive: 'செயலிழந்தது',
    
    // ID Card Management
    pvcCardDesign: 'PVC அடையாள அட்டை வடிவமைப்பு',
    frontSide: 'முன்பக்கம்',
    backSide: 'பின்பக்கம்',
    qrCode: 'QR குறியீடு',
    barcode: 'பார்கோடு',
    printPreview: 'அச்சு முன்னோட்டம்',
    exportPdf: 'PDF ஏற்றுமதி',
    idLayout: 'அட்டை வடிவமைப்பு',
    
    // Fee Module
    annualFee: 'ஆண்டு உறுப்பினர் கட்டணம்',
    lifeFee: 'ஆயுள் உறுப்பினர் கட்டணம்',
    customFee: 'தனிப்பயன் கட்டணங்கள்',
    feeEntry: 'கட்டண வசூல் பதிவு',
    receiptPrint: 'ரசீது அச்சிடுதல்',
    feeHistory: 'கட்டண வரலாறு',
    pendingFeeTracking: 'நிலுவை கட்டண கண்காணிப்பு',
    receiptNo: 'ரசீது எண்',
    amount: 'தொகை',
    paidDate: 'செலுத்தப்பட்ட தேதி',
    remarks: 'குறிப்புகள்',
    collectFee: 'கட்டணம் வசூலி',
    
    // Special Day screen
    specialDaysTitle: 'சிறப்பு நாட்கள் மேலாண்மை',
    todayList: 'இன்றைய பட்டியல்',
    thisWeek: 'இந்த வாரம்',
    thisMonth: 'இந்த மாதம்',
    upcoming: 'வரவிருப்பவை',
    call: 'அழைப்பு',
    bulkWish: 'மொத்தமாக வாழ்த்து அனுப்புதல்',
    
    // Events
    eventCreation: 'நிகழ்வு உருவாக்குதல்',
    annualDay: 'ஆண்டு விழா',
    generalBody: 'பொதுக்குழு கூட்டம்',
    executiveCommittee: 'செயற்குழு கூட்டம்',
    bloodCamp: 'இரத்த தான முகாம்',
    culturalPrograms: 'கலை நிகழ்ச்சிகள்',
    chiefGuest: 'சிறப்பு விருந்தினர் விவரம்',
    venue: 'இடம்',
    gallery: 'புகைப்பட தொகுப்பு',
    calendar: 'நிகழ்வு காலண்டர்',
    eventReports: 'நிகழ்வு அறிக்கைகள்'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('sangam_language') || 'ta'; // Tamil default as requested
  });

  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('sangam_theme') || 'light';
  });

  const toggleLanguage = () => {
    setLanguage(prev => {
      const next = prev === 'en' ? 'ta' : 'en';
      localStorage.setItem('sangam_language', next);
      return next;
    });
  };

  const toggleTheme = () => {
    setThemeState(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('sangam_theme', next);
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const t = (key) => {
    if (!translations[language][key]) {
      console.warn(`Translation key missing: "${key}"`);
      return key;
    }
    return translations[language][key];
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t, theme, toggleTheme }}>
      {children}
    </LanguageContext.Provider>
  );
};

// The provider and its hook intentionally live together; this only affects
// dev-time Fast Refresh granularity, not runtime behaviour.
// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => useContext(LanguageContext);
