const knex = require('knex');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = process.pkg
  ? path.join(path.dirname(process.execPath), 'database.sqlite')
  : path.join(__dirname, 'database.sqlite');

function createKnex() {
  return knex({
    client: 'sqlite3',
    connection: {
      filename: dbPath
    },
    useNullAsDefault: true
  });
}

let dbInstance = createKnex();

// The exported `db` is a stable proxy so the underlying connection pool can be
// safely re-created (e.g. after restoring a backup) without every route having
// to be rewired to a new Knex instance.
const db = new Proxy(function () {}, {
  apply(target, thisArg, args) {
    return dbInstance(...args);
  },
  get(target, prop) {
    const value = dbInstance[prop];
    return typeof value === 'function' ? value.bind(dbInstance) : value;
  },
  set(target, prop, value) {
    dbInstance[prop] = value;
    return true;
  },
  has(target, prop) {
    return prop in dbInstance;
  }
});

// Re-create the Knex connection pool. Call this after `db.destroy()` when the
// database file has been replaced on disk.
function reconnectDb() {
  dbInstance = createKnex();
  return db;
}

async function initDb() {
  console.log('Initializing database at:', dbPath);

  // 1. USERS TABLE
  if (!await db.schema.hasTable('users')) {
    await db.schema.createTable('users', table => {
      table.increments('id').primary();
      table.string('username').unique().notNullable();
      table.string('password_hash').notNullable();
      table.string('role').notNullable(); // 'super_admin', 'admin', 'user'
      table.text('permissions').nullable(); // JSON string
      table.string('remember_token').nullable();
      table.timestamps(true, true);
    });
    console.log('Table "users" created.');

    // Bootstrap password. Override with MBVSV_ADMIN_PASSWORD before first run;
    // whatever the value, it is stored only as a bcrypt hash.
    const bootstrapPassword = process.env.MBVSV_ADMIN_PASSWORD || 'admin123';
    const passwordHash = await bcrypt.hash(bootstrapPassword, 10);
    await db('users').insert({
      username: 'admin',
      password_hash: passwordHash,
      role: 'super_admin',
      permissions: JSON.stringify({
        members: { view: true, add: true, edit: true, delete: true },
        fees: { view: true, add: true, edit: true, delete: true },
        reminders: { view: true, add: true, edit: true, delete: true },
        events: { view: true, add: true, edit: true, delete: true },
        reports: { view: true, add: true, edit: true, delete: true },
        backup: { view: true, add: true, edit: true, delete: true },
        settings: { view: true, add: true, edit: true, delete: true }
      })
    });
  }

  // 2. MEMBERS TABLE (With Spouse Name and Screenshot matching IDs)
  if (!await db.schema.hasTable('members')) {
    await db.schema.createTable('members', table => {
      table.increments('id').primary();
      table.string('member_no').unique().notNullable();
      table.string('name_ta').notNullable();
      table.string('name_en').notNullable();
      table.string('spouse_name').nullable(); // Added spouse name for reports
      table.text('photo_url').nullable();
      table.string('aadhaar').nullable();
      table.string('blood_group').nullable();
      table.string('occupation').nullable();
      table.text('address').nullable();
      table.string('mobile').notNullable();
      table.string('whatsapp').nullable();
      table.string('dob').nullable();
      table.string('marriage_date').nullable();
      table.string('introducer').nullable();
      table.string('membership_type').notNullable();
      table.string('status').defaultTo('active');
      table.string('initial').nullable();
      table.string('business_type').nullable();
      table.string('business_name').nullable();
      table.text('business_address').nullable();
      table.text('resident_address').nullable();
      table.string('dob_certificate').nullable();
      table.string('marital_status').nullable();
      table.string('father_name').nullable();
      table.string('mother_name').nullable();
      table.string('spouse_initial').nullable();
      table.string('spouse_name_ta').nullable();
      table.string('spouse_name_en').nullable();
      table.string('spouse_business').nullable();
      table.string('introducer_type').nullable();
      table.text('introducer_details').nullable();
      table.text('family_photo_url').nullable();
      table.string('gender').nullable();
      table.timestamps(true, true);
    });

    await db('members').insert([
      {
        member_no: 'MBVS-0123',
        name_ta: 'R. வெங்கடேஷ்',
        name_en: 'R. Venkatesh',
        spouse_name: '-',
        blood_group: 'O+',
        occupation: 'General Merchant',
        address: '27, Main Bazaar, Virudhunagar',
        mobile: '9361244556',
        whatsapp: '9361244556',
        dob: '1985-10-21',
        marriage_date: '2012-05-15',
        membership_type: 'Life',
        status: 'active'
      },
      {
        member_no: 'MBVS-0124',
        name_ta: 'M. முத்துக்குமார்',
        name_en: 'M. Muthukumar',
        spouse_name: 'M. மணிகண்டன்',
        blood_group: 'B+',
        occupation: 'Textile Merchant',
        address: '15, South Car Street, Virudhunagar',
        mobile: '9655512345',
        whatsapp: '9655512345',
        dob: '1978-10-22',
        marriage_date: '2015-10-22',
        membership_type: 'Life',
        status: 'active'
      },
      {
        member_no: 'MBVS-0125',
        name_ta: 'P. பாலசுப்ரமணி',
        spouse_name: '-',
        name_en: 'P. Balasubramani',
        blood_group: 'A+',
        occupation: 'Grocery Shop Owner',
        address: '42, Madurai Road, Virudhunagar',
        mobile: '9443322110',
        whatsapp: '9443322110',
        dob: '1990-10-24',
        marriage_date: '2018-11-22',
        membership_type: 'Annual',
        status: 'active'
      },
      {
        member_no: 'MBVS-0126',
        name_ta: 'K. கணேசன்',
        name_en: 'K. Ganesan',
        spouse_name: 'K. கருப்பாயி',
        blood_group: 'O-',
        occupation: 'Jeweller',
        address: '8, Bazaar Street, Virudhunagar',
        mobile: '9442899887',
        whatsapp: '9442899887',
        dob: '1965-06-23',
        marriage_date: '2011-10-25',
        membership_type: 'Annual',
        status: 'active'
      },
      {
        member_no: 'MBVS-0127',
        name_ta: 'T. தங்கராஜ்',
        name_en: 'T. Thangaraj',
        spouse_name: '-',
        blood_group: 'AB+',
        occupation: 'Hardware Merchant',
        address: '110, Madurai Road, Virudhunagar',
        mobile: '9787654321',
        whatsapp: '9787654321',
        dob: '1988-10-26',
        marriage_date: '1998-02-14',
        membership_type: 'Life',
        status: 'active'
      },
      {
        member_no: 'MBVS-0128',
        name_ta: 'G. குருமூர்த்தி',
        name_en: 'G. Gurumoorthy',
        spouse_name: 'G. கோமதி',
        blood_group: 'O+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '9865466778',
        whatsapp: '9865466778',
        dob: '1972-04-18',
        marriage_date: '2013-10-27',
        membership_type: 'Life',
        status: 'active'
      },
      {
        member_no: 'MBVS-0129',
        name_ta: 'S. சண்முகம்',
        name_en: 'S. Shanmugam',
        spouse_name: '-',
        blood_group: 'O+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '9894411223',
        whatsapp: '9894411223',
        dob: '1991-10-28',
        marriage_date: null,
        membership_type: 'Annual',
        status: 'active'
      },
      {
        member_no: 'MBVS-0130',
        name_ta: 'P. பழனிசாமி',
        name_en: 'P. Palanisamy',
        spouse_name: 'P. பாண்டிம்மாள்',
        blood_group: 'O+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '9345678901',
        whatsapp: '9345678901',
        dob: '1980-04-05',
        marriage_date: '2014-10-29',
        membership_type: 'Life',
        status: 'active'
      },
      {
        member_no: 'MBVS-0131',
        name_ta: 'M. ராஜா',
        name_en: 'M. Raja',
        spouse_name: '-',
        blood_group: 'B+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '9150123456',
        whatsapp: '9150123456',
        dob: '1986-10-30',
        marriage_date: null,
        membership_type: 'Annual',
        status: 'active'
      },
      {
        member_no: 'MBVS-0132',
        name_ta: 'V. சுரேஷ்',
        name_en: 'V. Suresh',
        spouse_name: 'V. லட்சுமி',
        blood_group: 'O+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '9842156789',
        whatsapp: '9842156789',
        dob: '1975-02-12',
        marriage_date: '2018-10-30',
        membership_type: 'Life',
        status: 'active'
      }
    ]);
  } else {
    if (!await db.schema.hasColumn('members', 'initial')) {
      await db.schema.alterTable('members', table => {
        table.string('initial').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'business_type')) {
      await db.schema.alterTable('members', table => {
        table.string('business_type').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'business_name')) {
      await db.schema.alterTable('members', table => {
        table.string('business_name').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'business_address')) {
      await db.schema.alterTable('members', table => {
        table.text('business_address').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'resident_address')) {
      await db.schema.alterTable('members', table => {
        table.text('resident_address').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'dob_certificate')) {
      await db.schema.alterTable('members', table => {
        table.string('dob_certificate').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'marital_status')) {
      await db.schema.alterTable('members', table => {
        table.string('marital_status').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'father_name')) {
      await db.schema.alterTable('members', table => {
        table.string('father_name').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'mother_name')) {
      await db.schema.alterTable('members', table => {
        table.string('mother_name').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'spouse_initial')) {
      await db.schema.alterTable('members', table => {
        table.string('spouse_initial').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'spouse_name_ta')) {
      await db.schema.alterTable('members', table => {
        table.string('spouse_name_ta').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'spouse_name_en')) {
      await db.schema.alterTable('members', table => {
        table.string('spouse_name_en').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'spouse_business')) {
      await db.schema.alterTable('members', table => {
        table.string('spouse_business').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'introducer_type')) {
      await db.schema.alterTable('members', table => {
        table.string('introducer_type').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'introducer_details')) {
      await db.schema.alterTable('members', table => {
        table.text('introducer_details').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'family_photo_url')) {
      await db.schema.alterTable('members', table => {
        table.text('family_photo_url').nullable();
      });
    }
    if (!await db.schema.hasColumn('members', 'gender')) {
      await db.schema.alterTable('members', table => {
        table.string('gender').nullable();
      });
    }
  }

  // 3. FEES TABLE
  if (!await db.schema.hasTable('fees')) {
    await db.schema.createTable('fees', table => {
      table.increments('id').primary();
      table.integer('member_id').references('id').inTable('members').onDelete('CASCADE');
      table.string('fee_type').notNullable();
      table.decimal('amount', 10, 2).notNullable();
      table.string('paid_date').notNullable();
      table.string('financial_year').notNullable();
      table.string('receipt_no').notNullable();
      table.string('payment_mode').defaultTo('Cash');
      table.string('transaction_no').defaultTo('-');
      table.string('from_date').nullable();
      table.string('to_date').nullable();
      table.string('due_date').nullable();
      table.decimal('concession', 10, 2).defaultTo(0);
      table.decimal('fine', 10, 2).defaultTo(0);
      table.text('remarks').nullable();
      table.integer('created_by').references('id').inTable('users').onDelete('SET NULL');
      table.timestamps(true, true);
    });
  } else {
    // Dynamically alter fees table to add new columns if they do not exist
    if (!await db.schema.hasColumn('fees', 'payment_mode')) {
      await db.schema.alterTable('fees', table => {
        table.string('payment_mode').defaultTo('Cash');
        table.string('transaction_no').defaultTo('-');
        table.string('from_date').nullable();
        table.string('to_date').nullable();
        table.string('due_date').nullable();
        table.decimal('concession', 10, 2).defaultTo(0);
        table.decimal('fine', 10, 2).defaultTo(0);
      });
    }
  }

  // 4. EVENTS TABLE
  if (!await db.schema.hasTable('events')) {
    await db.schema.createTable('events', table => {
      table.increments('id').primary();
      table.string('title_ta').notNullable();
      table.string('title_en').notNullable();
      table.string('event_type').notNullable();
      table.string('date').notNullable();
      table.string('time').notNullable();
      table.text('venue').notNullable();
      table.string('status').notNullable();
      table.text('chief_guest').nullable();
      table.text('description').nullable();
      table.timestamps(true, true);
    });

    // Seed events matching screenshot
    await db('events').insert([
      {
        title_ta: 'சங்க பொதுக்குழு கூட்டம்',
        title_en: 'Association General Body Meeting',
        event_type: 'General Body Meeting',
        date: '2024-05-15',
        time: '10:00 AM',
        venue: 'சங்க அலுவலகம்',
        status: 'Completed',
        chief_guest: 'திரு. K. ராமமூர்த்தி, வழக்கறிஞர்',
        description: 'சங்கத்தின் வருடாந்திர பொதுக்குழு கூட்டம்.'
      },
      {
        title_ta: 'ஆண்டு விழா 2024',
        title_en: 'Annual Function 2024',
        event_type: 'Annual Day',
        date: '2024-06-23',
        time: '05:00 PM',
        venue: 'ஸ்ரீ காளிஸ்வரி மண்டபம், விருதுநகர்',
        status: 'Completed',
        chief_guest: 'திரு. S. ராஜேஷ், தொழிலதிபர்',
        description: 'சங்கத்தின் ஆண்டு விழா மற்றும் சிறப்பு விருதுகள் வழங்கும் நிகழ்ச்சி.'
      },
      {
        title_ta: 'இளையோர் நல விழிப்புணர்வு முகாம்',
        title_en: 'Youth Welfare Awareness Camp',
        event_type: 'General Body Meeting',
        date: '2024-07-20',
        time: '09:30 AM',
        venue: 'சமுதாய நல மண்டபம்',
        status: 'Completed',
        chief_guest: 'திரு. P. செந்தில்குமார், சமூக ஆர்வலர்',
        description: 'இளைஞர்களுக்கான சமூக விழிப்புணர்வு முகாம்.'
      },
      {
        title_ta: 'கல்வி உதவி வழங்கும் விழா',
        title_en: 'Educational Aid Distribution Ceremony',
        event_type: 'General Body Meeting',
        date: '2024-08-15',
        time: '04:00 PM',
        venue: 'சங்க அலுவலகம்',
        status: 'Completed',
        chief_guest: 'திரு. M. இளங்கோவன், மாவட்ட கல்வி அலுவலர்',
        description: 'மாணவர்களுக்கான கல்வி உதவித்தொகை மற்றும் உபகரணங்கள் வழங்கும் விழா.'
      },
      {
        title_ta: 'மருத்துவ முகாம்',
        title_en: 'Free Medical Camp',
        event_type: 'General Body Meeting',
        date: '2024-09-10',
        time: '09:00 AM',
        venue: 'அரசு மேல்நிலை பள்ளி',
        status: 'Completed',
        chief_guest: 'டாக்டர் R. கார்த்திகேயன்',
        description: 'இலவச பொது மருத்துவ மற்றும் இரத்த தான முகாம்.'
      },
      {
        title_ta: 'தீபாவளி நலத்திட்ட உதவி',
        title_en: 'Diwali Welfare Aid Distribution',
        event_type: 'General Body Meeting',
        date: '2024-10-25',
        time: '10:30 AM',
        venue: 'சங்க அலுவலகம்',
        status: 'Completed',
        chief_guest: 'திரு. G. நாகராஜன், சங்கத் தலைவர்',
        description: 'நலிவடைந்த வியாபாரிகளுக்கு தீபாவளி நலத்திட்ட உதவிகள் வழங்குதல்.'
      },
      {
        title_ta: 'சங்க பொங்கல் விழா',
        title_en: 'Sangam Pongal Festival',
        event_type: 'Cultural Programs',
        date: '2025-01-14',
        time: '05:00 PM',
        venue: 'விஜயா மஹால்',
        status: 'Upcoming',
        chief_guest: 'திருமதி S. மங்கையர்க்கரசி, தமிழ் பேச்சாளர்',
        description: 'சங்க உறுப்பினர்களின் குடும்பத்தினர் பங்கேற்கும் பொங்கல் கலை விழா.'
      },
      {
        title_ta: 'பெண்கள் தின விழா',
        title_en: 'Women\'s Day Celebration',
        event_type: 'Cultural Programs',
        date: '2025-03-08',
        time: '03:00 PM',
        venue: 'சங்க அலுவலகம்',
        status: 'Upcoming',
        chief_guest: 'டாக்டர் V. சுமதி, மகப்பேறு மருத்துவர்',
        description: 'மகளிர் தின சிறப்பு சொற்பொழிவு மற்றும் போட்டிகள்.'
      },
      {
        title_ta: 'பொதுக்குழு கூட்டம்',
        title_en: 'General Body Meeting',
        event_type: 'General Body Meeting',
        date: '2025-04-20',
        time: '10:00 AM',
        venue: 'சங்க அலுவலகம்',
        status: 'Upcoming',
        chief_guest: 'திரு. S. நாராயணன், சங்கச் செயலாளர்',
        description: 'சங்கத்தின் அரையாண்டு பொதுக்குழு கூட்டம்.'
      },
      {
        title_ta: 'உறுப்பினர் குடும்ப சந்திப்பு',
        title_en: 'Members Family Get Together',
        event_type: 'General Body Meeting',
        date: '2025-05-01',
        time: '06:00 PM',
        venue: 'ஹோட்டல் கிருஷ்ணா',
        status: 'Upcoming',
        chief_guest: 'திரு. R. வெங்கடேசன், தொழிலதிபர்',
        description: 'உறுப்பினர்கள் மற்றும் குடும்பத்தினர் பங்கேற்கும் சினேகபூர்வ விருந்து.'
      },
      {
        title_ta: 'சிறப்பு பயிற்சி பட்டறை',
        title_en: 'Special Training Workshop',
        event_type: 'General Body Meeting',
        date: '2025-05-15',
        time: '04:00 PM',
        venue: 'சங்க அலுவலகம்',
        status: 'Upcoming',
        chief_guest: 'திரு. T. ராமநாதன், வணிக ஆலோசகர்',
        description: 'வியாபார மேம்பாடு மற்றும் நவீன சந்தைப்படுத்தல் பயிற்சி.'
      }
    ]);
  }

  // 5. REMINDERS TABLE
  if (!await db.schema.hasTable('reminders')) {
    await db.schema.createTable('reminders', table => {
      table.increments('id').primary();
      table.integer('member_id').nullable().references('id').inTable('members').onDelete('CASCADE');
      table.string('type').notNullable();
      table.string('channel').notNullable();
      table.text('message').notNullable();
      table.string('status').defaultTo('pending');
      table.string('scheduled_date').notNullable();
      table.string('sent_at').nullable();
      table.timestamps(true, true);
    });
  }

  // 6. SETTINGS TABLE
  if (!await db.schema.hasTable('settings')) {
    await db.schema.createTable('settings', table => {
      table.string('key').primary();
      table.text('value').notNullable();
    });
  }

  // 7. AUDIT LOGS TABLE
  if (!await db.schema.hasTable('audit_logs')) {
    await db.schema.createTable('audit_logs', table => {
      table.increments('id').primary();
      table.integer('user_id').nullable().references('id').inTable('users').onDelete('SET NULL');
      table.string('username').notNullable();
      table.text('action').notNullable();
      table.string('ip_address').nullable();
      table.timestamps(true, true);
    });
  }

  // 8. BACKUPS TABLE
  if (!await db.schema.hasTable('backups')) {
    await db.schema.createTable('backups', table => {
      table.increments('id').primary();
      table.string('file_name').notNullable();
      table.string('file_size').notNullable();
      table.string('backup_type').notNullable();
      table.string('status').notNullable();
      table.string('backup_by').notNullable();
      table.timestamps(true, true);
    });
  }

  // 9. BIRTHDAY TEMPLATES TABLE
  if (!await db.schema.hasTable('birthday_templates')) {
    await db.schema.createTable('birthday_templates', table => {
      table.increments('id').primary();
      table.string('template_name').notNullable();
      table.string('background_image').nullable();
      table.string('status').defaultTo('Active');
      table.timestamps(true, true);
    });
    console.log('Table "birthday_templates" created.');

    await db('birthday_templates').insert([
      { template_name: 'Default Cream & Gold', background_image: '', status: 'Active' },
      { template_name: 'Royal Maroon & Floral', background_image: 'maroon_floral', status: 'Active' },
      { template_name: 'Festive Blue Gradient', background_image: 'blue_gradient', status: 'Active' }
    ]);
  }

  // 10. ANNIVERSARY TEMPLATES TABLE
  if (!await db.schema.hasTable('anniversary_templates')) {
    await db.schema.createTable('anniversary_templates', table => {
      table.increments('id').primary();
      table.string('template_name').notNullable();
      table.string('template_image').nullable();
      table.string('status').defaultTo('Active');
      table.timestamps(true, true);
    });
    console.log('Table "anniversary_templates" created.');

    await db('anniversary_templates').insert([
      { template_name: 'Classic Green Floral Theme', template_image: 'green_floral', status: 'Active' },
      { template_name: 'Royal Golden Red Theme', template_image: 'golden_red', status: 'Active' },
      { template_name: 'Peach Sweethearts Theme', template_image: 'peach_sweethearts', status: 'Active' }
    ]);
  }

  // 11. EXECUTIVE DESIGNATIONS TABLE
  if (!await db.schema.hasTable('executive_designations')) {
    await db.schema.createTable('executive_designations', table => {
      table.increments('id').primary();
      table.string('designation_tamil', 100).notNullable();
      table.string('designation_english', 100).notNullable();
      table.integer('display_order').notNullable();
      table.string('status', 10).defaultTo('Active');
      table.timestamps(true, true);
    });
    console.log('Table "executive_designations" created.');

    await db('executive_designations').insert([
      { designation_tamil: 'தலைவர்', designation_english: 'President', display_order: 1, status: 'Active' },
      { designation_tamil: 'துணை தலைவர்', designation_english: 'Vice President', display_order: 2, status: 'Active' },
      { designation_tamil: 'செயலாளர்', designation_english: 'Secretary', display_order: 3, status: 'Active' },
      { designation_tamil: 'துணை செயலாளர்', designation_english: 'Joint Secretary', display_order: 4, status: 'Active' },
      { designation_tamil: 'பொருளாளர்', designation_english: 'Treasurer', display_order: 5, status: 'Active' },
      { designation_tamil: 'துணை பொருளாளர்', designation_english: 'Joint Treasurer', display_order: 6, status: 'Active' }
    ]);
  }

  // 12. EXECUTIVE ASSIGNMENTS TABLE
  if (!await db.schema.hasTable('executive_assignments')) {
    await db.schema.createTable('executive_assignments', table => {
      table.increments('id').primary();
      table.string('executive_code', 30).unique().nullable();
      table.string('term_name', 50).notNullable();
      table.string('financial_year', 20).nullable();
      table.integer('designation_id').notNullable().references('id').inTable('executive_designations');
      table.integer('member_id').notNullable().references('id').inTable('members');
      table.string('business_name', 200).nullable();
      table.string('mobile_number', 20).nullable();
      table.string('whatsapp_number', 20).nullable();
      table.string('email', 150).nullable();
      table.text('address').nullable();
      table.string('photo_path', 255).nullable();
      table.string('signature_path', 255).nullable();
      table.string('start_date').nullable();
      table.string('end_date').nullable();
      table.integer('display_order').nullable();
      table.string('status', 10).defaultTo('Active');
      table.text('remarks').nullable();
      table.string('created_by', 50).nullable();
      table.timestamps(true, true);
    });
    console.log('Table "executive_assignments" created.');

    // Seed the 6 executives as members and assignments if not present
    const seedMembers = [
      {
        member_no: 'MBVS-0001',
        name_ta: 'V.P.N.V. செந்தில்குமார்',
        name_en: 'V.P.N.V. Senthil Kumar',
        spouse_name: 'S. கவிதா',
        blood_group: 'O+',
        occupation: 'Grocery Shop Owner',
        address: '29, Main Bazaar, Virudhunagar',
        mobile: '9842142312',
        whatsapp: '9842142312',
        dob: '1970-07-23',
        marriage_date: '1993-07-11',
        membership_type: 'Life',
        status: 'active',
        gender: 'Male',
        photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
      },
      {
        member_no: 'MBVS-0002',
        name_ta: 'M. ஜெயக்குமார்',
        name_en: 'M. Jayakumar',
        spouse_name: 'J. சுமதி',
        blood_group: 'B+',
        occupation: 'Textile Merchant',
        address: 'Virudhunagar',
        mobile: '9895632887',
        whatsapp: '9895632887',
        dob: '1975-05-12',
        marriage_date: '2000-06-15',
        membership_type: 'Life',
        status: 'active',
        gender: 'Male',
        photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
      },
      {
        member_no: 'MBVS-0003',
        name_ta: 'P.P.A. முருகேசன் (ஏ) செந்தில்',
        name_en: 'P.P.A. Murugesan (a) Senthil',
        spouse_name: 'M. லட்சுமி',
        blood_group: 'A+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '9994263389',
        whatsapp: '9994263389',
        dob: '1980-08-20',
        marriage_date: '2005-09-10',
        membership_type: 'Life',
        status: 'active',
        gender: 'Male',
        photo_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      },
      {
        member_no: 'MBVS-0004',
        name_ta: 'A. பார்த்தசாரதி',
        name_en: 'A. Parthasarathy',
        spouse_name: 'P. ரேவதி',
        blood_group: 'O+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '9994137485',
        whatsapp: '9994137485',
        dob: '1977-12-05',
        marriage_date: '2003-05-20',
        membership_type: 'Life',
        status: 'active',
        gender: 'Male',
        photo_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150'
      },
      {
        member_no: 'MBVS-0005',
        name_ta: 'S. தங்கராஜன்',
        name_en: 'S. Thangarajan',
        spouse_name: 'T. சுதா',
        blood_group: 'B+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '9488030538',
        whatsapp: '9488030538',
        dob: '1972-03-15',
        marriage_date: '1998-11-25',
        membership_type: 'Life',
        status: 'active',
        gender: 'Male',
        photo_url: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150'
      },
      {
        member_no: 'MBVS-0006',
        name_ta: 'V. லட்சுமி கார்த்தி',
        name_en: 'V. Lakshmi Karthi',
        spouse_name: 'L. உமா',
        blood_group: 'A+',
        occupation: 'Merchant',
        address: 'Virudhunagar',
        mobile: '7602876503',
        whatsapp: '7602876503',
        dob: '1983-02-28',
        marriage_date: '2010-06-18',
        membership_type: 'Life',
        status: 'active',
        gender: 'Male',
        photo_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150'
      }
    ];

    for (const member of seedMembers) {
      const exists = await db('members').where({ member_no: member.member_no }).first();
      if (!exists) {
        await db('members').insert(member);
      }
    }

    const checkAssign = await db('executive_assignments').where({ executive_code: 'EX-0001' }).first();
    if (!checkAssign) {
      const senthil = await db('members').where({ member_no: 'MBVS-0001' }).first();
      const jayam = await db('members').where({ member_no: 'MBVS-0002' }).first();
      const murugesan = await db('members').where({ member_no: 'MBVS-0003' }).first();
      const partha = await db('members').where({ member_no: 'MBVS-0004' }).first();
      const thangaraj = await db('members').where({ member_no: 'MBVS-0005' }).first();
      const lakshmi = await db('members').where({ member_no: 'MBVS-0006' }).first();

      if (senthil && jayam && murugesan && partha && thangaraj && lakshmi) {
        await db('executive_assignments').insert([
        {
          executive_code: 'EX-0001',
          term_name: '2024 - 2025',
          financial_year: '2024 - 2025',
          designation_id: 1, // President
          member_id: senthil.id,
          business_name: 'V.P.N.V. Enterprises',
          mobile_number: '9842142312',
          whatsapp_number: '9842142312',
          email: 'senthilkumar@gmail.com',
          address: '29, Main Bazaar, Virudhunagar',
          photo_path: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
          start_date: '2024-04-01',
          end_date: '2025-03-31',
          display_order: 1,
          status: 'Active'
        },
        {
          executive_code: 'EX-0002',
          term_name: '2024 - 2025',
          financial_year: '2024 - 2025',
          designation_id: 2, // VP
          member_id: jayam.id,
          business_name: 'Jayam Textiles',
          mobile_number: '9895632887',
          whatsapp_number: '9895632887',
          email: 'jayakumar@gmail.com',
          address: 'Virudhunagar',
          photo_path: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
          start_date: '2024-04-01',
          end_date: '2025-03-31',
          display_order: 2,
          status: 'Active'
        },
        {
          executive_code: 'EX-0003',
          term_name: '2024 - 2025',
          financial_year: '2024 - 2025',
          designation_id: 3, // Secretary
          member_id: murugesan.id,
          business_name: 'P.P.A. Agencies',
          mobile_number: '9994263389',
          whatsapp_number: '9994263389',
          email: 'murugesan@gmail.com',
          address: 'Virudhunagar',
          photo_path: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
          start_date: '2024-04-01',
          end_date: '2025-03-31',
          display_order: 3,
          status: 'Active'
        },
        {
          executive_code: 'EX-0004',
          term_name: '2024 - 2025',
          financial_year: '2024 - 2025',
          designation_id: 4, // Joint Secretary
          member_id: partha.id,
          business_name: 'Parthasarathy Traders',
          mobile_number: '9994137485',
          whatsapp_number: '9994137485',
          email: 'parthasarathy@gmail.com',
          address: 'Virudhunagar',
          photo_path: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
          start_date: '2024-04-01',
          end_date: '2025-03-31',
          display_order: 4,
          status: 'Active'
        },
        {
          executive_code: 'EX-0005',
          term_name: '2024 - 2025',
          financial_year: '2024 - 2025',
          designation_id: 5, // Treasurer
          member_id: thangaraj.id,
          business_name: 'SRI Stores',
          mobile_number: '9488030538',
          whatsapp_number: '9488030538',
          email: 'thangarajan@gmail.com',
          address: 'Virudhunagar',
          photo_path: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150',
          start_date: '2024-04-01',
          end_date: '2025-03-31',
          display_order: 5,
          status: 'Active'
        },
        {
          executive_code: 'EX-0006',
          term_name: '2024 - 2025',
          financial_year: '2024 - 2025',
          designation_id: 6, // Joint Treasurer
          member_id: lakshmi.id,
          business_name: 'Lakshmi Electricals',
          mobile_number: '7602876503',
          whatsapp_number: '7602876503',
          email: 'lakshmikarthi@gmail.com',
          address: 'Virudhunagar',
          photo_path: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
          start_date: '2024-04-01',
          end_date: '2025-03-31',
          display_order: 6,
          status: 'Active'
        }
      ]);
      }
    }
  }

  // Auto-migration: Drop unique index on fees.receipt_no if it exists
  try {
    await db.raw("DROP INDEX IF EXISTS fees_receipt_no_unique");
  } catch (e) {
    console.warn("Failed to drop unique index fees_receipt_no_unique:", e);
  }

  // Auto-migration: Convert any existing receipt numbers to 3-digit padded format
  try {
    const records = await db('fees').select('id', 'receipt_no');
    for (const r of records) {
      if (r.receipt_no && !r.receipt_no.match(/^\d{3,}$/)) {
        const match = r.receipt_no.match(/(\d+)$/);
        if (match) {
          const num = parseInt(match[1]);
          const newReceiptNo = String(num).padStart(3, '0');
          await db('fees').where({ id: r.id }).update({ receipt_no: newReceiptNo });
          console.log(`Auto-migrated receipt: "${r.receipt_no}" -> "${newReceiptNo}"`);
        }
      }
    }
  } catch (e) {
    console.warn("Failed to migrate existing receipt numbers:", e);
  }

  console.log('Database schema initialization completed successfully.');
}

module.exports = {
  db,
  initDb,
  reconnectDb,
  dbPath
};
