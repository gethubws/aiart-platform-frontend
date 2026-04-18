import request from '@/utils/request'

/**
 * 企业任务API
 */

// 创建企业任务
export function createEnterpriseTask(data) {
  return request({
    url: '/enterprise/tasks',
    method: 'post',
    data
  })
}

// 更新企业任务
export function updateEnterpriseTask(taskId, data) {
  return request({
    url: `/enterprise/tasks/${taskId}`,
    method: 'put',
    data
  })
}

// 提交任务审核
export function submitTaskForAudit(taskId) {
  return request({
    url: `/enterprise/tasks/${taskId}/submit-audit`,
    method: 'post'
  })
}

// 发布任务
export function publishTask(taskId) {
  return request({
    url: `/enterprise/tasks/${taskId}/publish`,
    method: 'post'
  })
}

// 取消任务
export function cancelTask(taskId) {
  return request({
    url: `/enterprise/tasks/${taskId}/cancel`,
    method: 'post'
  })
}

// 获取任务详情
export function getEnterpriseTaskDetail(taskId) {
  return request({
    url: `/enterprise/tasks/${taskId}`,
    method: 'get'
  })
}

// 获取我的企业任务列表
export function getMyEnterpriseTasks(params) {
  return request({
    url: '/enterprise/tasks/my',
    method: 'get',
    params
  })
}

// 获取公开任务列表
export function getPublicTasks(params) {
  return request({
    url: '/enterprise/tasks/public',
    method: 'get',
    params
  })
}

// 搜索任务
export function searchTasks(params) {
  return request({
    url: '/enterprise/tasks/search',
    method: 'get',
    params
  })
}

// 获取热门任务
export function getHotTasks(limit = 10) {
  return request({
    url: '/enterprise/tasks/hot',
    method: 'get',
    params: { limit }
  })
}

// 获取任务统计
export function getTaskStatistics() {
  return request({
    url: '/enterprise/tasks/statistics',
    method: 'get'
  })
}