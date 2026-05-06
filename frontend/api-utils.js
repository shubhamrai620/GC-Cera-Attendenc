/**
 * Frontend API utility - PERFORMANCE OPTIMIZED
 */

let API_BASE_URL = 'https://script.google.com/macros/s/AKfycbylml-t8DU3KCaXrOq65-mvnatObOPpwJSmCyIdhIB8c7NKfA9IsHnh-OXWW8YCxBTXGw/exec';
let restoreSessionPromise = null

// OPTIMIZATION 1: Improved caching with size limits
const requestCache = new Map()
const CACHE_DURATION = {
  STATIC: 300000,    // 5 minutes for static data (users, locations)
  DYNAMIC: 60000,    // 1 minute for attendance
  REALTIME: 30000    // 30 seconds for today status
}

// OPTIMIZATION 2: Request deduplication
const pendingRequests = new Map()

// OPTIMIZATION 3: Offline queue
let isOnline = navigator.onLine
const offlineQueue = []

// OPTIMIZATION 4: Abort controllers for timeout handling
const abortControllers = new Map()

window.addEventListener('online', () => {
  isOnline = true
  processOfflineQueue()
})
window.addEventListener('offline', () => { isOnline = false })

async function processOfflineQueue() {
  if (!isOnline || offlineQueue.length === 0) return
  const queue = [...offlineQueue]
  offlineQueue.length = 0
  for (const request of queue) {
    try {
      await makeRequest(request.action, request.data)
    } catch (err) {
      console.error('Offline queue replay failed:', err)
    }
  }
}

function getCacheKey(action, data) {
  return `${action}_${JSON.stringify(data)}` 
}

function getCacheDuration(action) {
  if (action.includes('getAllUsers') || action.includes('getOfficeLocations')) 
    return CACHE_DURATION.STATIC
  if (action.includes('getMonthlyAttendance')) 
    return CACHE_DURATION.DYNAMIC
  if (action.includes('getTodayStatus')) 
    return CACHE_DURATION.REALTIME
  return CACHE_DURATION.DYNAMIC
}

function getCachedRequest(action, data) {
  const key = getCacheKey(action, data)
  const cached = requestCache.get(key)
  const duration = getCacheDuration(action)
  
  if (cached && Date.now() - cached.timestamp < duration) {
    return cached.data
  }
  return null
}

function setCachedRequest(action, data, result) {
  // Don't cache large responses (>500KB)
  const size = JSON.stringify(result).length
  if (size > 500000) return
  
  const key = getCacheKey(action, data)
  requestCache.set(key, {
    data: result,
    timestamp: Date.now()
  })
}

function clearCache() {
  requestCache.clear()
}

function notifyAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-changed'));
  }
}

async function makeRequest(action, data = {}, useCache = false, timeout = 30000) {
  // OPTIMIZATION 5: Check offline mode
  if (!isOnline && action !== 'login') {
    if (action.includes('punch')) {
      // Store for later
      offlineQueue.push({ action, data })
      throw new Error('You are offline. Your punch will be recorded when connection resumes.')
    }
    throw new Error('No internet connection')
  }
  
  // Check cache
  if (useCache) {
    const cached = getCachedRequest(action, data)
    if (cached) {
      console.log(`[CACHE HIT] ${action}`)
      return cached
    }
  }
  
  // OPTIMIZATION 6: Request deduplication
  const requestKey = `${action}_${JSON.stringify(data)}` 
  if (pendingRequests.has(requestKey)) {
    console.log(`[DEDUP] ${action} - waiting for existing request`)
    return pendingRequests.get(requestKey)
  }
  
  // Create abort controller for timeout
  const abortController = new AbortController()
  abortControllers.set(requestKey, abortController)
  
  const timeoutId = setTimeout(() => {
    abortController.abort()
    abortControllers.delete(requestKey)
  }, timeout)
  
  const requestPromise = (async () => {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, data }),
        signal: abortController.signal
      })
      
      clearTimeout(timeoutId)
      abortControllers.delete(requestKey)
      
      const text = await response.text()
      let result
      
      try {
        result = JSON.parse(text)
      } catch {
        throw new Error('Invalid response from server')
      }
      
      if (result.error) {
        const normalizedError = String(result.error || '').toLowerCase()
        if (normalizedError.includes('unauthorized') || 
            normalizedError.includes('session expired')) {
          clearAuth()
          clearCache()
        }
        throw new Error(result.error)
      }
      
      if (useCache && result) {
        setCachedRequest(action, data, result)
      }
      
      return result
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error(`Request timeout after ${timeout}ms: ${action}`)
      }
      throw error
    } finally {
      pendingRequests.delete(requestKey)
    }
  })()
  
  pendingRequests.set(requestKey, requestPromise)
  return requestPromise
}

