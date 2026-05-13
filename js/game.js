class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  preload() {
    // === Mude aqui quando subir seus próprios arquivos ===
    this.load.image('sky', 'https://labs.phaser.io/assets/skies/space3.png');
    this.load.image('platform', 'https://labs.phaser.io/assets/sprites/platform.png');
    this.load.spritesheet('player', 'https://labs.phaser.io/assets/sprites/dude.png', { 
      frameWidth: 32, frameHeight: 48 
    });
    this.load.image('star', 'https://labs.phaser.io/assets/sprites/star.png');
    this.load.image('enemy', 'https://labs.phaser.io/assets/sprites/bomb.png'); // inimigo temporário
  }

  create() {
    this.add.image(400, 300, 'sky');

    // Plataformas
    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(400, 568, 'platform').setScale(2).refreshBody();
    this.platforms.create(600, 400, 'platform');
    this.platforms.create(50, 250, 'platform');
    this.platforms.create(750, 220, 'platform');

    // Jogador
    this.player = this.physics.add.sprite(100, 400, 'player');
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(2);

    this.physics.add.collider(this.player, this.platforms);

    // Vida
    this.lives = 3;
    this.livesText = this.add.text(16, 16, 'Vidas: 3', { fontSize: '32px', fill: '#fff' });

    // Pontuação
    this.score = 0;
    this.scoreText = this.add.text(16, 50, 'Pontos: 0', { fontSize: '32px', fill: '#fff' });

    // Controles
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');
    this.keyJ = this.input.keyboard.addKey('J'); // Ataque

    // Animações do jogador
    this.anims.create({ key: 'left', frames: this.anims.generateFrameNumbers('player', { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'turn', frames: [{ key: 'player', frame: 4 }] });
    this.anims.create({ key: 'right', frames: this.anims.generateFrameNumbers('player', { start: 5, end: 8 }), frameRate: 10, repeat: -1 });

    // Estrelas
    this.stars = this.physics.add.group({
      key: 'star', repeat: 8, setXY: { x: 150, y: 0, stepX: 70 }
    });
    this.stars.children.iterate(child => child.setBounceY(0.7));
    
    this.physics.add.collider(this.stars, this.platforms);
    this.physics.add.overlap(this.player, this.stars, this.collectStar, null, this);

    // === INIMIGOS ===
    this.enemies = this.physics.add.group();
    this.enemies.create(400, 300, 'enemy');
    this.enemies.create(650, 300, 'enemy');

    this.enemies.children.iterate(enemy => {
      enemy.setBounce(1);
      enemy.setCollideWorldBounds(true);
      enemy.setVelocityX(Phaser.Math.Between(-100, 100));
      enemy.setDepth(1);
    });

    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.collider(this.player, this.enemies, this.hitEnemy, null, this);

    // Projéteis (ataque)
    this.bullets = this.physics.add.group();
    this.physics.add.collider(this.bullets, this.enemies, this.hitBullet, null, this);
  }

  collectStar(player, star) {
    star.destroy();
    this.score += 10;
    this.scoreText.setText('Pontos: ' + this.score);
  }

  hitEnemy(player, enemy) {
    this.lives--;
    this.livesText.setText('Vidas: ' + this.lives);
    
    if (this.lives <= 0) {
      this.physics.pause();
      this.player.setTint(0xff0000);
      this.add.text(300, 250, 'GAME OVER', { fontSize: '64px', fill: '#ff0000' });
    } else {
      // Empurra o jogador para trás
      this.player.setVelocity(-200, -200);
    }
  }

  hitBullet(bullet, enemy) {
    bullet.destroy();
    enemy.destroy();
    this.score += 20;
    this.scoreText.setText('Pontos: ' + this.score);
  }

  shoot() {
    const bullet = this.bullets.create(this.player.x, this.player.y, 'star');
    bullet.setScale(0.5);
    
    if (this.player.flipX) {
      bullet.setVelocityX(-400);
    } else {
      bullet.setVelocityX(400);
    }
  }

  update() {
    // Movimento
    if (this.cursors.left.isDown || this.wasd.A.isDown) {
      this.player.setVelocityX(-160);
      this.player.anims.play('left', true);
      this.player.flipX = true;
    }
    else if (this.cursors.right.isDown || this.wasd.D.isDown) {
      this.player.setVelocityX(160);
      this.player.anims.play('right', true);
      this.player.flipX = false;
    }
    else {
      this.player.setVelocityX(0);
      this.player.anims.play('turn');
    }

    // Pulo
    if ((this.cursors.up.isDown || this.wasd.W.isDown || this.cursors.space.isDown) 
        && this.player.body.touching.down) {
      this.player.setVelocityY(-480);
    }

    // Ataque com J
    if (Phaser.Input.Keyboard.JustDown(this.keyJ)) {
      this.shoot();
    }
  }
}

// Config
const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 600 }, debug: false }
  },
  scene: GameScene
};

const game = new Phaser.Game(config);