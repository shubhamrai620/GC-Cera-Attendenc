function initializeAppSystem() {
  const props = getScriptProperties_();
  const currentYear = new Date().getFullYear();

  const appRootFolder = ensureDriveFolder_(null, CONFIG.DEFAULT_NAMES.APP_ROOT_FOLDER);
  setResourceProperty_('APP_ROOT_FOLDER_ID', appRootFolder.getId());

  const attendanceRootFolder = ensureDriveFolder_(appRootFolder, 'Attendance Files');
  setResourceProperty_('ATTENDANCE_ROOT_FOLDER_ID', attendanceRootFolder.getId());

  const photoRootFolder = ensureDriveFolder_(appRootFolder, CONFIG.DEFAULT_NAMES.PHOTO_ROOT_FOLDER);
  setResourceProperty_('PHOTO_ROOT_FOLDER_ID', photoRootFolder.getId());

  let settingsSpreadsheetId = getSettingsSpreadsheetId_();
  let settingsSpreadsheet;
  if (settingsSpreadsheetId) {
    settingsSpreadsheet = SpreadsheetApp.openById(settingsSpreadsheetId);
  } else {
    settingsSpreadsheet = SpreadsheetApp.create(CONFIG.DEFAULT_NAMES.SETTINGS_SPREADSHEET);
    settingsSpreadsheetId = settingsSpreadsheet.getId();
    setResourceProperty_('SETTINGS_SPREADSHEET_ID', settingsSpreadsheetId);
    moveDriveFileToFolder_(settingsSpreadsheetId, appRootFolder);
  }

  setResourceProperty_('ATTENDANCE_FILE_PREFIX', CONFIG.DEFAULT_NAMES.ATTENDANCE_FILE_PREFIX);

  const baseApp = new BaseApp();
  baseApp.initializeSheets();

  const attendanceSpreadsheet = getOrCreateAttendanceSpreadsheet_(currentYear);
  ensureMonthlyAttendanceSheets_(attendanceSpreadsheet, currentYear);

  const summary = {
    success: true,
    message: 'Application resources initialized successfully.',
    data: {
      settingsSpreadsheetId,
      settingsSpreadsheetUrl: settingsSpreadsheet.getUrl(),
      attendanceRootFolderId: attendanceRootFolder.getId(),
      attendanceRootFolderUrl: attendanceRootFolder.getUrl(),
      attendanceSpreadsheetId: attendanceSpreadsheet.getId(),
      attendanceSpreadsheetUrl: attendanceSpreadsheet.getUrl(),
      photoRootFolderId: photoRootFolder.getId(),
      photoRootFolderUrl: photoRootFolder.getUrl(),
      appRootFolderId: appRootFolder.getId(),
      appRootFolderUrl: appRootFolder.getUrl(),
      initializedYear: currentYear,
      scriptProperties: props.getProperties(),
    }
  };

  console.log(JSON.stringify(summary, null, 2));
  return summary;
}

function getAppSystemStatus() {
  const currentYear = new Date().getFullYear();
  const properties = getScriptProperties_().getProperties();
  const status = {
    settingsSpreadsheetId: getSettingsSpreadsheetId_(),
    photoRootFolderId: getPhotoRootFolderId_(),
    attendanceRootFolderId: getResourceProperty_('ATTENDANCE_ROOT_FOLDER_ID'),
    currentYearAttendanceSpreadsheetId: getScriptProperties_().getProperty(getAttendanceSpreadsheetPropertyKey_(currentYear)) || '',
    properties,
  };
  console.log(JSON.stringify(status, null, 2));
  return status;
}

function ensureDriveFolder_(parentFolder, folderName) {
  const folders = parentFolder
    ? parentFolder.getFoldersByName(folderName)
    : DriveApp.getFoldersByName(folderName);

  if (folders.hasNext()) {
    return folders.next();
  }

  return parentFolder
    ? parentFolder.createFolder(folderName)
    : DriveApp.createFolder(folderName);
}

function moveDriveFileToFolder_(fileId, targetFolder) {
  const file = DriveApp.getFileById(fileId);
  targetFolder.addFile(file);

  const parents = file.getParents();
  while (parents.hasNext()) {
    const parent = parents.next();
    if (parent.getId() !== targetFolder.getId()) {
      parent.removeFile(file);
    }
  }
}
