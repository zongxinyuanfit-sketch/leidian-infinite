// 微信小游戏主游戏逻辑
import GameScene from './scenes/GameScene'
import MenuScene from './scenes/MenuScene'
import GameOverScene from './scenes/GameOverScene'
import GameManager from './managers/GameManager'
import AudioManager from './managers/AudioManager'
import StorageManager from './managers/StorageManager'

export default class Main {
  constructor() {
    this.canvas = wx.createCanvas()
    this.ctx = this.canvas.getContext('2d')
    
    // 获取屏幕信息
    const systemInfo = wx.getSystemInfoSync()
    this.screenWidth = systemInfo.screenWidth
    this.screenHeight = systemInfo.screenHeight
    
    // 设置画布尺寸
    this.canvas.width = this.screenWidth
    this.canvas.height = this.screenHeight
    
    // 初始化管理器
    this.gameManager = new GameManager(this)
    this.audioManager = new AudioManager()
    this.storageManager = new StorageManager()
    
    // 初始化场景
    this.currentScene = null
    this.scenes = {
      menu: new MenuScene(this),
      game: new GameScene(this),
      gameOver: new GameOverScene(this)
    }
    
    // 初始化触摸事件
    this.initTouchEvents()
    
    // 开始游戏循环
    this.startGameLoop()
    
    // 显示菜单场景
    this.switchScene('menu')
  }
  
  initTouchEvents() {
    wx.onTouchStart((e) => {
      if (this.currentScene && this.currentScene.onTouchStart) {
        this.currentScene.onTouchStart(e)
      }
    })
    
    wx.onTouchMove((e) => {
      if (this.currentScene && this.currentScene.onTouchMove) {
        this.currentScene.onTouchMove(e)
      }
    })
    
    wx.onTouchEnd((e) => {
      if (this.currentScene && this.currentScene.onTouchEnd) {
        this.currentScene.onTouchEnd(e)
      }
    })
  }
  
  switchScene(sceneName) {
    if (this.currentScene && this.currentScene.onExit) {
      this.currentScene.onExit()
    }
    
    this.currentScene = this.scenes[sceneName]
    
    if (this.currentScene && this.currentScene.onEnter) {
      this.currentScene.onEnter()
    }
  }
  
  startGameLoop() {
    const gameLoop = () => {
      if (this.currentScene && this.currentScene.update) {
        this.currentScene.update()
      }
      
      if (this.currentScene && this.currentScene.render) {
        this.currentScene.render(this.ctx)
      }
      
      requestAnimationFrame(gameLoop)
    }
    
    gameLoop()
  }
  
  getCanvas() {
    return this.canvas
  }
  
  getContext() {
    return this.ctx
  }
  
  getScreenWidth() {
    return this.screenWidth
  }
  
  getScreenHeight() {
    return this.screenHeight
  }
}
