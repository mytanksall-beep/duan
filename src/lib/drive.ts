// Helper methods for interacting with Google Drive API v3
export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  size?: string;
}

// 1. List backup files in Google Drive
export async function listBackupFiles(accessToken: string): Promise<DriveFile[]> {
  const query = encodeURIComponent("name contains 'ke_hoach_kiem_tien_backup' and mimeType = 'application/json' and trashed = false");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,mimeType,modifiedTime,size)&orderBy=modifiedTime desc`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Không thể tải danh sách file từ Google Drive.');
  }

  const data = await response.json();
  return data.files || [];
}

// 2. Read specific backup file content
export async function readBackupFile(accessToken: string, fileId: string): Promise<any> {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Không thể tải nội dung file từ Google Drive.');
  }

  return response.json();
}

// 3. Create or Update a backup file in Google Drive
// We use multipart upload to send both metadata and file content in one request
export async function saveBackupFile(
  accessToken: string,
  filename: string,
  contentObj: any,
  existingFileId?: string
): Promise<DriveFile> {
  const metadata = {
    name: filename,
    mimeType: 'application/json',
  };

  const boundary = 'foo_bar_boundary_backup_state';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    JSON.stringify(contentObj, null, 2) +
    closeDelimiter;

  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

  const response = await fetch(url, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Không thể lưu file lên Google Drive.');
  }

  return response.json();
}

// 4. Delete a file from Google Drive (requires user confirmation before calling)
export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;

  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Không thể xóa file trên Google Drive.');
  }
}

// 5. Export clean text/CSV/HTML reports to Drive
export async function exportTextReport(
  accessToken: string,
  filename: string,
  textContext: string,
  mimeType: string = 'text/plain'
): Promise<DriveFile> {
  const metadata = {
    name: filename,
    mimeType: mimeType,
  };

  const boundary = 'foo_bar_boundary_report_export';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    `Content-Type: ${mimeType}; charset=UTF-8\r\n\r\n` +
    textContext +
    closeDelimiter;

  const url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Không thể lưu báo cáo lên Google Drive.');
  }

  return response.json();
}
