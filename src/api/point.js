import request from '@/utils/request'

// 获取积分余额
export const getPointBalance = () => {
  return request.get('/points/balance')
}

// 充值积分（模拟）
export const rechargePoints = (amount) => {
  return request.post('/points/recharge', { amount })
}

// 获取流水列表
export const getTransactionList = (params = {}) => {
  return request.get('/points/transactions/list', { params })
}

// 创建兑换订单（购买风格包）
export const exchangePackage = (packageId, confirmPointAmount) => {
  return request.post('/points/orders/exchange', {
    packageId,
    confirmPointAmount
  })
}

// 检查是否已购买
export const checkPurchase = (packageId) => {
  return request.get('/points/orders/check-purchase', {
    params: { packageId }
  })
}

// 取消订单
export const cancelOrder = (orderNo) => {
  return request.post(`/points/orders/${orderNo}/cancel`)
}