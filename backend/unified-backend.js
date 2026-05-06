/**
 * ============================================================================
 * UNIFIED ATTENDANCE & USER MANAGEMENT BACKEND
 * ============================================================================
 * 
 * Complete backend for:
 * - User Authentication (login/logout with token-based sessions)
 * - User Management (CRUD operations, bulk import/export)
 * - Attendance System (punch in/out with geolocation validation)
 * - Office Location Management
 * - Manager & Admin views
 * 
 * ⚠️ IMPORTANT: Resource IDs are resolved from Script Properties when available.
 * 
 * Frontend hosting: This backend serves as a pure API. Frontend is hosted separately on Vercel.
 * 
 * Version: 3.0
 * Last Updated: 2026-04-13
 */

// ============================================================================
// CONFIG
// ============================================================================
const CONFIG = {
  SettingsID: '',
  PHOTO_FOLDER_ID: '',
  TIME_ZONE: 'Asia/Kolkata',
  RESOURCE_PROPERTY_KEYS: {
    SETTINGS_SPREADSHEET_ID: 'SETTINGS_SPREADSHEET_ID',
    ATTENDANCE_ROOT_FOLDER_ID: 'ATTENDANCE_ROOT_FOLDER_ID',
    ATTENDANCE_FILE_PREFIX: 'ATTENDANCE_FILE_PREFIX',
    PHOTO_ROOT_FOLDER_ID: 'PHOTO_ROOT_FOLDER_ID',
    APP_ROOT_FOLDER_ID: 'APP_ROOT_FOLDER_ID',
  },
  DEFAULT_NAMES: {
    APP_ROOT_FOLDER: 'GC CERA Attendance System',
    SETTINGS_SPREADSHEET: 'GC CERA Settings & Management',
    ATTENDANCE_FILE_PREFIX: 'GC CERA Attendance',
    PHOTO_ROOT_FOLDER: 'Attendance Photos',
  },
  
  SHEET_NAME: {
    USERS:               'Users',
    ATTENDANCE:          'Attendance',
    LEAVE_REQUESTS:      'LeaveRequests',
    OFFICE_LOCATIONS:    'OfficeLocations',
    ATTENDANCE_SETTINGS: 'AttendanceSettings',
    USER_SESSIONS:       'UserSessions',
    USER_AUDIT_LOG:      'UserAuditLog',
  },
  MASTER_SHEET_KEYS: [
    'USERS',
    'LEAVE_REQUESTS',
    'OFFICE_LOCATIONS',
    'ATTENDANCE_SETTINGS',
    'USER_SESSIONS',
    'USER_AUDIT_LOG',
  ],
  
  SHEET_HEADERS: {
    // UserID | name | email | password | role | level | jobTitle | reportsTo | managerName | district | area | isActive | location_not_req | createdDate
    USERS: [
      'UserID', 'name', 'email', 'password', 'role', 'level', 
      'jobTitle', 'reportsTo', 'managerName', 'district', 'area', 
      'isActive', 'location_not_req', 'createdDate'
    ],
    
    // AttendanceID | UserID | UserEmail | UserName | ManagerName | Area | District | Year | Month | YearMonth | Date | PunchInTime | PunchInLat | PunchInLng | PunchOutTime | PunchOutLat | PunchOutLng | Status | WorkHours | Remarks | CreatedAt | UpdatedAt
    ATTENDANCE: [
      'AttendanceID', 'UserID', 'UserEmail', 'UserName',
      'ManagerName', 'Area', 'District', 'Year', 'Month', 'YearMonth', 'Date',
      'PunchInTime', 'PunchInLat', 'PunchInLng',
      'PunchInSelfieURL', 'PunchInSelfieImage', 'PunchInCaptureTimestamp',
      'PunchOutTime', 'PunchOutLat', 'PunchOutLng',
      'PunchOutSelfieURL', 'PunchOutSelfieImage', 'PunchOutCaptureTimestamp',
      'Status', 'WorkHours', 'Remarks',
      'GPSAccuracy',
      'CreatedAt', 'UpdatedAt'
    ],

    LEAVE_REQUESTS: [
      'LeaveID', 'UserID', 'UserEmail', 'UserName', 'Role', 'Level',
      'LeaveType', 'FromDate', 'ToDate', 'Days', 'Reason', 'Status',
      'AdminRemarks', 'ReviewedBy', 'ReviewedByEmail', 'ReviewedAt', 'CreatedAt', 'UpdatedAt'
    ],
    
    // LocationID | LocationName | Latitude | Longitude | Radius | Area | District | CreatedBy | CreatedAt | IsActive
    OFFICE_LOCATIONS: [
      'LocationID', 'LocationName', 'Latitude', 'Longitude', 'Radius', 
      'Area', 'District', 'CreatedBy', 'CreatedAt', 'IsActive'
    ],
    
    // SettingKey | SettingValue | Description | UpdatedBy | UpdatedAt
    ATTENDANCE_SETTINGS: [
      'SettingKey', 'SettingValue', 'Description', 'UpdatedBy', 'UpdatedAt'
    ],

    USER_SESSIONS: [
      'Token', 'UserEmail', 'CreatedAt', 'LastSeenAt', 'ExpiresAt', 'IsActive'
    ],
    
    // AuditID | UserID | Action | ChangedBy | ChangedByEmail | FieldsChanged | OldValues | NewValues | Timestamp
    USER_AUDIT_LOG: [
      'AuditID', 'UserID', 'Action', 'ChangedBy', 'ChangedByEmail', 
      'FieldsChanged', 'OldValues', 'NewValues', 'Timestamp'
    ],
  },
  
  VALID_ROLES: ['employee', 'manager', 'senior manager', 'operation head', 'admin'],
  MANAGER_ROLES: ['manager', 'senior manager', 'operation head', 'admin'],
  CACHE_EXPIRED_IN_SECONDS: 21600, // 6 hours
  SESSION_EXPIRES_IN_DAYS: 30,
  
  ATTENDANCE: {
    STATUS: {
      PRESENT: 'Present',
      ABSENT: 'Absent',
      HALF_DAY: 'Half Day',
      LEAVE: 'Leave',
    },
    WORK_START_HOUR: 9,        // 9 AM
    WORK_END_HOUR: 18,         // 6 PM
    FULL_DAY_HOURS: 9,         // 9 hours = full day
    HALF_DAY_THRESHOLD: 0.5,   // 50% of full day
    DEFAULT_RADIUS: 200,       // 200 meters geofence
  },
};

// Token schema version - bump this when Users table schema changes
const TOKEN_SCHEMA_VERSION = 3;

function getScriptProperties_() {
  return PropertiesService.getScriptProperties();
}

function getResourceProperty_(key, fallback = '') {
  const propertyKey = CONFIG.RESOURCE_PROPERTY_KEYS[key] || key;
  return getScriptProperties_().getProperty(propertyKey) || fallback;
}

function setResourceProperty_(key, value) {
  const propertyKey = CONFIG.RESOURCE_PROPERTY_KEYS[key] || key;
  getScriptProperties_().setProperty(propertyKey, value);
}

function getSettingsSpreadsheetId_() {
  return getResourceProperty_('SETTINGS_SPREADSHEET_ID', CONFIG.SettingsID);
}

function getPhotoRootFolderId_() {
  return getResourceProperty_('PHOTO_ROOT_FOLDER_ID', CONFIG.PHOTO_FOLDER_ID);
}

function getAttendanceFilePrefix_() {
  return getResourceProperty_('ATTENDANCE_FILE_PREFIX', CONFIG.DEFAULT_NAMES.ATTENDANCE_FILE_PREFIX);
}

function getAttendanceSpreadsheetPropertyKey_(year) {
  return `ATTENDANCE_SPREADSHEET_ID_${year}`;
}

function getAttendanceSpreadsheetName_(year) {
  return `${getAttendanceFilePrefix_()} ${year}`;
}

function getAttendanceSheetName_(year, month) {
  return `ATT_${year}_${String(month).padStart(2, '0')}`;
}

function ensureMonthlyAttendanceSheets_(spreadsheet, year) {
  for (let month = 1; month <= 12; month += 1) {
    const name = getAttendanceSheetName_(year, month);
    let sheet = spreadsheet.getSheetByName(name);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(name);
      sheet.appendRow(CONFIG.SHEET_HEADERS.ATTENDANCE);
    }
  }
}

function getOrCreateAttendanceSpreadsheet_(year) {
  const propertyKey = getAttendanceSpreadsheetPropertyKey_(year);
  const props = getScriptProperties_();
  const existingId = props.getProperty(propertyKey);
  if (existingId) {
    const ss = SpreadsheetApp.openById(existingId);
    ensureMonthlyAttendanceSheets_(ss, year);
    return ss;
  }

  const spreadsheet = SpreadsheetApp.create(getAttendanceSpreadsheetName_(year));
  ensureMonthlyAttendanceSheets_(spreadsheet, year);
  props.setProperty(propertyKey, spreadsheet.getId());

  const rootFolderId = getResourceProperty_('ATTENDANCE_ROOT_FOLDER_ID');
  if (rootFolderId) {
    const rootFolder = DriveApp.getFolderById(rootFolderId);
    const file = DriveApp.getFileById(spreadsheet.getId());
    rootFolder.addFile(file);
    DriveApp.getRootFolder().removeFile(file);
  }

  return spreadsheet;
}

// ============================================================================
// VALIDATOR CLASS
// ============================================================================
class Validator {
  static isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  static sanitizeString(str, maxLength = 500) {
    if (!str) return '';
    return str.toString().trim().substring(0, maxLength);
  }

