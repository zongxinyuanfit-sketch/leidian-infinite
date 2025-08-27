// 音频管理器
export default class AudioManager {
  constructor() {
    this.bgm = null
    this.sounds = {}
    this.isMuted = false
    
    this.initAudio()
  }
  
  initAudio() {
    // 背景音乐
    this.bgm = wx.createInnerAudioContext()
    this.bgm.loop = true
    this.bgm.src = '/js/managers/audio/bgm.mp3'
    
    // 音效
    this.sounds = {
      shoot: wx.createInnerAudioContext(),
      explosion: wx.createInnerAudioContext(),
      powerUp: wx.createInnerAudioContext(),
      boss: wx.createInnerAudioContext()
    }
    
    this.sounds.shoot.src = '/js/managers/audio/shoot.mp3'
    this.sounds.explosion.src = '/js/managers/audio/explosion.mp3'
    this.sounds.powerUp.src = '/js/managers/audio/powerup.mp3'
    this.sounds.boss.src = '/js/managers/audio/boss.mp3'
  }
  
  playBGM() {
    if (!this.isMuted && this.bgm) {
      this.bgm.play()
    }
  }
  
  stopBGM() {
    if (this.bgm) {
      this.bgm.stop()
    }
  }
  
  playSound(soundName) {
    if (!this.isMuted && this.sounds[soundName]) {
      this.sounds[soundName].play()
    }
  }
  
  setMuted(muted) {
    this.isMuted = muted
    if (muted) {
      this.stopBGM()
    } else {
      this.playBGM()
    }
  }
  
  isAudioMuted() {
    return this.isMuted
  }
}
