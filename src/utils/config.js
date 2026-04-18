/**
 * 前端配置管理
 */

// API基础URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

// 文件上传URL
export const UPLOAD_BASE_URL = import.meta.env.VITE_UPLOAD_BASE_URL || 'http://localhost:8080/api/file/upload'

// 分页配置
export const PAGINATION_CONFIG = {
  pageSizes: [10, 20, 30, 50],
  defaultPageSize: 10,
  layout: 'total, sizes, prev, pager, next, jumper'
}

// 任务类型配置
export const TASK_TYPE_CONFIG = {
  1: { text: '单次任务', color: '#409eff', tagType: 'primary' },
  2: { text: '长期合作', color: '#67c23a', tagType: 'success' },
  3: { text: '竞赛任务', color: '#e6a23c', tagType: 'warning' }
}

// 任务状态配置
export const TASK_STATUS_CONFIG = {
  0: { text: '草稿', color: '#909399', tagType: 'info' },
  1: { text: '审核中', color: '#e6a23c', tagType: 'warning' },
  2: { text: '已发布', color: '#67c23a', tagType: 'success' },
  3: { text: '进行中', color: '#409eff', tagType: 'primary' },
  4: { text: '已完成', color: '#606266', tagType: '' },
  5: { text: '已取消', color: '#f56c6c', tagType: 'danger' }
}

// 申请状态配置
export const APPLICATION_STATUS_CONFIG = {
  0: { text: '待审核', color: '#e6a23c', tagType: 'warning' },
  1: { text: '已通过', color: '#67c23a', tagType: 'success' },
  2: { text: '已拒绝', color: '#f56c6c', tagType: 'danger' },
  3: { text: '已取消', color: '#909399', tagType: 'info' }
}

// 审核类型配置
export const AUDIT_TYPE_CONFIG = {
  'artwork': { text: '艺术作品', tagType: 'primary' },
  'task': { text: '企业任务', tagType: 'success' },
  'comment': { text: '评论', tagType: 'warning' },
  'user': { text: '用户资料', tagType: 'info' }
}

// 优先级配置
export const PRIORITY_CONFIG = {
  0: { text: '低', tagType: 'info' },
  1: { text: '中', tagType: '' },
  2: { text: '高', tagType: 'warning' },
  3: { text: '紧急', tagType: 'danger' }
}

// 文件上传配置
export const UPLOAD_CONFIG = {
  maxSize: 2 * 1024 * 1024, // 2MB
  acceptTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  coverImageSize: { width: 800, height: 400 }
}

// 验证规则
export const VALIDATION_RULES = {
  username: {
    required: true,
    min: 3,
    max: 20,
    pattern: /^[a-zA-Z0-9_]+$/
  },
  password: {
    required: true,
    min: 6,
    max: 20
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  taskTitle: {
    required: true,
    min: 5,
    max: 100
  },
  taskDescription: {
    required: true,
    min: 20,
    max: 2000
  },
  taskBudget: {
    required: true,
    min: 100,
    max: 100000
  }
}

// 本地存储键名
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER_INFO: 'user_info',
  THEME: 'theme',
  LANGUAGE: 'language'
}

// 主题配置
export const THEME_CONFIG = {
  light: {
    primary: '#409eff',
    success: '#67c23a',
    warning: '#e6a23c',
    danger: '#f56c6c',
    info: '#909399'
  },
  dark: {
    primary: '#409eff',
    success: '#67c23a',
    warning: '#e6a23c',
    danger: '#f56c6c',
    info: '#909399'
  }
}

/**
 * 获取任务类型文本
 * @param {number} type - 任务类型代码
 * @returns {string} 任务类型文本
 */
export function getTaskTypeText(type) {
  return TASK_TYPE_CONFIG[type]?.text || '未知类型'
}

/**
 * 获取任务类型标签样式
 * @param {number} type - 任务类型代码
 * @returns {string} Element Plus tag type
 */
export function getTaskTypeTag(type) {
  return TASK_TYPE_CONFIG[type]?.tagType || 'info'
}

/**
 * 获取任务状态文本
 * @param {number} status - 任务状态代码
 * @returns {string} 任务状态文本
 */
export function getTaskStatusText(status) {
  return TASK_STATUS_CONFIG[status]?.text || '未知状态'
}

/**
 * 获取任务状态标签样式
 * @param {number} status - 任务状态代码
 * @returns {string} Element Plus tag type
 */
export function getTaskStatusTag(status) {
  return TASK_STATUS_CONFIG[status]?.tagType || 'info'
}

/**
 * 格式化日期
 * @param {string} dateString - ISO日期字符串
 * @returns {string} 格式化后的日期
 */
export function formatDate(dateString) {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

/**
 * 格式化截止时间
 * @param {string} deadline - 截止时间
 * @returns {string} 格式化后的截止时间
 */
export function formatDeadline(deadline) {
  if (!deadline) return '长期有效'
  
  const now = new Date()
  const deadlineDate = new Date(deadline)
  const diffDays = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) return '已截止'
  if (diffDays === 0) return '今天截止'
  if (diffDays === 1) return '明天截止'
  if (diffDays <= 7) return `${diffDays}天后截止`
  
  return deadlineDate.toLocaleDateString('zh-CN')
}

/**
 * 检查文件类型是否有效
 * @param {File} file - 文件对象
 * @returns {boolean} 是否有效
 */
export function isValidFileType(file) {
  return UPLOAD_CONFIG.acceptTypes.includes(file.type)
}

/**
 * 检查文件大小是否有效
 * @param {File} file - 文件对象
 * @returns {boolean} 是否有效
 */
export function isValidFileSize(file) {
  return file.size <= UPLOAD_CONFIG.maxSize
}

export default {
  API_BASE_URL,
  UPLOAD_BASE_URL,
  PAGINATION_CONFIG,
  TASK_TYPE_CONFIG,
  TASK_STATUS_CONFIG,
  APPLICATION_STATUS_CONFIG,
  AUDIT_TYPE_CONFIG,
  PRIORITY_CONFIG,
  UPLOAD_CONFIG,
  VALIDATION_RULES,
  STORAGE_KEYS,
  THEME_CONFIG,
  getTaskTypeText,
  getTaskTypeTag,
  getTaskStatusText,
  getTaskStatusTag,
  formatDate,
  formatDeadline,
  isValidFileType,
  isValidFileSize
}