function getToken() {
  return localStorage.getItem('authToken');
}

function setToken(token) {
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
  notifyAuthChange();
}

function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function setUser(user) {
  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.removeItem('user');
  }
  notifyAuthChange();
}

function clearAuth() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  clearCache();
  notifyAuthChange();
}

// OPTIMIZATION 7: Batch dashboard request
async function getDashboardData(token) {
  // Combine today status + monthly attendance in parallel
  const [todayResult, monthlyResult] = await Promise.all([
    makeRequest('getTodayStatus', { token }, true),
    makeRequest('getMonthlyAttendance', { 
      token, 
      year: new Date().getFullYear(), 
      month: new Date().getMonth() + 1 
    }, true)
  ])
  
  return {
    todayStatus: todayResult.data,
    monthlyAttendance: monthlyResult.data || []
  }
}

function normalizeDateValue(value) {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizeTimeValue(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(trimmed)) {
      const [hours, minutes, seconds = '00'] = trimmed.split(':');
      return `${hours.padStart(2, '0')}:${minutes}:${seconds}`;
    }

    const isoTimeMatch = trimmed.match(/T(\d{2}:\d{2}:\d{2})/);
    if (isoTimeMatch) {
      return isoTimeMatch[1];
    }

    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return [
        String(parsed.getHours()).padStart(2, '0'),
        String(parsed.getMinutes()).padStart(2, '0'),
        String(parsed.getSeconds()).padStart(2, '0'),
      ].join(':');
    }
  }

  if (value instanceof Date) {
    return value.toLocaleTimeString('en-IN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  if (typeof value === 'number') {
    const totalSeconds = Math.round(value * 86400);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return String(value);
}

function normalizeAttendanceRecord(record = {}) {
  return {
    ...record,
    Date: normalizeDateValue(record.Date),
    PunchInTime: normalizeTimeValue(record.PunchInTime),
    PunchOutTime: normalizeTimeValue(record.PunchOutTime),
    WorkHours: record.WorkHours === '' || record.WorkHours === null || record.WorkHours === undefined
      ? 0
      : Number(record.WorkHours),
    CaptureTimestamp: record.CaptureTimestamp || '',
    CreatedAt: record.CreatedAt || '',
    UpdatedAt: record.UpdatedAt || '',
  };
}

function normalizeLocationRecord(location = {}) {
  return {
    ...location,
    id: location.LocationID || location.id || '',
    name: location.LocationName || location.name || '',
    address: location.address || [location.Area, location.District].filter(Boolean).join(', '),
    latitude: location.Latitude ?? location.latitude ?? '',
    longitude: location.Longitude ?? location.longitude ?? '',
    radius: location.Radius ?? location.radius ?? 100,
    area: location.Area || location.area || '',
    district: location.District || location.district || '',
    isActive: location.IsActive ?? location.isActive ?? true,
  };
}

function normalizeUserRecord(user = {}) {
  return {
    ...user,
    id: user.UserID || user.id || '',
    level: user.level || '',
    jobTitle: user.jobTitle || '',
    district: user.district || '',
    area: user.area || '',
    reportsTo: user.reportsTo || '',
    managerName: user.managerName || '',
    isActive: user.isActive === true || String(user.isActive).toLowerCase() === 'true',
    location_not_req:
      user.location_not_req === true ||
      String(user.location_not_req).toLowerCase() === 'true' ||
      String(user.location_not_req) === '1',
  };
}

function normalizeLeaveRecord(record = {}) {
  return {
    ...record,
    id: record.LeaveID || record.id || '',
    FromDate: normalizeDateValue(record.FromDate),
    ToDate: normalizeDateValue(record.ToDate),
    Days: Number(record.Days || 0),
    CreatedAt: record.CreatedAt || '',
    UpdatedAt: record.UpdatedAt || '',
    ReviewedAt: record.ReviewedAt || '',
  };
}

function summarizeTeamAttendance(payload = {}) {
  const teamMembers = Array.isArray(payload.teamMembers) ? payload.teamMembers : [];
  const attendanceRecords = Array.isArray(payload.attendanceRecords) ? payload.attendanceRecords : [];

  return teamMembers.map((member) => {
    const memberRecords = attendanceRecords
      .filter((record) => record.UserEmail === member.email)
      .map((record) => normalizeAttendanceRecord(record));

    let present = 0;
    let absent = 0;
    let halfDay = 0;
    let totalHours = 0;

    memberRecords.forEach((record) => {
      totalHours += Number(record.WorkHours || 0);
      if (record.Status === 'Present') present += 1;
      else if (record.Status === 'Half Day') halfDay += 1;
      else if (record.Status === 'Absent') absent += 1;
    });

    return {
      id: member.UserID || member.id || member.email,
      userId: member.UserID || '',
      name: member.name || '',
      email: member.email || '',
      role: member.role || '',
      level: member.level || '',
      present,
      absent,
      halfDay,
      workingHours: totalHours.toFixed(2),
    };
  });
}

const auth = {
  async login(email, password) {
    const result = await makeRequest('login', { email, password });
    setToken(result.token);
    setUser(result.user);
    restoreSessionPromise = null
    return result;
  },

  async logout() {
    const token = getToken();
    const result = await makeRequest('logout', { token });
    clearAuth();
    restoreSessionPromise = null
    return result;
  },

  async restoreSession(force = false) {
    const token = getToken()
    if (!token) {
      clearAuth()
      restoreSessionPromise = null
      return null
    }

    if (!force && restoreSessionPromise) {
      return restoreSessionPromise
    }

    restoreSessionPromise = makeRequest('login', { token })
      .then((result) => {
        setToken(result.token || token)
        setUser(result.user)
        return result.user || null
      })
      .catch(() => {
        clearAuth()
        return null
      })
      .finally(() => {
        restoreSessionPromise = null
      })

    return restoreSessionPromise
  },

  getCurrentUser() {
    return getUser();
  },

  isAuthenticated() {
    return !!getToken();
  },

  getToken() {
    return getToken();
  }
};

const attendance = {
  async getCurrentLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
        },
        (error) => {
          reject(new Error(`Geolocation error: ${error.message}`));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  },

  async _captureSelfieAndLocation() {
  let stream = null
  let video = null

  try {
    const location = await this.getCurrentLocation()
    
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: 640, height: 480 }
    })

    video = document.createElement('video')
    video.style.position = 'fixed'
    video.style.top = '-9999px'
    video.style.left = '-9999px'
    video.autoplay = true
    video.playsInline = true
    document.body.appendChild(video)
    video.srcObject = stream

    await new Promise((resolve) => {
      video.onloadedmetadata = resolve
    })

    await video.play()
    
    // Wait for camera to warm up
    await new Promise(resolve => setTimeout(resolve, 1000))

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0)

    // Add timestamp
    const now = new Date()
    const stamp = now.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    })

    const fontSize = Math.max(14, canvas.height * 0.03)
    ctx.font = `bold ${fontSize}px Arial` 
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    ctx.fillRect(0, canvas.height - fontSize * 2, ctx.measureText(stamp).width + 24, fontSize * 2)
    ctx.fillStyle = '#ffffff'
    ctx.fillText(stamp, 12, canvas.height - fontSize * 0.6)

    const base64 = canvas.toDataURL('image/jpeg', 0.7).split(',')[1]

    return { 
      base64, 
      location, 
      captureTime: now.toISOString() 
    }

  } catch (error) {
    throw new Error('Camera access denied. Please allow camera access to take attendance.')
  } finally {
    // CRITICAL: Always cleanup camera resources
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop()
        track.enabled = false
      })
    }
    if (video) {
      video.pause()
      video.srcObject = null
      if (document.body.contains(video)) {
        document.body.removeChild(video)
      }
    }
  }
},

  async punchIn() {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const { base64, location, captureTime } = await this._captureSelfieAndLocation();

    return makeRequest('punchIn', {
      token,
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy,
      photoBase64: base64,
      captureTime,
    });
  },

  async punchOut(remarks = '', withPhoto = true) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    if (withPhoto) {
      const { base64, location, captureTime } = await this._captureSelfieAndLocation();
      return makeRequest('punchOut', {
        token,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        photoBase64: base64,
        captureTime,
        remarks,
      });
    }

    const location = await this.getCurrentLocation();
    return makeRequest('punchOut', {
      token,
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy,
      remarks,
    });
  },

  async getTodayStatus() {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const result = await makeRequest('getTodayStatus', { token }, true); // Added cache flag
    if (result?.data) {
      result.data = {
        ...result.data,
        date: normalizeDateValue(result.data.date),
        punchInTime: normalizeTimeValue(result.data.punchInTime),
        punchOutTime: normalizeTimeValue(result.data.punchOutTime),
        workHours: Number(result.data.workHours || 0),
      };
    }
    return result;
  },

  async getMonthlyAttendance(year = null, month = null) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    const now = new Date();
    const result = await makeRequest('getMonthlyAttendance', {
      token,
      year: year || now.getFullYear(),
      month: month || (now.getMonth() + 1),
    }, true);
    result.data = Array.isArray(result.data) ? result.data.map(normalizeAttendanceRecord) : [];
    return result;
  },

  // NEW: Batch dashboard request
  async getDashboardData() {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    return getDashboardData(token);
  },

  async getTeamAttendance(year = null, month = null) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const now = new Date();
    const result = await makeRequest('getTeamAttendance', {
      token,
      year: year || now.getFullYear(),
      month: month || (now.getMonth() + 1),
    });

    result.data = summarizeTeamAttendance(result.data);
    return result;
  },

  async exportMonthlyAttendanceReport(year = null, month = null) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const now = new Date();
    return makeRequest('exportMonthlyAttendanceReport', {
      token,
      year: year || now.getFullYear(),
      month: month || (now.getMonth() + 1),
    });
  }
};

