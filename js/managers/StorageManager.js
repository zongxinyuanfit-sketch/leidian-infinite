// 存储管理器
export default class StorageManager {
  constructor() {
    this.storageKey = 'thunderFighter'
  }
  
  // 保存游戏数据
  saveGameData(data) {
    try {
      wx.setStorageSync(this.storageKey, data)
      return true
    } catch (e) {
      console.error('保存游戏数据失败:', e)
      return false
    }
  }
  
  // 加载游戏数据
  loadGameData() {
    try {
      const data = wx.getStorageSync(this.storageKey)
      return data || this.getDefaultData()
    } catch (e) {
      console.error('加载游戏数据失败:', e)
      return this.getDefaultData()
    }
  }
  
  // 获取默认数据
  getDefaultData() {
    return {
      highScore: 0,
      settings: {
        soundEnabled: true,
        musicEnabled: true,
        selectedPlane: 0
      },
      achievements: []
    }
  }
  
  // 保存设置
  saveSettings(settings) {
    const data = this.loadGameData()
    data.settings = { ...data.settings, ...settings }
    return this.saveGameData(data)
  }
  
  // 获取设置
  getSettings() {
    const data = this.loadGameData()
    return data.settings
  }
  
  // 保存最高分
  saveHighScore(score) {
    const data = this.loadGameData()
    if (score > data.highScore) {
      data.highScore = score
      return this.saveGameData(data)
    }
    return false
  }
  
  // 获取最高分
  getHighScore() {
    const data = this.loadGameData()
    return data.highScore
  }
  
  // 清除所有数据
  clearAllData() {
    try {
      wx.removeStorageSync(this.storageKey)
      return true
    } catch (e) {
      console.error('清除数据失败:', e)
      return false
    }
  }
}
