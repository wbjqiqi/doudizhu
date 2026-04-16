import {Poker, Rule} from '/static/js/rule.mjs'
import {createPlay} from '/static/js/player.mjs'

class Observer {

    constructor() {
        this.state = {};
        this.subscribers = {};
    }

    get(key) {
        return this.state[key];
    }

    set(key, val) {
        const keys = key.split('.');
        if (keys.length === 1) {
            this.state[key] = val;
        } else {
            this.state[keys[0]][keys[1]] = val;
            key = keys[0];
        }
        const newVal = this.state[key];
        const subscribers = this.subscribers;
        if (subscribers.hasOwnProperty(key)) {
            subscribers[key].forEach(function (cb) {
                if (cb) cb(newVal);
            });
        }
    }

    subscribe(key, cb) {
        const subscribers = this.subscribers;
        if (subscribers.hasOwnProperty(key)) {
            subscribers[key].push(cb);
        } else {
            subscribers[key] = [cb];
        }
    }

    unsubscribe(key, cb) {
        const subscribers = this.subscribers;
        if (subscribers.hasOwnProperty(key)) {
            const index = subscribers.indexOf(cb);
            if (index > -1) {
                subscribers.splice(index, 1);
            }
        }
    }
}

const observer = new Observer();

export class Game {
    constructor() {
        this.players = [];
        this.realHands = [[], [], []];
        this.tablePoker = [];
        this.tablePokerPic = {};
        this.bottomPokers = [];
        this.lastShotPlayer = null;
        this.whoseTurn = 0;
        this.landlordSeat = 0;
        this.callScoreTurns = 0;
        this.callScoreStartSeat = 0;
        this.callScoreCandidate = -1;
        this.baseScore = 1;
        this.multiple = 1;
        this.titleBar = null;
        this.startButton = null;
        this.robGroup = null;
    }

    init(baseScore) {
        this.baseScore = baseScore || 1;
    }

    create() {
        Rule.RuleList = this.cache.getJSON('rule');
        this.stage.backgroundColor = '#182d3b';

        this.players.push(createPlay(0, this));
        this.players.push(createPlay(1, this));
        this.players.push(createPlay(2, this));
        this.players[0].updateInfo(1, (window.playerInfo && window.playerInfo.name) || '玩家');
        this.players[1].updateInfo(2, '机器人-A');
        this.players[2].updateInfo(3, '机器人-B');

        const width = this.game.world.width;
        const height = this.game.world.height;

        this.titleBar = this.game.add.text(width / 2, 0, '', {
            font: "22px",
            fill: "#fff",
            align: "center"
        });
        this.titleBar.anchor.set(0.5, 0);

        this.startButton = this.game.make.button(width / 2, height * 0.6, 'btn', this.startRound, this, 'ready.png', 'ready.png', 'ready.png');
        this.startButton.anchor.set(0.5, 0);
        this.game.world.add(this.startButton);

        this.robGroup = this.game.add.group();
        let pass = this.game.make.button(width * 0.4, height * 0.6, 'btn', function () {
            this.game.add.audio('f_score_0').play();
            this.onHumanCallScore(0);
        }, this, 'score_0.png', 'score_0.png', 'score_0.png');
        pass.anchor.set(0.5, 0);
        this.robGroup.add(pass);

        const rob = this.game.make.button(width * 0.6, height * 0.6, 'btn', function () {
            this.game.add.audio('f_score_1').play();
            this.onHumanCallScore(1);
        }, this, 'score_1.png', 'score_1.png', 'score_1.png');
        rob.anchor.set(0.5, 0);
        this.robGroup.add(rob);
        this.robGroup.visible = false;
        this.updateTitle();
    }

    cleanWorld() {
        this.players.forEach(function (player) {
            player.cleanPokers();
            player.uiHead.frameName = 'icon_farmer.png';
            player.isLandlord = false;
        });
        for (let i = 0; i < this.tablePoker.length; i++) {
            let p = this.tablePokerPic[this.tablePoker[i]];
            if (p) {
                p.destroy();
            }
        }
        this.tablePoker = [];
        this.tablePokerPic = {};
        this.hideHumanActionButtons();
        this.robGroup.visible = false;
    }

    updateTitle() {
        this.titleBar.text = `单机对战 底分: ${this.baseScore} 倍数: ${this.multiple}`;
    }

    hideHumanActionButtons() {
        if (!this.players[0] || !this.players[0].shotLayer) {
            return;
        }
        this.players[0].shotLayer.forEach(function (child) {
            child.kill();
        });
    }

