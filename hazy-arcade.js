/* ==========================================================
   hazy-arcade.js — leaderboards + the Wisp Catcher cabinet.

   For future games: post a score with
       HWS.data.scores.submit('game-id', score)
   and show a board with HWS.arcade.showBoard('game-id').
   ========================================================== */

$(function(){
    var arcade = HWS.arcade = { game:'wisp-catcher' };

    /* =================
    Leaderboard
    ================= */
    arcade.showBoard = function(gameId){
        arcade.game = gameId;
        $('#boardTabs button').each(function(){ $(this).toggleClass('isActive', $(this).data('game') === gameId); });
        $('#boardMode').text(HWS.auth.mode === 'demo' ? 'Demo · this browser' : 'Global');
        $('#boardRows').html('<tr><td colspan="3" class="dim">Loading…</td></tr>');
        HWS.data.scores.top(gameId, 10).then(function(rows){
            $('#boardRows').html(rows.length ? rows.map(function(r, i){
                return '<tr><td class="mono">' + (i + 1) + '</td><td>' + HWS.escape(r.name) + '</td><td class="num">' + Number(r.score).toLocaleString() + '</td></tr>';
            }).join('') : '<tr><td colspan="3" class="dim">No scores yet. Be the first!</td></tr>');
        }).catch(function(){
            $('#boardRows').html('<tr><td colspan="3" class="dim">Leaderboard unavailable right now.</td></tr>');
        });
    };
    $('#boardTabs').on('click', 'button', function(){ arcade.showBoard($(this).data('game')); });
    HWS.auth.onChange(function(){ arcade.showBoard(arcade.game); });

    /* =================
    Wisp Catcher
    ================= */
    var canvas = document.getElementById('wispCanvas');
    if (!canvas) { return; }
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var game = { running:false, score:0, time:30, wisps:[], sparks:[], combo:0, lastCatch:0, spawnTimer:0, last:0 };
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var TYPES = {
        blue: { color:'111,167,178', points:10,  life:2.6, r:22, weight:.72 },
        gold: { color:'241,220,164', points:50,  life:1.5, r:16, weight:.12 },
        hex:  { color:'217,113,95',  points:-25, life:2.2, r:20, weight:.16 }
    };

    function pickType(){
        var roll = Math.random(), sum = 0;
        for (var key in TYPES) { sum += TYPES[key].weight; if (roll <= sum) { return key; } }
        return 'blue';
    }
    function spawn(){
        var type = pickType(), t = TYPES[type];
        game.wisps.push({
            type:type, x:60 + Math.random() * (W - 120), y:60 + Math.random() * (H - 120),
            vx:(Math.random() - .5) * 60, vy:(Math.random() - .5) * 60,
            age:0, life:t.life * (1 - Math.min(.4, (30 - game.time) / 60)), r:t.r, phase:Math.random() * 6
        });
    }

    function drawBackground(){
        ctx.fillStyle = '#05070B'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(W / 2, H + 40); ctx.strokeStyle = 'rgba(206,171,103,.08)'; ctx.lineWidth = 1;
        for (var i = 0; i < 24; i++) { ctx.rotate(Math.PI / 24); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -900); ctx.stroke(); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(206,171,103,.35)'; ctx.strokeRect(10.5, 10.5, W - 21, H - 21);
    }

    function draw(){
        drawBackground();
        game.wisps.forEach(function(w){
            var t = TYPES[w.type], fade = Math.min(1, w.age * 4) * Math.min(1, (w.life - w.age) * 3);
            var pulse = 1 + Math.sin(w.phase + w.age * 8) * .12;
            var g = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r * 2.4 * pulse);
            g.addColorStop(0, 'rgba(255,255,255,' + fade + ')');
            g.addColorStop(.25, 'rgba(' + t.color + ',' + fade + ')');
            g.addColorStop(1, 'rgba(' + t.color + ',0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w.x, w.y, w.r * 2.4 * pulse, 0, Math.PI * 2); ctx.fill();
            if (w.type === 'hex') {
                ctx.strokeStyle = 'rgba(255,220,210,' + fade + ')'; ctx.lineWidth = 2; ctx.beginPath();
                for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2 + w.age; ctx[k ? 'lineTo' : 'moveTo'](w.x + Math.cos(a) * w.r * .7, w.y + Math.sin(a) * w.r * .7); }
                ctx.closePath(); ctx.stroke();
            }
        });
        game.sparks.forEach(function(s){
            ctx.globalAlpha = Math.max(0, 1 - s.age / .8);
            ctx.fillStyle = s.color; ctx.font = '600 22px Jost, sans-serif'; ctx.textAlign = 'center';
            if (s.text) { ctx.fillText(s.text, s.x, s.y - s.age * 50); }
            else { ctx.fillRect(s.x + s.vx * s.age, s.y + s.vy * s.age, 3, 3); }
        });
        ctx.globalAlpha = 1;
        if (game.combo > 1 && game.running) {
            ctx.fillStyle = '#F1DCA4'; ctx.font = '20px "DM Mono", monospace'; ctx.textAlign = 'left';
            ctx.fillText('COMBO x' + game.combo, 26, 40);
        }
    }

    function update(dt){
        game.time = Math.max(0, game.time - dt);
        game.spawnTimer -= dt;
        if (game.spawnTimer <= 0) { spawn(); game.spawnTimer = .35 + Math.random() * .45 - (30 - game.time) * .008; }
        game.wisps.forEach(function(w){
            w.age += dt;
            if (!reduceMotion) { w.x += w.vx * dt + Math.sin(w.age * 3 + w.phase) * .6; w.y += w.vy * dt + Math.cos(w.age * 2.5 + w.phase) * .6; }
        });
        game.wisps = game.wisps.filter(function(w){ return w.age < w.life; });
        game.sparks.forEach(function(s){ s.age += dt; });
        game.sparks = game.sparks.filter(function(s){ return s.age < .8; });
        $('#wispScore').text(game.score);
        $('#wispTime').text(Math.ceil(game.time));
        if (game.time <= 0) { endGame(); }
    }

    function loop(now){
        if (!game.running) { return; }
        var dt = Math.min(.05, (now - game.last) / 1000); game.last = now;
        update(dt); draw();
        requestAnimationFrame(loop);
    }

    function hit(evt){
        if (!game.running) { return; }
        var rect = canvas.getBoundingClientRect();
        var x = (evt.clientX - rect.left) * (W / rect.width), y = (evt.clientY - rect.top) * (H / rect.height);
        for (var i = game.wisps.length - 1; i >= 0; i--) {
            var w = game.wisps[i], t = TYPES[w.type];
            if (Math.hypot(w.x - x, w.y - y) < w.r * 1.8) {
                var now = performance.now();
                if (t.points > 0) { game.combo = (now - game.lastCatch < 900) ? game.combo + 1 : 1; game.lastCatch = now; }
                else { game.combo = 0; }
                var gained = t.points > 0 ? t.points * Math.min(game.combo, 5) : t.points;
                game.score = Math.max(0, game.score + gained);
                game.sparks.push({ x:w.x, y:w.y, age:0, text:(gained > 0 ? '+' : '') + gained, color:'rgb(' + t.color + ')' });
                for (var k = 0; k < 10; k++) { game.sparks.push({ x:w.x, y:w.y, age:0, vx:(Math.random() - .5) * 220, vy:(Math.random() - .5) * 220, color:'rgb(' + t.color + ')' }); }
                game.wisps.splice(i, 1);
                return;
            }
        }
        game.combo = 0;
    }

    function startGame(){
        $.extend(game, { running:true, score:0, time:30, wisps:[], sparks:[], combo:0, spawnTimer:0, last:performance.now() });
        $('#wispOverlay').hide();
        requestAnimationFrame(loop);
    }

    function endGame(){
        game.running = false;
        draw();
        var signedIn = !!HWS.auth.user;
        $('#wispOverlay').html(
            '<h3>Final score: <span class="goldText">' + game.score.toLocaleString() + '</span></h3>' +
            (signedIn ? '<p>Post it to the leaderboard as <strong>' + HWS.escape(HWS.auth.user.name) + '</strong>?</p><div class="row" style="justify-content:center"><button class="btn btnGold" type="button" id="wispPost">Post score</button><button class="btn" type="button" id="wispStart">Play again</button></div>'
                      : '<p>Sign in to put your name on the board.</p><div class="row" style="justify-content:center"><button class="btn btnGold" type="button" data-open-login>Sign in</button><button class="btn" type="button" id="wispStart">Play again</button></div>')
        ).show();
    }

    $(document).on('click', '#wispStart', startGame);
    $(document).on('click', '#wispPost', function(){
        var $b = $(this).prop('disabled', true).text('Posting…');
        HWS.data.scores.submit('wisp-catcher', game.score).then(function(){
            HWS.toast('Score posted ✦');
            $b.text('Posted!');
            arcade.showBoard('wisp-catcher');
        }).catch(function(err){ HWS.toast(err.message); $b.prop('disabled', false).text('Post score'); });
    });
    canvas.addEventListener('pointerdown', hit);
    drawBackground();
});
