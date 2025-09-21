// 音效管理系统
class AudioManager {
    constructor() {
        this.sounds = new Map();
        this.music = new Map();
        this.soundVolume = 0.7;
        this.musicVolume = 0.5;
        this.soundEnabled = true;
        this.musicEnabled = true;

        // 当前播放的背景音乐
        this.currentMusic = null;

        // 音频上下文（用于更好的音频控制）
        this.audioContext = null;
        this.masterGainNode = null;

        // 初始化音频上下文
        this.initAudioContext();

        // 预加载音效
        this.loadSounds();
    }

    // 初始化音频上下文
    initAudioContext() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.audioContext = new AudioContext();
                this.masterGainNode = this.audioContext.createGain();
                this.masterGainNode.connect(this.audioContext.destination);
                console.log('音频上下文初始化成功');
            } else {
                console.warn('浏览器不支持Web Audio API');
            }
        } catch (error) {
            console.warn('音频上下文初始化失败:', error);
        }
    }

    // 加载音效文件
    async loadSounds() {
        try {
            console.log('开始加载音效文件...');

            const soundFiles = {
                // 游戏音效
                hook_shoot: this.createBeepSound(440, 0.1), // 钩子发射音
                hook_grab: this.createBeepSound(660, 0.15), // 钩子抓取音
                item_collect: this.createBeepSound(880, 0.2), // 物品收集音
                explosion: this.createNoiseSound(0.3), // 爆炸音
                grab: this.createBeepSound(550, 0.1), // 抓取音

                // UI音效
                button_click: this.createBeepSound(800, 0.05), // 按钮点击音
                button_hover: this.createBeepSound(600, 0.03), // 按钮悬停音
                menu_open: this.createBeepSound(1000, 0.1), // 菜单打开音
                menu_close: this.createBeepSound(500, 0.1), // 菜单关闭音

                // 游戏状态音效
                level_complete: this.createMelodySound([523, 659, 784, 1047], 0.5), // 关卡完成音
                level_fail: this.createMelodySound([400, 350, 300, 250], 0.8), // 关卡失败音
                achievement: this.createMelodySound([523, 659, 784], 0.3), // 成就音
                countdown: this.createBeepSound(800, 0.2), // 倒计时音

                // 特殊音效
                coin: this.createBeepSound(1200, 0.1), // 金币音
                diamond: this.createBeepSound(1500, 0.15), // 钻石音
                treasure: this.createMelodySound([880, 1047, 1319], 0.4) // 宝箱音
            };

            // 背景音乐
            const musicFiles = {
                main_theme: this.createBackgroundMusic('main'),
                game_music: this.createBackgroundMusic('game'),
                menu_music: this.createBackgroundMusic('menu')
            };

            // 存储音效
            for (const [name, audioBuffer] of Object.entries(soundFiles)) {
                if (audioBuffer) {
                    this.sounds.set(name, audioBuffer);
                }
            }

            // 存储音乐
            for (const [name, audioBuffer] of Object.entries(musicFiles)) {
                if (audioBuffer) {
                    this.music.set(name, audioBuffer);
                }
            }

            console.log(`音效加载完成: ${this.sounds.size} 个音效, ${this.music.size} 个音乐`);
        } catch (error) {
            console.warn('音效加载失败:', error);
        }
    }

    // 创建简单的蜂鸣音
    createBeepSound(frequency, duration) {
        if (!this.audioContext) return null;

        const sampleRate = this.audioContext.sampleRate;
        const numSamples = sampleRate * duration;
        const audioBuffer = this.audioContext.createBuffer(1, numSamples, sampleRate);
        const channelData = audioBuffer.getChannelData(0);

        for (let i = 0; i < numSamples; i++) {
            const t = i / sampleRate;
            // 添加包络以避免咔嚓声
            const envelope = Math.exp(-t * 5);
            channelData[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.3;
        }

        return audioBuffer;
    }

    // 创建噪音音效（用于爆炸等）
    createNoiseSound(duration) {
        if (!this.audioContext) return null;

        const sampleRate = this.audioContext.sampleRate;
        const numSamples = sampleRate * duration;
        const audioBuffer = this.audioContext.createBuffer(1, numSamples, sampleRate);
        const channelData = audioBuffer.getChannelData(0);

        for (let i = 0; i < numSamples; i++) {
            const t = i / sampleRate;
            const envelope = Math.exp(-t * 3);
            channelData[i] = (Math.random() * 2 - 1) * envelope * 0.5;
        }

        return audioBuffer;
    }

    // 创建旋律音效
    createMelodySound(frequencies, totalDuration) {
        if (!this.audioContext) return null;

        const sampleRate = this.audioContext.sampleRate;
        const numSamples = sampleRate * totalDuration;
        const audioBuffer = this.audioContext.createBuffer(1, numSamples, sampleRate);
        const channelData = audioBuffer.getChannelData(0);

        const noteDuration = totalDuration / frequencies.length;

        for (let i = 0; i < numSamples; i++) {
            const t = i / sampleRate;
            const noteIndex = Math.floor(t / noteDuration);
            const noteTime = t - noteIndex * noteDuration;

            if (noteIndex < frequencies.length) {
                const frequency = frequencies[noteIndex];
                const envelope = Math.exp(-noteTime * 8);
                channelData[i] = Math.sin(2 * Math.PI * frequency * noteTime) * envelope * 0.2;
            }
        }

        return audioBuffer;
    }

    // 创建背景音乐
    createBackgroundMusic(type) {
        if (!this.audioContext) return null;

        const duration = 10; // 10秒循环
        const sampleRate = this.audioContext.sampleRate;
        const numSamples = sampleRate * duration;
        const audioBuffer = this.audioContext.createBuffer(2, numSamples, sampleRate);

        // 根据类型创建不同的音乐
        const melodies = {
            main: [523, 587, 659, 698, 784, 880, 988, 1047], // C大调音阶
            game: [440, 523, 659, 523, 440, 392, 440, 523], // 游戏音乐
            menu: [659, 698, 784, 659, 587, 523, 587, 659]   // 菜单音乐
        };

        const melody = melodies[type] || melodies.main;
        const noteDuration = duration / melody.length;

        for (let channel = 0; channel < 2; channel++) {
            const channelData = audioBuffer.getChannelData(channel);

            for (let i = 0; i < numSamples; i++) {
                const t = i / sampleRate;
                const noteIndex = Math.floor((t % duration) / noteDuration);
                const noteTime = (t % duration) - noteIndex * noteDuration;

                const frequency = melody[noteIndex];
                const volume = channel === 0 ? 0.1 : 0.08; // 立体声效果

                // 主旋律
                let sample = Math.sin(2 * Math.PI * frequency * t) * volume;

                // 添加和声
                if (channel === 1) {
                    sample += Math.sin(2 * Math.PI * frequency * 1.5 * t) * 0.05;
                }

                // 添加包络
                const envelope = 0.5 + 0.5 * Math.sin(2 * Math.PI * t / duration);
                channelData[i] = sample * envelope;
            }
        }

        return audioBuffer;
    }

    // 播放音效
    playSound(soundName, volume = 1) {
        if (!this.soundEnabled || !this.audioContext) return;

        const audioBuffer = this.sounds.get(soundName);
        if (!audioBuffer) {
            console.warn(`音效 "${soundName}" 未找到`);
            return;
        }

        try {
            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();

            source.buffer = audioBuffer;
            gainNode.gain.value = this.soundVolume * volume;

            source.connect(gainNode);
            gainNode.connect(this.masterGainNode);

            source.start();

            // 清理资源
            source.onended = () => {
                source.disconnect();
                gainNode.disconnect();
            };

            return source;
        } catch (error) {
            console.warn('播放音效失败:', error);
        }
    }

    // 播放背景音乐
    playMusic(musicName, loop = true) {
        if (!this.musicEnabled || !this.audioContext) return;

        // 停止当前音乐
        this.stopMusic();

        const audioBuffer = this.music.get(musicName);
        if (!audioBuffer) {
            console.warn(`音乐 "${musicName}" 未找到`);
            return;
        }

        try {
            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();

            source.buffer = audioBuffer;
            source.loop = loop;
            gainNode.gain.value = this.musicVolume;

            source.connect(gainNode);
            gainNode.connect(this.masterGainNode);

            source.start();

            this.currentMusic = { source, gainNode };

            return source;
        } catch (error) {
            console.warn('播放音乐失败:', error);
        }
    }

    // 停止背景音乐
    stopMusic() {
        if (this.currentMusic) {
            try {
                this.currentMusic.source.stop();
                this.currentMusic.source.disconnect();
                this.currentMusic.gainNode.disconnect();
            } catch (error) {
                console.warn('停止音乐失败:', error);
            }
            this.currentMusic = null;
        }
    }

    // 暂停/恢复音频上下文
    pauseAudio() {
        if (this.audioContext && this.audioContext.state === 'running') {
            this.audioContext.suspend();
        }
    }

    resumeAudio() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    // 设置音效音量
    setSoundVolume(volume) {
        this.soundVolume = Utils.clamp(volume, 0, 1);
    }

    // 设置音乐音量
    setMusicVolume(volume) {
        this.musicVolume = Utils.clamp(volume, 0, 1);
        if (this.currentMusic) {
            this.currentMusic.gainNode.gain.value = this.musicVolume;
        }
    }

    // 设置主音量
    setMasterVolume(volume) {
        if (this.masterGainNode) {
            this.masterGainNode.gain.value = Utils.clamp(volume, 0, 1);
        }
    }

    // 启用/禁用音效
    setSoundEnabled(enabled) {
        this.soundEnabled = enabled;
    }

    // 启用/禁用音乐
    setMusicEnabled(enabled) {
        this.musicEnabled = enabled;
        if (!enabled) {
            this.stopMusic();
        }
    }

    // 播放随机音效变体
    playRandomSound(baseName, variants = 3) {
        const variant = Utils.randomInt(1, variants);
        const soundName = `${baseName}_${variant}`;
        this.playSound(soundName);
    }

    // 播放带有音调变化的音效
    playSoundWithPitch(soundName, pitchRatio = 1) {
        if (!this.soundEnabled || !this.audioContext) return;

        const audioBuffer = this.sounds.get(soundName);
        if (!audioBuffer) return;

        try {
            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();

            source.buffer = audioBuffer;
            source.playbackRate.value = pitchRatio;
            gainNode.gain.value = this.soundVolume;

            source.connect(gainNode);
            gainNode.connect(this.masterGainNode);

            source.start();

            source.onended = () => {
                source.disconnect();
                gainNode.disconnect();
            };

            return source;
        } catch (error) {
            console.warn('播放变调音效失败:', error);
        }
    }

    // 渐入音效
    fadeInSound(soundName, duration = 1) {
        const source = this.playSound(soundName, 0);
        if (source && this.currentMusic) {
            const gainNode = this.currentMusic.gainNode;
            gainNode.gain.linearRampToValueAtTime(this.soundVolume, this.audioContext.currentTime + duration);
        }
        return source;
    }

    // 渐出音效
    fadeOutMusic(duration = 1) {
        if (this.currentMusic) {
            const gainNode = this.currentMusic.gainNode;
            gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);

            setTimeout(() => {
                this.stopMusic();
            }, duration * 1000);
        }
    }

    // 获取音频信息
    getAudioInfo() {
        return {
            soundEnabled: this.soundEnabled,
            musicEnabled: this.musicEnabled,
            soundVolume: this.soundVolume,
            musicVolume: this.musicVolume,
            soundsLoaded: this.sounds.size,
            musicLoaded: this.music.size,
            audioContextState: this.audioContext ? this.audioContext.state : 'unavailable'
        };
    }

    // 预加载外部音频文件（如果有的话）
    async loadExternalAudio(url, name, type = 'sound') {
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

            if (type === 'sound') {
                this.sounds.set(name, audioBuffer);
            } else {
                this.music.set(name, audioBuffer);
            }

            return audioBuffer;
        } catch (error) {
            console.warn(`加载外部音频失败 (${url}):`, error);
            return null;
        }
    }

    // 初始化用户交互后的音频上下文
    async initAfterUserInteraction() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            try {
                await this.audioContext.resume();
                console.log('音频上下文已恢复');
            } catch (error) {
                console.warn('恢复音频上下文失败:', error);
            }
        }
    }

    // 清理资源
    dispose() {
        this.stopMusic();

        if (this.audioContext) {
            this.audioContext.close();
        }

        this.sounds.clear();
        this.music.clear();
    }
}

// 音效预设管理器
class SoundPresets {
    static getUIPresets() {
        return {
            click: { sound: 'button_click', volume: 0.7 },
            hover: { sound: 'button_hover', volume: 0.5 },
            success: { sound: 'achievement', volume: 0.8 },
            error: { sound: 'level_fail', volume: 0.6 },
            notification: { sound: 'menu_open', volume: 0.7 }
        };
    }

    static getGamePresets() {
        return {
            shoot: { sound: 'hook_shoot', volume: 0.8 },
            grab: { sound: 'hook_grab', volume: 0.9 },
            collect: { sound: 'item_collect', volume: 0.7 },
            explode: { sound: 'explosion', volume: 1.0 },
            coin: { sound: 'coin', volume: 0.6 },
            diamond: { sound: 'diamond', volume: 0.8 },
            treasure: { sound: 'treasure', volume: 0.9 }
        };
    }
}

// 导出类
window.AudioManager = AudioManager;
window.SoundPresets = SoundPresets;