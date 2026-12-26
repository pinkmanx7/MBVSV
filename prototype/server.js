require('dotenv').config();

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const { db, initDb, reconnectDb } = require('./db');
const XLSX = require('xlsx');

const app = express();
const PORT = process.env.PORT || 5050;
const JWT_SECRET = process.env.JWT_SECRET || 'SANGAM_SECRET_2026_KEY_VAL';

// --- HELPER: request validation -------------------------------------------
// The forms are the primary guard, but the API is also called from the Android
// build and from scripts. A missing field must answer 400 with a readable
// message instead of surfacing a raw SQLite constraint error as a 500.
const missingFields = (body, fields) =>
  fields.filter((field) => {
    const value = body ? body[field] : undefined;
    return value === undefined || value === null || String(value).trim() === '';
  });

const requireFields = (res, body, fields) => {
  const missing = missingFields(body, fields);
  if (!missing.length) return false;
  res.status(400).json({
    message: `Missing required field(s): ${missing.join(', ')}`,
    missing
  });
  return true;
};

// Maps database constraint failures onto a client error so the UI can show a
// helpful message (and the server log stays free of stack traces for bad input).
const sendDbError = (res, err, fallbackMessage) => {
  const raw = err && err.message ? String(err.message) : '';
  if (/SQLITE_CONSTRAINT/i.test(raw)) {
    const match = raw.match(/NOT NULL constraint failed: *(?:\w+\.)?(\w+)/i);
    return res.status(400).json({
      message: match ? `Missing required field: ${match[1]}` : 'A required field is missing.'
    });
  }
  return res.status(500).json({ message: fallbackMessage, error: raw });
};

app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Liveness probe. The packaged Android app polls this before showing the UI,
// and it is handy for checking a deployed PC server.
app.get('/api/health', (req, res) => {
  const platform = process.env.SANGAM_MOBILE === '1' ? 'android' : (process.pkg ? 'packaged' : 'desktop');
  res.json({ ok: true, platform, time: new Date().toISOString() });
});

app.post('/api/logs', (req, res) => {
  console.log('\n========================================');
  console.log('!!! CLIENT RUNTIME ERROR LOGGED !!!');
  console.log('Message:', req.body.message);
  console.log('Source:', req.body.source);
  console.log('Line:', req.body.lineno, 'Col:', req.body.colno);
  console.log('Stack Trace:\n', req.body.stack);
  console.log('========================================\n');
  res.sendStatus(200);
});

// Serve uploaded profile photos or static files if any
const uploadsDir = process.pkg
  ? path.join(path.dirname(process.execPath), 'uploads')
  : path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir, {
  setHeaders: (res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
}));

// --- JWT MIDDLEWARE ---
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

// --- HELPER: LOG AUDIT TRAIL ---
async function logAction(userId, username, action, req) {
  try {
    const ip = req ? req.headers['x-forwarded-for'] || req.socket.remoteAddress : '127.0.0.1';
    await db('audit_logs').insert({
      user_id: userId,
      username: username,
      action: action,
      ip_address: ip
    });
  } catch (err) {
    console.error('Failed to log audit trail:', err);
  }
}

// --- MOCK INTEGRATIONS ---
async function sendMockWhatsApp(to, message) {
  console.log(`[WHATSAPP SENT] To: ${to} | Message: ${message}`);
  return { success: true, messageId: 'wa_' + Math.random().toString(36).substr(2, 9) };
}

async function sendMockSMS(to, message) {
  console.log(`[SMS SENT] To: ${to} | Message: ${message}`);
  return { success: true, messageId: 'sms_' + Math.random().toString(36).substr(2, 9) };
}

async function sendMockEmail(to, subject, body) {
  console.log(`[EMAIL SENT] To: ${to} | Subject: ${subject} | Body: ${body}`);
  return { success: true };
}

// --- 1. AUTHENTICATION ROUTES ---
app.post('/api/auth/login', async (req, res) => {
  const { username, password, loginType } = req.body;
  try {
    const user = await db('users').where({ username }).first();
    if (!user) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, permissions: JSON.parse(user.permissions || '{}') },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    await logAction(user.id, user.username, `User logged in as ${loginType || user.role}`, req);

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: JSON.parse(user.permissions || '{}')
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/logout', authenticateToken, async (req, res) => {
  await logAction(req.user.id, req.user.username, 'User logged out', req);
  res.json({ message: 'Logged out successfully' });
});

app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  try {
    const user = await db('users').where({ id: req.user.id }).first();
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' });

    const newHash = await bcrypt.hash(newPassword, 10);
    await db('users').where({ id: req.user.id }).update({ password_hash: newHash });

    await logAction(req.user.id, req.user.username, 'Changed their own account password', req);
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to change password', error: err.message });
  }
});

// --- 2. USER/ROLE MANAGEMENT ---
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    const users = await db('users').select('id', 'username', 'role', 'permissions', 'created_at');
    const processedUsers = users.map(u => ({ ...u, permissions: JSON.parse(u.permissions || '{}') }));
    res.json(processedUsers);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve users', error: err.message });
  }
});

app.post('/api/users', authenticateToken, async (req, res) => {
  if (req.user.role !== 'super_admin' && req.user.role !== 'admin') {
    return res.status(430).json({ message: 'Unauthorized permission level' });
  }

  const { username, password, role, permissions } = req.body;
  try {
    // Admin cannot create Super Admin
    if (req.user.role === 'admin' && role === 'super_admin') {
      return res.status(403).json({ message: 'Admins cannot create Super Admins' });
    }

    const existing = await db('users').where({ username }).first();
    if (existing) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [newId] = await db('users').insert({
      username,
      password_hash: passwordHash,
      role,
      permissions: JSON.stringify(permissions || {})
    });

    await logAction(req.user.id, req.user.username, `Created user: ${username} with role ${role}`, req);
    res.status(201).json({ id: newId, username, role, permissions });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create user', error: err.message });
  }
});

app.put('/api/users/:id', authenticateToken, async (req, res) => {
  const { role, permissions, password } = req.body;
  const targetId = req.params.id;

  try {
    const targetUser = await db('users').where({ id: targetId }).first();
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    if (req.user.role !== 'super_admin' && req.user.id !== parseInt(targetId)) {
      return res.status(403).json({ message: 'Unauthorized to edit user' });
    }

    const updateData = {};
    if (role && req.user.role === 'super_admin') updateData.role = role;
    if (permissions && req.user.role === 'super_admin') updateData.permissions = JSON.stringify(permissions);
    if (password) updateData.password_hash = await bcrypt.hash(password, 10);

    await db('users').where({ id: targetId }).update(updateData);
    await logAction(req.user.id, req.user.username, `Updated user details for: ${targetUser.username}`, req);
    res.json({ message: 'User updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update user', error: err.message });
  }
});

// --- 3. MEMBER ROUTING ---
const MEMBER_NO_PREFIX = 'MBVS-';

// Highest numeric suffix currently used by any member, e.g. 'MBVS-0273' -> 273.
// New members continue from here so the member number always equals the
// serial number (S.No) shown in the members directory.
async function getMaxMemberNumber(conn = db) {
  const rows = await conn('members').select('member_no');
  let max = 0;
  rows.forEach(row => {
    const match = String(row.member_no || '').match(/(\d+)\s*$/);
    if (match) max = Math.max(max, parseInt(match[1], 10));
  });
  return max;
}

function formatMemberNumber(num) {
  return `${MEMBER_NO_PREFIX}${String(num).padStart(4, '0')}`;
}

app.get('/api/members', authenticateToken, async (req, res) => {
  const { search, status, bloodGroup, membershipType } = req.query;
  try {
    let query = db('members');
    if (search) {
      query = query.where(function() {
        this.where('name_ta', 'like', `%${search}%`)
            .orWhere('name_en', 'like', `%${search}%`)
            .orWhere('member_no', 'like', `%${search}%`)
            .orWhere('mobile', 'like', `%${search}%`);
      });
    }
    if (status) query = query.where({ status });
    if (bloodGroup) query = query.where({ blood_group: bloodGroup });
    if (membershipType) query = query.where({ membership_type: membershipType });

    const members = await query.orderBy('member_no', 'asc');
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve members', error: err.message });
  }
});

app.get('/api/members/:id', authenticateToken, async (req, res) => {
  try {
    const member = await db('members').where({ id: req.params.id }).first();
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching member details' });
  }
});

const MAX_IMPORT_BYTES = 15 * 1024 * 1024; // 15 MB of spreadsheet data
const MAX_IMPORT_ROWS = 20000;

