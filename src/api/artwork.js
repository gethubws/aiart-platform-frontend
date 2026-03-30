import request from '@/utils/request'

export const uploadArtwork = (formData) => {
  return request.post('/artworks/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const getPublicArtworks = (params) => {
  return request.get('/artworks/public', { params })
}

export const getMyArtworks = (params) => {
  return request.get('/artworks/my', { params })
}

export const getArtworkDetail = (artworkId) => {
  return request.get(`/artworks/${artworkId}`)
}

export const deleteArtwork = (artworkId) => {
  return request.delete(`/artworks/${artworkId}`)
}