  static parseBoolean(value) {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      return normalized === 'true' || normalized === '1' || normalized === 'yes';
    }
    return false;
  }

  static formatDateForSheet(date) {
    if (!date) return '';
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) return date;

    let d;
    if (date instanceof Date) {
      if (isNaN(date.getTime())) return '';
      d = date;
    } else if (typeof date === 'string' || typeof date === 'number') {
      d = new Date(date);
      if (isNaN(d.getTime())) return '';
    } else {
      return '';
    }
    return Utilities.formatDate(d, CONFIG.TIME_ZONE, 'yyyy-MM-dd');
  }
}

// ============================================================================
// GEOLOCATION HELPER
// ============================================================================
class GeolocationHelper {
  /**
   * Calculate distance between two coordinates using Haversine formula
   * @returns {number} Distance in meters
   */
  static calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distance in meters
  }

  /**
   * Validate if coordinates are within allowed office locations
   */
  static isWithinOfficeRadius(userLat, userLng, db) {
    const ws = db.getSheetByName(CONFIG.SHEET_NAME.OFFICE_LOCATIONS);
    if (!ws || ws.getLastRow() < 2) {
      throw new Error('No office locations configured. Please contact admin.');
    }

    const [headers, ...locations] = ws.getDataRange().getValues();
    const activeLocations = locations.filter(loc => {
      const isActiveIdx = headers.indexOf('IsActive');
      return loc[isActiveIdx] === true || loc[isActiveIdx] === 'TRUE' || loc[isActiveIdx] === 'Yes';
    });

    if (activeLocations.length === 0) {
      throw new Error('No active office locations found.');
    }

    for (const location of activeLocations) {
      const latIdx = headers.indexOf('Latitude');
      const lngIdx = headers.indexOf('Longitude');
      const radiusIdx = headers.indexOf('Radius');
      const nameIdx = headers.indexOf('LocationName');

      const officeLat = Number(location[latIdx]);
      const officeLng = Number(location[lngIdx]);
      const radius = Number(location[radiusIdx]) || CONFIG.ATTENDANCE.DEFAULT_RADIUS;

      const distance = this.calculateDistance(userLat, userLng, officeLat, officeLng);

      if (distance <= radius) {
        return {
          isValid: true,
          locationName: location[nameIdx],
          distance: Math.round(distance),
          radius: radius
        };
      }
    }

    return {
      isValid: false,
      message: 'You are outside the allowed office location range.'
    };
  }
}

// ============================================================================
// BASE APP CLASS
// ============================================================================
class BaseApp {
  constructor() {
    const settingsId = getSettingsSpreadsheetId_();
    if (!settingsId) {
      throw new Error('Settings spreadsheet is not configured. Run initializeAppSystem() first.');
    }
    this.db = SpreadsheetApp.openById(settingsId);
    this.cache = CacheService.getScriptCache();
  }

  createItemObject(keys, values) {
    const obj = {};
    keys.forEach((k, i) => { obj[k] = values[i] !== '' ? values[i] : null; });
    return obj;
  }

  getHeaderIndex(headers, col) {
    const idx = headers.indexOf(col);
    if (idx === -1) throw new Error(`Column "${col}" not found`);
    return idx;
  }

  initializeSheets() {
    CONFIG.MASTER_SHEET_KEYS.forEach(key => {
      this._ensureSheetWithHeaders(
        CONFIG.SHEET_NAME[key],
        CONFIG.SHEET_HEADERS[key]
      );
    });

    // Initialize default attendance settings
    this._initializeDefaultSettings();
    
    console.log('✓ All sheets initialized');
  }

  _ensureSheetWithHeaders(name, expectedHeaders) {
    let sheet = this.db.getSheetByName(name);
    if (!sheet) {
      sheet = this.db.insertSheet(name);
      sheet.appendRow(expectedHeaders);
      return;
    }

    this._ensureExistingSheetHeaders(sheet, expectedHeaders);
  }

  _ensureExistingSheetHeaders(sheet, expectedHeaders) {
    const all = sheet.getDataRange().getValues();
    if (!all.length) {
      sheet.appendRow(expectedHeaders);
      return;
    }

    if (!this._arraysEqual(all[0], expectedHeaders)) {
      const existingHeaders = all[0];
      const data = all.slice(1);
      const remappedData = data.map(row =>
        expectedHeaders.map((header) => {
          const oldIndex = existingHeaders.indexOf(header);
          return oldIndex === -1 ? '' : row[oldIndex];
        })
      );

      const selfieUrlIndex = existingHeaders.indexOf('SelfieURL');
      const captureTimestampIndex = existingHeaders.indexOf('CaptureTimestamp');
      const punchInSelfieUrlIndex = expectedHeaders.indexOf('PunchInSelfieURL');
      const punchInSelfieImageIndex = expectedHeaders.indexOf('PunchInSelfieImage');
      const punchOutSelfieUrlIndex = expectedHeaders.indexOf('PunchOutSelfieURL');
      const punchOutSelfieImageIndex = expectedHeaders.indexOf('PunchOutSelfieImage');
      const punchInCaptureIndex = expectedHeaders.indexOf('PunchInCaptureTimestamp');
      const punchOutCaptureIndex = expectedHeaders.indexOf('PunchOutCaptureTimestamp');

      remappedData.forEach((row, rowIndex) => {
        const originalRow = data[rowIndex];
        const legacySelfieUrl = selfieUrlIndex === -1 ? '' : originalRow[selfieUrlIndex];
        const legacyCaptureTimestamp = captureTimestampIndex === -1 ? '' : originalRow[captureTimestampIndex];

        if (legacySelfieUrl) {
          if (punchInSelfieUrlIndex !== -1 && !row[punchInSelfieUrlIndex]) row[punchInSelfieUrlIndex] = legacySelfieUrl;
          if (punchOutSelfieUrlIndex !== -1 && !row[punchOutSelfieUrlIndex]) row[punchOutSelfieUrlIndex] = legacySelfieUrl;
        }

        const punchInUrl = punchInSelfieUrlIndex === -1 ? '' : row[punchInSelfieUrlIndex];
        const punchOutUrl = punchOutSelfieUrlIndex === -1 ? '' : row[punchOutSelfieUrlIndex];
        if (punchInUrl && punchInSelfieImageIndex !== -1 && !row[punchInSelfieImageIndex]) {
          row[punchInSelfieImageIndex] = this._buildSheetImageFormula(punchInUrl);
        }
        if (punchOutUrl && punchOutSelfieImageIndex !== -1 && !row[punchOutSelfieImageIndex]) {
          row[punchOutSelfieImageIndex] = this._buildSheetImageFormula(punchOutUrl);
        }

        if (legacyCaptureTimestamp) {
          if (punchInCaptureIndex !== -1 && !row[punchInCaptureIndex]) row[punchInCaptureIndex] = legacyCaptureTimestamp;
          if (punchOutCaptureIndex !== -1 && !row[punchOutCaptureIndex]) row[punchOutCaptureIndex] = legacyCaptureTimestamp;
        }
      });

      sheet.clear();
      sheet.appendRow(expectedHeaders);
      if (remappedData.length) {
        sheet.getRange(2, 1, remappedData.length, expectedHeaders.length).setValues(remappedData);
      }
    }
  }

  _arraysEqual(a, b) {
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }

  _buildSheetImageFormula(url) {
    if (!url) return '';
    return `=IMAGE("${String(url).replace(/"/g, '""')}")`;
  }