const locations = {
  async getAll() {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const result = await makeRequest('getOfficeLocations', { token });
    result.data = Array.isArray(result.data) ? result.data.map(normalizeLocationRecord) : [];
    return result;
  },

  async add(locationData) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    return makeRequest('addOfficeLocation', {
      token,
      ...locationData,
    });
  },

  async update(locationId, updates) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    return makeRequest('updateOfficeLocation', {
      token,
      locationId,
      updates: {
        LocationName: updates.LocationName ?? updates.locationName,
        Latitude: updates.Latitude ?? updates.latitude,
        Longitude: updates.Longitude ?? updates.longitude,
        Radius: updates.Radius ?? updates.radius,
        IsActive: updates.IsActive ?? updates.isActive,
        Area: updates.Area ?? updates.area,
        District: updates.District ?? updates.district,
      },
    });
  },

  async delete(locationId) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    return makeRequest('deleteOfficeLocation', {
      token,
      locationId,
    });
  }
};

const users = {
  async getAll(filters = {}) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const result = await makeRequest('getAllUsers', {
      token,
      filters,
    });

    result.users = Array.isArray(result.users) ? result.users.map(normalizeUserRecord) : [];
    return result;
  },

  async create(userData) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    return makeRequest('createUser', {
      token,
      userData,
    });
  },

  async update(userId, updates) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    return makeRequest('updateUser', {
      token,
      userId,
      updates,
    });
  },

  async delete(userId, hardDelete = false) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    return makeRequest('deleteUser', {
      token,
      userId,
      hardDelete,
    });
  }
};

const leaves = {
  async getMine() {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const result = await makeRequest('getMyLeaveRequests', { token });
    result.data = Array.isArray(result.data) ? result.data.map(normalizeLeaveRecord) : [];
    return result;
  },

  async getAll() {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const result = await makeRequest('getAllLeaveRequests', { token });
    result.data = Array.isArray(result.data) ? result.data.map(normalizeLeaveRecord) : [];
    return result;
  },

  async getApprovals() {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const result = await makeRequest('getApprovalLeaveRequests', { token });
    result.data = Array.isArray(result.data) ? result.data.map(normalizeLeaveRecord) : [];
    return result;
  },

  async apply(leaveData) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    return makeRequest('applyLeave', {
      token,
      leaveData,
    });
  },

  async updateStatus(leaveId, status, adminRemarks = '') {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    return makeRequest('updateLeaveStatus', {
      token,
      leaveId,
      status,
      adminRemarks,
    });
  }
};

const api = {
  auth,
  attendance,
  locations,
  users,
  leaves,
  setApiUrl(url) { API_BASE_URL = url; },
  getApiUrl() { return API_BASE_URL; },
  isOnline: () => isOnline,
  getOfflineQueueLength: () => offlineQueue.length
};

export default api;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = api;
}
