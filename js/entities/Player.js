// 玩家类
export default class Player {
  constructor(id, x, y, planeType) {
    this.id = id
    this.x = x
    this.y = y
    this.width = 40
    this.height = 40
    this.speed = 5
    this.lives = 5
    this.maxHealth = 100
    this.health = this.maxHealth
    this.planeType = planeType
    this.bulletLevel = 1
    this.bulletSpeed = 10
    this.fireRate = 200
    this.lastShot = 0
    this.invulnerable = false
    this.invulnerableTime = 0
    this.powerUps = []
    
    // 触摸控制相关
    this.touching = false
    this.touchStartX = 0
    this.touchStartY = 0
    this.touchMoveX = 0
    this.touchMoveY = 0
    
    // 性能优化：缓存绘制路径
    this.cachedPaths = {}
    this.initPaths()
  }
  
  initPaths() {
    // 预计算并缓存绘制路径
    try {
      // 闪电号路径
      const lightningPath = new Path2D()
      lightningPath.moveTo(0, -20)
      lightningPath.lineTo(-15, 20)
      lightningPath.lineTo(-5, 10)
      lightningPath.lineTo(0, 15)
      lightningPath.lineTo(5, 10)
      lightningPath.lineTo(15, 20)
      lightningPath.closePath()
      this.cachedPaths.lightning = lightningPath
      
      // 暴风号路径
      const stormPath = new Path2D()
      stormPath.moveTo(0, -20)
      stormPath.lineTo(-20, 20)
      stormPath.lineTo(0, 10)
      stormPath.lineTo(20, 20)
      stormPath.closePath()
      this.cachedPaths.storm = stormPath
      
      // 幻影号圆形路径
      const phantomCirclePath = new Path2D()
      phantomCirclePath.arc(0, 0, 15, 0, Math.PI * 2)
      this.cachedPaths.phantomCircle = phantomCirclePath
      
      // 幻影号中心路径
      const phantomCenterPath = new Path2D()
      phantomCenterPath.moveTo(0, -20)
      phantomCenterPath.lineTo(-10, 0)
      phantomCenterPath.lineTo(0, -5)
      phantomCenterPath.lineTo(10, 0)
      phantomCenterPath.closePath()
      this.cachedPaths.phantomCenter = phantomCenterPath
    } catch (e) {
      // 如果不支持Path2D，使用传统方式
      this.cachedPaths = null
    }
  }
  
  update(gameManager) {
    // 边界检测
    this.x = Math.max(0, Math.min(gameManager.main.getScreenWidth() - this.width, this.x))
    this.y = Math.max(0, Math.min(gameManager.main.getScreenHeight() - this.height, this.y))
    
    // 自动射击（触摸模式）
    if (this.touching && Date.now() - this.lastShot > this.fireRate) {
      this.shoot(gameManager)
      this.lastShot = Date.now()
    }
    
    // 无敌时间
    if (this.invulnerable && Date.now() - this.invulnerableTime > 2000) {
      this.invulnerable = false
    }
  }
  
  shoot(gameManager) {
    const bulletY = this.y - 10
    const centerX = this.x + this.width / 2
    
    const Bullet = require('./Bullet').default
    
    if (this.bulletLevel === 1) {
      // 单发直射
      gameManager.bullets.push(new Bullet(centerX - 2, bulletY, 0, -this.bulletSpeed, 'player', 10))
    } else if (this.bulletLevel === 2) {
      // 双发直射
      gameManager.bullets.push(new Bullet(this.x + 10, bulletY, 0, -this.bulletSpeed, 'player', 10))
      gameManager.bullets.push(new Bullet(this.x + this.width - 10, bulletY, 0, -this.bulletSpeed, 'player', 10))
    } else if (this.bulletLevel === 3) {
      // 三发散射
      gameManager.bullets.push(new Bullet(centerX - 2, bulletY, 0, -this.bulletSpeed, 'player', 12))
      gameManager.bullets.push(new Bullet(this.x + 5, bulletY, -1, -this.bulletSpeed, 'player', 10))
      gameManager.bullets.push(new Bullet(this.x + this.width - 5, bulletY, 1, -this.bulletSpeed, 'player', 10))
    } else if (this.bulletLevel === 4) {
      // 四发散射 + 追踪弹
      gameManager.bullets.push(new Bullet(centerX - 2, bulletY, 0, -this.bulletSpeed, 'player', 15))
      gameManager.bullets.push(new Bullet(this.x + 5, bulletY, -1.5, -this.bulletSpeed, 'player', 12))
      gameManager.bullets.push(new Bullet(this.x + this.width - 5, bulletY, 1.5, -this.bulletSpeed, 'player', 12))
      gameManager.bullets.push(new Bullet(centerX, bulletY, 0, -this.bulletSpeed * 1.2, 'player', 20))
    } else if (this.bulletLevel >= 5) {
      // 五发散射 + 螺旋弹
      gameManager.bullets.push(new Bullet(centerX - 2, bulletY, 0, -this.bulletSpeed, 'player', 18))
      gameManager.bullets.push(new Bullet(this.x + 5, bulletY, -2, -this.bulletSpeed, 'player', 15))
      gameManager.bullets.push(new Bullet(this.x + this.width - 5, bulletY, 2, -this.bulletSpeed, 'player', 15))
      gameManager.bullets.push(new Bullet(centerX, bulletY, 0, -this.bulletSpeed * 1.2, 'player', 25))
      
      // 螺旋弹
      const spiralAngle = (Date.now() / 100) % (Math.PI * 2)
      gameManager.bullets.push(new Bullet(
        centerX + Math.cos(spiralAngle) * 10, 
        bulletY, 
        Math.cos(spiralAngle) * 2, 
        -this.bulletSpeed, 
        'player', 
        20
      ))
    }
    
    // 播放射击音效
    if (gameManager.main.audioManager) {
      gameManager.main.audioManager.playSound('shoot')
    }
  }
  