  _initializeDefaultSettings() {
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.ATTENDANCE_SETTINGS);
    if (ws.getLastRow() < 2) {
      const defaults = [
        ['WORK_START_HOUR', '9', 'Work start time (24-hour format)', 'system', new Date().toISOString()],
        ['WORK_END_HOUR', '18', 'Work end time (24-hour format)', 'system', new Date().toISOString()],
        ['FULL_DAY_HOURS', '9', 'Minimum hours for full day attendance', 'system', new Date().toISOString()],
        ['HALF_DAY_THRESHOLD', '0.5', 'Threshold for half day (percentage of full day)', 'system', new Date().toISOString()],
        ['DEFAULT_RADIUS', '200', 'Default geofence radius in meters', 'system', new Date().toISOString()],
      ];
      defaults.forEach(row => ws.appendRow(row));
    }
  }

  getSessionSheet() {
    return this.db.getSheetByName(CONFIG.SHEET_NAME.USER_SESSIONS);
  }

  getSessionExpiryDate() {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + CONFIG.SESSION_EXPIRES_IN_DAYS);
    return expiresAt;
  }

  buildTokenPayload(user) {
    return {
      _v:          TOKEN_SCHEMA_VERSION,
      email:       user.email,
      role:        user.role,
      name:        user.name,
      level:       user.level       || '',
      jobTitle:    user.jobTitle    || '',
      reportsTo:   user.reportsTo   || '',
      managerName: user.managerName || '',
      district:    user.district    || '',
      area:        user.area        || '',
      isActive:    user.isActive,
      location_not_req: Validator.parseBoolean(user.location_not_req),
      UserID:      user.UserID      || user.email,
    };
  }

  upsertUserSession(token, email) {
    const ws = this.getSessionSheet();
    if (!ws) throw new Error('User sessions sheet is not configured.');

    const [headers, ...rows] = ws.getDataRange().getValues();
    const tokenIdx = headers.indexOf('Token');
    const emailIdx = headers.indexOf('UserEmail');
    const createdIdx = headers.indexOf('CreatedAt');
    const lastSeenIdx = headers.indexOf('LastSeenAt');
    const expiresIdx = headers.indexOf('ExpiresAt');
    const activeIdx = headers.indexOf('IsActive');
    const now = new Date().toISOString();
    const expiresAt = this.getSessionExpiryDate().toISOString();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const rowIndex = rows.findIndex((row) => String(row[tokenIdx] || '') === token);

    if (rowIndex === -1) {
      ws.appendRow([token, normalizedEmail, now, now, expiresAt, true]);
      return;
    }

    const actualRow = rowIndex + 2;
    ws.getRange(actualRow, emailIdx + 1).setValue(normalizedEmail);
    ws.getRange(actualRow, lastSeenIdx + 1).setValue(now);
    ws.getRange(actualRow, expiresIdx + 1).setValue(expiresAt);
    ws.getRange(actualRow, activeIdx + 1).setValue(true);
    if (!rows[rowIndex][createdIdx]) {
      ws.getRange(actualRow, createdIdx + 1).setValue(now);
    }
  }

  getActiveSession(token) {
    const ws = this.getSessionSheet();
    if (!ws || ws.getLastRow() < 2) return null;

    const [headers, ...rows] = ws.getDataRange().getValues();
    const tokenIdx = headers.indexOf('Token');
    const emailIdx = headers.indexOf('UserEmail');
    const expiresIdx = headers.indexOf('ExpiresAt');
    const activeIdx = headers.indexOf('IsActive');
    const rowIndex = rows.findIndex((row) => String(row[tokenIdx] || '') === String(token || ''));
    if (rowIndex === -1) return null;

    const row = rows[rowIndex];
    const isActive = Validator.parseBoolean(row[activeIdx]);
    const expiresAt = row[expiresIdx] ? new Date(row[expiresIdx]) : null;
    if (!isActive || !expiresAt || Number.isNaN(expiresAt.getTime()) || expiresAt < new Date()) {
      const actualRow = rowIndex + 2;
      if (activeIdx !== -1) {
        ws.getRange(actualRow, activeIdx + 1).setValue(false);
      }
      return null;
    }

    return {
      rowIndex: rowIndex + 2,
      headers,
      email: String(row[emailIdx] || '').trim().toLowerCase(),
    };
  }

  touchUserSession(token) {
    const session = this.getActiveSession(token);
    if (!session) return null;

    const { headers, rowIndex } = session;
    const ws = this.getSessionSheet();
    const lastSeenIdx = headers.indexOf('LastSeenAt');
    const expiresIdx = headers.indexOf('ExpiresAt');
    const now = new Date().toISOString();
    const expiresAt = this.getSessionExpiryDate().toISOString();

    if (lastSeenIdx !== -1) {
      ws.getRange(rowIndex, lastSeenIdx + 1).setValue(now);
    }
    if (expiresIdx !== -1) {
      ws.getRange(rowIndex, expiresIdx + 1).setValue(expiresAt);
    }
    return session;
  }

  deactivateUserSession(token) {
    const ws = this.getSessionSheet();
    if (!ws || ws.getLastRow() < 2) return;

    const [headers, ...rows] = ws.getDataRange().getValues();
    const tokenIdx = headers.indexOf('Token');
    const activeIdx = headers.indexOf('IsActive');
    const rowIndex = rows.findIndex((row) => String(row[tokenIdx] || '') === String(token || ''));
    if (rowIndex === -1 || activeIdx === -1) return;
    ws.getRange(rowIndex + 2, activeIdx + 1).setValue(false);
  }

  // ── TOKEN MANAGEMENT ──────────────────────────────────────────────────────
  createToken(user) {
    const token = Utilities.getUuid();
    const payload = this.buildTokenPayload(user);
    this.cache.put(token, JSON.stringify(payload), CONFIG.CACHE_EXPIRED_IN_SECONDS);
    this.upsertUserSession(token, user.email);
    return token;
  }

  validateToken(token) {
    if (!token) return null;
    const d = this.cache.get(token);
    if (d) {
      let parsed;
      try { parsed = JSON.parse(d); } catch { parsed = null; }

      if (parsed && parsed._v && parsed._v >= TOKEN_SCHEMA_VERSION) {
        const user = this.getUserByEmail(parsed.email);
        if (user && Validator.parseBoolean(user.isActive)) {
          const payload = this.buildTokenPayload(user);
          this.cache.put(token, JSON.stringify(payload), CONFIG.CACHE_EXPIRED_IN_SECONDS);
          this.touchUserSession(token);
          return payload;
        }
      }

      this.cache.remove(token);
    }

    const session = this.touchUserSession(token);
    if (!session?.email) return null;

    const user = this.getUserByEmail(session.email);
    if (!user || !Validator.parseBoolean(user.isActive)) {
      this.deactivateUserSession(token);
      return null;
    }

    const payload = this.buildTokenPayload(user);
    this.cache.put(token, JSON.stringify(payload), CONFIG.CACHE_EXPIRED_IN_SECONDS);
    return payload;
  }

  getUserByEmail(email) {
    email = email.trim().toLowerCase();
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [keys, ...records] = ws.getDataRange().getValues();
    const idx = this.getHeaderIndex(keys, 'email');
    const rec = records.find(r => r[idx].toString().trim().toLowerCase() === email);
    if (!rec) return null;
    const user = this.createItemObject(keys, rec);
    delete user.password;
    return user;
  }

  // ── AUTH ───────────────────────────────────────────────────────────────────
  login({ email, password, token }) {
    if (token) {
      const ud = this.validateToken(token);
      if (!ud) throw new Error('Session expired. Please login again.');
      const user = this.getUserByEmail(ud.email);
      if (!user) throw new Error('User not found.');
      return { user, token };
    }

    if (!email || !password) throw new Error('Email and password are required.');
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [keys, ...records] = ws.getDataRange().getValues();
    const eIdx = this.getHeaderIndex(keys, 'email');
    const pIdx = this.getHeaderIndex(keys, 'password');
    
    const record = records.find(r => 
      r[eIdx].toString().trim().toLowerCase() === email.trim().toLowerCase()
    );
    
    if (!record) throw new Error('Invalid email or password.');
    if (password !== record[pIdx]) throw new Error('Invalid email or password.');
    
    const user = this.createItemObject(keys, record);
    delete user.password;
    
    return { user, token: this.createToken(user) };
  }

  logout({ token }) {
    if (token) this.cache.remove(token);
    if (token) this.deactivateUserSession(token);
    return { success: true };
  }
}

// ============================================================================
// ATTENDANCE MANAGER
// ============================================================================
class AttendanceManager {
  constructor(db, cache) {
    this.db = db;
    this.cache = cache;
  }

  ensureAttendanceSheetSchema(year = null, month = null) {
    const targetDate = year && month
      ? new Date(year, month - 1, 1)
      : new Date();
    return this.getAttendanceSheetForDate(targetDate);
  }

  getAttendanceSheetForDate(date) {
    const resolvedDate = date instanceof Date ? date : new Date(date);
    const year = resolvedDate.getFullYear();
    const month = resolvedDate.getMonth() + 1;
    return this.getAttendanceSheetForYearMonth(year, month);
  }

  getAttendanceSheetForYearMonth(year, month) {
    const attendanceDb = getOrCreateAttendanceSpreadsheet_(year);
    const sheetName = getAttendanceSheetName_(year, month);
    let ws = attendanceDb.getSheetByName(sheetName);

    if (!ws) {
      ws = attendanceDb.insertSheet(sheetName);
      ws.appendRow(CONFIG.SHEET_HEADERS.ATTENDANCE);
    } else {
      new BaseApp()._ensureExistingSheetHeaders(ws, CONFIG.SHEET_HEADERS.ATTENDANCE);
    }

    return ws;
  }

  getTodayDate() {
    return Utilities.formatDate(new Date(), CONFIG.TIME_ZONE, 'yyyy-MM-dd');
  }

  getCurrentTime() {
    return Utilities.formatDate(new Date(), CONFIG.TIME_ZONE, 'HH:mm:ss');
  }

  getCurrentYearMonthParts() {
    const now = new Date();
    const year = Number(Utilities.formatDate(now, CONFIG.TIME_ZONE, 'yyyy'));
    const month = Number(Utilities.formatDate(now, CONFIG.TIME_ZONE, 'M'));
    return {
      year,
      month,
      yearMonth: `${year}-${String(month).padStart(2, '0')}`,
    };
  }

  getActiveUsers() {
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [headers, ...rows] = ws.getDataRange().getValues();
    const isActiveIdx = headers.indexOf('isActive');

    return rows
      .map((row) => {
        const user = {};
        headers.forEach((header, index) => { user[header] = row[index]; });
        return user;
      })
      .filter((user) => {
        if (isActiveIdx === -1) return true;
        return Validator.parseBoolean(user.isActive);
      });
  }

  getApprovedLeavesByEmailForMonth(targetYear, targetMonth) {
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.LEAVE_REQUESTS);
    if (!ws || ws.getLastRow() < 2) return {};

    const [headers, ...records] = ws.getDataRange().getValues();
    const emailIdx = headers.indexOf('UserEmail');
    const fromIdx = headers.indexOf('FromDate');
    const toIdx = headers.indexOf('ToDate');
    const statusIdx = headers.indexOf('Status');
    const monthEnd = new Date(targetYear, targetMonth, 0);
    const leaveByEmail = {};

    records.forEach((row) => {
      const email = String(row[emailIdx] || '').trim().toLowerCase();
      const fromDate = Validator.formatDateForSheet(row[fromIdx]);
      const toDate = Validator.formatDateForSheet(row[toIdx]);
      const status = String(row[statusIdx] || '');
      if (!email || status !== 'Approved' || !fromDate || !toDate) return;

      let cursor = new Date(`${fromDate}T00:00:00`);
      const endDate = new Date(`${toDate}T00:00:00`);
      while (cursor <= endDate) {
        const currentDate = Validator.formatDateForSheet(cursor);
        const [year, month] = currentDate.split('-').map(Number);
        if (year === targetYear && month === targetMonth) {
          if (!leaveByEmail[email]) leaveByEmail[email] = {};
          leaveByEmail[email][currentDate] = true;
        }
        if (cursor > monthEnd) break;
        cursor.setDate(cursor.getDate() + 1);
      }
    });

