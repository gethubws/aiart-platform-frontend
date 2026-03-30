import request from '@/utils/request'

export const getTagTree = () => {
  return request.get('/tags/tree')
}

export const getHotTags = (limit = 10) => {
  return request.get('/tags/hot', { params: { limit } })
}

export const getTagById = (tagId) => {
  return request.get(`/tags/${tagId}`)
}