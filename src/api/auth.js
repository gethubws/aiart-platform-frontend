import request from '@/utils/request'

export const register = (data) => {
  return request.post('/auth/register', data)
}

export const login = (data) => {
  return request.post('/auth/login', data)
}

export const refreshToken = () => {
  return request.post('/auth/refresh')
}