    return leaveByEmail;
  }

  exportMonthlyAttendanceReport({ token, year, month }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    if ((userData.role || '').toLowerCase() !== 'admin') {
      throw new Error('Admin access required to export attendance reports.');
    }

    const targetYear = Number(year || new Date().getFullYear());
    const targetMonth = Number(month || (new Date().getMonth() + 1));
    const ws = this.getAttendanceSheetForYearMonth(targetYear, targetMonth);
    const [headers, ...records] = ws.getDataRange().getValues();
    const daysInMonth = new Date(targetYear, targetMonth, 0).getDate();

    const users = this.getActiveUsers()
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    const approvedLeavesByEmail = this.getApprovedLeavesByEmailForMonth(targetYear, targetMonth);

    const emailIdx = headers.indexOf('UserEmail');
    const dateIdx = headers.indexOf('Date');
    const statusIdx = headers.indexOf('Status');

    const statusByEmailDate = {};
    records.forEach((row) => {
      const email = String(row[emailIdx] || '').trim().toLowerCase();
      const date = Validator.formatDateForSheet(row[dateIdx]);
      const status = String(row[statusIdx] || '').trim();
      if (!email || !date) return;
      if (!statusByEmailDate[email]) statusByEmailDate[email] = {};
      statusByEmailDate[email][date] = status || '';
    });

    const header = ['Employee Name', 'Email'];
    for (let day = 1; day <= daysInMonth; day += 1) {
      header.push(String(day));
    }
    header.push('Total Present', 'Total Half Day', 'Total Leave', 'Total Absent');

    const rows = users.map((user) => {
      const email = String(user.email || '').trim().toLowerCase();
      const row = [user.name || '', user.email || ''];
      let present = 0;
      let halfDay = 0;
      let leave = 0;
      let absent = 0;

      for (let day = 1; day <= daysInMonth; day += 1) {
        const date = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const status = statusByEmailDate[email]?.[date] || (approvedLeavesByEmail[email]?.[date] ? 'Leave' : '');
        let marker = '';

        if (status === CONFIG.ATTENDANCE.STATUS.PRESENT) {
          marker = 'P';
          present += 1;
        } else if (status === CONFIG.ATTENDANCE.STATUS.HALF_DAY) {
          marker = 'H';
          halfDay += 1;
        } else if (status === CONFIG.ATTENDANCE.STATUS.LEAVE) {
          marker = 'L';
          leave += 1;
        } else if (status === CONFIG.ATTENDANCE.STATUS.ABSENT) {
          marker = 'A';
          absent += 1;
        }

        row.push(marker);
      }

      row.push(present, halfDay, leave, absent);
      return row;
    });

    const csvRows = [header, ...rows].map((row) =>
      row.map((cell) => {
        const value = cell === null || cell === undefined ? '' : String(cell);
        return `"${value.replace(/"/g, '""')}"`;
      }).join(',')
    );

    return {
      success: true,
      data: {
        filename: `attendance-report-${targetYear}-${String(targetMonth).padStart(2, '0')}.csv`,
        content: csvRows.join('\n'),
        mimeType: 'text/csv;charset=utf-8',
      }
    };
  }

  getApprovedLeaveForDate(userEmail, date) {
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.LEAVE_REQUESTS);
    if (!ws || ws.getLastRow() < 2) return null;

    const [headers, ...records] = ws.getDataRange().getValues();
    const emailIdx = headers.indexOf('UserEmail');
    const fromIdx = headers.indexOf('FromDate');
    const toIdx = headers.indexOf('ToDate');
    const statusIdx = headers.indexOf('Status');
    const normalizedDate = Validator.formatDateForSheet(date);

    const request = records.find((row) => {
      const rowEmail = String(row[emailIdx] || '').trim().toLowerCase();
      const fromDate = Validator.formatDateForSheet(row[fromIdx]);
      const toDate = Validator.formatDateForSheet(row[toIdx]);
      const status = String(row[statusIdx] || '');

      return rowEmail === String(userEmail || '').trim().toLowerCase()
        && status === 'Approved'
        && fromDate
        && toDate
        && fromDate <= normalizedDate
        && toDate >= normalizedDate;
    });

    if (!request) return null;

    const leave = {};
    headers.forEach((header, index) => {
      leave[header] = request[index];
    });
    return leave;
  }

  getApprovedLeaveRecordsForMonth(userEmail, year, month) {
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.LEAVE_REQUESTS);
    if (!ws || ws.getLastRow() < 2) return [];

    const [headers, ...records] = ws.getDataRange().getValues();
    const emailIdx = headers.indexOf('UserEmail');
    const fromIdx = headers.indexOf('FromDate');
    const toIdx = headers.indexOf('ToDate');
    const statusIdx = headers.indexOf('Status');
    const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
    const monthEnd = Validator.formatDateForSheet(new Date(year, month, 0));

    return records
      .filter((row) => {
        const rowEmail = String(row[emailIdx] || '').trim().toLowerCase();
        const fromDate = Validator.formatDateForSheet(row[fromIdx]);
        const toDate = Validator.formatDateForSheet(row[toIdx]);
        const status = String(row[statusIdx] || '');

        return rowEmail === String(userEmail || '').trim().toLowerCase()
          && status === 'Approved'
          && fromDate
          && toDate
          && toDate >= monthStart
          && fromDate <= monthEnd;
      })
      .map((row) => {
        const leave = {};
        headers.forEach((header, index) => {
          leave[header] = row[index];
        });
        return leave;
      });
  }

  normalizeTimeToString(value) {
    if (!value && value !== 0) return null;
    if (typeof value === 'string' && /^\d{1,2}:\d{2}/.test(value)) return value;
    
    if (value instanceof Date) {
      if (isNaN(value.getTime())) return null;
      const h = value.getHours(), m = value.getMinutes(), s = value.getSeconds();
      return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    }
    
    if (typeof value === 'number') {
      const totalSeconds = Math.round(value * 86400);
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;
      return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    }
    
    const str = String(value).trim();
    return /^\d{1,2}:\d{2}/.test(str) ? str : null;
  }

  toIsoStringOrEmpty(value) {
    if (!value) return '';
    const date = value instanceof Date ? value : new Date(value);
    return isNaN(date.getTime()) ? '' : date.toISOString();
  }

  serializeAttendanceRecord(record) {
    if (!record) return null;

    return {
      ...record,
      Date: Validator.formatDateForSheet(record.Date),
      PunchInTime: this.normalizeTimeToString(record.PunchInTime),
      PunchOutTime: this.normalizeTimeToString(record.PunchOutTime),
      WorkHours: record.WorkHours !== null && record.WorkHours !== '' ? parseFloat(record.WorkHours) : 0,
      PunchInCaptureTimestamp: this.toIsoStringOrEmpty(record.PunchInCaptureTimestamp),
      PunchOutCaptureTimestamp: this.toIsoStringOrEmpty(record.PunchOutCaptureTimestamp),
      CreatedAt: this.toIsoStringOrEmpty(record.CreatedAt),
      UpdatedAt: this.toIsoStringOrEmpty(record.UpdatedAt),
    };
  }

  calculateWorkHours(punchInTime, punchOutTime) {
    if (!punchInTime || !punchOutTime) return 0;
    
    const inStr = this.normalizeTimeToString(punchInTime);
    const outStr = this.normalizeTimeToString(punchOutTime);
    if (!inStr || !outStr) return 0;
    
    const [inH, inM] = inStr.split(':').map(Number);
    const [outH, outM] = outStr.split(':').map(Number);
    
    const inMinutes = inH * 60 + inM;
    const outMinutes = outH * 60 + outM;
    
    const diffMinutes = outMinutes - inMinutes;
    return diffMinutes > 0 ? (diffMinutes / 60).toFixed(2) : '0.00';
  }

  determineStatus(workHours) {
    const hours = parseFloat(workHours);
    const fullDay = CONFIG.ATTENDANCE.FULL_DAY_HOURS;
    const halfDayThreshold = fullDay * CONFIG.ATTENDANCE.HALF_DAY_THRESHOLD;
    
    if (hours >= fullDay * 0.9) {
      return CONFIG.ATTENDANCE.STATUS.PRESENT;
    } else if (hours >= halfDayThreshold) {
      return CONFIG.ATTENDANCE.STATUS.HALF_DAY;
    } else if (hours > 0) {
      return CONFIG.ATTENDANCE.STATUS.HALF_DAY;
    } else {
      return CONFIG.ATTENDANCE.STATUS.ABSENT;
    }
  }

  getTodayAttendance(userEmail) {
    const ws = this.ensureAttendanceSheetSchema();
    const [headers, ...records] = ws.getDataRange().getValues();
    
    const todayDate = this.getTodayDate();
    const emailIdx = headers.indexOf('UserEmail');
    const dateIdx = headers.indexOf('Date');
    
    const record = records.find(r => 
      String(r[emailIdx] || '').trim().toLowerCase() === String(userEmail || '').trim().toLowerCase() && 
      Validator.formatDateForSheet(r[dateIdx]) === todayDate
    );
    
    if (!record) return null;
    
    const obj = {};
    headers.forEach((h, i) => { obj[h] = record[i]; });
    return obj;
  }

  // ── PUNCH IN ───────────────────────────────────────────────────────────────
  punchIn({ token, latitude, longitude, photoBase64, captureTime, accuracy }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    if (this.getApprovedLeaveForDate(userData.email, this.getTodayDate())) {
      throw new Error('You have approved leave for today, so punch in is not available.');
    }

    if (!latitude || !longitude) throw new Error('Location data is required for punch in.');

    const bypassLocationCheck = Validator.parseBoolean(userData.location_not_req);
    const locationCheck = bypassLocationCheck
      ? {
          isValid: true,
          locationName: 'Field Location',
          distance: 0,
          radius: 0,
        }
      : GeolocationHelper.isWithinOfficeRadius(
          parseFloat(latitude), parseFloat(longitude), this.db
        );
    if (!locationCheck.isValid) throw new Error(locationCheck.message);

    const existing = this.getTodayAttendance(userData.email);
    if (existing && existing.PunchInTime) throw new Error('You have already punched in today.');

    // Save selfie to Drive
    let photoUrl = '';
    if (photoBase64) {
      photoUrl = this._saveAttendancePhoto(photoBase64, userData.email, captureTime || new Date().toISOString());
    }

    const ws = this.ensureAttendanceSheetSchema();
    const attendanceId = `ATT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date();
    const period = this.getCurrentYearMonthParts();

    const newRecord = [
      attendanceId,
      userData.UserID,
      userData.email,
      userData.name,
      userData.managerName || '',
      userData.area || '',
      userData.district || '',
      period.year,
      period.month,
      period.yearMonth,
      this.getTodayDate(),
      this.getCurrentTime(),
      parseFloat(latitude),
      parseFloat(longitude),
      photoUrl,                           // PunchInSelfieURL
      this.buildSheetImageFormula(photoUrl), // PunchInSelfieImage
      captureTime || now.toISOString(),   // PunchInCaptureTimestamp
      '', '', '',       // PunchOutTime, PunchOutLat, PunchOutLng
      '', '', '',       // PunchOutSelfieURL, PunchOutSelfieImage, PunchOutCaptureTimestamp
      '',               // Status
      0,                // WorkHours
      '',               // Remarks
      Math.round(accuracy || 0),          // GPSAccuracy
      now.toISOString(),
      now.toISOString(),
    ];

    ws.appendRow(newRecord);

    return {
      success: true,
      message: `Punched in successfully at ${locationCheck.locationName}`,
      data: { attendanceId, punchInTime: this.getCurrentTime(), location: locationCheck.locationName, distance: locationCheck.distance, photoUrl }
    };
  }

  _saveAttendancePhoto(base64, email, captureTime) {
    try {
      const photoFolderId = getPhotoRootFolderId_();
      if (!photoFolderId) throw new Error('Photo folder is not configured. Run initializeAppSystem() first.');
      const folder = DriveApp.getFolderById(photoFolderId);
      const monthKey = captureTime.slice(0, 7);
      const existing = folder.getFoldersByName(monthKey);
      const monthFolder = existing.hasNext() ? existing.next() : folder.createFolder(monthKey);

      const safeEmail = email.replace('@', '_at_').replace(/\./g, '_');
      const filename = `${safeEmail}_${captureTime.replace(/[:.]/g, '-')}.jpg`;

      const blob = Utilities.newBlob(
        Utilities.base64Decode(base64), 'image/jpeg', filename
      );
      const file = monthFolder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return file.getUrl();
    } catch (e) {
      console.error('Photo save failed:', e);
      return ''; // Don't block punch-in if Drive fails
    }
  }

  buildSheetImageFormula(url) {
    if (!url) return '';
    return `=IMAGE("${String(url).replace(/"/g, '""')}")`;
  }

  // ── PUNCH OUT ──────────────────────────────────────────────────────────────
  punchOut({ token, latitude, longitude, remarks, photoBase64, captureTime, accuracy }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    if (this.getApprovedLeaveForDate(userData.email, this.getTodayDate())) {
      throw new Error('You have approved leave for today, so punch out is not available.');
    }
    
    if (!latitude || !longitude) {
      throw new Error('Location data is required for punch out.');
    }
    
    // Validate location
    const bypassLocationCheck = Validator.parseBoolean(userData.location_not_req);
    const locationCheck = bypassLocationCheck
      ? {
          isValid: true,
          locationName: 'Field Location',
          distance: 0,
          radius: 0,
        }
      : GeolocationHelper.isWithinOfficeRadius(
          parseFloat(latitude),
          parseFloat(longitude),
          this.db
        );
    
    if (!locationCheck.isValid) {
      throw new Error(locationCheck.message);
    }
    
    const existing = this.getTodayAttendance(userData.email);
    if (!existing || !existing.PunchInTime) {
      throw new Error('You have not punched in today.');
    }
    
    if (existing.PunchOutTime) {
      throw new Error('You have already punched out today.');
    }
    
    // Save selfie to Drive for punch out
    let photoUrl = '';
    if (photoBase64) {
      photoUrl = this._saveAttendancePhoto(photoBase64, userData.email, captureTime || new Date().toISOString());
    }

    const ws = this.ensureAttendanceSheetSchema();
    const [headers, ...records] = ws.getDataRange().getValues();
    
    const idIdx = headers.indexOf('AttendanceID');
    const rowIdx = records.findIndex(r => r[idIdx] === existing.AttendanceID) + 2;
    
    const punchOutTime = this.getCurrentTime();
    const workHours = this.calculateWorkHours(existing.PunchInTime, punchOutTime);
    const status = this.determineStatus(workHours);
    
    ws.getRange(rowIdx, headers.indexOf('PunchOutTime') + 1).setValue(punchOutTime);
    ws.getRange(rowIdx, headers.indexOf('PunchOutLat') + 1).setValue(parseFloat(latitude));
    ws.getRange(rowIdx, headers.indexOf('PunchOutLng') + 1).setValue(parseFloat(longitude));
    ws.getRange(rowIdx, headers.indexOf('PunchOutSelfieURL') + 1).setValue(photoUrl);
    ws.getRange(rowIdx, headers.indexOf('PunchOutSelfieImage') + 1).setValue(this.buildSheetImageFormula(photoUrl));
    ws.getRange(rowIdx, headers.indexOf('PunchOutCaptureTimestamp') + 1).setValue(captureTime || new Date().toISOString());
    ws.getRange(rowIdx, headers.indexOf('Status') + 1).setValue(status);
    ws.getRange(rowIdx, headers.indexOf('WorkHours') + 1).setValue(parseFloat(workHours));
    ws.getRange(rowIdx, headers.indexOf('Remarks') + 1).setValue(remarks || '');
    ws.getRange(rowIdx, headers.indexOf('GPSAccuracy') + 1).setValue(Math.round(accuracy || 0));
    ws.getRange(rowIdx, headers.indexOf('UpdatedAt') + 1).setValue(new Date().toISOString());
    
    return {
      success: true,
      message: `Punched out successfully. Work hours: ${workHours}`,
      data: {
        punchOutTime,
        workHours: parseFloat(workHours),
        status,
        location: locationCheck.locationName,
        photoUrl
      }
    };
  }

  // ── GET TODAY'S STATUS ─────────────────────────────────────────────────────
  getTodayStatus({ token }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    
    const record = this.getTodayAttendance(userData.email);
    const normalizedRecord = this.serializeAttendanceRecord(record);
    const approvedLeave = this.getApprovedLeaveForDate(userData.email, this.getTodayDate());
    
    return {
      success: true,
      data: normalizedRecord ? {
        hasPunchedIn: !!normalizedRecord.PunchInTime,
        hasPunchedOut: !!normalizedRecord.PunchOutTime,
        punchInTime: normalizedRecord.PunchInTime || null,
        punchOutTime: normalizedRecord.PunchOutTime || null,
        workHours: normalizedRecord.WorkHours || 0,
        status: normalizedRecord.Status || '',
        date: normalizedRecord.Date,
        leaveRequest: approvedLeave ? {
          leaveId: approvedLeave.LeaveID,
          leaveType: approvedLeave.LeaveType,
          fromDate: Validator.formatDateForSheet(approvedLeave.FromDate),
          toDate: Validator.formatDateForSheet(approvedLeave.ToDate),
          reason: approvedLeave.Reason || '',
          status: approvedLeave.Status,
        } : null,
      } : {
        hasPunchedIn: false,
        hasPunchedOut: false,
        punchInTime: null,
        punchOutTime: null,
        workHours: 0,
        status: approvedLeave ? CONFIG.ATTENDANCE.STATUS.LEAVE : '',
        date: this.getTodayDate(),
        leaveRequest: approvedLeave ? {
          leaveId: approvedLeave.LeaveID,
          leaveType: approvedLeave.LeaveType,
          fromDate: Validator.formatDateForSheet(approvedLeave.FromDate),
          toDate: Validator.formatDateForSheet(approvedLeave.ToDate),
          reason: approvedLeave.Reason || '',
          status: approvedLeave.Status,
        } : null,
      }
    };
  }

  // ── GET MONTHLY ATTENDANCE ─────────────────────────────────────────────────
  getMonthlyAttendance({ token, year, month }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    
    const targetYear = year || new Date().getFullYear();
    const targetMonth = month || new Date().getMonth() + 1;
    
    const ws = this.getAttendanceSheetForYearMonth(targetYear, targetMonth);
    const [headers, ...records] = ws.getDataRange().getValues();
    
    const emailIdx = headers.indexOf('UserEmail');
    const dateIdx = headers.indexOf('Date');
    
    const attendanceRecords = records.filter(r => {
      if (String(r[emailIdx] || '').trim().toLowerCase() !== String(userData.email || '').trim().toLowerCase()) return false;
      const recordDate = Validator.formatDateForSheet(r[dateIdx]);
      if (!recordDate) return false;
      const [y, m] = recordDate.split('-').map(Number);
      return y === targetYear && m === targetMonth;
    }).map(r => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = r[i]; });
      return this.serializeAttendanceRecord(obj);
    });

    const existingDates = {};
    attendanceRecords.forEach((record) => {
      existingDates[record.Date] = true;
    });

    const approvedLeaves = this.getApprovedLeaveRecordsForMonth(userData.email, targetYear, targetMonth);
    approvedLeaves.forEach((leave) => {
      let cursor = new Date(`${Validator.formatDateForSheet(leave.FromDate)}T00:00:00`);
      const endDate = new Date(`${Validator.formatDateForSheet(leave.ToDate)}T00:00:00`);

      while (cursor <= endDate) {
        const currentDate = Validator.formatDateForSheet(cursor);
        const [y, m] = currentDate.split('-').map(Number);

        if (y === targetYear && m === targetMonth && !existingDates[currentDate]) {
          attendanceRecords.push({
            AttendanceID: `LEAVE-${leave.LeaveID}-${currentDate}`,
            UserID: leave.UserID,
            UserEmail: leave.UserEmail,
            UserName: leave.UserName,
            ManagerName: '',
            Area: '',
            District: '',
            Year: targetYear,
            Month: targetMonth,
            YearMonth: `${targetYear}-${String(targetMonth).padStart(2, '0')}`,
            Date: currentDate,
            PunchInTime: null,
            PunchOutTime: null,
            Status: CONFIG.ATTENDANCE.STATUS.LEAVE,
            WorkHours: 0,
            Remarks: leave.Reason || '',
            CreatedAt: leave.CreatedAt || '',
            UpdatedAt: leave.UpdatedAt || '',
          });
          existingDates[currentDate] = true;
        }

        cursor.setDate(cursor.getDate() + 1);
      }
    });

    attendanceRecords.sort((a, b) => String(a.Date).localeCompare(String(b.Date)));
    
    return { success: true, data: attendanceRecords };
  }

  // ── GET TEAM ATTENDANCE (MANAGER VIEW) ─────────────────────────────────────
  getTeamAttendance({ token, year, month }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    
    const isManager = CONFIG.MANAGER_ROLES.includes(userData.role.toLowerCase());
    if (!isManager) {
      throw new Error('Manager access required to view team attendance.');
    }
    
    const targetYear = year || new Date().getFullYear();
    const targetMonth = month || new Date().getMonth() + 1;
    
    // Get all team members
    const usersWs = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [userHeaders, ...userRecords] = usersWs.getDataRange().getValues();
    
    const reportsToIdx = userHeaders.indexOf('reportsTo');
    const teamMembers = userRecords.filter(r => 
      r[reportsToIdx] && r[reportsToIdx].toLowerCase() === userData.email.toLowerCase()
    ).map(r => {
      const obj = {};
      userHeaders.forEach((h, i) => { obj[h] = r[i]; });
      return obj;
    });
    
    // Get attendance for all team members
    const ws = this.getAttendanceSheetForYearMonth(targetYear, targetMonth);
    const [headers, ...records] = ws.getDataRange().getValues();
    
    const emailIdx = headers.indexOf('UserEmail');
    const dateIdx = headers.indexOf('Date');
    
    const teamEmails = teamMembers.map(tm => String(tm.email || '').trim().toLowerCase());
    const attendanceRecords = records.filter(r => {
      if (!teamEmails.includes(String(r[emailIdx] || '').trim().toLowerCase())) return false;
      const recordDate = Validator.formatDateForSheet(r[dateIdx]);
      if (!recordDate) return false;
      const [y, m] = recordDate.split('-').map(Number);
      return y === targetYear && m === targetMonth;
    }).map(r => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = r[i]; });
      return obj;
    });
    
    return {
      success: true,
      data: {
        teamMembers,
        attendanceRecords,
      }
    };
  }
}