  takeDamage(damage, gameManager) {
    if (this.invulnerable) return
    
    this.health -= damage
    if (this.health <= 0) {
      this.lives--
      this.health = this.maxHealth
      this.invulnerable = true
      this.invulnerableTime = Date.now()
      
      // 爆炸效果
      gameManager.createExplosion(this.x + this.width / 2, this.y + this.height / 2, 20)
      
      // 播放爆炸音效
      if (gameManager.main.audioManager) {
        gameManager.main.audioManager.playSound('explosion')
      }
      
      if (this.lives <= 0) {
        gameManager.gameOver()
      }
    }
  }
  
  onTouchStart(e) {
    this.touching = true
    const touch = e.touches[0]
    this.touchStartX = touch.clientX
    this.touchStartY = touch.clientY
    this.touchMoveX = touch.clientX
    this.touchMoveY = touch.clientY
    
    // 立即开始射击
    this.lastShot = 0
  }
  
  onTouchMove(e) {
    if (!this.touching) return
    
    const touch = e.touches[0]
    const touchX = touch.clientX
    const touchY = touch.clientY
    
    // 计算触摸移动距离
    const deltaX = touchX - this.touchMoveX
    const deltaY = touchY - this.touchMoveY
    
    // 更新玩家位置，使用更平滑的移动
    this.x += deltaX * 0.8
    this.y += deltaY * 0.8
    
    this.touchMoveX = touchX
    this.touchMoveY = touchY
  }
  
  onTouchEnd(e) {
    this.touching = false
  }
  
  draw(ctx) {
    if (this.invulnerable && Math.floor(Date.now() / 100) % 2 === 0) return
    
    ctx.save()
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2)
    
    // 使用缓存的路径进行绘制
    if (this.planeType === 0) {
      // 闪电号
      ctx.fillStyle = '#00ffff'
      if (this.cachedPaths && this.cachedPaths.lightning) {
        ctx.fill(this.cachedPaths.lightning)
      } else {
        // 传统绘制方式作为后备
        ctx.beginPath()
        ctx.moveTo(0, -20)
        ctx.lineTo(-15, 20)
        ctx.lineTo(-5, 10)
        ctx.lineTo(0, 15)
        ctx.lineTo(5, 10)
        ctx.lineTo(15, 20)
        ctx.closePath()
        ctx.fill()
      }
      
      ctx.fillStyle = '#0099ff'
      ctx.fillRect(-3, -10, 6, 20)
    } else if (this.planeType === 1) {
      // 暴风号
      ctx.fillStyle = '#ff6600'
      if (this.cachedPaths && this.cachedPaths.storm) {
        ctx.fill(this.cachedPaths.storm)
      } else {
        // 传统绘制方式作为后备
        ctx.beginPath()
        ctx.moveTo(0, -20)
        ctx.lineTo(-20, 20)
        ctx.lineTo(0, 10)
        ctx.lineTo(20, 20)
        ctx.closePath()
        ctx.fill()
      }
      
      ctx.fillStyle = '#ff0000'
      ctx.fillRect(-8, -5, 16, 15)
    } else {
      // 幻影号
      ctx.fillStyle = '#9900ff'
      if (this.cachedPaths && this.cachedPaths.phantomCircle) {
        ctx.fill(this.cachedPaths.phantomCircle)
      } else {
        // 传统绘制方式作为后备
        ctx.beginPath()
        ctx.arc(0, 0, 15, 0, Math.PI * 2)
        ctx.fill()
      }
      
      ctx.fillStyle = '#ff00ff'
      if (this.cachedPaths && this.cachedPaths.phantomCenter) {
        ctx.fill(this.cachedPaths.phantomCenter)
      } else {
        // 传统绘制方式作为后备
        ctx.beginPath()
        ctx.moveTo(0, -20)
        ctx.lineTo(-10, 0)
        ctx.lineTo(0, -5)
        ctx.lineTo(10, 0)
        ctx.closePath()
        ctx.fill()
      }
    }
    
    ctx.restore()
    
    // 绘制血条
    if (this.health < this.maxHealth) {
      this.drawHealthBar(ctx)
    }
  }
  
  drawHealthBar(ctx) {
    const barWidth = this.width
    const barHeight = 6
    const barX = this.x
    const barY = this.y - 15
    
    // 使用简化的矩形绘制，提高性能
    const healthPercent = this.health / this.maxHealth
    const fillWidth = barWidth * healthPercent
    
    // 血条背景
    ctx.fillStyle = 'rgba(255, 0, 0, 0.3)'
    ctx.fillRect(barX, barY, barWidth, barHeight)
    
    // 血条填充
    if (healthPercent > 0.6) {
      ctx.fillStyle = 'rgba(0, 255, 0, 0.8)'
    } else if (healthPercent > 0.3) {
      ctx.fillStyle = 'rgba(255, 255, 0, 0.8)'
    } else {
      ctx.fillStyle = 'rgba(255, 0, 0, 0.8)'
    }
    ctx.fillRect(barX, barY, fillWidth, barHeight)
    
    // 简化的边框
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.lineWidth = 1
    ctx.strokeRect(barX, barY, barWidth, barHeight)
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
