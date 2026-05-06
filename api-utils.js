/**
 * ============================================================================
 * FRONTEND API UTILITY
 * ============================================================================
 * 
 * This file provides easy-to-use functions to interact with the Google Apps
 * Script backend from your frontend (React, Vue, vanilla JS, etc.)
 * 
 * Usage:
 * 1. Replace API_BASE_URL with your deployed web app URL
 * 2. Import this file in your frontend
 * 3. Use the provided functions
 * 
 * Example (React/Vue):
 * import api from './api-utils.js';
 * const result = await api.login('user@example.com', 'password');
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

let API_BASE_URL = 'https://script.google.com/macros/s/AKfycbyhMa334TQlruZhcdchmuicY2bcytYYkyid9iYUmWTzbFf9mPyF_K3dPdc_uJ9ziXxbUA/exec';

// ============================================================================
// CORE REQUEST FUNCTION
// ============================================================================

async function makeRequest(action, data = {}) {
  try {
    console.log(`🔵 [API REQUEST] Action: ${action}`, { data });
    
    // Google Apps Script web apps don't support CORS preflight (OPTIONS).
    // Sending as text/plain avoids the preflight and GAS can still parse JSON.
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action,
        data
      }),
    });

    const text = await response.text();
    console.log(`🟢 [API RESPONSE RAW] Action: ${action}`, text);
    
    let result;
    try {
      result = JSON.parse(text);
    } catch (parseError) {
      console.error('Failed to parse API response:', text);
      throw new Error('Invalid response from server. Please try again.');
    }

    console.log(`🟢 [API RESPONSE PARSED] Action: ${action}`, result);

    if (result.error) {
      throw new Error(result.error);
    }

    return result;
  } catch (error) {
    console.error(`🔴 [API ERROR] Action: ${action}:`, error);
    throw error;
  }
}

// ============================================================================
// TOKEN MANAGEMENT
// ============================================================================

function getToken() {
  return localStorage.getItem('authToken');
}

function setToken(token) {
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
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
}

function clearAuth() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
}

// ============================================================================
// AUTH API
// ============================================================================

const auth = {
  /**
   * Login user
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<{user, token}>}
   */
  async login(email, password) {
    const result = await makeRequest('login', { email, password });
    setToken(result.token);
    setUser(result.user);
    return result;
  },

  /**
   * Logout current user
   * @returns {Promise<{success}>}
   */
  async logout() {
    const token = getToken();
    const result = await makeRequest('logout', { token });
    clearAuth();
    return result;
  },

  /**
   * Get current user from localStorage
   * @returns {Object|null}
   */
  getCurrentUser() {
    return getUser();
  },

  /**
   * Check if user is authenticated
   * @returns {boolean}
   */
  isAuthenticated() {
    return !!getToken();
  },

  /**
   * Get current auth token
   * @returns {string|null}
   */
  getToken() {
    return getToken();
  }
};

// ============================================================================
// ATTENDANCE API
// ============================================================================

