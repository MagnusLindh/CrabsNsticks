
window.onload = function() {
  const config = {
    type: Phaser.AUTO,
    width: 256,
    height: 224,
    parent: "game-container",
    pixelArt: true,
    physics: {
      default: "arcade",
      arcade: {
        gravity: { y: 0 },
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    dom: {
        createContainer: true
    },
    scene: [StartScene,GameScene],
  };

  const game = new Phaser.Game(config);

  window.focus();

}


let cursors;
let player,playerX,playerY;
let star,starX,starY;
let redCrab, redCrabAlive=true;
let blueCrab, blueCrabAlive=true;
let fish,fishX,fishY;
let wave1,wave2,wave3;
let gameOver=false;
//let scaleTween;
const s=32; // grid size
const dx=[0,1,0,-1];
const dy=[1,0,-1,0];
let rx,ry,bx,by; // x,y coordinates
let rd=0,bd=0; // directions
let rvx=dx[rd],rvy=dy[rd],bvx=dx[bd],bvy=dy[bd]; // vx,vy velocities
let showDebug = false;
let nPalms=0,palmX=[],palmY=[];
const screenWidth=256;

// Load a map from a 2D array of tile indices
let level = [
  [  1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1],
  [  1,   4,   0,   0,   0,   0,   0,   1,   0,   0,   0,   0,   0,   5,   1],
  [  1,   0,   1,   1,   1,   0,   1,   6,   1,   0,   1,   1,   1,   0,   1],
  [  1,   0,   1,   0,   0,   0,   0,   1,   0,   0,   0,   0,   1,   0,   1],
  [  1,   0,   1,   0,   1,   1,   0,   0,   0,   1,   1,   0,   1,   0,   1],
  [  1,   0,   0,   0,   1,   0,   0,   1,   0,   0,   1,   0,   0,   0,   1],
  [  1,   3,   1,   1,   1,   0,   1,   6,   1,   0,   1,   1,   1,   2,   1],
  [  1,   0,   0,   0,   1,   0,   0,   1,   0,   0,   1,   0,   0,   0,   1],
  [  1,   0,   1,   0,   1,   1,   0,   0,   0,   1,   1,   0,   1,   0,   1],
  [  1,   0,   1,   0,   0,   0,   0,   1,   0,   0,   0,   0,   1,   0,   1],
  [  1,   0,   1,   1,   1,   0,   1,   6,   1,   0,   1,   1,   1,   0,   1],
  [  1,   7,   0,   0,   0,   0,   0,   1,   0,   0,   0,   0,   0,   0,   1],
  [  1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1,   1]
];

//place sprites
for (let i=0;i<15;i++){
  for (let j=0;j<13;j++){
    switch (level[j][i]){
      case 2:
        fishX=i;
        fishY=j;
        level[j][i]=0;
        break;
      case 3:
        starX=i;
        starY=j;
        level[j][i]=0;
        break;
      case 4:
        rx=s*i;
        ry=s*j;
        level[j][i]=0;
        break;
      case 5:
        bx=s*i;
        by=s*j;
        level[j][i]=0;
        break;
      case 6:
        palmX.push(s*i);
        palmY.push(s*j);
        nPalms++;
        level[j][i]=0;
        break;
      case 7:
        playerX=i;
        playerY=j;
        level[j][i]=0;
        break;
    }
  }
}

class StartScene extends Phaser.Scene
{
  constructor()
  {
    super('start')
  }
  preload(){
    //this.load.image("splash", "../assets/images/splash.png");
    this.load.audio("titleMusic", "../assets/sounds/TitleScreen.ogg");
  }
  create(){
    //this.add.image(0, 0, 'splash').setOrigin(0,0);
    this.cameras.main.setBackgroundColor("#f0d0b0");

    const music = this.sound.add('titleMusic');
    music.loop=true;
    music.play();

    // title and credits

    var style = { font: "15px Arial", fill: "#00a844", align: "left" };
    this.add.text(5,5, "ChillX-95 - Music", style);
    this.add.text(110,25, "Magnus - Code & Art", style);
    style = { font: "40px Arial", fill: "#e40058", align: "left" };
    let title1 = this.add.text(40,40, "Crabs", style);
    let title2 = this.add.text(90,90, "N", style);
    let title3 = this.add.text(110,140, "Sticks", style);
    title1.preFX.addShadow(0, 0, 0.06, 0.75, 0x000000, 4, 0.8);
    title2.preFX.addShadow(0, 0, 0.06, 0.75, 0x000000, 4, 0.8);
    title3.preFX.addShadow(0, 0, 0.06, 0.75, 0x000000, 4, 0.8);

    // button

    const button = this.add.text(220, 200, 'Start', {
      fontFamily: 'Arial',
      fontSize: '15px',
      color: '#ffffff',
      align: 'center',
      fixedWidth: 50,
      backgroundColor: '#0078f8'
    }).setPadding(5).setOrigin(0.5).setScrollFactor(0);

    button.setInteractive({ useHandCursor: true });

    button.on('pointerover', () => {
        button.setBackgroundColor('#00a800');
    });

    button.on('pointerout', () => {
        button.setBackgroundColor('#0078f8');
    });

    button.on('pointerdown', () => {
        music.stop();
        this.scene.start('game');                
    });

  }
  update(){

  }
}

class GameScene extends Phaser.Scene
{
    constructor ()
    {
        super('game');
    }

    preload() {
      this.load.image("crabtiles", "../assets/tilesets/tiles.png");
      this.load.spritesheet('crabsprites', '../assets/tilesets/tiles.png', { frameWidth: 32, frameHeight: 32 });
      this.load.audio("beachMusic", "../assets/sounds/beach_loop.ogg");
    }

    create() {

      const music = this.sound.add('beachMusic');
      music.loop=true;
      music.play();

      // When loading from an array, make sure to specify the tileWidth and tileHeight
      const map = this.make.tilemap({ data: level, tileWidth: 32, tileHeight: 32 });
      const tiles = map.addTilesetImage("crabtiles");
      const layer = map.createLayer(0, tiles, 0, 0);
      layer.setCollision([1]);

      // animations
      const octoAnim = {
        key: 'octopus-walk',
        frames: this.anims.generateFrameNumbers('crabsprites', {frames: [7,11]}),
        frameRate: 8,
        repeat: -1
      };
      this.anims.create(octoAnim);

      const redCrabAnim = {
        key: 'redCrab-walk',
        frames: this.anims.generateFrameNumbers('crabsprites', {frames: [4,8]}),
        frameRate: 8,
        repeat: -1
      };
      this.anims.create(redCrabAnim);

      const blueCrabAnim = {
        key: 'blueCrab-walk',
        frames: this.anims.generateFrameNumbers('crabsprites', {frames: [5,9]}),
        frameRate: 8,
        repeat: -1
      };
      this.anims.create(blueCrabAnim);

      const crabDead = {
        key: 'crab-dead',
        frames: this.anims.generateFrameNumbers('crabsprites', {frames: [12]}),
        frameRate: 1,
        repeat: -1
      };
      this.anims.create(crabDead);

      const palmAnim = {
        key: 'palm-dance',
        frames: this.anims.generateFrameNumbers('crabsprites', {frames: [6,10]}),
        frameRate: 4,
        repeat: -1
      };
      this.anims.create(palmAnim);

      // sprites
      player = this.physics.add
        .sprite(s*(playerX+1/2), s*(playerY+1/2), "crabsprites",7);

      player.setSize(24,24);

      star = this.physics.add
        .sprite(s*(starX+1/2), s*(starY+1/2), "crabsprites",3);
      star.setDamping(true);
      star.setDrag(0.01);
      star.setSize(24,24);

      fish = this.physics.add
      .sprite(s*(fishX+1/2), s*(fishY+1/2), "crabsprites",2);
      fish.setDamping(true);
      fish.setDrag(0.01);
      fish.setSize(24,24);

      redCrab = this.physics.add
        .sprite(rx+s/2, ry+s/2, "crabsprites",4);

      redCrab.anims.play("redCrab-walk", true);
      
      blueCrab = this.physics.add
        .sprite(bx+s/2, by+s/2, "crabsprites",5);

      blueCrab.anims.play("blueCrab-walk", true);

      // groups
      let palmTrees = this.add.group();
      for (let i=0;i<nPalms;i++){
        var palm = palmTrees.create(palmX[i]+s/2, palmY[i]+s/2, 'palm');
        palm.play("palm-dance", true);
      }

      // Colliders
      this.physics.add.collider(player, layer);
      this.physics.add.collider(star, layer);
      this.physics.add.collider(fish, layer);
      this.physics.add.collider(player, star);
      this.physics.add.collider(player, fish);
      this.physics.add.collider(fish, star);

      // Overlaps
      this.physics.add.overlap(redCrab, player, (redCrab, player) =>
      {
        if (redCrabAlive){
          redCrabAlive=false;
          redCrab.anims.play("crab-dead", true);
          setTimeout(() => {
            redCrab.setVisible(false);
          }, "1000");
        }
      });

      this.physics.add.overlap(blueCrab, player, (blueCrab, player) =>
      {
        if (blueCrabAlive){
          blueCrabAlive=false;
          blueCrab.anims.play("crab-dead", true);
          setTimeout(() => {
            blueCrab.setVisible(false);
          }, "1000");
        }
      });

      // camera
      const camera = this.cameras.main;
      camera.startFollow(player);
      camera.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

      cursors = this.input.keyboard.createCursorKeys();

      // Debug graphics
      this.input.keyboard.once("keydown-D", (event) => {
        // Turn on physics debugging to show player's hitbox
        this.physics.world.createDebugGraphic();

        // Create worldLayer collision graphic above the player, but below the help text
        const graphics = this.add.graphics().setAlpha(0.75).setDepth(20);

      });
    }

    update(time, delta) {
      const speed = 50;
      const prevVelocity = player.body.velocity.clone();

      // Stop any previous movement from the last frame
      player.body.setVelocity(0);

      // Horizontal movement
      if (cursors.left.isDown) {
        player.body.setVelocityX(-speed);
      } else if (cursors.right.isDown) {
        player.body.setVelocityX(speed);
      }

      // Vertical movement
      if (cursors.up.isDown) {
        player.body.setVelocityY(-speed);
      } else if (cursors.down.isDown) {
        player.body.setVelocityY(speed);
      }

      // Normalize and scale the velocity so that player can't move faster along a diagonal
      player.body.velocity.normalize().scale(speed);

      // Update the animation last and give left/right animations precedence over up/down animations
      if (cursors.left.isDown) {
        player.anims.play("octopus-walk", true);
      } else if (cursors.right.isDown) {
        player.anims.play("octopus-walk", true);
      } else if (cursors.up.isDown) {
        player.anims.play("octopus-walk", true);
      } else if (cursors.down.isDown) {
        player.anims.play("octopus-walk", true);
      } else {
        player.anims.stop();
      }

      // red crab direction and velocity update
      if (redCrabAlive){
        [rvx,rvy,rd]=crabFun(rx,ry,rvx,rvy,rd,1);
        rx=rx+rvx;
        ry=ry+rvy;
        redCrab.x=rx+s/2;
        redCrab.y=ry+s/2;
      }

      // blue crab direction and velocity update
      if (blueCrabAlive){
        [ bvx,bvy,bd]=crabFun(bx,by,bvx,bvy,bd,-1);
        bx=bx+bvx;
        by=by+bvy;
        blueCrab.x=bx+s/2;
        blueCrab.y=by+s/2;
      }

      // Game over
      if (!gameOver && !redCrabAlive && !blueCrabAlive){
        gameOver=true;
        console.log("Game Over");
        makeWave(this);
        this.cameras.main.fade(6000,255,255,255);
      }
    }
}

function makeWave(game){
  for (let i=0;i<50;i++){
    var group = game.physics.add.group({
      key: 'crabsprites',
      frame: [13,14,15],
      frameQuantity: 10,
      velocityY: 200,
      setXY:
      {
          x: Math.random()*screenWidth,
          y: -Math.random()*500,
          stepY: -32
      }
    });
  }
}

// update red crab directions at corners
function crabFun(x,y,vx,vy,d,a){
  let nx,ny,farIndex=0, farDist=0, shortIndex, shortDist=1000000,octoDist=100, fishDist=50, starDist=50;
  if (x%s==0 && y%s==0){
    // if the octopus is close to crab the crab will flee
    let crabOctoDist=Math.pow(x-player.x,2)+Math.pow(y-player.y,2);
    let crabFishDist=Math.pow(x-fish.x,2)+Math.pow(y-fish.y,2);
    let crabStarDist=Math.pow(x-star.x,2)+Math.pow(y-star.y,2);
    
    // crab avoids octopus
    if (crabOctoDist<octoDist*octoDist){
      // four directions, find valid directions
      for (let i=0;i<4;i++){
        nx=x/s+dx[i];
        ny=y/s+dy[i];
        if (level[ny][nx]==0){
          let dist=Math.pow(x+dx[i]*s-player.x,2)+Math.pow(y+dy[i]*s-player.y,2);
          if (dist>farDist){
            farDist=dist;
            farIndex=i;
          }
        }
      }
      // set the new direction to the maximum distance index
      d=farIndex;
      vx=dx[d];
      vy=dy[d];

    // crab avoids star fish
    } else if (crabStarDist<starDist*starDist){
      // four directions, find valid directions
      for (let i=0;i<4;i++){
        nx=x/s+dx[i];
        ny=y/s+dy[i];
        if (level[ny][nx]==0){
          let dist=Math.pow(x+dx[i]*s-star.x,2)+Math.pow(y+dy[i]*s-star.y,2);
          if (dist>farDist){
            farDist=dist;
            farIndex=i;
          }
        }
      }
      // set the new direction to the maximum distance index
      d=farIndex;
      vx=dx[d];
      vy=dy[d];

    // crab is attracted by fish
    } else if (crabFishDist<fishDist*fishDist){
        // four directions, find valid directions
        for (let i=0;i<4;i++){
          nx=x/s+dx[i];
          ny=y/s+dy[i];
          if (level[ny][nx]==0){
            let dist=Math.pow(x+dx[i]*s-fish.x,2)+Math.pow(y+dy[i]*s-fish.y,2);
            if (dist<shortDist){
              shortDist=dist;
              shortIndex=i;
            }
          }
        }
        // set the new direction to the maximum distance index
        d=shortIndex;
        vx=dx[d];
        vy=dy[d];
    
    // casual crab
    } else {
      // next step
      nx=x/s+dx[d];
      ny=y/s+dy[d];
      if (level[ny][nx]!=0){
        d=d+a;
        d=d%4;
        if (d<0) d=3;
        nx=x/s+dx[d];
        ny=y/s+dy[d];
        if (level[ny][nx]!=0){
          d=d+a;
          d=d%4;
          if (d<0) d=3;
        }
        vx=dx[d];
        vy=dy[d];
      }
    }
  }
  return [vx,vy,d];
}

