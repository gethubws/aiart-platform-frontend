import request from '@/utils/request'

export const getOrCreateProfile = () => {
  return request.get('/user-profile/me')
}

export const updatePreferredStyles = (stylesJson) => {
  return request.post('/user-profile/preferences', stylesJson, {
    headers: { 'Content-Type': 'application/json' }
  })
}