import request from '@/utils/request'

// 市场列表（公开）
export const getMarketList = (params = {}) => {
  return request.get('/market/packages', { params })
}

// 市场详情（公开）
export const getMarketDetail = (id) => {
  return request.get(`/market/packages/${id}`)
}

// 创建风格包
export const createPackage = (data) => {
  return request.post('/style-packages', data)
}

// 发布风格包
export const publishPackage = (packageId, data) => {
  return request.post(`/style-packages/${packageId}/publish`, data)
}

// 下架风格包
export const unpublishPackage = (packageId) => {
  return request.post(`/style-packages/${packageId}/unpublish`)
}

// 我的风格包列表
export const getMyPackages = (params = {}) => {
  return request.get('/style-packages/my', { params })
}

// 风格包详情（创作者视角）
export const getPackageDetail = (packageId) => {
  return request.get(`/style-packages/${packageId}`)
}

// 获取版本列表
export const getVersionList = (packageId) => {
  return request.get(`/style-packages/${packageId}/versions`)
}

// 创建版本
export const createVersion = (packageId, description, tagIds) => {
  return request.post(`/style-packages/${packageId}/versions`, tagIds, {
    params: { description }
  })
}