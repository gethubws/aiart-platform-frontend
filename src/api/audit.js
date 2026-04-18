import request from '@/utils/request'

/**
 * 审核API
 */

// 获取待审核列表
export function getPendingAudits(params) {
  return request({
    url: '/audit/pending',
    method: 'get',
    params
  })
}

// 获取审核历史
export function getAuditHistory(params) {
  return request({
    url: '/audit/history',
    method: 'get',
    params
  })
}

// 获取审核详情
export function getAuditDetail(auditId) {
  return request({
    url: '/audit/${auditId}',
    method: 'get'
  })
}

// 提交审核结果
export function submitAuditResult(auditId, data) {
  return request({
    url: '/audit/${auditId}/result',
    method: 'post',
    data
  })
}

// 重新提交审核（用户修改后）
export function resubmitForAudit(auditId) {
  return request({
    url: '/audit/${auditId}/resubmit',
    method: 'post'
  })
}

// 获取审核统计
export function getAuditStatistics() {
  return request({
    url: '/audit/statistics',
    method: 'get'
  })
}

// 举报内容
export function reportContent(data) {
  return request({
    url: '/audit/report',
    method: 'post',
    data
  })
}