// ============================================================================
// OFFICE LOCATION MANAGER
// ============================================================================
class OfficeLocationManager {
  constructor(db, cache) {
    this.db = db;
    this.cache = cache;
  }

  addLocation({ token, locationName, latitude, longitude, radius, area, district }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData || userData.role.toLowerCase() !== 'admin') {
      throw new Error('Only admins can add office locations.');
    }
    
    if (!locationName || !latitude || !longitude) {
      throw new Error('Location name, latitude, and longitude are required.');
    }
    
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    const rad = parseFloat(radius) || CONFIG.ATTENDANCE.DEFAULT_RADIUS;
    
    if (isNaN(lat) || lat < -90 || lat > 90) {
      throw new Error('Invalid latitude. Must be between -90 and 90.');
    }
    
    if (isNaN(lng) || lng < -180 || lng > 180) {
      throw new Error('Invalid longitude. Must be between -180 and 180.');
    }
    
    if (rad < 50 || rad > 1000) {
      throw new Error('Radius must be between 50 and 1000 meters.');
    }
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.OFFICE_LOCATIONS);
    const locationId = `LOC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const newLocation = [
      locationId,
      locationName,
      lat,
      lng,
      rad,
      area || '',
      district || '',
      userData.email,
      new Date().toISOString(),
      true
    ];
    
    ws.appendRow(newLocation);
    
    return {
      success: true,
      message: 'Office location added successfully',
      data: { locationId, locationName }
    };
  }

  getLocations({ token }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.OFFICE_LOCATIONS);
    if (!ws || ws.getLastRow() < 2) return { success: true, data: [] };
    
    const [headers, ...records] = ws.getDataRange().getValues();
    const locations = records.map(record => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = record[i]; });
      return obj;
    });
    
    return { success: true, data: locations };
  }

  updateLocation({ token, locationId, updates }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData || userData.role.toLowerCase() !== 'admin') {
      throw new Error('Only admins can update office locations.');
    }
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.OFFICE_LOCATIONS);
    const [headers, ...records] = ws.getDataRange().getValues();
    
    const idIdx = headers.indexOf('LocationID');
    const rowIdx = records.findIndex(r => r[idIdx] === locationId) + 2;
    
    if (rowIdx < 2) throw new Error('Location not found.');
    
    const allowedFields = ['LocationName', 'Latitude', 'Longitude', 'Radius', 'IsActive', 'Area', 'District'];
    
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        const fieldIdx = headers.indexOf(field);
        ws.getRange(rowIdx, fieldIdx + 1).setValue(updates[field]);
      }
    });
    
    return { success: true, message: 'Location updated successfully' };
  }

  deleteLocation({ token, locationId }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData || userData.role.toLowerCase() !== 'admin') {
      throw new Error('Only admins can delete office locations.');
    }
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.OFFICE_LOCATIONS);
    const [headers, ...records] = ws.getDataRange().getValues();
    
    const idIdx = headers.indexOf('LocationID');
    const rowIdx = records.findIndex(r => r[idIdx] === locationId) + 2;
    
    if (rowIdx < 2) throw new Error('Location not found.');
    
    ws.deleteRow(rowIdx);
    
    return { success: true, message: 'Location deleted successfully' };
  }
}

// ============================================================================
// USER MANAGEMENT SERVICE
// ============================================================================
class UserManagementService {
  constructor(db, cache) {
    this.db = db;
    this.cache = cache;
  }

  logUserAudit({ userId, action, changedBy, fieldsChanged, oldValues, newValues }) {
    try {
      let auditWs = this.db.getSheetByName(CONFIG.SHEET_NAME.USER_AUDIT_LOG);
      if (!auditWs) {
        auditWs = this.db.insertSheet(CONFIG.SHEET_NAME.USER_AUDIT_LOG);
        auditWs.appendRow(CONFIG.SHEET_HEADERS.USER_AUDIT_LOG);
      }
      
      const auditId = `AUDIT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      auditWs.appendRow([
        auditId,
        userId,
        action,
        changedBy.name,
        changedBy.email,
        JSON.stringify(fieldsChanged || {}),
        JSON.stringify(oldValues || {}),
        JSON.stringify(newValues || {}),
        new Date().toISOString(),
      ]);
    } catch (e) {
      console.error('Failed to log user audit:', e);
    }
  }

  validateAdminAccess(userData) {
    if ((userData.role || '').toLowerCase() !== 'admin') {
      throw new Error('Admin access required for user management');
    }
  }

  emailExists(email, excludeUserId = null) {
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [header, ...rows] = ws.getDataRange().getValues();
    const emailIdx = header.indexOf('email');
    const idIdx = header.indexOf('UserID');
    
    return rows.some(r => {
      const rowEmail = String(r[emailIdx]).toLowerCase().trim();
      const rowId = r[idIdx];
      return rowEmail === email.toLowerCase().trim() && rowId !== excludeUserId;
    });
  }

  generateUserId() {
    return `USR-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
  }

  getManagerName(managerEmail) {
    if (!managerEmail) return '';
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [header, ...rows] = ws.getDataRange().getValues();
    const emailIdx = header.indexOf('email');
    const nameIdx = header.indexOf('name');
    const row = rows.find(r => String(r[emailIdx]).toLowerCase() === managerEmail.toLowerCase());
    return row ? row[nameIdx] : '';
  }

  // ── GET ALL USERS ──────────────────────────────────────────────────────────
  getAllUsers({ token, filters = {} }) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    this.validateAdminAccess(userData);
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [header, ...rows] = ws.getDataRange().getValues();
    
    let users = rows.map(row => {
      const user = {};
      header.forEach((h, i) => { user[h] = row[i]; });
      delete user.password;
      return user;
    });
    
    // Apply filters
    if (filters.role) {
      users = users.filter(u => (u.role || '').toLowerCase() === filters.role.toLowerCase());
    }
    if (filters.area) {
      users = users.filter(u => u.area === filters.area);
    }
    if (filters.district) {
      users = users.filter(u => u.district === filters.district);
    }
    if (filters.isActive !== undefined) {
      const activeVal = filters.isActive === 'true' || filters.isActive === true;
      users = users.filter(u => {
        const userActive = String(u.isActive).toLowerCase() === 'true' || u.isActive === true;
        return userActive === activeVal;
      });
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      users = users.filter(u => 
        (u.name || '').toLowerCase().includes(search) ||
        (u.email || '').toLowerCase().includes(search) ||
        (u.UserID || '').toLowerCase().includes(search)
      );
    }
    
    return { success: true, users };
  }

  // ── CREATE USER ────────────────────────────────────────────────────────────
  createUser({ token, userData: newUser }) {
    const currentUser = new BaseApp().validateToken(token);
    if (!currentUser) throw new Error('Unauthorized. Please login again.');
    this.validateAdminAccess(currentUser);
    
    // Validate required fields
    if (!newUser.name) throw new Error('Name is required');
    if (!newUser.email) throw new Error('Email is required');
    if (!newUser.password) throw new Error('Password is required');
    if (!newUser.role) throw new Error('Role is required');
    
    // Validate email
    if (!Validator.isValidEmail(newUser.email)) {
      throw new Error('Invalid email format');
    }
    
    const email = newUser.email.toLowerCase().trim();
    
    // Validate role
    if (!CONFIG.VALID_ROLES.includes(newUser.role.toLowerCase())) {
      throw new Error(`Invalid role. Must be one of: ${CONFIG.VALID_ROLES.join(', ')}`);
    }
    
    // Check duplicate email
    if (this.emailExists(email)) {
      throw new Error('Email already exists. Please use a different email.');
    }
    
    const userId = this.generateUserId();
    const managerName = this.getManagerName(newUser.reportsTo);
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    
    const newUserRow = [
      userId,
      Validator.sanitizeString(newUser.name),
      email,
      newUser.password,
      newUser.role.toLowerCase(),
      newUser.level || '',
      newUser.jobTitle || '',
      newUser.reportsTo || '',
      managerName,
      newUser.district || '',
      newUser.area || '',
      true,
      Validator.parseBoolean(newUser.location_not_req),
      new Date().toISOString(),
    ];
    
    ws.appendRow(newUserRow);
    
    this.logUserAudit({
      userId,
      action: 'CREATE',
      changedBy: currentUser,
      fieldsChanged: Object.keys(newUser),
      oldValues: {},
      newValues: newUser,
    });
    
    return {
      success: true,
      message: 'User created successfully',
      data: { userId, email }
    };
  }

  // ── UPDATE USER ────────────────────────────────────────────────────────────
  updateUser({ token, userId, updates }) {
    const currentUser = new BaseApp().validateToken(token);
    if (!currentUser) throw new Error('Unauthorized. Please login again.');
    this.validateAdminAccess(currentUser);
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [header, ...rows] = ws.getDataRange().getValues();
    const idIdx = header.indexOf('UserID');
    const rowIndex = rows.findIndex(r => r[idIdx] === userId);
    
    if (rowIndex === -1) throw new Error('User not found');
    
    const oldUser = {};
    header.forEach((h, i) => { oldUser[h] = rows[rowIndex][i]; });
    
    // Check if email is being changed and if it already exists
    if (updates.email && updates.email !== oldUser.email) {
      if (this.emailExists(updates.email, userId)) {
        throw new Error('Email already exists. Please use a different email.');
      }
    }
    
    // Track changed fields
    const changedFields = [];
    const oldValues = {};
    const newValues = {};
    
    Object.keys(updates).forEach(key => {
      if (CONFIG.SHEET_HEADERS.USERS.includes(key) && updates[key] !== oldUser[key]) {
        changedFields.push(key);
        oldValues[key] = oldUser[key];
        newValues[key] = updates[key];
        oldUser[key] = updates[key];
      }
    });
    
    // Update manager name if reportsTo changed
    if (updates.reportsTo) {
      oldUser.managerName = this.getManagerName(updates.reportsTo);
    }
    
    const updatedRow = CONFIG.SHEET_HEADERS.USERS.map(col => 
      oldUser[col] !== undefined ? oldUser[col] : ''
    );
    
    ws.getRange(rowIndex + 2, 1, 1, updatedRow.length).setValues([updatedRow]);
    
    this.logUserAudit({
      userId,
      action: 'UPDATE',
      changedBy: currentUser,
      fieldsChanged: changedFields,
      oldValues,
      newValues,
    });
    
    return { success: true, message: 'User updated successfully' };
  }

  // ── DELETE USER ────────────────────────────────────────────────────────────
  deleteUser({ token, userId, hardDelete = false }) {
    const currentUser = new BaseApp().validateToken(token);
    if (!currentUser) throw new Error('Unauthorized. Please login again.');
    this.validateAdminAccess(currentUser);
    
    if (currentUser.UserID === userId) {
      throw new Error('You cannot delete your own account');
    }
    
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    const [header, ...rows] = ws.getDataRange().getValues();
    const idIdx = header.indexOf('UserID');
    const rowIndex = rows.findIndex(r => r[idIdx] === userId);
    
    if (rowIndex === -1) throw new Error('User not found');
    
    const user = {};
    header.forEach((h, i) => { user[h] = rows[rowIndex][i]; });
    
    if (hardDelete) {
      ws.deleteRow(rowIndex + 2);
      this.logUserAudit({
        userId,
        action: 'DELETE_HARD',
        changedBy: currentUser,
        fieldsChanged: [],
        oldValues: user,
        newValues: {},
      });
    } else {
      user.isActive = false;
      const updatedRow = CONFIG.SHEET_HEADERS.USERS.map(col => user[col] !== undefined ? user[col] : '');
      ws.getRange(rowIndex + 2, 1, 1, updatedRow.length).setValues([updatedRow]);
      
      this.logUserAudit({
        userId,
        action: 'DELETE_SOFT',
        changedBy: currentUser,
        fieldsChanged: ['isActive'],
        oldValues: { isActive: true },
        newValues: { isActive: false },
      });
    }
    
    return { success: true, message: hardDelete ? 'User permanently deleted' : 'User deactivated' };
  }
}

// ============================================================================
// LEAVE MANAGEMENT SERVICE
// ============================================================================
class LeaveManagementService {
  constructor(db, cache) {
    this.db = db;
    this.cache = cache;
  }

  validateAuthenticatedUser(token) {
    const userData = new BaseApp().validateToken(token);
    if (!userData) throw new Error('Unauthorized. Please login again.');
    return userData;
  }

  validateAdminAccess(userData) {
    if ((userData.role || '').toLowerCase() !== 'admin') {
      throw new Error('Admin access required for leave approval.');
    }
  }

  validateApproverAccess(userData) {
    const role = String(userData.role || '').toLowerCase();
    if (!CONFIG.MANAGER_ROLES.includes(role)) {
      throw new Error('Manager or admin access required for leave approval.');
    }
  }

  getManagedTeamEmails(userData) {
    const ws = this.db.getSheetByName(CONFIG.SHEET_NAME.USERS);
    if (!ws || ws.getLastRow() < 2) return [];

    const [headers, ...rows] = ws.getDataRange().getValues();
    const reportsToIdx = headers.indexOf('reportsTo');
    const emailIdx = headers.indexOf('email');
    const activeIdx = headers.indexOf('isActive');
    const approverEmail = String(userData.email || '').trim().toLowerCase();

    return rows
      .filter((row) => {
        const reportsTo = String(row[reportsToIdx] || '').trim().toLowerCase();
        const active = activeIdx === -1 ? true : Validator.parseBoolean(row[activeIdx]);
        return active && reportsTo === approverEmail;
      })
      .map((row) => String(row[emailIdx] || '').trim().toLowerCase())
      .filter(Boolean);
  }

  getLeaveSheet() {
    return this.db.getSheetByName(CONFIG.SHEET_NAME.LEAVE_REQUESTS);
  }

  serializeLeaveRecord(record) {
    return {
      ...record,
      FromDate: Validator.formatDateForSheet(record.FromDate),
      ToDate: Validator.formatDateForSheet(record.ToDate),
      Days: Number(record.Days || 0),
      CreatedAt: record.CreatedAt || '',
      UpdatedAt: record.UpdatedAt || '',
      ReviewedAt: record.ReviewedAt || '',
    };
  }

  calculateLeaveDays(fromDate, toDate) {
    const start = new Date(`${fromDate}T00:00:00`);
    const end = new Date(`${toDate}T00:00:00`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      throw new Error('Invalid leave date range.');
    }

    const diffInMs = end.getTime() - start.getTime();
    return Math.floor(diffInMs / (24 * 60 * 60 * 1000)) + 1;
  }

  getMyLeaveRequests({ token }) {
    const userData = this.validateAuthenticatedUser(token);
    const ws = this.getLeaveSheet();
    if (!ws || ws.getLastRow() < 2) return { success: true, data: [] };

    const [headers, ...rows] = ws.getDataRange().getValues();
    const emailIdx = headers.indexOf('UserEmail');

    const items = rows
      .filter((row) => String(row[emailIdx] || '').trim().toLowerCase() === String(userData.email || '').trim().toLowerCase())
      .map((row) => {
        const item = {};
        headers.forEach((header, index) => { item[header] = row[index]; });
        return this.serializeLeaveRecord(item);
      })
      .sort((a, b) => String(b.CreatedAt).localeCompare(String(a.CreatedAt)));

    return { success: true, data: items };
  }

  getAllLeaveRequests({ token }) {
    const userData = this.validateAuthenticatedUser(token);
    this.validateAdminAccess(userData);

    const ws = this.getLeaveSheet();
    if (!ws || ws.getLastRow() < 2) return { success: true, data: [] };

    const [headers, ...rows] = ws.getDataRange().getValues();
    const items = rows
      .map((row) => {
        const item = {};
        headers.forEach((header, index) => { item[header] = row[index]; });
        return this.serializeLeaveRecord(item);
      })
      .sort((a, b) => String(b.CreatedAt).localeCompare(String(a.CreatedAt)));

    return { success: true, data: items };
  }

  getApprovalLeaveRequests({ token }) {
    const userData = this.validateAuthenticatedUser(token);
    this.validateApproverAccess(userData);

    const ws = this.getLeaveSheet();
    if (!ws || ws.getLastRow() < 2) return { success: true, data: [] };

    const [headers, ...rows] = ws.getDataRange().getValues();
    const emailIdx = headers.indexOf('UserEmail');
    const approverRole = String(userData.role || '').toLowerCase();
    const teamEmails = approverRole === 'admin'
      ? null
      : new Set(this.getManagedTeamEmails(userData));

    const items = rows
      .filter((row) => {
        if (!teamEmails) return true;
        const email = String(row[emailIdx] || '').trim().toLowerCase();
        return teamEmails.has(email);
      })
      .map((row) => {
        const item = {};
        headers.forEach((header, index) => { item[header] = row[index]; });
        return this.serializeLeaveRecord(item);
      })
      .sort((a, b) => String(b.CreatedAt).localeCompare(String(a.CreatedAt)));

    return { success: true, data: items };
  }

  applyLeave({ token, leaveData = {} }) {
    const userData = this.validateAuthenticatedUser(token);

    const leaveType = Validator.sanitizeString(leaveData.leaveType || '', 100);
    const reason = Validator.sanitizeString(leaveData.reason || '', 1000);
    const fromDate = Validator.formatDateForSheet(leaveData.fromDate);
    const toDate = Validator.formatDateForSheet(leaveData.toDate);

    if (!leaveType) throw new Error('Leave type is required.');
    if (!fromDate || !toDate) throw new Error('Leave dates are required.');
    if (!reason) throw new Error('Reason is required.');

    const days = this.calculateLeaveDays(fromDate, toDate);
    const now = new Date().toISOString();
    const leaveId = `LEAVE-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const ws = this.getLeaveSheet();

    ws.appendRow([
      leaveId,
      userData.UserID || '',
      userData.email,
      userData.name,
      userData.role || '',
      userData.level || '',
      leaveType,
      fromDate,
      toDate,
      days,
      reason,
      'Pending',
      '',
      '',
      '',
      '',
      now,
      now,
    ]);

    return {
      success: true,
      message: 'Leave request submitted successfully.',
      data: { leaveId, days, status: 'Pending' }
    };
  }

  updateLeaveStatus({ token, leaveId, status, adminRemarks = '' }) {
    const userData = this.validateAuthenticatedUser(token);
    this.validateApproverAccess(userData);

    const normalizedStatus = Validator.sanitizeString(status || '', 50);
    if (!['Approved', 'Rejected'].includes(normalizedStatus)) {
      throw new Error('Leave status must be Approved or Rejected.');
    }

    const ws = this.getLeaveSheet();
    const [headers, ...rows] = ws.getDataRange().getValues();
    const leaveIdIdx = headers.indexOf('LeaveID');
    const emailIdx = headers.indexOf('UserEmail');
    const rowIndex = rows.findIndex((row) => row[leaveIdIdx] === leaveId);
    if (rowIndex === -1) throw new Error('Leave request not found.');

    const approverRole = String(userData.role || '').toLowerCase();
    if (approverRole !== 'admin') {
      const teamEmails = new Set(this.getManagedTeamEmails(userData));
      const requestEmail = String(rows[rowIndex][emailIdx] || '').trim().toLowerCase();
      if (!teamEmails.has(requestEmail)) {
        throw new Error('You can only review leave requests for your own team.');
      }
    }

    const actualRow = rowIndex + 2;
    const now = new Date().toISOString();

    ws.getRange(actualRow, headers.indexOf('Status') + 1).setValue(normalizedStatus);
    ws.getRange(actualRow, headers.indexOf('AdminRemarks') + 1).setValue(Validator.sanitizeString(adminRemarks, 1000));
    ws.getRange(actualRow, headers.indexOf('ReviewedBy') + 1).setValue(userData.name || '');
    ws.getRange(actualRow, headers.indexOf('ReviewedByEmail') + 1).setValue(userData.email || '');
    ws.getRange(actualRow, headers.indexOf('ReviewedAt') + 1).setValue(now);
    ws.getRange(actualRow, headers.indexOf('UpdatedAt') + 1).setValue(now);

    return {
      success: true,
      message: `Leave request ${normalizedStatus.toLowerCase()} successfully.`
    };
  }
}

