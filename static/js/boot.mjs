
export class Boot {
    preload() {
        this.load.image('preloaderBar', '/static/i/preload.png');
    }

    create() {
        this.input.maxPointers = 1;
        this.stage.disableVisibilityChange = true;
        this.scale.scaleMode = Phaser.ScaleManager.SHOW_ALL;
        this.scale.enterIncorrectOrientation.add(this.enterIncorrectOrientation, this);
        this.scale.leaveIncorrectOrientation.add(this.leaveIncorrectOrientation, this);
        this.onSizeChange();
        this.state.start('Preloader');
    }

    onSizeChange() {
        this.scale.minWidth = 480;
        this.scale.minHeight = 270;
        let device = this.game.device;
        if (device.android || device.iOS) {
            this.scale.maxWidth = window.innerWidth;
            this.scale.maxHeight = window.innerHeight;
        } else {
            this.scale.maxWidth = 960;
            this.scale.maxHeight = 540;
        }
        this.scale.pageAlignHorizontally = true;
        this.scale.pageAlignVertically = true;
        this.scale.forceOrientation(true);
    }

    enterIncorrectOrientation() {
        // orientated = false;
        document.getElementById('orientation').style.display = 'block';
    }

    leaveIncorrectOrientation() {
        // orientated = true;
        document.getElementById('orientation').style.display = 'none';
    }
}

export class Preloader {

    preload() {
        this.preloadBar = this.game.add.sprite(120, 200, 'preloaderBar');
        this.load.setPreloadSprite(this.preloadBar);

        this.load.audio('music_room', '/static/audio/bg_room.mp3');
        this.load.audio('music_game', '/static/audio/bg_game.ogg');
        this.load.audio('music_deal', '/static/audio/deal.mp3');
        this.load.audio('music_win', '/static/audio/end_win.mp3');
        this.load.audio('music_lose', '/static/audio/end_lose.mp3');
        this.load.audio('f_score_0', '/static/audio/f_score_0.mp3');
        this.load.audio('f_score_1', '/static/audio/f_score_1.mp3');
        this.load.atlas('btn', '/static/i/btn.png', '/static/i/btn.json');
        this.load.image('bg', '/static/i/bg.png');
        this.load.spritesheet('poker', '/static/i/poker.png', 90, 120);
        this.load.json('rule', '/static/rule.json');
    }

    create() {
        window.playerInfo = {
            uid: 1,
            name: '玩家',
        };
        this.state.start('MainMenu');
        const music = this.game.add.audio('music_room');
        music.loop = true;
        music.loopFull();
        music.play();
    }
}

export class MainMenu {
    create() {
        this.stage.backgroundColor = '#182d3b';
        let bg = this.game.add.sprite(this.game.width / 2, 0, 'bg');
        bg.anchor.set(0.5, 0);

        let aiRoom = this.game.add.button(this.game.world.width / 2, this.game.world.height / 4, 'btn', this.gotoAiRoom, this, 'quick.png', 'quick.png', 'quick.png');
        aiRoom.anchor.set(0.5);
        this.game.world.add(aiRoom);

        let style = {font: "28px Arial", fill: "#fff", align: "right"};
        let text = this.game.add.text(this.game.world.width - 4, 4, "单机模式 " + window.playerInfo.name, style);
        text.addColor('#cc00cc', 4);
        text.anchor.set(1, 0);

        // this.state.start('Game', true, false, 1);
    }

    gotoAiRoom() {
        // start(key, clearWorld, clearCache, parameter)
        this.state.start('Game', true, false, 1);
        // this.music.stop();
    }

    gotoRoom() {
        this.state.start('Game', true, false, 2);
    }

    gotoSetting() {
        let style = {font: "22px Arial", fill: "#fff", align: "center"};
        let text = this.game.add.text(0, 0, "hei hei hei hei", style);
        let tween = this.game.add.tween(text).to({x: 600, y: 450}, 2000, "Linear", true);
        tween.onComplete.add(Phaser.Text.prototype.destroy, text);
    }
}