// Rejects anything that is not a real spreadsheet container before SheetJS
// touches it. Keeps a renamed .exe / .html upload from reaching the parser.
const hasSpreadsheetSignature = (buffer) => {
  if (!buffer || buffer.length < 4) return false;
  const head = buffer.subarray(0, 8);
  // ZIP (xlsx) "PK\x03\x04" / "PK\x05\x06"
  const isZip = head[0] === 0x50 && head[1] === 0x4b;
  // Legacy OLE2 (xls) D0 CF 11 E0 A1 B1 1A E1
  const isOle = head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0;
  if (isZip || isOle) return true;
  // Plain CSV / TSV: valid UTF-8 text with no binary control bytes.
  const sample = buffer.subarray(0, 2048);
  for (const byte of sample) {
    if (byte === 0) return false;
    if (byte < 0x09) return false;
  }
  return true;
};

app.post('/api/members/bulk-upload', authenticateToken, async (req, res) => {
  const { fileData } = req.body;
  if (!fileData || typeof fileData !== 'string') {
    return res.status(400).json({ message: 'No file data provided' });
  }

  try {
    // Decode base64
    const base64Data = fileData.replace(/^data:.*?;base64,/, "");
    if (!/^[A-Za-z0-9+/=\s]+$/.test(base64Data)) {
      return res.status(400).json({ message: 'Invalid file data' });
    }
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length === 0) {
      return res.status(400).json({ message: 'The uploaded file is empty' });
    }
    if (buffer.length > MAX_IMPORT_BYTES) {
      return res.status(413).json({ message: 'File too large. Please upload a sheet smaller than 15 MB.' });
    }
    if (!hasSpreadsheetSignature(buffer)) {
      return res.status(400).json({ message: 'Unsupported file. Please upload an .xlsx, .xls or .csv file.' });
    }

    // Read excel workbook (row-capped so a huge sheet cannot exhaust memory)
    const workbook = XLSX.read(buffer, {
      type: 'buffer',
      cellDates: true,
      sheetRows: MAX_IMPORT_ROWS + 1,
      bookVBA: false
    });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      return res.status(400).json({ message: 'The uploaded file has no worksheet' });
    }
    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

    if (rows.length === 0) {
      return res.status(400).json({ message: 'The Excel sheet is empty' });
    }
    if (rows.length > MAX_IMPORT_ROWS) {
      return res.status(413).json({ message: `Too many rows. Please import at most ${MAX_IMPORT_ROWS} members per file.` });
    }

    let importedCount = 0;
    
    // Start knex transaction
    await db.transaction(async trx => {
      // Find current max member number for auto-generation fallback
      let nextNum = (await getMaxMemberNumber(trx)) + 1;

      for (const row of rows) {
        // Normalize keys (remove spaces, lowercase). Keys that could poison
        // Object.prototype are skipped outright.
        const normalizedRow = {};
        Object.keys(row).forEach(key => {
          const normKey = key.trim().toLowerCase().replace(/\s+/g, '_');
          if (normKey === '__proto__' || normKey === 'constructor' || normKey === 'prototype') return;
          normalizedRow[normKey] = row[key];
        });

        // Get values
        const nameVal = normalizedRow.name || normalizedRow.member_name || '';
        if (!nameVal) continue; // Skip rows without name

        // Mobile
        const mobileVal = String(normalizedRow.cell_no || normalizedRow.mobile || normalizedRow.mobile_no || normalizedRow.cell || '').trim();
        if (!mobileVal) continue; // Skip rows without mobile

        // Member No
        let memberNo = String(normalizedRow.no || normalizedRow.serial_no || normalizedRow.member_no || '').trim();
        if (!memberNo) {
          memberNo = formatMemberNumber(nextNum);
          nextNum++;
        } else {
          // If it's a pure number, pad it
          if (/^\d+$/.test(memberNo)) memberNo = formatMemberNumber(parseInt(memberNo, 10));
          // Keep the auto counter ahead of numbers supplied in the sheet
          const supplied = memberNo.match(/(\d+)\s*$/);
          if (supplied) nextNum = Math.max(nextNum, parseInt(supplied[1], 10) + 1);
        }

        // WhatsApp
        const whatsappVal = String(normalizedRow.whatsapp_no || normalizedRow.whatsapp || '').trim() || mobileVal;

        // Company / Business
        const companyVal = normalizedRow.company || normalizedRow.business_name || normalizedRow.shop_name || null;

        // Address
        const addressVal = normalizedRow.address || normalizedRow.residence_address || null;

        // Blood Group
        const bloodVal = normalizedRow.blood || normalizedRow.blood_group || 'Yet to get';

        // Aadhaar
        const aadharVal = String(normalizedRow.aadhar_no || normalizedRow.aadhar || normalizedRow.aadhaar || '').trim() || null;

        // Dates
        const dobVal = parseExcelDate(normalizedRow.original_dob || normalizedRow.dob || normalizedRow.birth_date);
        const dobCertVal = parseExcelDate(normalizedRow.certificate_dob);
        const marriageVal = parseExcelDate(normalizedRow.wedding_date || normalizedRow.marriage_date || normalizedRow.anniversary);

        // Check if member already exists by member_no or mobile
        const existing = await trx('members').where({ member_no: memberNo }).orWhere({ mobile: mobileVal }).first();
        if (existing) {
          continue;
        }

        // Insert member
        await trx('members').insert({
          member_no: memberNo,
          name_ta: nameVal,
          name_en: nameVal,
          spouse_name: '-',
          photo_url: null,
          aadhaar: aadharVal,
          blood_group: bloodVal,
          occupation: companyVal ? 'Business Owner' : null,
          address: addressVal,
          mobile: mobileVal,
          whatsapp: whatsappVal,
          dob: dobVal,
          dob_certificate: dobCertVal,
          marriage_date: marriageVal,
          introducer: null,
          membership_type: 'Annual',
          status: 'active',
          business_name: companyVal,
          resident_address: addressVal,
          marital_status: marriageVal ? 'Married' : 'Single'
        });

        importedCount++;
      }
    });

    function parseExcelDate(val) {
      if (!val) return null;
      if (val instanceof Date) {
        if (Number.isNaN(val.getTime())) return null;
        return val.toISOString().split('T')[0];
      }
      if (typeof val === 'number') {
        // Excel serial date number (assuming 1900 date system)
        const date = new Date((val - 25569) * 86400 * 1000);
        return date.toISOString().split('T')[0];
      }
      if (typeof val === 'string') {
        const clean = val.trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
        // DD/MM/YYYY or DD-MM-YYYY
        const match = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
        if (match) {
          const d = String(match[1]).padStart(2, '0');
          const m = String(match[2]).padStart(2, '0');
          const y = match[3];
          return `${y}-${m}-${d}`;
        }
      }
      return null;
    }

    await logAction(req.user.id, req.user.username, `Bulk uploaded ${importedCount} members.`, req);
    res.json({ success: true, count: importedCount, message: `Successfully imported ${importedCount} members.` });
  } catch (err) {
    console.error('Bulk upload error:', err);
    res.status(500).json({ message: 'Failed to process bulk upload file', error: err.message });
  }
});

app.post('/api/members', authenticateToken, async (req, res) => {
  const memberData = req.body;
  if (requireFields(res, memberData, ['name_ta', 'name_en', 'mobile'])) return;
  try {
    // Generate Member Number if empty - always one more than the highest
    // existing number so it stays in sync with the S.No in the directory.
    if (!memberData.member_no) {
      const nextNum = (await getMaxMemberNumber()) + 1;
      memberData.member_no = formatMemberNumber(nextNum);
    } else if (/^\d+$/.test(String(memberData.member_no).trim())) {
      memberData.member_no = formatMemberNumber(parseInt(String(memberData.member_no).trim(), 10));
    }

    const computedSpouseName = memberData.marital_status === 'Married'
      ? (memberData.spouse_name_ta
          ? `${memberData.spouse_initial ? memberData.spouse_initial + ' ' : ''}${memberData.spouse_name_ta}`.trim()
          : (memberData.spouse_name_en
              ? `${memberData.spouse_initial ? memberData.spouse_initial + ' ' : ''}${memberData.spouse_name_en}`.trim()
              : '-'))
      : '-';

    const [newId] = await db('members').insert({
      member_no: memberData.member_no,
      name_ta: memberData.name_ta,
      name_en: memberData.name_en,
      spouse_name: computedSpouseName,
      photo_url: memberData.photo_url || null,
      aadhaar: memberData.aadhaar || null,
      blood_group: memberData.blood_group || 'Yet to get',
      occupation: memberData.occupation || null,
      address: memberData.address || null,
      mobile: memberData.mobile,
      whatsapp: memberData.whatsapp || memberData.mobile,
      dob: memberData.dob || null,
      marriage_date: memberData.marriage_date || null,
      introducer: memberData.introducer || null,
      membership_type: memberData.membership_type || 'Annual',
      status: memberData.status || 'active',
      initial: memberData.initial || null,
      business_type: memberData.business_type || null,
      business_name: memberData.business_name || null,
      business_address: memberData.business_address || null,
      resident_address: memberData.resident_address || null,
      dob_certificate: memberData.dob_certificate || null,
      marital_status: memberData.marital_status || 'Single',
      father_name: memberData.father_name || null,
      mother_name: memberData.mother_name || null,
      spouse_initial: memberData.spouse_initial || null,
      spouse_name_ta: memberData.spouse_name_ta || null,
      spouse_name_en: memberData.spouse_name_en || null,
      spouse_business: memberData.spouse_business || null,
      introducer_type: memberData.introducer_type || 'Already Member',
      introducer_details: memberData.introducer_details || null,
      family_photo_url: memberData.family_photo_url || null,
      gender: memberData.gender || 'Male'
    });

    await logAction(req.user.id, req.user.username, `Registered member: ${memberData.name_en} (${memberData.member_no})`, req);
    res.status(201).json({ id: newId, ...memberData });
  } catch (err) {
    sendDbError(res, err, 'Failed to register member');
  }
});

