(function(){
  const canvas = document.getElementById('gameCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('gameScore');
  const hiEl = document.getElementById('gameHi');
  const hintEl = document.getElementById('gameHint');

  const W = canvas.width, H = canvas.height;
  const GROUND_Y = H - 34;

  const COLORS = {
    ground: '#5fb3ae',
    player: '#f1ecdb',
    obstacle: '#e8a33d',
    text: '#5fb3ae'
  };

  let hiScore = 0;
  try {
    hiScore = parseInt(localStorage.getItem('moq_runner_hi') || '0', 10) || 0;
  } catch(e){ hiScore = 0; }

  let state = 'idle'; // idle | running | over
  let player, obstacles, speed, score, groundOffset, frame;

  function reset(){
    player = { x: 60, y: GROUND_Y - 30, w: 26, h: 30, vy: 0, jumping:false };
    obstacles = [];
    speed = 5.2;
    score = 0;
    groundOffset = 0;
    frame = 0;
  }
  reset();

  function fmt(n){ return String(Math.floor(n)).padStart(6,'0'); }

  function spawnObstacle(){
    const kinds = [
      { w: 14, h: 28, label:'bug' },
      { w: 20, h: 20, label:'bug' },
      { w: 14, h: 40, label:'downtime' }
    ];
    const k = kinds[Math.floor(Math.random()*kinds.length)];
    obstacles.push({ x: W + 10, y: GROUND_Y - k.h, w: k.w, h: k.h });
  }

  let nextSpawnIn = 60;

  function update(){
    frame++;
    groundOffset -= speed;
    if(groundOffset <= -40) groundOffset = 0;

    // gravity
    player.vy += 0.85;
    player.y += player.vy;
    if(player.y >= GROUND_Y - player.h){
      player.y = GROUND_Y - player.h;
      player.vy = 0;
      player.jumping = false;
    }

    nextSpawnIn--;
    if(nextSpawnIn <= 0){
      spawnObstacle();
      nextSpawnIn = 55 + Math.random()*55 - Math.min(speed*2, 40);
    }

    obstacles.forEach(o => o.x -= speed);
    obstacles = obstacles.filter(o => o.x + o.w > -5);

    // collision
    for(const o of obstacles){
      if(player.x < o.x + o.w && player.x + player.w > o.x &&
         player.y < o.y + o.h && player.y + player.h > o.y){
        gameOver();
        return;
      }
    }

    score += speed * 0.045;
    speed += 0.0018;
  }

  function gameOver(){
    state = 'over';
    if(score > hiScore){
      hiScore = score;
      try{ localStorage.setItem('moq_runner_hi', String(Math.floor(hiScore))); }catch(e){}
    }
    hintEl.textContent = 'System crashed. Press Space or tap to restart.';
  }

  function jump(){
    if(state === 'idle'){
      state = 'running';
      hintEl.textContent = 'Press Space / ↑ or tap the game to jump.';
    }
    if(state === 'over'){
      reset();
      state = 'running';
      hintEl.textContent = 'Press Space / ↑ or tap the game to jump.';
      return;
    }
    if(!player.jumping){
      player.vy = -13.5;
      player.jumping = true;
    }
  }

  function drawGround(){
    ctx.strokeStyle = COLORS.ground;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(W, GROUND_Y);
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    for(let x = groundOffset; x < W; x += 40){
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 6);
      ctx.lineTo(x + 18, GROUND_Y + 6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawPlayer(){
    ctx.fillStyle = COLORS.player;
    ctx.fillRect(player.x, player.y, player.w, player.h);
    // small "terminal cursor" detail
    ctx.fillStyle = '#0e1a28';
    ctx.fillRect(player.x + 5, player.y + 6, 6, 6);
  }

  function drawObstacles(){
    ctx.fillStyle = COLORS.obstacle;
    obstacles.forEach(o => {
      ctx.fillRect(o.x, o.y, o.w, o.h);
    });
  }

  function drawIdle(){
    ctx.fillStyle = COLORS.text;
    ctx.font = '14px monospace';
    ctx.fillText('SYSTEM.OFFLINE — press space or tap to run', 40, H/2 - 6);
  }

  function draw(){
    ctx.clearRect(0,0,W,H);
    drawGround();
    drawPlayer();
    drawObstacles();
    if(state === 'idle') drawIdle();
    if(state === 'over'){
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 16px monospace';
      ctx.fillText('GAME OVER', W/2 - 46, H/2 - 6);
    }
  }

  function loop(){
    if(state === 'running') update();
    draw();
    scoreEl.textContent = 'SCORE ' + fmt(score);
    hiEl.textContent = 'HI ' + fmt(hiScore);
    requestAnimationFrame(loop);
  }

  document.addEventListener('keydown', (e) => {
    if(e.code === 'Space' || e.code === 'ArrowUp'){
      e.preventDefault();
      jump();
    }
  });
  canvas.addEventListener('pointerdown', jump);

  draw();
  loop();
})();
