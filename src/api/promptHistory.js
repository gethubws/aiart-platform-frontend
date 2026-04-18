import request from '@/utils/request'

// 获取历史列表
export const getPromptHistory = (params = {}) => {
  return request.get('/prompt-histories/list', { params })
}

// 切换收藏
export const toggleFavorite = (historyId) => {
  return request.post(`/prompt-histories/${historyId}/favorite`)
}

// 删除历史
export const deletePromptHistory = (historyId) => {
  return request.delete(`/prompt-histories/${historyId}`)
}

// 获取详情
export const getPromptHistoryDetail = (historyId) => {
  return request.get(`/prompt-histories/${historyId}`)
}