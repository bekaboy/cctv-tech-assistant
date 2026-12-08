import { openDatabaseSync, SQLiteDatabase } from 'expo-sqlite';
import { FileId, EntityType, FilePurpose } from '@cctv/shared-types';
import { config } from '@cctv/config';
import { apiClient } from '@cctv/api-client';

export interface AttachmentQueueItem {
  id: string;
  fileId: FileId;
  entityType: EntityType;
  entityId: string;
  purpose: FilePurpose;
  localPath: string;
  uploadUrl?: string;
  status: 'pending' | 'uploading' | 'completed' | 'failed';
  progress: number;
  error?: string;
  createdAt: number;
  updatedAt: number;
}

export class AttachmentSync {
  private db: SQLiteDatabase;
  private uploadQueue: Map<string, AttachmentQueueItem> = new Map();
  private readonly MAX_CONCURRENT = 3;
  private activeUploads = 0;

  constructor(db: SQLiteDatabase) {
    this.db = db;
  }

  async enqueue(
    fileId: FileId,
    entityType: EntityType,
    entityId: string,
    purpose: FilePurpose,
    localPath: string
  ): Promise<string> {
    const id = `attach_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    this.db.runSync(
      `INSERT INTO attachments_queue (id, file_id, entity_type, entity_id, purpose, local_path, status, progress, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)`,
      [id, fileId, entityType, entityId, purpose, localPath, Date.now(), Date.now()]
    );

    const item: AttachmentQueueItem = {
      id,
      fileId,
      entityType,
      entityId,
      purpose,
      localPath,
      status: 'pending',
      progress: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.uploadQueue.set(id, item);

    this.processQueue();
    return id;
  }

  async processQueue(): Promise<void> {
    if (this.activeUploads >= this.MAX_CONCURRENT) return;

    const pending = Array.from(this.uploadQueue.values())
      .filter((item) => item.status === 'pending' || item.status === 'failed')
      .slice(0, this.MAX_CONCURRENT - this.activeUploads);

    for (const item of pending) {
      this.activeUploads++;
      this.uploadItem(item).finally(() => {
        this.activeUploads--;
        this.processQueue();
      });
    }
  }

  private async uploadItem(item: AttachmentQueueItem): Promise<void> {
    this.updateStatus(item.id, 'uploading', 0);

    try {
      const uploadUrlResponse = await apiClient.files.getUploadUrl({
        fileId: item.fileId,
        purpose: item.purpose,
        entityType: item.entityType,
        entityId: item.entityId,
      });

      item.uploadUrl = uploadUrlResponse.uploadUrl;
      this.uploadQueue.set(item.id, { ...item });

      const file = await this.readFile(item.localPath);
      await this.uploadToSignedUrl(uploadUrlResponse.uploadUrl, file, (progress) => {
        this.updateStatus(item.id, 'uploading', progress);
      });

      await apiClient.files.confirmUpload({ fileId: item.fileId });
      this.updateStatus(item.id, 'completed', 100);
      this.uploadQueue.delete(item.id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      this.updateStatus(item.id, 'failed', item.progress, errorMessage);
    }
  }

  private async readFile(path: string): Promise<Blob> {
    const { FileSystem } = await import('expo-file-system');
    const base64 = await FileSystem.readAsStringAsync(path, { encoding: 'base64' });
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes]);
  }

  private async uploadToSignedUrl(
    url: string,
    blob: Blob,
    onProgress: (progress: number) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Upload failed: ${xhr.status}`));
        }
      };
      xhr.onerror = () => reject(new Error('Network error'));
      xhr.open('PUT', url);
      xhr.setRequestHeader('Content-Type', blob.type);
      xhr.send(blob);
    });
  }

  private updateStatus(
    id: string,
    status: AttachmentQueueItem['status'],
    progress: number,
    error?: string
  ): void {
    const item = this.uploadQueue.get(id);
    if (item) {
      item.status = status;
      item.progress = progress;
      item.error = error;
      item.updatedAt = Date.now();
      this.uploadQueue.set(id, item);

      this.db.runSync(
        `UPDATE attachments_queue SET status = ?, progress = ?, error = ?, updated_at = ? WHERE id = ?`,
        [status, progress, error ?? null, Date.now(), id]
      );
    }
  }

  async getQueue(): Promise<AttachmentQueueItem[]> {
    return Array.from(this.uploadQueue.values());
  }

  async retryFailed(): Promise<void> {
    for (const item of this.uploadQueue.values()) {
      if (item.status === 'failed') {
        item.status = 'pending';
        item.error = undefined;
        item.updatedAt = Date.now();
        this.uploadQueue.set(item.id, item);
        this.db.runSync(
          `UPDATE attachments_queue SET status = 'pending', error = NULL, updated_at = ? WHERE id = ?`,
          [Date.now(), item.id]
        );
      }
    }
    this.processQueue();
  }

  async cleanupCompleted(olderThanMs: number = 30 * 24 * 60 * 60 * 1000): Promise<number> {
    const result = this.db.runSync(
      `DELETE FROM attachments_queue WHERE status = 'completed' AND updated_at < ?`,
      [Date.now() - olderThanMs]
    );
    return result.changes;
  }
}