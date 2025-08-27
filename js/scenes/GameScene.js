// 游戏场景
export default class GameScene {
  constructor(main) {
    this.main = main
    this.gameManager = main.gameManager
    this.isPaused = false
  }
  
  onEnter() {
    this.main.audioManager.playBGM()
  }
  
  onExit() {
    this.main.audioManager.stopBGM()
  }
  
  onTouchStart(e) {
    const touch = e.touches[0]
    const x = touch.clientX
    const y = touch.clientY
    
    // 如果游戏暂停，检查暂停界面的按钮点击
    if (this.isPaused) {
      if (this.checkPauseOverlayButtonClick(x, y)) {
        return
      }
    }
    
    // 检查游戏控制按钮点击
    if (this.checkButtonClick(x, y)) {
      return
    }
    
    // 将触摸事件传递给玩家
    const players = this.gameManager.getPlayers()
    if (players.length > 0) {
      players[0].onTouchStart(e)
    }
  }
  
  onTouchMove(e) {
    // 将触摸事件传递给玩家
    const players = this.gameManager.getPlayers()
    if (players.length > 0) {
      players[0].onTouchMove(e)
    }
  }
  
  onTouchEnd(e) {
    // 将触摸事件传递给玩家
    const players = this.gameManager.getPlayers()
    if (players.length > 0) {
      players[0].onTouchEnd(e)
    }
  }
  
  checkButtonClick(x, y) {
    const screenWidth = this.main.getScreenWidth()
    const buttonSize = 45
    const buttonY = 175
    const buttonSpacing = 60
    
    // 暂停按钮
    const pauseButtonX = 30
    if (x >= pauseButtonX && x <= pauseButtonX + buttonSize &&
        y >= buttonY && y <= buttonY + buttonSize) {
      this.togglePause()
      return true
    }
    
    // 返回按钮
    const backButtonX = 100
    if (x >= backButtonX && x <= backButtonX + buttonSize &&
        y >= buttonY && y <= buttonY + buttonSize) {
      this.returnToMenu()
      return true
    }
    
    return false
  }
  
  checkPauseOverlayButtonClick(x, y) {
    const screenWidth = this.main.getScreenWidth()
    const screenHeight = this.main.getScreenHeight()
    
    // 暂停面板位置
    const panelWidth = 320
    const panelHeight = 200
    const panelX = (screenWidth - panelWidth) / 2
    const panelY = (screenHeight - panelHeight) / 2
    
    // 继续游戏按钮
    const continueButtonWidth = 140
    const continueButtonHeight = 45
    const continueButtonX = panelX + (panelWidth - continueButtonWidth) / 2
    const continueButtonY = panelY+85
    
    if (x >= continueButtonX && x <= continueButtonX + continueButtonWidth &&
        y >= continueButtonY && y <= continueButtonY + continueButtonHeight) {
      // 播放按钮音效
      if (this.main.audioManager) {
        this.main.audioManager.playSound('powerUp')
      }
      this.togglePause()
      return true
    }
    
    return false
  }
  
  togglePause() {
    this.isPaused = !this.isPaused
    if (this.isPaused) {
      this.main.audioManager.stopBGM()
      // 可以在这里添加暂停音效
      console.log('游戏已暂停')
    } else {
      this.main.audioManager.playBGM()
      // 可以在这里添加继续音效
      console.log('游戏已继续')
    }
  }
  
