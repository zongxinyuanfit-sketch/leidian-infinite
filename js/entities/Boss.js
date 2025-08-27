// Boss类
export default class Boss {
  constructor(gameManager) {
    this.x = gameManager.main.getScreenWidth() / 2 - 60
    this.y = -120
    this.width = 120
    this.height = 100
    this.speed = 1
    this.maxHealth = 1000 + (gameManager.players[0] ? gameManager.players[0].bulletLevel * 200 : 0)
    this.health = this.maxHealth
    this.displayHealth = this.maxHealth // 显示用的血量，用于血条动画
    this.lastShot = Date.now()
    this.fireRate = 500
    this.phase = 0
    this.targetY = 50
    this.moveDirection = 1
    this.attackPattern = 0
    this.lastPatternChange = Date.now()
    this.healthBarAnimationSpeed = 0.05 // 血条减少的速度
  }
  
  update(gameManager) {
    // 进入画面
    if (this.y < this.targetY) {
      this.y += this.speed * 2
    } else {
      // 左右移动
      this.x += this.speed * this.moveDirection
      if (this.x <= 0 || this.x >= gameManager.main.getScreenWidth() - this.width) {
        this.moveDirection *= -1
      }
      
      // 改变攻击模式
      if (Date.now() - this.lastPatternChange > 3000) {
        this.attackPattern = (this.attackPattern + 1) % 3
        this.lastPatternChange = Date.now()
      }
      
      // 射击
      if (Date.now() - this.lastShot > this.fireRate) {
        this.shoot(gameManager)
        this.lastShot = Date.now()
      }
    }
    
    // 更新血条动画
    this.updateHealthBar()
  }
  
  shoot(gameManager) {
    const centerX = this.x + this.width / 2
    const centerY = this.y + this.height
    const Bullet = require('./Bullet').default
    
    if (this.attackPattern === 0) {
      // 扇形弹幕
      for (let i = -2; i <= 2; i++) {
        const angle = i * 0.3
        gameManager.bullets.push(new Bullet(
          centerX,
          centerY,
          Math.sin(angle) * 4,
          Math.cos(angle) * 4 + 2,
          'boss',
          15
        ))
      }
    } else if (this.attackPattern === 1) {
      // 追踪弹
      if (gameManager.players[0]) {
        const dx = gameManager.players[0].x - centerX
        const dy = gameManager.players[0].y - centerY
        const distance = Math.sqrt(dx * dx + dy * dy)
        gameManager.bullets.push(new Bullet(
          centerX,
          centerY,
          (dx / distance) * 5,
          (dy / distance) * 5,
          'boss',
          20
        ))
      }
    } else {
      // 环形弹幕
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2
        gameManager.bullets.push(new Bullet(
          centerX,
          centerY,
          Math.cos(angle) * 3,
          Math.sin(angle) * 3,
          'boss',
          10
        ))
      }
    }
  }
  
  takeDamage(damage, gameManager) {
    this.health -= damage
    if (this.health <= 0) {
      gameManager.addScore(5000)
      gameManager.createExplosion(this.x + this.width / 2, this.y + this.height / 2, 50)
      
      // 掉落多个道具
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          const PowerUp = require('./PowerUp').default
          gameManager.powerUps.push(new PowerUp(
            this.x + Math.random() * this.width,
            this.y + Math.random() * this.height
          ))
        }, i * 200)
      }
      
      return true
    }
    return false
  }
  
  updateHealthBar() {
    // 血条逐渐减少的动画效果
    if (this.displayHealth > this.health) {
      this.displayHealth -= (this.displayHealth - this.health) * this.healthBarAnimationSpeed
      if (this.displayHealth - this.health < 1) {
        this.displayHealth = this.health
      }
    }
  }
  
  draw(ctx, gameManager) {
    // Boss主体
    ctx.fillStyle = '#8B0000'
    ctx.fillRect(this.x, this.y, this.width, this.height)
    
    // 装饰
    ctx.fillStyle = '#FF0000'
    ctx.fillRect(this.x + 10, this.y + 10, this.width - 20, this.height - 20)
    
    ctx.fillStyle = '#FFD700'
    ctx.beginPath()
    ctx.arc(this.x + 30, this.y + 40, 15, 0, Math.PI * 2)
    ctx.arc(this.x + this.width - 30, this.y + 40, 15, 0, Math.PI * 2)
    ctx.fill()
    
    // Boss血条 - 使用动画血量和圆角边框
    this.drawBossHealthBar(ctx, gameManager)
  }
  
  drawBossHealthBar(ctx, gameManager) {
    const screenWidth = gameManager.main.getScreenWidth()
    const barWidth = screenWidth - 40
    const barHeight = 15
    const barX = 20
    const barY = 20
    
    // 血条背景
    this.drawRoundedRect(ctx, barX, barY, barWidth, barHeight, 8, 'rgba(255, 0, 0, 0.3)')
    
    // 血条填充
    const healthPercent = this.displayHealth / this.maxHealth
    const fillWidth = barWidth * healthPercent
    
    if (healthPercent > 0.6) {
      // 绿色 - 血量充足
      this.drawRoundedRect(ctx, barX, barY, fillWidth, barHeight, 8, 'rgba(0, 255, 0, 0.8)')
    } else if (healthPercent > 0.3) {
      // 黄色 - 血量中等
      this.drawRoundedRect(ctx, barX, barY, fillWidth, barHeight, 8, 'rgba(255, 255, 0, 0.8)')
    } else {
      // 红色 - 血量危险
      this.drawRoundedRect(ctx, barX, barY, fillWidth, barHeight, 8, 'rgba(255, 0, 0, 0.8)')
    }
    
    // 血条边框
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    this.strokeRoundedRect(ctx, barX, barY, barWidth, barHeight, 8)
    
    // 血条文字
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 14px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.shadowBlur = 3
    ctx.shadowColor = '#000000'
    ctx.fillText(`👹 BOSS HP: ${Math.floor(this.displayHealth)}/${this.maxHealth}`, screenWidth / 2, barY + 12)
    ctx.shadowBlur = 0
    
    // 血条百分比
    const percentText = `${Math.floor(healthPercent * 100)}%`
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 12px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.fillText(percentText, barX + barWidth + 30, barY + 12)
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