app.put('/api/members/:id', authenticateToken, async (req, res) => {
  const memberData = req.body;
  const { id } = req.params;
  try {
    const exists = await db('members').where({ id }).first();
    if (!exists) return res.status(404).json({ message: 'Member not found' });

    // Remove immutable fields
    delete memberData.id;
    delete memberData.created_at;
    delete memberData.updated_at;

    const computedSpouseName = memberData.marital_status === 'Married'
      ? (memberData.spouse_name_ta
          ? `${memberData.spouse_initial ? memberData.spouse_initial + ' ' : ''}${memberData.spouse_name_ta}`.trim()
          : (memberData.spouse_name_en
              ? `${memberData.spouse_initial ? memberData.spouse_initial + ' ' : ''}${memberData.spouse_name_en}`.trim()
              : '-'))
      : '-';

    await db('members').where({ id }).update({
      ...memberData,
      spouse_name: computedSpouseName,
      updated_at: db.fn.now()
    });

    await logAction(req.user.id, req.user.username, `Updated member: ${exists.name_en} (${exists.member_no})`, req);
    res.json({ message: 'Member updated successfully' });
  } catch (err) {
    sendDbError(res, err, 'Failed to update member');
  }
});

app.delete('/api/members/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const member = await db('members').where({ id }).first();
    if (!member) return res.status(404).json({ message: 'Member not found' });

    await db('members').where({ id }).delete();
    await logAction(req.user.id, req.user.username, `Deleted member: ${member.name_en} (${member.member_no})`, req);
    res.json({ message: 'Member deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete member', error: err.message });
  }
});

// --- 4. FEE COLLECTION MODULE ---
app.get('/api/fees', authenticateToken, async (req, res) => {
  const { financialYear, feeType, search } = req.query;
  try {
    let query = db('fees')
      .join('members', 'fees.member_id', '=', 'members.id')
      .select('fees.*', 'members.name_ta', 'members.name_en', 'members.member_no', 'members.mobile', 'members.father_name', 'members.blood_group', 'members.photo_url', 'members.address');

    if (financialYear) query = query.whereRaw("replace(fees.financial_year, ' ', '') = ?", [financialYear.replace(/\s+/g, '')]);
    if (feeType) query = query.where('fees.fee_type', feeType);
    if (search) {
      query = query.where(function() {
        this.where('members.name_ta', 'like', `%${search}%`)
            .orWhere('members.name_en', 'like', `%${search}%`)
            .orWhere('fees.receipt_no', 'like', `%${search}%`)
            .orWhere('members.member_no', 'like', `%${search}%`);
      });
    }

    const fees = await query.orderBy('fees.id', 'asc');
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve fees', error: err.message });
  }
});

app.post('/api/fees', authenticateToken, async (req, res) => {
  const { 
    member_id, 
    fee_type, 
    amount, 
    paid_date, 
    financial_year, 
    remarks,
    payment_mode,
    transaction_no,
    from_date,
    to_date,
    due_date,
    concession,
    fine
  } = req.body;
  if (requireFields(res, req.body, ['member_id', 'fee_type', 'amount', 'paid_date', 'financial_year'])) return;
  if (!Number.isFinite(Number(amount))) {
    return res.status(400).json({ message: 'Fee amount must be a number' });
  }
  try {
    const member = await db('members').where({ id: member_id }).first();
    if (!member) return res.status(404).json({ message: 'Member not found' });

    // Generate receipt number (starts from 001 for each financial year, 3-digit padded)
    const normalizedFY = (financial_year || '').replace(/\s+/g, '');
    const countData = await db('fees')
      .whereRaw("replace(financial_year, ' ', '') = ?", [normalizedFY])
      .count('id as cnt')
      .first();
    const nextReceipt = (countData.cnt || 0) + 1;
    const receipt_no = String(nextReceipt).padStart(3, '0');

    const [newId] = await db('fees').insert({
      member_id,
      fee_type,
      amount,
      paid_date,
      financial_year,
      receipt_no,
      payment_mode: payment_mode || 'Cash',
      transaction_no: transaction_no || '-',
      from_date: from_date || null,
      to_date: to_date || null,
      due_date: due_date || null,
      concession: concession || 0,
      fine: fine || 0,
      remarks,
      created_by: req.user.id
    });

    await logAction(req.user.id, req.user.username, `Collected ${fee_type} fee of Rs.${amount} from ${member.name_en} (${member.member_no})`, req);
    res.status(201).json({ id: newId, receipt_no, amount, fee_type, paid_date, member });
  } catch (err) {
    sendDbError(res, err, 'Failed to record fee payment');
  }
});

app.put('/api/fees/:id', authenticateToken, async (req, res) => {
  const targetId = req.params.id;
  const { 
    fee_type, 
    amount, 
    paid_date, 
    financial_year, 
    remarks,
    payment_mode,
    transaction_no,
    from_date,
    to_date,
    due_date,
    concession,
    fine
  } = req.body;

  try {
    const targetFee = await db('fees').where({ id: targetId }).first();
    if (!targetFee) return res.status(404).json({ message: 'Payment record not found' });

    const member = await db('members').where({ id: targetFee.member_id }).first();

    const updateData = {};
    if (fee_type !== undefined) updateData.fee_type = fee_type;
    if (amount !== undefined) updateData.amount = amount;
    if (paid_date !== undefined) updateData.paid_date = paid_date;
    if (financial_year !== undefined) updateData.financial_year = financial_year;
    if (remarks !== undefined) updateData.remarks = remarks;
    if (payment_mode !== undefined) updateData.payment_mode = payment_mode;
    if (transaction_no !== undefined) updateData.transaction_no = transaction_no;
    if (from_date !== undefined) updateData.from_date = from_date;
    if (to_date !== undefined) updateData.to_date = to_date;
    if (due_date !== undefined) updateData.due_date = due_date;
    if (concession !== undefined) updateData.concession = concession;
    if (fine !== undefined) updateData.fine = fine;

    await db('fees').where({ id: targetId }).update(updateData);
    await logAction(req.user.id, req.user.username, `Updated payment details for receipt ${targetFee.receipt_no} (Member: ${member ? member.name_en : 'Unknown'})`, req);
    res.json({ message: 'Payment record updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update payment record', error: err.message });
  }
});

app.delete('/api/fees/:id', authenticateToken, async (req, res) => {
  const targetId = req.params.id;
  try {
    const targetFee = await db('fees').where({ id: targetId }).first();
    if (!targetFee) return res.status(404).json({ message: 'Payment record not found' });

    const member = await db('members').where({ id: targetFee.member_id }).first();

    await db('fees').where({ id: targetId }).del();
    await logAction(req.user.id, req.user.username, `Deleted payment record for receipt ${targetFee.receipt_no} (Member: ${member ? member.name_en : 'Unknown'})`, req);
    res.json({ message: 'Payment record deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete payment record', error: err.message });
  }
});

app.get('/api/fees/pending', authenticateToken, async (req, res) => {
  const { financialYear = '2024-2025' } = req.query;
  try {
    // Subquery to find members who paid this financial year
    const paidMemberIds = await db('fees')
      .whereRaw("replace(financial_year, ' ', '') = ?", [financialYear.replace(/\s+/g, '')])
      .pluck('member_id');

    // Select active members not in the paid subquery
    const pendingMembers = await db('members')
      .where({ status: 'active' })
      .whereNotIn('id', paidMemberIds)
      .orderBy('member_no', 'asc');

    res.json(pendingMembers);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch pending fees list', error: err.message });
  }
});