  returnToMenu() {
    // 微信小游戏环境下的确认对话框
    if (typeof wx !== 'undefined') {
      wx.showModal({
        title: '确认返回',
        content: '确定要返回主菜单吗？当前游戏进度将丢失。',
        confirmText: '确定',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            this.main.switchScene('menu')
          }
        }
      })
    } else {
      // 浏览器环境
      if (confirm('确定要返回主菜单吗？当前游戏进度将丢失。')) {
        this.main.switchScene('menu')
      }
    }
  }
  
  update() {
    if (this.isPaused) return
    
    this.updateStars()
    this.spawnEnemies()
    this.spawnBoss()
    this.updatePlayers()
    this.updateEnemies()
    this.updateBoss()
    this.updateBullets()
    this.updatePowerUps()
    this.updateParticles()
    this.checkCollisions()
  }
  
  updateStars() {
    const stars = this.gameManager.getStars()
    const screenHeight = this.main.getScreenHeight()
    
    stars.forEach(star => {
      star.y += star.speed
      if (star.y > screenHeight) {
        star.y = 0
        star.x = Math.random() * this.main.getScreenWidth()
      }
    })
  }
  
  spawnEnemies() {
    if (Math.random() < 0.02 && !this.gameManager.getBoss()) {
      let type = 'normal'
      const rand = Math.random()
      if (rand < 0.6) {
        type = 'normal'
      } else if (rand < 0.8) {
        type = 'elite'
      } else if (rand < 0.9) {
        type = 'teleport'
      } else {
        type = 'speed'
      }
      
      const Enemy = require('../entities/Enemy').default
      this.gameManager.enemies.push(new Enemy(
        Math.random() * (this.main.getScreenWidth() - 40),
        -40,
        type
      ))
    }
  }
  
  spawnBoss() {
    if (!this.gameManager.getBoss() && Date.now() - this.gameManager.lastBossSpawn > this.gameManager.bossSpawnTime) {
      const Boss = require('../entities/Boss').default
      this.gameManager.boss = new Boss(this.gameManager)
      this.gameManager.lastBossSpawn = Date.now()
      this.gameManager.bossSpawnTime = 60000 + Math.random() * 120000
      this.main.audioManager.playSound('boss')
    }
  }
  
  updatePlayers() {
    const players = this.gameManager.getPlayers()
    players.forEach(player => {
      player.update(this.gameManager)
    })
  }
  
  updateEnemies() {
    const enemies = this.gameManager.getEnemies()
    const screenHeight = this.main.getScreenHeight()
    
    for (let i = enemies.length - 1; i >= 0; i--) {
      const enemy = enemies[i]
      enemy.update(this.gameManager)
      
      if (enemy.isOutOfBounds(screenHeight)) {
        enemies.splice(i, 1)
      }
    }
  }
  
  updateBoss() {
    const boss = this.gameManager.getBoss()
    if (boss) {
      boss.update(this.gameManager)
    }
  }
  
  updateBullets() {
    const bullets = this.gameManager.getBullets()
    const screenWidth = this.main.getScreenWidth()
    const screenHeight = this.main.getScreenHeight()
    
    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i]
      bullet.update()
      
      if (bullet.isOutOfBounds(screenWidth, screenHeight)) {
        bullets.splice(i, 1)
      }
    }
  }
  
  updatePowerUps() {
    const powerUps = this.gameManager.getPowerUps()
    const screenHeight = this.main.getScreenHeight()
    
    for (let i = powerUps.length - 1; i >= 0; i--) {
      const powerUp = powerUps[i]
      powerUp.update()
      
      if (powerUp.isOutOfBounds(screenHeight)) {
        powerUps.splice(i, 1)
      }
    }
  }
  
  updateParticles() {
    const particles = this.gameManager.getParticles()
    
    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i]
      particle.x += particle.vx
      particle.y += particle.vy
      particle.life--
      
      if (particle.life <= 0) {
        particles.splice(i, 1)
      }
    }
  }
  
  checkCollisions() {
    const players = this.gameManager.getPlayers()
    const enemies = this.gameManager.getEnemies()
    const bullets = this.gameManager.getBullets()
    const powerUps = this.gameManager.getPowerUps()
    const boss = this.gameManager.getBoss()
    
    // 玩家子弹击中敌人
    bullets.forEach((bullet, bulletIndex) => {
      if (bullet.owner === 'player') {
        let hit = false
        
        enemies.forEach((enemy, enemyIndex) => {
          if (this.gameManager.checkCollision(bullet, enemy)) {
            hit = true
            if (enemy.takeDamage(bullet.damage, this.gameManager)) {
              enemies.splice(enemyIndex, 1)
            }
          }
        })
        
        if (boss && this.gameManager.checkCollision(bullet, boss)) {
          hit = true
          if (boss.takeDamage(bullet.damage, this.gameManager)) {
            this.gameManager.boss = null
          }
        }
        
        if (hit) {
          bullets.splice(bulletIndex, 1)
        }
      }
    })
    
    // 敌人子弹击中玩家
    bullets.forEach((bullet, bulletIndex) => {
      if (bullet.owner === 'enemy' || bullet.owner === 'boss') {
        let hit = false
        
        players.forEach(player => {
          if (this.gameManager.checkCollision(bullet, player)) {
            player.takeDamage(bullet.damage, this.gameManager)
            hit = true
          }
        })
        
        if (hit) {
          bullets.splice(bulletIndex, 1)
        }
      }
    })
    
    // 玩家与敌人碰撞
    players.forEach(player => {
      enemies.forEach((enemy, enemyIndex) => {
        if (this.gameManager.checkCollision(player, enemy)) {
          player.takeDamage(30, this.gameManager)
          enemy.takeDamage(enemy.maxHealth, this.gameManager)
          enemies.splice(enemyIndex, 1)
        }
      })
      
      if (boss && this.gameManager.checkCollision(player, boss)) {
        player.takeDamage(50, this.gameManager)
      }
    })
    
    // 玩家拾取道具
    players.forEach(player => {
      powerUps.forEach((powerUp, powerUpIndex) => {
        if (this.gameManager.checkCollision(player, powerUp)) {
          powerUp.applyEffect(player, this.gameManager)
          powerUps.splice(powerUpIndex, 1)
        }
      })
    })
    
    // 检查游戏结束
    if (players.length === 0 || players.every(player => player.lives <= 0)) {
      this.gameManager.gameOver()
      this.main.switchScene('gameOver')
    }
  }
  
  render(ctx) {
    const screenWidth = this.main.getScreenWidth()
    const screenHeight = this.main.getScreenHeight()
    
    // 性能优化：使用不透明的黑色完全清空画布，避免拖尾
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, screenWidth, screenHeight)
    
    // 绘制星空背景
    this.drawStars(ctx)
    
    // 绘制游戏对象
    const players = this.gameManager.getPlayers()
    players.forEach(player => player.draw(ctx))
    
    const enemies = this.gameManager.getEnemies()
    enemies.forEach(enemy => enemy.draw(ctx))
    
    const boss = this.gameManager.getBoss()
    if (boss) boss.draw(ctx, this.gameManager)
    
    const bullets = this.gameManager.getBullets()
    bullets.forEach(bullet => bullet.draw(ctx))
    
    const powerUps = this.gameManager.getPowerUps()
    powerUps.forEach(powerUp => powerUp.draw(ctx))
    
    const particles = this.gameManager.getParticles()
    particles.forEach(particle => {
      ctx.fillStyle = particle.color
      ctx.globalAlpha = particle.life / 30
      ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4)
      ctx.globalAlpha = 1
    })
    
    // 绘制UI
    this.drawUI(ctx)
    
    // 绘制暂停界面
    if (this.isPaused) {
      this.drawPauseOverlay(ctx)
    }
  }
  
  drawStars(ctx) {
    const stars = this.gameManager.getStars()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    stars.forEach(star => {
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
      ctx.fill()
    })
  }
  
  drawUI(ctx) {
    const screenWidth = this.main.getScreenWidth()
    const players = this.gameManager.getPlayers()
    
    // 绘制游戏统计信息面板
    this.drawStatsPanel(ctx, screenWidth, players)
    
    // 绘制控制按钮
    this.drawControlButtons(ctx, screenWidth)
    
    // 绘制提示信息
    this.drawTips(ctx, screenWidth)
  }
  
  drawStatsPanel(ctx, screenWidth, players) {
    const panelWidth = 150
    const panelHeight = 180
    const panelX = 15
    const panelY = 55
    
    // 面板背景
    this.drawRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 20, 'rgba(0, 0, 0, 0.2)')
    
    // 面板边框
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.lineWidth = 2
    this.strokeRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 20)
    
    // 标题
    ctx.fillStyle = '#00ffff'
    ctx.font = 'bold 18px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'left'
    ctx.fillText('🎮 游戏状态', panelX + 15, panelY + 25)
    
    // 得分
    ctx.fillStyle = '#ffff00'
    ctx.font = 'bold 16px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.fillText(`🏆 得分: ${this.gameManager.getScore()}`, panelX + 15, panelY + 50)
    
    // 生命
    if (players.length > 0) {
      ctx.fillStyle = '#ff6b6b'
      ctx.fillText(`❤️ 生命: ${players[0].lives}`, panelX + 15, panelY + 70)
      
      // 子弹等级
      ctx.fillStyle = '#4ecdc4'
      ctx.fillText(`🔫 火力: ${players[0].bulletLevel}级`, panelX + 15, panelY + 90)
    }
    
    // Boss倒计时
    const bossCountdown = Math.max(0, Math.floor((this.gameManager.bossSpawnTime - (Date.now() - this.gameManager.lastBossSpawn)) / 1000))
    const bossText = this.gameManager.getBoss() ? 'BOSS战!' : `${bossCountdown}秒`
    ctx.fillStyle = '#ff4757'
    ctx.fillText(`👹 Boss: ${bossText}`, panelX + 15, panelY + 110)
  }
  
  drawControlButtons(ctx, screenWidth) {
    const buttonSize = 45
    const buttonY = 175
    const buttonSpacing = 60
    
    // 暂停按钮
    const pauseButtonX = 30
    this.drawControlButton(ctx, pauseButtonX, buttonY, buttonSize, this.isPaused ? '▶️' : '⏸️', this.isPaused ? '#00cc66' : '#ff6b6b', this.isPaused ? '继续' : '暂停')
    
    // 返回按钮
    const backButtonX = 100
    this.drawControlButton(ctx, backButtonX, buttonY, buttonSize, '🏠', '#ff4757', '返回')
  }
  
  drawControlButton(ctx, x, y, size, icon, color, tooltip) {
    // 按钮背景渐变
    const gradient = ctx.createLinearGradient(x, y, x, y + size)
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.8)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.6)')
    
    this.drawRoundedRect(ctx, x, y, size, size, 10, gradient)
    
    // 按钮边框
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    this.strokeRoundedRect(ctx, x, y, size, size, 10)
    
    // 按钮图标
    ctx.fillStyle = '#ffffff'
    ctx.font = '22px Arial'
    ctx.textAlign = 'center'
    ctx.shadowBlur = 3
    ctx.shadowColor = '#000000'
    ctx.fillText(icon, x + size / 2, y + size / 2 + 7)
    ctx.shadowBlur = 0
    
    // 工具提示
    if (tooltip) {
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 12px "Microsoft YaHei", "微软雅黑", Arial'
      ctx.textAlign = 'center'
      ctx.fillText(tooltip, x + size / 2, y + size + 18)
    }
  }
  
  drawPauseOverlay(ctx) {
    const screenWidth = this.main.getScreenWidth()
    const screenHeight = this.main.getScreenHeight()
    
    // 半透明背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    ctx.fillRect(0, 0, screenWidth, screenHeight)
    
    // 暂停面板
    const panelWidth = 320
    const panelHeight = 200
    const panelX = (screenWidth - panelWidth) / 2
    const panelY = (screenHeight - panelHeight) / 2
    
    // 面板背景渐变
    const gradient = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelHeight)
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)')
    gradient.addColorStop(1, 'rgba(20, 20, 20, 0.9)')
    
    this.drawRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 25, gradient)
    
    // 面板边框
    ctx.strokeStyle = '#00ffff'
    ctx.lineWidth = 3
    this.strokeRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 25)
    
    // 暂停图标
    // ctx.fillStyle = '#00ffff'
    // ctx.font = '48px Arial'
    // ctx.textAlign = 'center'
    // ctx.shadowBlur = 10
    // ctx.shadowColor = '#00ffff'
    // ctx.fillText('⏸️', screenWidth / 2, panelY + 60)
    // ctx.shadowBlur = 0
    
    // 暂停标题
    ctx.fillStyle = '#00ffff'
    ctx.font = 'bold 28px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.fillText('游戏暂停', screenWidth / 2, panelY + 40)
    
    // 当前得分显示
    ctx.fillStyle = '#ffff00'
    ctx.font = 'bold 18px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.fillText(`当前得分: ${this.gameManager.getScore()}`, screenWidth / 2, panelY + 65)
    
    // 继续游戏按钮
    this.drawContinueButton(ctx, panelX, panelY-30, panelWidth, panelHeight)
    
    // 提示文字
    ctx.fillStyle = '#ffffff'
    ctx.font = '14px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.fillText('或点击左上角按钮继续游戏', screenWidth / 2, panelY + 185)
  }
  
  drawContinueButton(ctx, panelX, panelY, panelWidth, panelHeight) {
    const buttonWidth = 140
    const buttonHeight = 45
    const buttonX = panelX + (panelWidth - buttonWidth) / 2
    const buttonY = panelY + panelHeight - 70
    
    // 按钮阴影
    ctx.shadowBlur = 8
    ctx.shadowColor = 'rgba(0, 204, 102, 0.5)'
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 2
    
    // 按钮背景渐变
    const gradient = ctx.createLinearGradient(buttonX, buttonY, buttonX, buttonY + buttonHeight)
    gradient.addColorStop(0, '#00cc66')
    gradient.addColorStop(1, '#00994d')
    
    this.drawRoundedRect(ctx, buttonX, buttonY, buttonWidth, buttonHeight, 22, gradient)
    
    // 重置阴影
    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
    
    // 按钮边框
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    this.strokeRoundedRect(ctx, buttonX, buttonY, buttonWidth, buttonHeight, 22)
    
    // 按钮高光效果
    const highlightGradient = ctx.createLinearGradient(buttonX, buttonY, buttonX, buttonY + buttonHeight / 2)
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)')
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    
    this.drawRoundedRect(ctx, buttonX, buttonY, buttonWidth, buttonHeight / 2, 22, highlightGradient)
    
    // 按钮文字
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 18px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.shadowBlur = 3
    ctx.shadowColor = '#000000'
    ctx.fillText('▶️ 继续游戏', buttonX + buttonWidth / 2, buttonY + buttonHeight / 2 + 6)
    ctx.shadowBlur = 0
  }
  
  drawTips(ctx, screenWidth) {
    const tipY = this.main.getScreenHeight() - 40
    
    // 提示背景
    this.drawRoundedRect(ctx, screenWidth / 2 - 150, tipY - 15, 300, 30, 15, 'rgba(0, 0, 0, 0.5)')
    
    // 提示文字
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.font = '14px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.fillText('💡 触摸移动战机，自动射击', screenWidth / 2, tipY + 5)
  }
  
  // 绘制圆角矩形
  drawRoundedRect(ctx, x, y, width, height, radius, fillStyle) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
    
    if (typeof fillStyle === 'string') {
      ctx.fillStyle = fillStyle
      ctx.fill()
    } else {
      ctx.fillStyle = fillStyle
      ctx.fill()
    }
    ctx.restore()
  }
  
  // 绘制圆角矩形边框
  strokeRoundedRect(ctx, x, y, width, height, radius) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  }
}
