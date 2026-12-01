/** File tasks published by business modules. */
export type TaskKind = 'import' | 'download';

export type TaskModuleKey = 'account' | 'grant' | 'audit' | 'message' | 'system' | 'batteryDynamic';

export type ImportTaskStatus = 'processing' | 'success' | 'partial_fail' | 'fail';

export type DownloadTaskStatus = 'processing' | 'success' | 'fail';

export interface ImportTaskRecord {
  id: string;
  module: TaskModuleKey;
  /** 文件名时间戳（导入源文件为 YYYYMMDD） */
  fileStamp: string;
  operator: string;
  /** 操作时间，YYYY-MM-DD HH:mm:ss，精确到秒 */
  time: string;
  status: ImportTaskStatus;
  progress?: number;
  total?: number;
  ok?: number;
  fail?: number;
  /** 演示扩展：错误数据文件 Blob URL 与实际文件名，供任务抽屉列表直接下载 */
  errorUrl?: string;
  errorName?: string;
}

export interface DownloadTaskRecord {
  id: string;
  module: TaskModuleKey;
  /** 文件名时间戳（导出文件为 YYYYMMDDHHMMSS） */
  fileStamp: string;
  operator: string;
  time: string;
  status: DownloadTaskStatus;
  progress?: number;
  /** 导出成功但超过 30 天保留期：下载链接置灰 */
  expired?: boolean;
  /** 演示扩展：导出文件 Blob URL 与实际文件名，供任务抽屉列表直接下载 */
  fileUrl?: string;
  fileName?: string;
}