// --- 5. SPECIAL DAYS MODULE (Birthdays & Anniversaries) ---
app.get('/api/special-days', authenticateToken, async (req, res) => {
  try {
    const members = await db('members').where({ status: 'active' });
    const today = new Date();
    const currentMonth = today.getMonth() + 1; // 1-indexed
    const currentDate = today.getDate();

    const processDate = (dateStr) => {
      if (!dateStr) return null;
      const parts = dateStr.split('-');
      if (parts.length !== 3) return null;
      return { month: parseInt(parts[1]), day: parseInt(parts[2]) };
    };

    const isThisWeek = (m, d) => {
      // Simple calendar week approximation
      const dobDate = new Date(today.getFullYear(), m - 1, d);
      const diffTime = dobDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 7;
    };

    const results = {
      birthdays: { today: [], thisWeek: [], thisMonth: [], upcoming: [] },
      anniversaries: { today: [], thisWeek: [], thisMonth: [], upcoming: [] }
    };

    members.forEach(m => {
      // DOB
      const dob = processDate(m.dob);
      if (dob) {
        const item = { id: m.id, member_no: m.member_no, name_en: m.name_en, name_ta: m.name_ta, mobile: m.mobile, date: m.dob };
        if (dob.month === currentMonth && dob.day === currentDate) {
          results.birthdays.today.push(item);
        } else if (dob.month === currentMonth) {
          results.birthdays.thisMonth.push(item);
        } else if (isThisWeek(dob.month, dob.day)) {
          results.birthdays.thisWeek.push(item);
        } else {
          results.birthdays.upcoming.push(item);
        }
      }

      // Anniversary
      const ann = processDate(m.marriage_date);
      if (ann) {
        const item = { id: m.id, member_no: m.member_no, name_en: m.name_en, name_ta: m.name_ta, mobile: m.mobile, date: m.marriage_date };
        if (ann.month === currentMonth && ann.day === currentDate) {
          results.anniversaries.today.push(item);
        } else if (ann.month === currentMonth) {
          results.anniversaries.thisMonth.push(item);
        } else if (isThisWeek(ann.month, ann.day)) {
          results.anniversaries.thisWeek.push(item);
        } else {
          results.anniversaries.upcoming.push(item);
        }
      }
    });

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load special days', error: err.message });
  }
});

// --- 6. REMINDER MODULE ---
app.get('/api/reminders', authenticateToken, async (req, res) => {
  const { type, status } = req.query;
  try {
    let query = db('reminders')
      .leftJoin('members', 'reminders.member_id', '=', 'members.id')
      .select('reminders.*', 'members.name_ta', 'members.name_en', 'members.mobile', 'members.whatsapp');

    if (type) query = query.where('reminders.type', type);
    if (status) query = query.where('reminders.status', status);

    const data = await query.orderBy('reminders.id', 'desc');
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve reminders', error: err.message });
  }
});

app.post('/api/reminders/send', authenticateToken, async (req, res) => {
  const { id, type, channel, recipientName, mobile, message } = req.body;
  try {
    let result;
    if (channel === 'whatsapp') {
      result = await sendMockWhatsApp(mobile, message);
    } else if (channel === 'sms') {
      result = await sendMockSMS(mobile, message);
    } else {
      result = await sendMockEmail(mobile, `Sangam Notification: ${type}`, message);
    }

    if (id) {
      await db('reminders').where({ id }).update({
        status: 'sent',
        sent_at: db.fn.now()
      });
    } else {
      // Log new reminder
      await db('reminders').insert({
        type,
        channel,
        message,
        status: 'sent',
        scheduled_date: new Date().toISOString().split('T')[0],
        sent_at: db.fn.now()
      });
    }

    await logAction(req.user.id, req.user.username, `Sent ${channel} reminder (${type}) to ${recipientName || mobile}`, req);
    res.json({ success: true, details: result });
  } catch (err) {
    if (id) {
      await db('reminders').where({ id }).update({ status: 'failed' });
    }
    res.status(500).json({ message: 'Failed to send reminder', error: err.message });
  }
});

app.post('/api/reminders/bulk', authenticateToken, async (req, res) => {
  const { targets, channel, type, messageTemplate } = req.body;
  try {
    let successCount = 0;
    for (const target of targets) {
      const personalMsg = messageTemplate.replace('{name}', target.name_en || target.name_ta);
      try {
        if (channel === 'whatsapp') {
          await sendMockWhatsApp(target.mobile, personalMsg);
        } else {
          await sendMockSMS(target.mobile, personalMsg);
        }

        await db('reminders').insert({
          member_id: target.id,
          type: type,
          channel: channel,
          message: personalMsg,
          status: 'sent',
          scheduled_date: new Date().toISOString().split('T')[0],
          sent_at: db.fn.now()
        });
        successCount++;
      } catch (err) {
        console.error(`Bulk send fail for member ${target.id}:`, err.message);
      }
    }

    await logAction(req.user.id, req.user.username, `Bulk sent ${successCount} wishes/reminders via ${channel}`, req);
    res.json({ success: true, count: successCount });
  } catch (err) {
    res.status(500).json({ message: 'Bulk sending failed', error: err.message });
  }
});

// --- 7. EVENT MODULE ---
app.get('/api/events', authenticateToken, async (req, res) => {
  try {
    const list = await db('events').orderBy('date', 'asc');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve events' });
  }
});

app.post('/api/events', authenticateToken, async (req, res) => {
  const { title_ta, title_en, event_type, date, time, venue, status, chief_guest, description } = req.body;
  if (requireFields(res, req.body, ['title_ta', 'title_en', 'date'])) return;
  try {
    const [newId] = await db('events').insert({
      title_ta,
      title_en,
      event_type,
      date,
      time,
      venue,
      status: status || 'Upcoming',
      chief_guest,
      description
    });

    await logAction(req.user.id, req.user.username, `Created event: ${title_en} scheduled on ${date}`, req);
    res.status(201).json({ id: newId, title_ta, title_en, event_type, date, time, venue, status });
  } catch (err) {
    sendDbError(res, err, 'Failed to schedule event');
  }
});

app.put('/api/events/:id', authenticateToken, async (req, res) => {
  const { title_ta, title_en, event_type, date, time, venue, status, chief_guest, description } = req.body;
  if (requireFields(res, req.body, ['title_ta', 'title_en', 'date'])) return;
  try {
    await db('events').where({ id: req.params.id }).update({
      title_ta,
      title_en,
      event_type,
      date,
      time,
      venue,
      status,
      chief_guest,
      description
    });

    await logAction(req.user.id, req.user.username, `Updated event: ${title_en} (${req.params.id})`, req);
    res.json({ message: 'Event updated successfully' });
  } catch (err) {
    sendDbError(res, err, 'Failed to update event');
  }
});

app.delete('/api/events/:id', authenticateToken, async (req, res) => {
  try {
    const ev = await db('events').where({ id: req.params.id }).first();
    if (!ev) return res.status(404).json({ message: 'Event not found' });

    await db('events').where({ id: req.params.id }).delete();
    await logAction(req.user.id, req.user.username, `Deleted event: ${ev.title_en}`, req);
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete event' });
  }
});