// ============================================================================
// MAIN APP - UNIFIED
// ============================================================================
class UnifiedApp extends BaseApp {
  constructor() {
    super();
    this.attendanceManager = new AttendanceManager(this.db, this.cache);
    this.locationManager = new OfficeLocationManager(this.db, this.cache);
    this.userManager = new UserManagementService(this.db, this.cache);
    this.leaveManager = new LeaveManagementService(this.db, this.cache);
  }
}

// ============================================================================
// SINGLETON
// ============================================================================
let app = null;

function getApp_() {
  if (!app) {
    app = new UnifiedApp();
  }
  return app;
}

// ============================================================================
// WRAPPER FUNCTION
// ============================================================================
function _wrap(fn) {
  return function(params) {
    try {
      return JSON.stringify(fn(typeof params === 'string' ? JSON.parse(params) : params));
    } catch (e) {
      return JSON.stringify({ error: e.message, stack: e.stack });
    }
  };
}

// ============================================================================
// EXPOSED API ENDPOINTS
// ============================================================================

// ── AUTH ENDPOINTS ─────────────────────────────────────────────────────────
function login(p)        { return _wrap(q => getApp_().login(q))(p); }
function logout(p)       { return _wrap(q => getApp_().logout(q))(p); }

// ── ATTENDANCE ENDPOINTS ───────────────────────────────────────────────────
function punchIn(p)                { return _wrap(q => getApp_().attendanceManager.punchIn(q))(p); }
function punchOut(p)               { return _wrap(q => getApp_().attendanceManager.punchOut(q))(p); }
function getTodayStatus(p)         { return _wrap(q => getApp_().attendanceManager.getTodayStatus(q))(p); }
function getMonthlyAttendance(p)   { return _wrap(q => getApp_().attendanceManager.getMonthlyAttendance(q))(p); }
function getTeamAttendance(p)      { return _wrap(q => getApp_().attendanceManager.getTeamAttendance(q))(p); }
function exportMonthlyAttendanceReport(p) { return _wrap(q => getApp_().attendanceManager.exportMonthlyAttendanceReport(q))(p); }