const attendance = {
  /**
   * Get current geolocation
   * @returns {Promise<{latitude, longitude}>}
   */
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
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          reject(new Error(`Geolocation error: ${error.message}`));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  },

  /**
   * Punch in with current location
   * @returns {Promise<{success, message, data}>}
   */
  async punchIn() {
    console.log('📍 [PUNCH IN START] Initiating punch in process');
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    // Capture selfie + GPS simultaneously
    console.log('📸 [PUNCH IN] Capturing selfie and location...');
    const { base64, location, captureTime } = await this._captureSelfieAndLocation();
    console.log('📍 [PUNCH IN] Location captured:', { location, captureTime });

    const result = await makeRequest('punchIn', {
      token,
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy,
      photoBase64: base64,
      captureTime,
    });
    console.log('✅ [PUNCH IN] Result:', result);
    return result;
  },

  // Add this helper to the attendance object:
  async _captureSelfieAndLocation() {
    return new Promise((resolve, reject) => {
      const locationPromise = new Promise((res, rej) => {
        navigator.geolocation.getCurrentPosition(
          pos => res({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy }),
          err => rej(new Error('Location access denied. Please enable GPS.')),
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });

      // Create video element for camera stream
      const video = document.createElement('video');
      video.autoplay = true;
      video.style.display = 'none';
      document.body.appendChild(video);

      // Create canvas for image capture
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Get camera stream
      navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user', // front camera
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      })
      .then(async (stream) => {
        video.srcObject = stream;
        
        // Wait for video to load
        video.onloadedmetadata = () => {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          // Capture image after a short delay
          setTimeout(async () => {
            try {
              // Draw video frame to canvas
              ctx.drawImage(video, 0, 0);
              
              // Get location
              const location = await locationPromise;
              
              // Burn timestamp + GPS watermark into the image
              const now = new Date();
              const stamp = `${now.toLocaleString('en-IN')}  |  ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
              const fontSize = Math.max(16, Math.floor(canvas.width / 30));
              ctx.font = `bold ${fontSize}px monospace`;
              ctx.fillStyle = 'rgba(0,0,0,0.55)';
              ctx.fillRect(0, canvas.height - fontSize * 2.2, canvas.width, fontSize * 2.2);
              ctx.fillStyle = '#ffffff';
              ctx.fillText(stamp, 12, canvas.height - fontSize * 0.6);

              const base64 = canvas.toDataURL('image/jpeg', 0.7).split(',')[1];
              
              // Clean up
              stream.getTracks().forEach(track => track.stop());
              document.body.removeChild(video);
              
              resolve({ base64, location, captureTime: now.toISOString() });
            } catch (err) {
              // Clean up on error
              stream.getTracks().forEach(track => track.stop());
              document.body.removeChild(video);
              reject(err);
            }
          }, 1000); // 1 second delay for camera to focus
        };
      })
      .catch((err) => {
        // Clean up on error
        if (document.body.contains(video)) {
          document.body.removeChild(video);
        }
        reject(new Error('Camera access denied. Please allow camera access to take attendance.'));
      });
    });
  },
  /**
   * Punch out with current location
   * @param {string} remarks - Optional remarks
   * @param {boolean} withPhoto - Whether to capture photo with punch out
   * @returns {Promise<{success, message, data}>}
   */
  async punchOut(remarks = '', withPhoto = false) {
    console.log('📍 [PUNCH OUT START] Initiating punch out process');
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    if (withPhoto) {
      // Capture selfie + GPS simultaneously
      console.log('📸 [PUNCH OUT] Capturing selfie and location...');
      const { base64, location, captureTime } = await this._captureSelfieAndLocation();
      console.log('📍 [PUNCH OUT] Location captured:', { location, captureTime });
      
      const result = await makeRequest('punchOut', {
        token,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        photoBase64: base64,
        captureTime,
        remarks
      });
      console.log('✅ [PUNCH OUT] Result:', result);
      return result;
    } else {
      const location = await this.getCurrentLocation();
      console.log('📍 [PUNCH OUT] Location captured (no photo):', location);
      const result = await makeRequest('punchOut', {
        token,
        latitude: location.latitude,
        longitude: location.longitude,
        remarks
      });
      console.log('✅ [PUNCH OUT] Result:', result);
      return result;
    }
  },

  /**
   * Get today's attendance status
   * @returns {Promise<{success, data}>}
   */
  async getTodayStatus() {
    console.log('📊 [GET TODAY STATUS] Fetching today\'s status...');
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    const result = await makeRequest('getTodayStatus', { token });
    console.log('✅ [GET TODAY STATUS] Data received:', result);
    return result;
  },

  /**
   * Get monthly attendance
   * @param {number} year - Year (default: current year)
   * @param {number} month - Month 1-12 (default: current month)
   * @returns {Promise<{success, data}>}
   */
  async getMonthlyAttendance(year = null, month = null) {
    console.log('📅 [GET MONTHLY ATTENDANCE] Fetching attendance for year:', year, 'month:', month);
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    const now = new Date();
    const result = await makeRequest('getMonthlyAttendance', {
      token,
      year: year || now.getFullYear(),
      month: month || (now.getMonth() + 1)
    });
    console.log('✅ [GET MONTHLY ATTENDANCE] Data received:', result);
    return result;
  },

  /**
   * Get team attendance (managers only)
   * @param {number} year - Year (default: current year)
   * @param {number} month - Month 1-12 (default: current month)
   * @returns {Promise<{success, data}>}
   */
  async getTeamAttendance(year = null, month = null) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    const now = new Date();
    return makeRequest('getTeamAttendance', {
      token,
      year: year || now.getFullYear(),
      month: month || (now.getMonth() + 1)
    });
  }
};

// ============================================================================
// OFFICE LOCATIONS API
// ============================================================================

const locations = {
  /**
   * Get all office locations
   * @returns {Promise<{success, data}>}
   */
  async getAll() {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    return makeRequest('getOfficeLocations', { token });
  },

  /**
   * Add new office location (admin only)
   * @param {Object} locationData
   * @returns {Promise<{success, message, data}>}
   */
  async add(locationData) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    return makeRequest('addOfficeLocation', {
      token,
      ...locationData
    });
  },

  /**
   * Update office location (admin only)
   * @param {string} locationId
   * @param {Object} updates
   * @returns {Promise<{success, message}>}
   */
  async update(locationId, updates) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    return makeRequest('updateOfficeLocation', {
      token,
      locationId,
      updates
    });
  },

  /**
   * Delete office location (admin only)
   * @param {string} locationId
   * @returns {Promise<{success, message}>}
   */
  async delete(locationId) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    return makeRequest('deleteOfficeLocation', {
      token,
      locationId
    });
  }
};

// ============================================================================
// USER MANAGEMENT API
// ============================================================================

const users = {
  /**
   * Get all users (admin only)
   * @param {Object} filters - Optional filters
   * @returns {Promise<{success, users}>}
   */
  async getAll(filters = {}) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    return makeRequest('getAllUsers', {
      token,
      filters
    });
  },

  /**
   * Create new user (admin only)
   * @param {Object} userData
   * @returns {Promise<{success, message, data}>}
   */
  async create(userData) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    return makeRequest('createUser', {
      token,
      userData
    });
  },

  /**
   * Update user (admin only)
   * @param {string} userId
   * @param {Object} updates
   * @returns {Promise<{success, message}>}
   */
  async update(userId, updates) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    return makeRequest('updateUser', {
      token,
      userId,
      updates
    });
  },

  /**
   * Delete user (admin only)
   * @param {string} userId
   * @param {boolean} hardDelete - Permanent delete if true, soft delete if false
   * @returns {Promise<{success, message}>}
   */
  async delete(userId, hardDelete = false) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    
    return makeRequest('deleteUser', {
      token,
      userId,
      hardDelete
    });
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

const api = {
  auth,
  attendance,
  locations,
  users,
  
  // Utility functions
  setApiUrl(url) {
    API_BASE_URL = url;
  },
  
  getApiUrl() {
    return API_BASE_URL;
  }
};

// For ES6 modules
export default api;

// For CommonJS (Node.js)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = api;
}