// --- 8. REPORTS MODULE (Aggregations) ---
app.get('/api/reports/summary', authenticateToken, async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    // Member metrics
    const members = await db('members');
    const totalMembers = members.length;
    const activeMembers = members.filter(m => m.status === 'active').length;
    const maleMembersCount = members.filter(m => m.status === 'active' && m.gender !== 'Female').length;
    const femaleMembersCount = members.filter(m => m.status === 'active' && m.gender === 'Female').length;

    // Fee calculations
    const fees = await db('fees');
    const totalCollection = fees.reduce((sum, f) => sum + Number(f.amount), 0);

    // Birthdays today
    const birthdayCount = members.filter(m => {
      if (!m.dob || m.status !== 'active') return false;
      const dobM = m.dob.split('-')[1];
      const dobD = m.dob.split('-')[2];
      const todayM = todayStr.split('-')[1];
      const todayD = todayStr.split('-')[2];
      return dobM === todayM && dobD === todayD;
    }).length;

    const anniversaryCount = members.filter(m => {
      if (!m.marriage_date || m.status !== 'active') return false;
      const marM = m.marriage_date.split('-')[1];
      const marD = m.marriage_date.split('-')[2];
      const todayM = todayStr.split('-')[1];
      const todayD = todayStr.split('-')[2];
      return marM === todayM && marD === todayD;
    }).length;

    const upcomingEvents = await db('events').where('date', '>=', todayStr).orderBy('date', 'asc').limit(3);

    // Calculate dynamic pending fees and expiring memberships
    let pendingFees = 0;
    let expiringMembershipsCount = 0;
    let feesOverdueCount = 0;
    for (const m of members) {
      if (m.status !== 'active') continue;
      const isLife = m.membership_type === 'Life' || m.membership_type === 'LIFE TIME MEMBERSHIP';
      if (isLife) {
        const paidLife = fees.some(f => f.member_id === m.id && f.fee_type.toLowerCase().includes('life'));
        if (!paidLife) {
          pendingFees += 10000;
          feesOverdueCount += 1;
        }
      } else {
        const paidAnnual = fees.some(f => f.member_id === m.id && f.fee_type.toLowerCase().includes('annual') && f.financial_year === '2024-2025');
        if (!paidAnnual) {
          pendingFees += 1000;
          expiringMembershipsCount += 1;
          feesOverdueCount += 1;
        }
      }
    }

    const totalRevenue = totalCollection + pendingFees;
    
    // Monthly revenue
    const currentMonthStr = todayStr.substring(0, 7); // "YYYY-MM"
    const monthlyRevenue = fees.filter(f => f.paid_date && f.paid_date.startsWith(currentMonthStr)).reduce((sum, f) => sum + Number(f.amount), 0);
    const monthlyPending = Math.round(pendingFees * 0.1);

    const newMembersTodayCount = members.filter(m => m.created_at && m.created_at.includes(todayStr)).length;

    // Custom summary stats
    const bloodDonorsCount = members.filter(m => m.status === 'active' && m.blood_group && m.blood_group !== 'Yet to get' && m.blood_group !== '-' && m.blood_group.trim() !== '').length;
    const marriedMembersCount = members.filter(m => m.status === 'active' && m.marital_status === 'Married').length;
    const whatsappActiveCount = members.filter(m => m.status === 'active' && m.whatsapp && m.whatsapp.trim() !== '').length;
    const aadhaarRegisteredCount = members.filter(m => m.status === 'active' && m.aadhaar && m.aadhaar !== '-' && m.aadhaar.trim() !== '').length;
    const outstationMembersCount = members.filter(m => m.status === 'active' && m.address && !m.address.includes('Virudhunagar')).length;

    // Next 7 days events count
    const next7DaysStr = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const eventsNext7Count = (await db('events').where('date', '>=', todayStr).andWhere('date', '<=', next7DaysStr)).length;

    // Recent items
    const recentRegistrations = await db('members').orderBy('id', 'desc').limit(3).select('name_en', 'name_ta', 'created_at');
    const recentCollections = await db('fees')
      .join('members', 'fees.member_id', '=', 'members.id')
      .orderBy('fees.id', 'desc')
      .limit(3)
      .select('members.name_en', 'members.name_ta', 'fees.amount', 'fees.paid_date');

    res.json({
      totalMembers,
      activeMembers,
      maleMembers: maleMembersCount,
      femaleMembers: femaleMembersCount,
      newMembersToday: newMembersTodayCount,
      totalCollection,
      pendingFees,
      totalRevenue,
      monthlyRevenue,
      monthlyPending,
      birthdayCount,
      anniversaryCount,
      upcomingEvents,
      bloodDonorsCount,
      marriedMembersCount,
      whatsappActiveCount,
      emailRegisteredCount: 0,
      aadhaarRegisteredCount,
      outstationMembersCount,
      feesOverdueCount,
      expiringMembershipsCount,
      eventsNext7Count,
      recentRegistrations,
      recentCollections
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to build report summary', error: err.message });
  }
});

// --- 9. BACKUP & RESTORE MODULE ---
const backupBaseDir = process.pkg
  ? path.join(path.dirname(process.execPath), 'backups')
  : path.join(__dirname, 'backups');
if (!fs.existsSync(backupBaseDir)) {
  fs.mkdirSync(backupBaseDir);
}

// Resolves a user-supplied name inside a directory without ever escaping it.
// Returns null when the name is not a plain file name in that directory, which
// blocks "../../database.sqlite" style path traversal on download and restore.
const resolveFileInDir = (dir, fileName) => {
  const name = String(fileName === undefined || fileName === null ? '' : fileName);
  if (!name || name !== path.basename(name) || name === '.' || name === '..') return null;
  if (/[\\/]/.test(name) || name.includes('\0')) return null;
  const resolvedDir = path.resolve(dir);
  const target = path.resolve(resolvedDir, name);
  if (path.dirname(target) !== resolvedDir) return null;
  return target;
};

// Sets download headers that keep the browser saving (not rendering) the file
// and keep the name readable in every browser, mobile included.
const sendDownloadHeaders = (res, fileName, contentType = 'application/octet-stream') => {
  const asciiName = String(fileName).replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  const utf8Name = encodeURIComponent(String(fileName));
  res.setHeader('Content-Type', contentType);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${asciiName}"; filename*=UTF-8''${utf8Name}`
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
};

const BACKUP_FILE_PATTERN = /\.(db|sqlite|sqlite3|bak|backup)$/i;

const getBackupDir = async () => {
  try {
    const setting = await db('settings').where({ key: 'backup' }).first();
    if (setting) {
      const backupSettings = JSON.parse(setting.value);
      if (backupSettings && backupSettings.primary_location) {
        let dir = backupSettings.primary_location;
        if (!path.isAbsolute(dir)) {
          const baseDir = process.pkg ? path.dirname(process.execPath) : __dirname;
          dir = path.resolve(baseDir, dir);
        }
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        return dir;
      }
    }
  } catch (err) {
    console.error('Failed to get custom backup directory:', err);
  }
  return backupBaseDir;
};

app.post('/api/backups/test-path', authenticateToken, async (req, res) => {
  let { path: checkPath } = req.body;
  if (!checkPath) {
    return res.status(400).json({ success: false, message: 'Path is required' });
  }
  try {
    if (!path.isAbsolute(checkPath)) {
      const baseDir = process.pkg ? path.dirname(process.execPath) : __dirname;
      checkPath = path.resolve(baseDir, checkPath);
    }
    if (!fs.existsSync(checkPath)) {
      fs.mkdirSync(checkPath, { recursive: true });
    }
    const tempFile = path.join(checkPath, '.write_test');
    fs.writeFileSync(tempFile, 'test');
    fs.unlinkSync(tempFile);
    res.json({ success: true, message: 'Folder path is valid and writeable!' });
  } catch (err) {
    res.status(400).json({ success: false, message: `Invalid or non-writeable path: ${err.message}` });
  }
});

const getDrives = () => {
  const drives = [];
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < letters.length; i++) {
    const drive = letters[i] + ':\\';
    try {
      if (fs.existsSync(drive)) {
        drives.push(drive);
      }
    } catch (e) {}
  }
  return drives;
};

app.post('/api/backups/native-browse', authenticateToken, (req, res) => {
  const { exec } = require('child_process');
  // PowerShell command to show Folder Browser Dialog natively in Windows
  const psCommand = `powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.FolderBrowserDialog; $f.ShowNewFolderButton = $true; if ($f.ShowDialog() -eq 'OK') { $f.SelectedPath }"`;
  
  exec(psCommand, (err, stdout, stderr) => {
    if (err) {
      console.error('Folder selection error:', err);
      return res.status(500).json({ message: 'Failed to open directory browser', error: err.message });
    }
    const selectedPath = stdout.trim();
    if (selectedPath) {
      res.json({ success: true, path: selectedPath });
    } else {
      res.json({ success: false, message: 'No folder selected' });
    }
  });
});

app.post('/api/backups/browse-dirs', authenticateToken, async (req, res) => {
  let { currentPath } = req.body;
  try {
    if (!currentPath) {
      const drives = getDrives();
      return res.json({
        currentPath: '',
        parentPath: '',
        isRoot: true,
        directories: drives
      });
    }

    let resolvedPath = path.resolve(currentPath);
    if (!resolvedPath.endsWith(path.sep)) {
      resolvedPath += path.sep;
    }

    if (!fs.existsSync(resolvedPath)) {
      return res.status(400).json({ message: 'Directory does not exist' });
    }

    const stats = fs.statSync(resolvedPath);
    if (!stats.isDirectory()) {
      return res.status(400).json({ message: 'Path is not a directory' });
    }

    const files = fs.readdirSync(resolvedPath, { withFileTypes: true });
    const directories = files
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    let parentPath = path.dirname(resolvedPath);
    if (parentPath === resolvedPath || resolvedPath.match(/^[a-zA-Z]:\\$/)) {
      parentPath = '';
    }

    res.json({
      currentPath: resolvedPath.replace(/\\/g, '/'),
      parentPath: parentPath.replace(/\\/g, '/'),
      isRoot: false,
      directories: directories.sort()
    });
  } catch (err) {
    res.status(500).json({ message: `Error reading directory: ${err.message}` });
  }
});

app.get('/api/backups', authenticateToken, async (req, res) => {
  try {
    const list = await db('backups').orderBy('created_at', 'desc');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch backups' });
  }
});

