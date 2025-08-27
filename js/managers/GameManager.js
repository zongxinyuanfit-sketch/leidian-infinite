// 游戏管理器
export default class GameManager {
  constructor(main) {
    this.main = main
    this.score = 0
    this.highScore = 0
    this.selectedPlaneType = 0
    this.gameState = 'menu' // menu, playing, paused, gameOver
    
    // 游戏数据
    this.players = []
    this.enemies = []
    this.bullets = []
    this.powerUps = []
    this.particles = []
    this.boss = null
    this.stars = []
    
    // 时间相关
    this.lastBossSpawn = Date.now()
    this.bossSpawnTime = 60000 + Math.random() * 120000 // 1-3分钟
    
    // 初始化星空背景
    this.initStars()
    
    // 加载最高分
    this.loadHighScore()
  }
  
  initStars() {
    this.stars = []
    for (let i = 0; i < 50; i++) {
      this.stars.push({
        x: Math.random() * this.main.getScreenWidth(),
        y: Math.random() * this.main.getScreenHeight(),
        speed: Math.random() * 2 + 0.5,
        size: Math.random() * 2
      })
    }
  }
  
  loadHighScore() {
    try {
      const highScore = wx.getStorageSync('highScore')
      this.highScore = highScore || 0
    } catch (e) {
      console.error('加载最高分失败:', e)
      this.highScore = 0
    }
  }
  
  saveHighScore() {
    try {
      wx.setStorageSync('highScore', this.highScore)
    } catch (e) {
      console.error('保存最高分失败:', e)
    }
  }
  
  startGame(playerCount = 1) {
    this.gameState = 'playing'
    this.score = 0
    this.players = []
    this.enemies = []
    this.bullets = []
    this.powerUps = []
    this.particles = []
    this.boss = null
    this.lastBossSpawn = Date.now()
    this.bossSpawnTime = 60000 + Math.random() * 120000
    
    // 创建玩家
    if (playerCount === 1) {
      const Player = require('../entities/Player').default
      const player = new Player(
        1,
        this.main.getScreenWidth() / 2 - 20,
        this.main.getScreenHeight() - 100,
        this.selectedPlaneType
      )
      this.players.push(player)
    }
  }
  
  gameOver() {
    this.gameState = 'gameOver'
    
    if (this.score > this.highScore) {
      this.highScore = this.score
      this.saveHighScore()
    }
  }
  
  restart() {
    this.startGame(1)
  }
  
  addScore(points) {
    this.score += points
  }
  
  getScore() {
    return this.score
  }
  
  getHighScore() {
    return this.highScore
  }
  
  getGameState() {
    return this.gameState
  }
  
  getPlayers() {
    return this.players
  }
  
  getEnemies() {
    return this.enemies
  }
  
  getBullets() {
    return this.bullets
  }
  
  getPowerUps() {
    return this.powerUps
  }
  
  getParticles() {
    return this.particles
  }
  
  getBoss() {
    return this.boss
  }
  
  getStars() {
    return this.stars
  }
  
  setSelectedPlaneType(type) {
    this.selectedPlaneType = type
  }
  
  getSelectedPlaneType() {
    return this.selectedPlaneType
  }
  
  // 碰撞检测
  checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y
  }
  
  // 创建爆炸效果
  createExplosion(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count
      const speed = Math.random() * 5 + 2
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 30,
        color: `hsl(${Math.random() * 60}, 100%, 50%)`
      })
    }
  }
}
