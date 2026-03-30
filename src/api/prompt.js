import request from '@/utils/request'

export const generatePrompt = (data) => {
  return request.post('/prompt/generate', data)
}