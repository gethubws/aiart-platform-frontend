import request from '@/utils/request'

export const getUserInfo = () => {
  return request.get('/user/info')
}

export const getUserById = (userId) => {
  return request.get(`/user/${userId}`)
}