// 微信小游戏适配器
// 提供浏览器API的兼容性

// 全局对象
if (typeof window === 'undefined') {
  global.window = global
}

// requestAnimationFrame
if (!window.requestAnimationFrame) {
  window.requestAnimationFrame = function(callback) {
    return setTimeout(callback, 1000 / 60)
  }
}

if (!window.cancelAnimationFrame) {
  window.cancelAnimationFrame = function(id) {
    clearTimeout(id)
  }
}

// Canvas API 兼容
if (typeof wx !== 'undefined') {
  const canvas = wx.createCanvas()
  const context = canvas.getContext('2d')
  
  // 扩展Canvas API
  if (context) {
    // 添加缺失的方法
    if (!context.createLinearGradient) {
      context.createLinearGradient = function(x0, y0, x1, y1) {
        return {
          addColorStop: function(offset, color) {
            // 简化实现
          }
        }
      }
    }
    
    if (!context.createRadialGradient) {
      context.createRadialGradient = function(x0, y0, r0, x1, y1, r1) {
        return {
          addColorStop: function(offset, color) {
            // 简化实现
          }
        }
      }
    }
  }
}

// 音频API兼容
if (typeof wx !== 'undefined' && !window.Audio) {
  window.Audio = function(src) {
    const audio = wx.createInnerAudioContext()
    if (src) {
      audio.src = src
    }
    return audio
  }
}

// 其他浏览器API的兼容性处理
if (typeof wx !== 'undefined') {
  // localStorage 兼容
  if (!window.localStorage) {
    window.localStorage = {
      getItem: function(key) {
        try {
          return wx.getStorageSync(key)
        } catch (e) {
          return null
        }
      },
      setItem: function(key, value) {
        try {
          wx.setStorageSync(key, value)
        } catch (e) {
          console.error('Storage setItem failed:', e)
        }
      },
      removeItem: function(key) {
        try {
          wx.removeStorageSync(key)
        } catch (e) {
          console.error('Storage removeItem failed:', e)
        }
      },
      clear: function() {
        try {
          wx.clearStorageSync()
        } catch (e) {
          console.error('Storage clear failed:', e)
        }
      }
    }
  }
  
  // 触摸事件兼容
  if (!window.TouchEvent) {
    window.TouchEvent = function(type, options) {
      this.type = type
      this.touches = options.touches || []
      this.targetTouches = options.targetTouches || []
      this.changedTouches = options.changedTouches || []
    }
  }
  
  // 事件对象兼容
  if (!window.Event) {
    window.Event = function(type, options) {
      this.type = type
      this.target = options.target || null
      this.currentTarget = options.currentTarget || null
      this.preventDefault = function() {}
      this.stopPropagation = function() {}
    }
  }
}

// 控制台API
if (typeof console === 'undefined') {
  global.console = {
    log: function() {
      // 微信小游戏中的日志输出
      if (typeof wx !== 'undefined') {
        wx.log && wx.log.apply(wx, arguments)
      }
    },
    error: function() {
      if (typeof wx !== 'undefined') {
        wx.log && wx.log.apply(wx, arguments)
      }
    },
    warn: function() {
      if (typeof wx !== 'undefined') {
        wx.log && wx.log.apply(wx, arguments)
      }
    }
  }
}

// Math API 扩展
if (Math.clamp === undefined) {
  Math.clamp = function(value, min, max) {
    return Math.min(Math.max(value, min), max)
  }
}

// 数组扩展
if (!Array.prototype.find) {
  Array.prototype.find = function(predicate) {
    if (this == null) {
      throw new TypeError('Array.prototype.find called on null or undefined')
    }
    if (typeof predicate !== 'function') {
      throw new TypeError('predicate must be a function')
    }
    var list = Object(this)
    var length = parseInt(list.length) || 0
    var thisArg = arguments[1]
    for (var i = 0; i < length; i++) {
      var element = list[i]
      if (predicate.call(thisArg, element, i, list)) {
        return element
      }
    }
    return undefined
  }
}

// 字符串扩展
if (!String.prototype.padStart) {
  String.prototype.padStart = function(targetLength, padString) {
    targetLength = targetLength >> 0
    padString = String(typeof padString !== 'undefined' ? padString : ' ')
    if (this.length > targetLength) {
      return String(this)
    } else {
      targetLength = targetLength - this.length
      if (targetLength > padString.length) {
        padString += padString.repeat(targetLength / padString.length)
      }
      return padString.slice(0, targetLength) + String(this)
    }
  }
}

// 导出适配器
export default {
  // 初始化适配器
  init: function() {
    console.log('微信小游戏适配器已初始化')
  }
}
