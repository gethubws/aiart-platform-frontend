import request from '@/utils/request'

/**
 * 任务申请API
 */

// 申请任务
export function applyForTask(taskId, data) {
  return request({
    url: '/task-applications/${taskId}/apply',
    method: 'post',
    data
  })
}

// 获取我的任务申请列表
export function getMyApplications(params) {
  return request({
    url: '/task-applications/my',
    method: 'get',
    params
  })
}

// 获取任务的所有申请
export function getTaskApplications(taskId, params) {
  return request({
    url: '/task-applications/task/${taskId}',
    method: 'get',
    params
  })
}

// 更新申请状态（企业操作）
export function updateApplicationStatus(applicationId, data) {
  return request({
    url: '/task-applications/${applicationId}/status',
    method: 'put',
    data
  })
}

// 取消申请
export function cancelApplication(applicationId) {
  return request({
    url: '/task-applications/${applicationId}/cancel',
    method: 'post'
  })
}

// 提交最终作品
export function submitFinalArtwork(applicationId, data) {
  return request({
    url: '/task-applications/${applicationId}/submit-work',
    method: 'post',
    data
  })
}

// 评价任务（企业和创作者互评）
export function rateTaskApplication(applicationId, data) {
  return request({
    url: '/task-applications/${applicationId}/rate',
    method: 'post',
    data
  })
}