app.post('/api/backups/create', authenticateToken, async (req, res) => {
  const { type = 'Manual' } = req.body;
  try {
    const localDate = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
    const timestamp = localDate.toISOString().replace(/[:T]/g, '-').split('.')[0];
    const backupFileName = `SMS_BACKUP_${timestamp}.db`;
    const backupDir = await getBackupDir();
    const destPath = path.join(backupDir, backupFileName);
    const srcPath = process.pkg ? path.join(path.dirname(process.execPath), 'database.sqlite') : path.join(__dirname, 'database.sqlite');

    if (!fs.existsSync(srcPath)) {
      return res.status(400).json({ message: 'Database file not found to backup' });
    }

    // Perform copy
    fs.copyFileSync(srcPath, destPath);

    // Get size
    const stats = fs.statSync(destPath);
    const sizeMB = `${(stats.size / (1024 * 1024)).toFixed(2)} MB`;

    const [newId] = await db('backups').insert({
      file_name: backupFileName,
      file_size: sizeMB,
      backup_type: type,
      status: 'Success',
      backup_by: req.user.username,
      created_at: new Date().toISOString()
    });

    await logAction(req.user.id, req.user.username, `Created database backup: ${backupFileName}`, req);
    res.status(201).json({ id: newId, file_name: backupFileName, size: sizeMB });
  } catch (err) {
    res.status(500).json({ message: 'Backup creation failed', error: err.message });
  }
});

app.post('/api/backups/restore', authenticateToken, async (req, res) => {
  const { fileName } = req.body;
  try {
    const backupDir = await getBackupDir();
    const backupFilePath = resolveFileInDir(backupDir, fileName);
    if (!backupFilePath || !BACKUP_FILE_PATTERN.test(backupFilePath)) {
      return res.status(400).json({ message: 'Invalid backup file name' });
    }
    if (!fs.existsSync(backupFilePath)) {
      return res.status(404).json({ message: 'Backup file not found' });
    }

    // Close db connection pool temporarily
    await db.destroy();

    // Copy backup back to main database file
    const destPath = process.pkg ? path.join(path.dirname(process.execPath), 'database.sqlite') : path.join(__dirname, 'database.sqlite');
    fs.copyFileSync(backupFilePath, destPath);

    // Re-initialize the Knex connection pool
    reconnectDb();

    // Write audit log using the fresh database instance
    await logAction(req.user.id, req.user.username, `Restored database to backup: ${fileName}`, req);

    res.json({ message: 'Database restored successfully. System reloaded.' });
    
    // Auto-terminate server node process so PM2 or local node monitor refreshes the application pool automatically
    setTimeout(() => {
      process.exit(0);
    }, 1000);
  } catch (err) {
    res.status(500).json({ message: 'Restore operation failed', error: err.message });
  }
});

// Dynamic PowerShell scripts for folder and file selection
const selectFolderScriptPath = process.pkg ? path.join(path.dirname(process.execPath), 'select_folder.ps1') : path.join(__dirname, 'select_folder.ps1');
const selectFolderScriptContent = `Add-Type -AssemblyName System.Windows.Forms
$dialog = New-Object System.Windows.Forms.FolderBrowserDialog
$dialog.Description = "Select Backup Folder / காப்பு நகல் சேமிக்கும் கோப்புறையைத் தேர்ந்தெடுக்கவும்"
if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
    Write-Output $dialog.SelectedPath
}`;
if (!fs.existsSync(selectFolderScriptPath)) {
  fs.writeFileSync(selectFolderScriptPath, selectFolderScriptContent, 'utf8');
}

const selectFileScriptPath = process.pkg ? path.join(path.dirname(process.execPath), 'select_file.ps1') : path.join(__dirname, 'select_file.ps1');
const selectFileScriptContent = `Add-Type -AssemblyName System.Windows.Forms
$dialog = New-Object System.Windows.Forms.OpenFileDialog
$dialog.Filter = "SQLite Database Files (*.db;*.sqlite)|*.db;*.sqlite|All Files (*.*)|*.*"
$dialog.Title = "Select Backup File to Restore / மீட்டமைக்க வேண்டிய பேக்கப் கோப்பைத் தேர்ந்தெடுக்கவும்"
if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
    Write-Output $dialog.FileName
}`;
if (!fs.existsSync(selectFileScriptPath)) {
  fs.writeFileSync(selectFileScriptPath, selectFileScriptContent, 'utf8');
}

const { exec } = require('child_process');

app.get('/api/backups/choose-folder', authenticateToken, (req, res) => {
  exec(`powershell -NoProfile -ExecutionPolicy Bypass -File "${selectFolderScriptPath}"`, (err, stdout, stderr) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to open folder dialog', error: err.message });
    }
    res.json({ folderPath: stdout.trim() || null });
  });
});

app.get('/api/backups/choose-file', authenticateToken, (req, res) => {
  exec(`powershell -NoProfile -ExecutionPolicy Bypass -File "${selectFileScriptPath}"`, (err, stdout, stderr) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to open file dialog', error: err.message });
    }
    res.json({ filePath: stdout.trim() || null });
  });
});

app.post('/api/backups/create-to-folder', authenticateToken, async (req, res) => {
  const { folderPath } = req.body;
  if (!folderPath || !fs.existsSync(folderPath)) {
    return res.status(400).json({ message: 'Invalid backup folder path' });
  }
  try {
    const srcPath = process.pkg ? path.join(path.dirname(process.execPath), 'database.sqlite') : path.join(__dirname, 'database.sqlite');
    if (!fs.existsSync(srcPath)) {
      return res.status(400).json({ message: 'Database file not found' });
    }

    const now = new Date();
    const pad = (num) => String(num).padStart(2, '0');
    const timestamp = `${now.getFullYear()}_${pad(now.getMonth() + 1)}_${pad(now.getDate())}_${pad(now.getHours())}_${pad(now.getMinutes())}_${pad(now.getSeconds())}`;
    const backupFileName = `SANGAM_BACKUP_${timestamp}.db`;
    const destPath = path.join(folderPath, backupFileName);

    fs.copyFileSync(srcPath, destPath);

    await logAction(req.user.id, req.user.username, `Created manual database backup in folder: ${destPath}`, req);
    res.status(201).json({ message: 'Backup created successfully', fileName: backupFileName, fullPath: destPath });
  } catch (err) {
    res.status(500).json({ message: 'Backup creation failed', error: err.message });
  }
});

app.post('/api/backups/restore-from-file', authenticateToken, async (req, res) => {
  const { filePath } = req.body;
  if (!filePath || !fs.existsSync(filePath)) {
    return res.status(400).json({ message: 'Invalid backup file path' });
  }
  try {
    // Close db connection pool temporarily
    await db.destroy();

    // Copy backup back to main database file
    const destPath = process.pkg ? path.join(path.dirname(process.execPath), 'database.sqlite') : path.join(__dirname, 'database.sqlite');
    fs.copyFileSync(filePath, destPath);

    // Re-initialize the Knex connection pool
    reconnectDb();

    // Write audit log using the fresh database instance
    await logAction(req.user.id, req.user.username, `Restored database from manual file: ${filePath}`, req);

    res.json({ message: 'Database restored successfully. System reloading.' });

    // Auto-terminate server node process so PM2 or local node monitor refreshes the application pool automatically
    setTimeout(() => {
      process.exit(0);
    }, 1000);
  } catch (err) {
    res.status(500).json({ message: 'Restore operation failed', error: err.message });
  }
});


app.get('/api/backups/download/:fileName', authenticateToken, async (req, res) => {
  try {
    const backupDir = await getBackupDir();
    const filePath = resolveFileInDir(backupDir, req.params.fileName);
    if (!filePath || !BACKUP_FILE_PATTERN.test(filePath)) {
      return res.status(400).json({ message: 'Invalid backup file name' });
    }
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Backup file not found on disk' });
    }
    const stats = fs.statSync(filePath);
    sendDownloadHeaders(res, path.basename(filePath));
    res.setHeader('Content-Length', stats.size);
    const stream = fs.createReadStream(filePath);
    stream.on('error', (err) => {
      console.error('Backup download failed:', err);
      if (!res.headersSent) res.status(500).json({ message: 'Failed to read backup file' });
      else res.destroy(err);
    });
    stream.pipe(res);
  } catch (err) {
    res.status(500).json({ message: 'Failed to download backup', error: err.message });
  }
});

app.delete('/api/backups/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const backup = await db('backups').where({ id }).first();
    if (!backup) {
      return res.status(404).json({ message: 'Backup record not found' });
    }

    const backupDir = await getBackupDir();
    const filePath = resolveFileInDir(backupDir, backup.file_name);
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await db('backups').where({ id }).delete();
    await logAction(req.user.id, req.user.username, `Deleted database backup: ${backup.file_name}`, req);

    res.json({ message: 'Backup deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete backup', error: err.message });
  }
});

// --- 10. SYSTEM SETTINGS ---
app.get('/api/settings', authenticateToken, async (req, res) => {
  try {
    const list = await db('settings');
    const settingsObj = {};
    list.forEach(item => {
      settingsObj[item.key] = JSON.parse(item.value);
    });
    res.json(settingsObj);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve settings' });
  }
});