    shuffleDeck() {
        let deck = [];
        for (let i = 1; i <= 54; i++) {
            deck.push(i);
        }
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = deck[i];
            deck[i] = deck[j];
            deck[j] = tmp;
        }
        return deck;
    }

    resetRoundState() {
        this.realHands = [[], [], []];
        this.tablePoker = [];
        this.tablePokerPic = {};
        this.lastShotPlayer = null;
        this.whoseTurn = 0;
        this.landlordSeat = 0;
        this.callScoreTurns = 0;
        this.callScoreCandidate = -1;
        this.multiple = 1;
        this.bottomPokers = [];
    }

    startRound() {
        this.startButton.visible = false;
        this.cleanWorld();
        this.resetRoundState();
        this.updateTitle();

        const deck = this.shuffleDeck();
        this.bottomPokers = deck.slice(0, 3);

        let backCard = new Poker(this, 55, 55);
        this.tablePokerPic[55] = backCard;
        this.game.world.add(backCard);

        for (let i = 0; i < 17; i++) {
            for (let seat = 0; seat < 3; seat++) {
                const pid = deck.pop();
                this.realHands[seat].push(pid);
                if (seat === 0) {
                    this.players[seat].pokerInHand.push(pid);
                } else {
                    this.players[seat].pokerInHand.push(55);
                }
            }
        }

        this.players[0].dealPoker();
        this.players[1].dealPoker();
        this.players[2].dealPoker();

        this.callScoreStartSeat = Math.floor(Math.random() * 3);
        this.whoseTurn = this.callScoreStartSeat;
        this.startCallScore();
    }

    onHumanCallScore(rob) {
        if (this.whoseTurn !== 0) {
            return;
        }
        this.robGroup.visible = false;
        this.handleCallScore(0, rob);
    }

    aiCallScore(seat) {
        const cards = this.realHands[seat];
        const strong = [54, 53, 2, 15, 28, 41].filter((pid) => cards.indexOf(pid) !== -1).length;
        const rob = strong >= 4 ? 1 : 0;
        this.handleCallScore(seat, rob);
    }

    handleCallScore(seat, rob) {
        const words = ['不抢', '抢地主'];
        this.players[seat].say(words[rob]);
        if (rob === 1) {
            this.callScoreCandidate = seat;
            this.multiple *= 2;
            this.updateTitle();
        }
        this.callScoreTurns += 1;
        if (this.callScoreTurns >= 3) {
            this.finishCallScore();
            return;
        }
        this.whoseTurn = (seat + 1) % 3;
        this.startCallScore();
    }

    startCallScore() {
        this.robGroup.visible = false;
        if (this.whoseTurn === 0) {
            this.robGroup.visible = true;
            return;
        }
        this.game.time.events.add(900, function () {
            this.aiCallScore(this.whoseTurn);
        }, this);
    }

    finishCallScore() {
        this.robGroup.visible = false;
        if (this.callScoreCandidate === -1) {
            this.landlordSeat = this.callScoreStartSeat;
        } else {
            this.landlordSeat = this.callScoreCandidate;
        }
        this.whoseTurn = this.landlordSeat;
        this.players[this.landlordSeat].setLandlord();
        this.tablePoker = this.bottomPokers.slice();
        this.showLastThreePoker();
    }

    removeCardsFromRealHand(seat, pokers) {
        for (let i = 0; i < pokers.length; i++) {
            const idx = this.realHands[seat].indexOf(pokers[i]);
            if (idx >= 0) {
                this.realHands[seat].splice(idx, 1);
            }
        }
    }

    showLastThreePoker() {
        this.tablePokerPic[55].destroy();
        delete this.tablePokerPic[55];

        for (let i = 0; i < 3; i++) {
            let pokerId = this.tablePoker[i];
            let p = new Poker(this, pokerId, pokerId);
            this.tablePokerPic[pokerId] = p;
            this.game.world.add(p);
            this.game.add.tween(p).to({x: this.game.world.width / 2 + (i - 1) * 60}, 600, Phaser.Easing.Default, true);
        }
        this.game.time.events.add(1500, this.dealLastThreePoker, this);
    }

    dealLastThreePoker() {
        let turnPlayer = this.players[this.landlordSeat];
        for (let i = 0; i < 3; i++) {
            this.realHands[this.landlordSeat].push(this.tablePoker[i]);
        }

        for (let i = 0; i < 3; i++) {
            let pid = this.tablePoker[i];
            let poker = this.tablePokerPic[pid]
            turnPlayer.pokerInHand.push(pid);
            turnPlayer.pushAPoker(poker);
        }
        turnPlayer.sortPoker();
        if (this.landlordSeat === 0) {
            turnPlayer.arrangePoker();
            const that = this;
            for (let i = 0; i < 3; i++) {
                let pid = this.tablePoker[i];
                let p = this.tablePokerPic[pid];
                let tween = this.game.add.tween(p).to({y: this.game.world.height - Poker.PH * 0.8}, 400, Phaser.Easing.Default, true);

                function adjust(p) {
                    that.game.add.tween(p).to({y: that.game.world.height - Poker.PH / 2}, 400, Phaser.Easing.Default, true, 400);
                }

                tween.onComplete.add(adjust, this, p);
            }
        } else {
            let first = turnPlayer.findAPoker(55);
            for (let i = 0; i < 3; i++) {
                let pid = this.tablePoker[i];
                let p = this.tablePokerPic[pid];
                p.frame = 55 - 1;
                this.game.add.tween(p).to({x: first.x, y: first.y}, 200, Phaser.Easing.Default, true);
            }
        }

        this.tablePoker = [];
        this.lastShotPlayer = turnPlayer;
        this.whoseTurn = this.landlordSeat;
        this.nextTurn();
    }

    applyShot(seat, pokers) {
        let turnPlayer = this.players[seat];
        if (pokers.length === 0) {
            turnPlayer.say('不出');
        } else {
            let pokersPic = {};
            pokers.sort(Poker.comparePoker);
            let count = pokers.length;
            let gap = Math.min((this.game.world.width - Poker.PW * 2) / count, Poker.PW * 0.36);
            for (let i = 0; i < count; i++) {
                let p = turnPlayer.findAPoker(pokers[i]);
                p.id = pokers[i];
                p.frame = pokers[i] - 1;
                p.bringToTop();
                this.game.add.tween(p).to({
                    x: this.game.world.width / 2 + (i - count / 2) * gap,
                    y: this.game.world.height * 0.4
                }, 500, Phaser.Easing.Default, true);

                turnPlayer.removeAPoker(pokers[i]);
                pokersPic[p.id] = p;
            }

            for (let i = 0; i < this.tablePoker.length; i++) {
                let p = this.tablePokerPic[this.tablePoker[i]];
                // p.kill();
                p.destroy();
            }
            this.tablePoker = pokers;
            this.tablePokerPic = pokersPic;
            this.lastShotPlayer = turnPlayer;
            turnPlayer.arrangePoker();

            const value = Rule.cardsValue(Poker.toCards(pokers));
            if (value[0] === 'bomb' || value[0] === 'rocket') {
                this.multiple *= 2;
                this.updateTitle();
            }
        }
    }

    playTurn(seat, pokers) {
        const player = this.players[seat];
        const lastTurnPoker = this.isLastShotPlayer() ? [] : this.tablePoker;
        if (pokers.length > 0) {
            const code = player.canPlay(lastTurnPoker, pokers);
            if (code) {
                if (seat === 0) {
                    player.say(code);
                }
                return;
            }
        } else if (this.isLastShotPlayer()) {
            if (seat === 0) {
                player.say('你是本轮首家，不能不出');
            }
            return;
        }

        this.hideHumanActionButtons();
        this.applyShot(seat, pokers);
        this.removeCardsFromRealHand(seat, pokers);

        if (this.realHands[seat].length === 0) {
            this.gameOver(seat);
            return;
        }

        this.whoseTurn = (seat + 1) % 3;
        this.game.time.events.add(900, this.nextTurn, this);
    }

    nextTurn() {
        if (this.whoseTurn === 0) {
            this.startPlay();
            return;
        }
        this.aiPlay();
    }

    aiPlay() {
        const seat = this.whoseTurn;
        const ai = this.players[seat];
        const hand = this.realHands[seat];
        let pokers = [];
        if (this.isLastShotPlayer()) {
            pokers = Poker.toPokers(hand, Rule.bestShot(Poker.toCards(hand)));
        } else {
            const ally = !ai.isLandlord && !this.lastShotPlayer.isLandlord;
            if (!ally) {
                pokers = Poker.toPokers(hand, Rule.cardsAbove(Poker.toCards(hand), Poker.toCards(this.tablePoker)));
            }
        }

        this.game.time.events.add(900, function () {
            this.playTurn(seat, pokers);
        }, this);
    }

    startPlay() {
        if (this.isLastShotPlayer()) {
            this.players[0].playPoker([]);
        } else {
            this.players[0].playPoker(this.tablePoker);
        }
    }

    finishPlay(pokers) {
        this.playTurn(0, pokers);
    }

    isLastShotPlayer() {
        return this.players[this.whoseTurn] === this.lastShotPlayer;
    }

    gameOver(winnerSeat) {
        for (let seat = 1; seat < 3; seat++) {
            this.players[seat].replacePoker(this.realHands[seat], 0);
            this.players[seat].reDealPoker();
        }
        const winSide = this.players[winnerSeat].isLandlord ? '地主' : '农民';
        this.game.time.events.add(1200, function () {
            alert(`${winSide}获胜`);
            this.startButton.visible = true;
        }, this);
    }

    quitGame() {
        this.state.start('MainMenu');
    }

    update() {}
}