// ── OFFICE LOCATION ENDPOINTS ──────────────────────────────────────────────
function addOfficeLocation(p)      { return _wrap(q => getApp_().locationManager.addLocation(q))(p); }
function getOfficeLocations(p)     { return _wrap(q => getApp_().locationManager.getLocations(q))(p); }
function updateOfficeLocation(p)   { return _wrap(q => getApp_().locationManager.updateLocation(q))(p); }
function deleteOfficeLocation(p)   { return _wrap(q => getApp_().locationManager.deleteLocation(q))(p); }

// ── USER MANAGEMENT ENDPOINTS ──────────────────────────────────────────────
function getAllUsers(p)            { return _wrap(q => getApp_().userManager.getAllUsers(q))(p); }
function createUser(p)             { return _wrap(q => getApp_().userManager.createUser(q))(p); }
function updateUser(p)             { return _wrap(q => getApp_().userManager.updateUser(q))(p); }
function deleteUser(p)             { return _wrap(q => getApp_().userManager.deleteUser(q))(p); }

// ── LEAVE MANAGEMENT ENDPOINTS ──────────────────────────────────────────────
function getMyLeaveRequests(p)     { return _wrap(q => getApp_().leaveManager.getMyLeaveRequests(q))(p); }
function getAllLeaveRequests(p)    { return _wrap(q => getApp_().leaveManager.getAllLeaveRequests(q))(p); }
function getApprovalLeaveRequests(p){ return _wrap(q => getApp_().leaveManager.getApprovalLeaveRequests(q))(p); }
function applyLeave(p)             { return _wrap(q => getApp_().leaveManager.applyLeave(q))(p); }
function updateLeaveStatus(p)      { return _wrap(q => getApp_().leaveManager.updateLeaveStatus(q))(p); }