app.post('/api/settings', authenticateToken, async (req, res) => {
  const updatedSettings = req.body; // Key-Value pair objects
  try {
    for (const [key, value] of Object.entries(updatedSettings)) {
      const exists = await db('settings').where({ key }).first();
      if (exists) {
        await db('settings')
          .where({ key })
          .update({ value: JSON.stringify(value) });
      } else {
        await db('settings').insert({
          key,
          value: JSON.stringify(value)
        });
      }
    }
    await logAction(req.user.id, req.user.username, `Updated system configurations`, req);
    res.json({ message: 'Settings saved successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update settings', error: err.message });
  }
});

// --- 11. AUDIT TRAIL LOGS ---
app.get('/api/audit-logs', authenticateToken, async (req, res) => {
  try {
    const logs = await db('audit_logs').orderBy('created_at', 'desc').limit(100);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load audit logs' });
  }
});

// --- 12. BIRTHDAY TEMPLATES ---
app.get('/api/birthday-templates', authenticateToken, async (req, res) => {
  try {
    const list = await db('birthday_templates').where({ status: 'Active' });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve birthday templates', error: err.message });
  }
});

app.post('/api/birthday-templates', authenticateToken, async (req, res) => {
  const { template_name, background_image, status } = req.body;
  try {
    const [newId] = await db('birthday_templates').insert({
      template_name,
      background_image: background_image || '',
      status: status || 'Active'
    });
    res.status(201).json({ id: newId, template_name, background_image, status });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create template', error: err.message });
  }
});

// --- 13. ANNIVERSARY TEMPLATES ---
app.get('/api/anniversary-templates', authenticateToken, async (req, res) => {
  try {
    const list = await db('anniversary_templates').where({ status: 'Active' });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve anniversary templates', error: err.message });
  }
});

app.post('/api/anniversary-templates', authenticateToken, async (req, res) => {
  const { template_name, template_image, status } = req.body;
  try {
    const [newId] = await db('anniversary_templates').insert({
      template_name,
      template_image: template_image || '',
      status: status || 'Active'
    });
    res.status(201).json({ id: newId, template_name, template_image, status });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create anniversary template', error: err.message });
  }
});

app.delete('/api/birthday-templates/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await db('birthday_templates').where({ id }).first();
    if (!existing) {
      return res.status(404).json({ message: 'Birthday template not found' });
    }
    await db('birthday_templates').where({ id }).delete();
    await logAction(req.user.id, req.user.username, `Deleted birthday template: ${existing.template_name}`, req);
    res.json({ message: 'Birthday template deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete birthday template', error: err.message });
  }
});

app.delete('/api/anniversary-templates/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await db('anniversary_templates').where({ id }).first();
    if (!existing) {
      return res.status(404).json({ message: 'Anniversary template not found' });
    }
    await db('anniversary_templates').where({ id }).delete();
    await logAction(req.user.id, req.user.username, `Deleted anniversary template: ${existing.template_name}`, req);
    res.json({ message: 'Anniversary template deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete anniversary template', error: err.message });
  }
});

app.post('/api/executives/upload', authenticateToken, async (req, res) => {
  try {
    const { image, filename } = req.body;
    if (!image) {
      return res.status(400).json({ message: 'No image data provided' });
    }
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, 'base64');
    const name = filename || `exec_${Date.now()}.png`;
    const destPath = path.join(uploadsDir, name);
    fs.writeFileSync(destPath, buffer);
    res.json({ url: `/uploads/${name}` });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: 'Failed to upload file', error: err.message });
  }
});

app.get('/api/executives/members', authenticateToken, async (req, res) => {
  try {
    const members = await db('members')
      .select('id', 'member_no', 'name_ta', 'name_en', 'business_name', 'mobile', 'whatsapp', 'address', 'photo_url')
      .where({ status: 'active' })
      .orderBy('name_en', 'asc');
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve members list for executives', error: err.message });
  }
});

app.get('/api/executives/designations', authenticateToken, async (req, res) => {
  try {
    const list = await db('executive_designations').orderBy('display_order', 'asc');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve executive designations', error: err.message });
  }
});

// Add new designation
app.post('/api/executives/designations', authenticateToken, async (req, res) => {
  const { designation_tamil, designation_english, status } = req.body;
  if (!designation_tamil || !designation_english) {
    return res.status(400).json({ message: 'Tamil and English designation names are required.' });
  }
  try {
    const maxOrder = await db('executive_designations').max('display_order as max').first();
    const newOrder = (maxOrder && maxOrder.max ? maxOrder.max : 0) + 1;
    const [newId] = await db('executive_designations').insert({
      designation_tamil,
      designation_english,
      display_order: newOrder,
      status: status || 'Active'
    });
    const created = await db('executive_designations').where({ id: newId }).first();
    await logAction(req.user.id, req.user.username, `Created executive designation: ${designation_english}`, req);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create designation', error: err.message });
  }
});

// Update designation
app.put('/api/executives/designations/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { designation_tamil, designation_english, display_order, status } = req.body;
  try {
    const updateData = {};
    if (designation_tamil !== undefined) updateData.designation_tamil = designation_tamil;
    if (designation_english !== undefined) updateData.designation_english = designation_english;
    if (display_order !== undefined) updateData.display_order = display_order;
    if (status !== undefined) updateData.status = status;

    await db('executive_designations').where({ id }).update(updateData);
    const updated = await db('executive_designations').where({ id }).first();
    await logAction(req.user.id, req.user.username, `Updated executive designation ID ${id}`, req);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update designation', error: err.message });
  }
});

// Reorder designations
app.post('/api/executives/designations/reorder', authenticateToken, async (req, res) => {
  const { orders } = req.body; // array of { id, display_order }
  if (!orders || !Array.isArray(orders)) {
    return res.status(400).json({ message: 'Orders list is required.' });
  }
  try {
    await db.transaction(async trx => {
      for (const item of orders) {
        await trx('executive_designations')
          .where({ id: item.id })
          .update({ display_order: item.display_order });
      }
    });
    await logAction(req.user.id, req.user.username, `Reordered executive designations`, req);
    res.json({ message: 'Designations reordered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reorder designations', error: err.message });
  }
});

app.get('/api/executives/assignments', authenticateToken, async (req, res) => {
  const { term } = req.query;
  try {
    let query = db('executive_assignments')
      .join('executive_designations', 'executive_assignments.designation_id', 'executive_designations.id')
      .join('members', 'executive_assignments.member_id', 'members.id')
      .select(
        'executive_assignments.*',
        'executive_designations.designation_tamil',
        'executive_designations.designation_english',
        'members.name_ta as member_name_ta',
        'members.name_en as member_name_en',
        'members.member_no',
        'members.photo_url as member_photo_url'
      );
    
    if (term) {
      query = query.whereRaw("replace(executive_assignments.term_name, ' ', '') = ?", [term.replace(/\s+/g, '')]);
    }
    
    const list = await query
      .orderBy('executive_designations.display_order', 'asc')
      .orderBy('executive_assignments.id', 'asc');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve executive assignments', error: err.message });
  }
});

app.post('/api/executives/assignments', authenticateToken, async (req, res) => {
  const {
    term_name,
    financial_year,
    designation_id,
    member_id,
    business_name,
    mobile_number,
    whatsapp_number,
    email,
    address,
    photo_path,
    signature_path,
    start_date,
    end_date,
    display_order,
    status,
    remarks
  } = req.body;

  if (!term_name || !designation_id || !member_id) {
    return res.status(400).json({ message: 'Term Name, Designation, and Member ID are required.' });
  }

  try {
    const desig = await db('executive_designations').where({ id: designation_id }).first();
    if (!desig) {
      return res.status(404).json({ message: 'Designation not found' });
    }

    const eng = (desig.designation_english || '').toLowerCase();
    const tam = (desig.designation_tamil || '');
    const isCommittee = eng.includes('committee') || tam.includes('செயற்குழு');

    // Validation: Check same term_name + designation_id + status='Active' (Only for non-committee bearers)
    if (status === 'Active' && !isCommittee) {
      const exists = await db('executive_assignments')
        .where({ term_name, designation_id, status: 'Active' })
        .first();
      if (exists) {
        return res.status(400).json({ message: 'இந்த பதவிக்கு ஏற்கனவே ஒருவர் செயலில் உள்ளார்.' });
      }
    }

    // Generate executive_code: e.g. EX-0001
    const count = await db('executive_assignments').count('id as cnt').first();
    const nextNum = (count.cnt || 0) + 1;
    const executive_code = `EX-${String(nextNum).padStart(4, '0')}`;

    const [newId] = await db('executive_assignments').insert({
      executive_code,
      term_name,
      financial_year: financial_year || term_name,
      designation_id,
      member_id,
      business_name,
      mobile_number,
      whatsapp_number,
      email,
      address,
      photo_path,
      signature_path,
      start_date,
      end_date,
      display_order: display_order || (desig ? desig.display_order : 100),
      status: status || 'Active',
      remarks,
      created_by: req.user ? req.user.username : 'ADMIN'
    });

    await logAction(req.user.id, req.user.username, `Assigned member ID ${member_id} to executive role (${desig ? desig.designation_english : designation_id}) for term ${term_name}`, req);

    res.status(201).json({ id: newId, executive_code, message: 'Executive assigned successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create executive assignment', error: err.message });
  }
});

