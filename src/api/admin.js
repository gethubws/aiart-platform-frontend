import request from '@/utils/request'

/**
 * 管理员API
 */

// 获取平台统计数据
export function getPlatformStatistics(params) {
  return request({
    url: '/admin/statistics',
    method: 'get',
    params
  })
}

// 获取用户统计
export function getUserStatistics() {
  return request({
    url: '/admin/statistics/users',
    method: 'get'
  })
}

// 获取内容统计
export function getContentStatistics() {
  return request({
    url: '/admin/statistics/content',
    method: 'get'
  })
}

// 获取财务统计
export function getFinancialStatistics() {
  return request({
    url: '/admin/statistics/financial',
    method: 'get'
  })
}

// 获取系统配置
export function getSystemConfigs(params) {
  return request({
    url: '/admin/configs',
    method: 'get',
    params
  })
}

// 更新系统配置
export function updateSystemConfig(configId, data) {
  return request({
    url: '/admin/configs/${configId}',
    method: 'put',
    data
  })
}

// 获取操作日志
export function getOperationLogs(params) {
  return request({
    url: '/admin/operation-logs',
    method: 'get',
    params
  })
}

// 获取用户管理列表
export function getManagedUsers(params) {
  return request({
    url: '/admin/users',
    method: 'get',
    params
  })
}

// 更新用户状态
export function updateUserStatus(userId, data) {
  return request({
    url: '/admin/users/${userId}/status',
    method: 'put',
    data
  })
}

// 获取内容管理列表
export function getManagedContent(params) {
  return request({
    url: '/admin/content',
    method: 'get',
    params
  })
}

// 批量操作内容
export function batchContentOperation(data) {
  return request({
    url: '/admin/content/batch',
    method: 'post',
    data
  })
}