// ── INITIALIZATION ─────────────────────────────────────────────────────────
function initializeApp() {
  getApp_().initializeSheets();
  console.log('✅ Unified app initialized with all sheets and settings');
}

// ============================================================================
// WEB APP ENDPOINT (for frontend hosted on Vercel)
// ============================================================================
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'online',
    message: 'Attendance Backend API',
    version: '3.0',
    endpoints: [
      'login', 'logout',
      'punchIn', 'punchOut', 'getTodayStatus', 'getMonthlyAttendance', 'getTeamAttendance', 'exportMonthlyAttendanceReport',
      'addOfficeLocation', 'getOfficeLocations', 'updateOfficeLocation', 'deleteOfficeLocation',
      'getAllUsers', 'createUser', 'updateUser', 'deleteUser',
      'getMyLeaveRequests', 'getAllLeaveRequests', 'getApprovalLeaveRequests', 'applyLeave', 'updateLeaveStatus'
    ]
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;
    
    if (!action) {
      return ContentService.createTextOutput(JSON.stringify({
        error: 'Action parameter is required'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Route to appropriate function
    const actionMap = {
      // Auth
      login: login,
      logout: logout,
      
      // Attendance
      punchIn: punchIn,
      punchOut: punchOut,
      getTodayStatus: getTodayStatus,
  getMonthlyAttendance: getMonthlyAttendance,
  getTeamAttendance: getTeamAttendance,
  exportMonthlyAttendanceReport: exportMonthlyAttendanceReport,
      
      // Office Locations
      addOfficeLocation: addOfficeLocation,
      getOfficeLocations: getOfficeLocations,
      updateOfficeLocation: updateOfficeLocation,
      deleteOfficeLocation: deleteOfficeLocation,
      
      // User Management
      getAllUsers: getAllUsers,
      createUser: createUser,
      updateUser: updateUser,
      deleteUser: deleteUser,

      // Leave Management
  getMyLeaveRequests: getMyLeaveRequests,
  getAllLeaveRequests: getAllLeaveRequests,
  getApprovalLeaveRequests: getApprovalLeaveRequests,
  applyLeave: applyLeave,
  updateLeaveStatus: updateLeaveStatus,
    };
    
    if (!actionMap[action]) {
      return ContentService.createTextOutput(JSON.stringify({
        error: `Unknown action: ${action}`
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    const result = actionMap[action](params.data || params);
    
    return ContentService.createTextOutput(result)
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      error: error.message,
      stack: error.stack
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
