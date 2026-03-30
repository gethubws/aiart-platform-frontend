import request from '@/utils/request'

export const submitGeneration = (data) => {
  return request.post('/ai/generate', data)
}

export const getJobStatus = (jobId) => {
  return request.get(`/ai/job/${jobId}`)
}

export const listUserJobs = () => {
  return request.get('/ai/jobs')
}