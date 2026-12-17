import axios from 'axios';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';

const YANDEX_DISK_API = 'https://cloud-api.yandex.net/v1/disk';

class YandexDiskService {
  constructor() {
    this.client = axios.create({
      baseURL: YANDEX_DISK_API,
      timeout: 30000,
      headers: { Authorization: `OAuth ${env.yandexDisk.token}`, Accept: 'application/json' },
    });
  }

  async testConnection() {
    if (!env.yandexDisk.token) {
      throw new Error('YANDEX_DISK_TOKEN is not configured');
    }

    const response = await this.client.get('/');

    return { connected: true, totalSpace: response.data.total_space, usedSpace: response.data.used_space, trashSize: response.data.trash_size };
  }

  async createDirectory(path) {
    try {
      await this.client.put('/resources', null, { params: { path } });

      return true;
    } catch (error) {
      if (error.response?.status === 409) {
        return true;
      }

      throw error;
    }
  }

  async ensureDirectory(directoryPath) {
    const segments = directoryPath.split('/').filter(Boolean);

    let currentPath = '';

    for (const segment of segments) {
      currentPath += `/${segment}`;
      await this.createDirectory(currentPath);
    }

    return directoryPath;
  }

  async ensureRootDirectory() {
    const rootPath = `/${env.yandexDisk.root}`;

    await this.createDirectory(rootPath);

    return rootPath;
  }

  getExtension(mimeType) {
    const extensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp'};

    const extension = extensions[mimeType];

    if (!extension) {
      throw new Error(`Unsupported image MIME type: ${mimeType}`);
    }

    return extension;
  }

  validatePathSegment(value, fieldName) {
    if (typeof value !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(value)) {
      throw new Error(`Invalid ${fieldName}`);
    }

    return value;
  }

  async uploadFile(file, destinationPath) {
    const uploadResponse = await this.client.get('/resources/upload', {params: { path: destinationPath, overwrite: false }});
    const uploadUrl = uploadResponse.data.href;

    if (!uploadUrl) {
      throw new Error('Yandex Disk did not return upload URL');
    }

    await axios.put(uploadUrl, file.buffer, {
      headers: { 'Content-Type': file.mimetype,'Content-Length': file.size },
      timeout: 120000,
      maxBodyLength: Infinity,
    });

    await this.client.put('/resources/publish', null, { params: { path: destinationPath }});

    const metadataResponse = await this.client.get('/resources', { params: { path: destinationPath, fields: 'name,path,mime_type,size,public_url,preview' }});
    const metadata = metadataResponse.data;

    console.log('========== YANDEX IMAGE METADATA ==========');
    console.log('Name:', metadata.name);
    console.log('MIME type:', metadata.mime_type);
    console.log('Public URL exists:', !!metadata.public_url);
    console.log('Preview URL exists:', !!metadata.preview);
    console.log('==========================================');

    return {
      name: metadata.name,
      path: metadata.path,
      mimeType: metadata.mime_type,
      size: metadata.size,
      publicUrl: metadata.public_url || null,
      previewUrl: metadata.preview || null,
    };
  }

  async uploadJournalEntryImages({journalId, entryId, files}) {
    if (!files || files.length === 0) {
      return [];
    }

    const safeJournalId = this.validatePathSegment(journalId, 'journalId',);
    const safeEntryId = this.validatePathSegment(entryId, 'entryId');
    const rootPath = `/${env.yandexDisk.root}`;
    const entryDirectory = [rootPath, 'journals', safeJournalId, 'entries', safeEntryId].join('/');

    await this.ensureDirectory(entryDirectory);

    const uploadedPhotos = [];

    for (const file of files) {
      const extension = this.getExtension(file.mimetype);
      const fileName = `${randomUUID()}${extension}`;
      const destinationPath = `${entryDirectory}/${fileName}`;
      const photo = await this.uploadFile(file, destinationPath);

      uploadedPhotos.push(photo);
    }

    return uploadedPhotos;
  }
  
  async uploadUserAvatar({ userId, file }) {
    if (!file) {
      throw new Error('Avatar file is required');
    }

    const safeUserId = this.validatePathSegment(userId, 'userId');
    const rootPath = `/${env.yandexDisk.root}`;
    const avatarDirectory = `${rootPath}/users/${safeUserId}/avatar`;

    await this.ensureDirectory(avatarDirectory);

    const extension = this.getExtension(file.mimetype);
    const fileName = `${randomUUID()}${extension}`;
    const destinationPath = `${avatarDirectory}/${fileName}`;
    const uploadedFile = await this.uploadFile(file, destinationPath);

    return { ...uploadedFile, fileName, userId: safeUserId };
  }

  async getUserAvatarStream({ userId, fileName }) {
    const safeUserId = this.validatePathSegment(userId, 'userId');

    if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/i.test(fileName)) {
      throw new Error('Invalid avatar filename');
    }

    const filePath = [`/${env.yandexDisk.root}`, 'users', safeUserId, 'avatar', fileName].join('/');
    const downloadResponse = await this.client.get('/resources/download', { params: { path: filePath }});
    const downloadUrl = downloadResponse.data.href;

    if (!downloadUrl) {
      throw new Error('Yandex Disk did not return download URL');
    }

    return axios.get(downloadUrl, {responseType: 'stream', timeout: 30000});
  }
}

export const yandexDiskService = new YandexDiskService();