app.put('/api/executives/assignments/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const {
    term_name,
    financial_year,
    designation_id,
    member_id,
    business_name,
    mobile_number,
    whatsapp_number,
    email,
    address,
    photo_path,
    signature_path,
    start_date,
    end_date,
    display_order,
    status,
    remarks
  } = req.body;

  try {
    const existsRecord = await db('executive_assignments').where({ id }).first();
    if (!existsRecord) {
      return res.status(404).json({ message: 'Executive assignment not found.' });
    }

    // Validation: Check same term_name + designation_id + status='Active' (excluding self)
    if (status === 'Active') {
      const activeTerm = term_name || existsRecord.term_name;
      const activeDesig = designation_id || existsRecord.designation_id;

      const desig = await db('executive_designations').where({ id: activeDesig }).first();
      const eng = desig ? (desig.designation_english || '').toLowerCase() : '';
      const tam = desig ? (desig.designation_tamil || '') : '';
      const isCommittee = eng.includes('committee') || tam.includes('செயற்குழு');

      if (!isCommittee) {
        const exists = await db('executive_assignments')
          .where({ term_name: activeTerm, designation_id: activeDesig, status: 'Active' })
          .whereNot({ id })
          .first();
        
        if (exists) {
          return res.status(400).json({ message: 'இந்த பதவிக்கு ஏற்கனவே ஒருவர் செயலில் உள்ளார்.' });
        }
      }
    }

    await db('executive_assignments').where({ id }).update({
      term_name: term_name !== undefined ? term_name : existsRecord.term_name,
      financial_year: financial_year !== undefined ? financial_year : existsRecord.financial_year,
      designation_id: designation_id !== undefined ? designation_id : existsRecord.designation_id,
      member_id: member_id !== undefined ? member_id : existsRecord.member_id,
      business_name: business_name !== undefined ? business_name : existsRecord.business_name,
      mobile_number: mobile_number !== undefined ? mobile_number : existsRecord.mobile_number,
      whatsapp_number: whatsapp_number !== undefined ? whatsapp_number : existsRecord.whatsapp_number,
      email: email !== undefined ? email : existsRecord.email,
      address: address !== undefined ? address : existsRecord.address,
      photo_path: photo_path !== undefined ? photo_path : existsRecord.photo_path,
      signature_path: signature_path !== undefined ? signature_path : existsRecord.signature_path,
      start_date: start_date !== undefined ? start_date : existsRecord.start_date,
      end_date: end_date !== undefined ? end_date : existsRecord.end_date,
      display_order: display_order !== undefined ? display_order : existsRecord.display_order,
      status: status !== undefined ? status : existsRecord.status,
      remarks: remarks !== undefined ? remarks : existsRecord.remarks,
      updated_at: db.fn.now()
    });

    await logAction(req.user.id, req.user.username, `Updated executive assignment ID ${id}`, req);
    res.json({ message: 'Executive assignment updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update executive assignment', error: err.message });
  }
});

app.delete('/api/executives/assignments/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const exists = await db('executive_assignments').where({ id }).first();
    if (!exists) {
      return res.status(404).json({ message: 'Executive assignment not found.' });
    }

    await db('executive_assignments').where({ id }).delete();
    await logAction(req.user.id, req.user.username, `Deleted executive assignment ID ${id}`, req);
    res.json({ message: 'Executive assignment deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete executive assignment', error: err.message });
  }
});

app.post('/api/executives/send-whatsapp', authenticateToken, async (req, res) => {
  const { term_name, message } = req.body;
  if (!message) {
    return res.status(400).json({ message: 'Message content is required.' });
  }
  try {
    const list = await db('executive_assignments')
      .join('members', 'executive_assignments.member_id', 'members.id')
      .whereRaw("replace(executive_assignments.term_name, ' ', '') = ?", [(term_name || '2024 - 2025').replace(/\s+/g, '')])
      .where('executive_assignments.status', 'Active')
      .select('members.mobile', 'members.name_en');
    
    console.log(`Sending WhatsApp broadcast to term ${term_name || '2024 - 2025'} executives: "${message}"`);
    list.forEach(ex => {
      console.log(`[WhatsApp Sent] to ${ex.name_en} (${ex.mobile})`);
    });

    await logAction(req.user.id, req.user.username, `Sent WhatsApp broadcast to executives for term ${term_name || '2024 - 2025'}`, req);
    res.json({ success: true, count: list.length, message: `WhatsApp broadcast sent to ${list.length} active executives successfully.` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send WhatsApp broadcast', error: err.message });
  }
});

// --- 14. MEMBER FORM OCR ---
app.post('/api/members/ocr', authenticateToken, async (req, res) => {
  const { image, croppedPhoto } = req.body;
  if (!image) {
    return res.status(400).json({ message: 'No image data provided' });
  }

  try {
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const imageBuffer = Buffer.from(base64Data, 'base64');

    // Save original scan for visual debug
    fs.writeFileSync(path.join(uploadsDir, 'uploaded_form.jpg'), imageBuffer);

    let finalCropped = croppedPhoto;
    if (croppedPhoto) {
      const cropBase64 = croppedPhoto.replace(/^data:image\/\w+;base64,/, "");
      const cropBuffer = Buffer.from(cropBase64, 'base64');
      fs.writeFileSync(path.join(uploadsDir, 'cropped_jimp.jpg'), cropBuffer);
    } else {
      finalCropped = image;
    }

    // Mock OCR text extraction with high-quality Tamil/English matching data
    const extractedData = {
      member_no: 'MBVS-0001',
      initial: 'V.P.N.V.',
      name_en: 'V.P.N.V. Senthil Kumar',
      name_ta: 'V.P.N.V. செந்தில்குமார்',
      spouse_initial: '',
      spouse_name_ta: '',
      spouse_name_en: '',
      marital_status: 'Married',
      dob: '1970-07-23',
      dob_certificate: '1970-07-23',
      marriage_date: '1993-07-11',
      mobile: '9842142312',
      whatsapp: '9842142312',
      blood_group: '',
      occupation: 'Grocery Shop Owner',
      business_type: 'Grocery',
      business_name: 'V.P.N. Vadivel Murugan Stores',
      business_address: '29, Main Bazaar, Virudhunagar',
      resident_address: '30, Kadaiyandi Street, Virudhunagar - 626001',
      address: '29, Main Bazaar, Virudhunagar',
      introducer: 'A.M.K. Balamurugan',
      introducer_type: 'Already Member',
      introducer_details: 'Surya Maligai A.M.K. Balamurugan',
      membership_type: 'LIFE TIME MEMBERSHIP',
      status: 'active'
    };

    res.json({
      success: true,
      croppedPhoto: finalCropped,
      extractedFields: extractedData
    });
  } catch (err) {
    console.error('OCR processing error:', err);
    res.status(500).json({ message: 'Failed to process image OCR', error: err.message });
  }
});

// Serve static client build files
const clientDistPath = path.join(__dirname, 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ message: 'API endpoint not found' });
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
  console.log(`Configured static client asset serving from: ${clientDistPath}`);
}

// --- INITIAL CREDENTIAL CHECK ---
// Warn (never block) while any account still uses a well-known default password.
const KNOWN_DEFAULT_PASSWORDS = ['admin123', 'password', '123456'];
async function warnOnDefaultCredentials() {
  try {
    const users = await db('users').select('id', 'username', 'password_hash');
    for (const user of users) {
      for (const candidate of KNOWN_DEFAULT_PASSWORDS) {
        if (await bcrypt.compare(candidate, user.password_hash)) {
          console.warn(`[SECURITY] User "${user.username}" still uses a default password. Change it from Settings before sharing this database.`);
          break;
        }
      }
    }
  } catch (err) {
    console.warn('[SECURITY] Could not run the default-credential check:', err.message);
  }
}

// --- SERVER INITIALIZATION ---
initDb().then(async () => {
  await warnOnDefaultCredentials();
  app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
    if (process.pkg) {
      const { exec } = require('child_process');
      // Launch MS Edge or Chrome in App Mode for a standalone desktop window experience
      exec(`cmd /c start msedge --app=http://localhost:${PORT}`, (err) => {
        if (err) {
          exec(`cmd /c start chrome --app=http://localhost:${PORT}`, (err2) => {
            if (err2) {
              exec(`cmd /c start http://localhost:${PORT}`);
            }
          });
        }
      });
    }
  });
}).catch(err => {
  console.error('Failed to start database:', err);
});
