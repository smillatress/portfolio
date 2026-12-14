/* app.js
 * ============================================================================
 * Created by Jonas Schmidt & Johanna Diemer, in collaboration with the AI tool
 * Claude (Claude Code, Anthropic). All content was produced together with the tool.
 * The triggering prompts are marked with tags like [P07] and listed in the prompt
 * document PROMPTS-Erstellungsverlauf.pdf.
 * (UCDD SS26, HNU — Subgroup Schmidt & Diemer)
 * ============================================================================
 * Source: jQuery 3.7.1 https://code.jquery.com/jquery-3.7.1.min.js
 * Canvas particle system: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API
 * Web Audio API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
 */

$(function () {

  /* ============================================================
     INDEX.HTML — Download handler                          [P01][P02]
     ============================================================ */
  function downloadHandler() {
    var $btn = $('#downloadBtn');
    if ($btn.length === 0) return;

    $btn.on('click', function () {
      if ($btn.hasClass('downloaded')) return;
      $btn.addClass('downloaded').text('✓ Heruntergeladen');
      $('#downloadToast').addClass('visible');

    });

  }

  /* ============================================================
     SHARED — Particle explosion (Canvas API)               [P16]
     ============================================================ */
  function particleExplosion(x, y) {
    var canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    var particles = [];
    var colors = ['#00c8ff', '#0064b0', '#ffffff', '#ffd700', '#ff6b6b'];

    for (var i = 0; i < 80; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 4 + Math.random() * 8;
      particles.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        life: 1.0,
        decay: 0.016 + Math.random() * 0.012,
        size: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var alive = false;
      particles.forEach(function (p) {
        if (p.life <= 0) return;
        alive = true;
        p.x  += p.vx;
        p.y  += p.vy;
        p.vy += 0.35;
        p.vx *= 0.98;
        p.life -= p.decay;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(animateParticles);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    animateParticles();
  }

  /* ============================================================
     MODE-SPECIFIC — Emoji rain (Konfetti canvas, emoji symbols)   [P16]
     ============================================================ */
  function emojiRain(emojis, duration) {
    var canvas = document.getElementById('konfettiCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    var pieces = [];
    for (var i = 0; i < 60; i++) {
      pieces.push({
        x:    Math.random() * canvas.width,
        y:    -40 - Math.random() * 200,
        vx:   (Math.random() - 0.5) * 2.5,
        vy:   2 + Math.random() * 2.5,
        rot:  Math.random() * 360,
        rotV: (Math.random() - 0.5) * 4,
        size: 20 + Math.random() * 20,
        emoji: emojis[Math.floor(Math.random() * emojis.length)]
      });
    }

    var end = Date.now() + (duration || 3500);
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.rot += p.rotV;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.font = p.size + 'px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.emoji, 0, 0);
        ctx.restore();
      });
      if (Date.now() < end) requestAnimationFrame(animate);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    animate();
  }

  /* ============================================================
     MODE-SPECIFIC — Konfetti rectangle rain (classic)      [P16]
     ============================================================ */
  function konfettiRain(duration, colors) {
    var canvas = document.getElementById('konfettiCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    var palette = colors || null;
    var pieces = [];
    for (var i = 0; i < 150; i++) {
      pieces.push({
        x:    Math.random() * canvas.width,
        y:    -10 - Math.random() * 200,
        vx:   (Math.random() - 0.5) * 2,
        vy:   2 + Math.random() * 3,
        rot:  Math.random() * 360,
        rotV: (Math.random() - 0.5) * 6,
        w:    8 + Math.random() * 8,
        h:    4 + Math.random() * 4,
        color: palette
          ? palette[Math.floor(Math.random() * palette.length)]
          : 'hsl(' + Math.floor(Math.random() * 360) + ',80%,60%)'
      });
    }

    var end = Date.now() + (duration || 3000);
    function animateKonfetti() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.rot += p.rotV;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (Date.now() < end) requestAnimationFrame(animateKonfetti);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    animateKonfetti();
  }

  /* ============================================================
     MODE-SPECIFIC — Light dots rain (Blinzeln)             [P16]
     ============================================================ */
  function lightDotsRain(duration) {
    var canvas = document.getElementById('konfettiCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    var dots = [];
    for (var i = 0; i < 120; i++) {
      dots.push({
        x:    Math.random() * canvas.width,
        y:    -10 - Math.random() * 300,
        vy:   0.6 + Math.random() * 1.2,
        size: 2 + Math.random() * 5,
        alpha: 0.4 + Math.random() * 0.6
      });
    }

    var end = Date.now() + (duration || 3500);
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach(function (d) {
        d.y += d.vy;
        ctx.save();
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      if (Date.now() < end) requestAnimationFrame(animate);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    animate();
  }

  /* ============================================================
     MODE-SPECIFIC — Sounds (Audio files via Web Audio API) [P12]
     ============================================================ */
  var soundConfig = {
    kopfball: { id: 'sndKopfball', start: 4,  duration: 7    },
    boxer:    { id: 'sndBoxer',    start: 0,  duration: null  },
    hadouken: { id: 'sndHadouken', start: 0,  duration: null  },
    blinzeln: { id: 'sndBlinzeln', start: 0,  duration: 5    }
  };

  function playSound(mode) {
    var cfg = soundConfig[mode];
    if (!cfg) return;
    var el = document.getElementById(cfg.id);
    if (!el) return;
    el.pause();
    el.currentTime = cfg.start || 0;
    el.volume = 0.85;
    el.play().catch(function (e) { console.warn('Sound play failed:', e); });
    if (cfg.duration) {
      setTimeout(function () { el.pause(); }, cfg.duration * 1000);
    }
  }

  function playJingle() {
    playSound(selectedMode);
  }

  /* ============================================================
     SHARED — Countdown then callback
     ============================================================ */
  function countdownKopfball(displayId, callback) {
    var $el     = $('#' + displayId);
    var steps   = ['5', '4', '3', '2', '1', 'KOPF! ⚽'];
    var current = 0;

    function tick() {
      $el.text(steps[current]).removeClass('pulse');
      // Force reflow to restart CSS animation
      void $el[0].offsetWidth;
      $el.addClass('pulse');
      current++;
      if (current < steps.length) {
        setTimeout(tick, 900);
      } else {
        setTimeout(function () {
          $el.text('');
          callback();
        }, 600);
      }
    }
    tick();
  }

  /* ============================================================
     SHARED — Story slide transition                        [P17]
     ============================================================ */
  var selectedMode = 'kopfball'; // default

  var slideInstructions = {
    slideKacheln:    'Manufacturing Manager – Vorgänge',
    slideFabrik:     'Willkommen in Halle 3',
    slideFanSelect:  'Wie willst du downloaden?',
    slideModeIntro:  'Deine Aufgabe',
    slidePhase1:     'Suche den ⬇ Download Button',
    slidePhase2:     'Aktion ausführen → Download auslösen',
    slidePhase3:     '✓ Download erfolgreich'
  };

  function storyAdvance(currentSlide, nextSlide) {
    $('#' + currentSlide).removeClass('active');
    $('#' + nextSlide).addClass('active');
    var instr = slideInstructions[nextSlide];
    if (instr) $('#arInstruction').text(instr);
    window.scrollTo(0, 0);
  }

  /* ============================================================
     AR-DEMO — Phase 1: Gaze Path Tracker                   [P09][P10]
     ============================================================ */
  function initPhase1() {
    var svgEl  = document.getElementById('gazeSvg');
    var path   = document.getElementById('gazePath');
    var target = document.getElementById('p1DownloadTarget');
    var $next  = $('#nextPhase1');
    if (!svgEl || !path) return;

    var reached = false;

    $(svgEl).show();

    function getTargetCenter() {
      // Target the real passthrough SAP download button
      var btn = document.getElementById('passthroughDlBtn');
      if (!btn) return null;
      var r = btn.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    // Position highlight box over the passthrough button
    function positionTarget() {
      var btn = document.getElementById('passthroughDlBtn');
      if (!btn || !target) return;
      var r = btn.getBoundingClientRect();
      target.style.left   = (r.left - 4) + 'px';
      target.style.top    = (r.top  - 4) + 'px';
      target.style.width  = (r.width  + 8) + 'px';
      target.style.height = (r.height + 8) + 'px';
    }
    positionTarget();
    $(window).on('resize.phase1', positionTarget);

    var $vignette = $('.ar-vignette');
    var lastInstrZone = -1; // track zone to avoid flicker

    function updateGazeFeedback(dist) {
      var maxDist = 400;
      var ratio = Math.min(dist / maxDist, 1); // 0=near, 1=far

      // Color: red(far) → yellow(mid) → green(near)
      var r, g;
      if (ratio > 0.5) {
        r = 230;
        g = Math.round((1 - ratio) * 2 * 220);
      } else {
        r = Math.round(ratio * 2 * 230);
        g = 220;
      }
      var spread = Math.round(20 + ratio * 35);
      var alpha  = 0.28 + ratio * 0.20;
      $vignette.css('box-shadow', 'inset 0 0 ' + spread + 'px ' + (spread * 0.5) + 'px rgba(' + r + ',' + g + ',0,' + alpha + ')');

      // Badge text — only update on zone change to prevent flicker
      var zone = dist < 80 ? 0 : dist < 200 ? 1 : 2;
      if (zone !== lastInstrZone) {
        lastInstrZone = zone;
        if (zone === 0) $('#arInstruction').text('Fast da…');
        else if (zone === 1) $('#arInstruction').text('Näher… suche ⬇ Download');
        else $('#arInstruction').text('Suche den ⬇ Download Button');
      }
    }

    // Eye icon follows cursor (start of gaze line)
    var $eyeIcon = $('<div id="gazeEye">👁</div>').css({
      position: 'fixed', fontSize: '84px', pointerEvents: 'none',
      zIndex: 60, transform: 'translate(-50%,-50%)',
      filter: 'drop-shadow(0 0 6px #00c8ff)', display: 'none'
    }).appendTo('body');

    $(document).on('mousemove.phase1', function (e) {
      if (reached) return;
      var tc = getTargetCenter();
      if (!tc) return;

      var mx = e.clientX, my = e.clientY;
      var dx = tc.x - mx, dy = tc.y - my;
      var dist = Math.sqrt(dx * dx + dy * dy);

      updateGazeFeedback(dist);

      // Eye follows cursor
      $eyeIcon.css({ left: mx + 'px', top: my + 'px', display: 'block' });

      // Quadratic bezier from cursor to target
      var cpx = mx + dx * 0.5;
      var cpy = my - Math.abs(dy) * 0.2;
      path.setAttribute('d', 'M ' + mx + ' ' + my + ' Q ' + cpx + ' ' + cpy + ' ' + tc.x + ' ' + tc.y);

      var near = dist < 80;
      path.style.strokeWidth = near ? '4' : '2';
      path.style.filter = near
        ? 'drop-shadow(0 0 10px #00c8ff) drop-shadow(0 0 20px #00c8ff)'
        : 'drop-shadow(0 0 6px #00c8ff)';
      $(target).toggleClass('near', near);

      if (dist < 40) {
        reached = true;
        $vignette.css('box-shadow', 'inset 0 0 0px 0px transparent');
        $eyeIcon.fadeOut(300, function () { $eyeIcon.remove(); });
        $(document).off('mousemove.phase1');
        autoTransitionToSmash();
      }
    });

    // 12s fallback for non-interactive viewing
    setTimeout(function () {
      if (!reached) {
        reached = true;
        $vignette.css('box-shadow', 'inset 0 0 0px 0px transparent');
        $eyeIcon.remove();
        $(document).off('mousemove.phase1');
        autoTransitionToSmash();
      }
    }, 12000);

    function autoTransitionToSmash() {
      var cfg = modeConfig[selectedMode] || modeConfig['kopfball'];
      $('#arInstruction').text('✓ Gefunden! Jetzt: ' + cfg.icon + ' ' + cfg.label + '!');
      setTimeout(function () {
        $(svgEl).fadeOut(600);
        $(window).off('resize.phase1');
        // Switch slide
        storyAdvance('slidePhase1', 'slidePhase2');
        // Auto-start kopfball countdown after brief pause
        setTimeout(function () {
          initPhase2(true);
        }, 200);
      }, 1800);
    }
  }

  /* ============================================================
     AR-DEMO — Hadouken animation (legacy mode)             [P11]
     ============================================================ */
  function hadoukenAnimation() {
    var $ball = $('.hadouken-ball');
    var btn   = document.getElementById('passthroughDlBtn');
    if ($ball.length === 0 || !btn) return;

    var r  = btn.getBoundingClientRect();
    var tx = r.left + r.width  / 2;
    var ty = r.top  + r.height / 2;

    $ball.css({ left: '50%', top: '50%', transform: 'translate(-50%,-50%) scale(1)', transition: 'none' }).show();

    setTimeout(function () {
      $ball.css({
        transition: 'left 0.6s cubic-bezier(0.25,0.46,0.45,0.94), top 0.6s cubic-bezier(0.25,0.46,0.45,0.94), transform 0.6s',
        left: tx + 'px',
        top:  ty + 'px',
        transform: 'translate(-50%,-50%) scale(0.15)'
      });
      setTimeout(function () {
        $ball.hide();
        particleExplosion(tx, ty);
      }, 650);
    }, 50);
  }

  /* ============================================================
     Force PDF download (Blob) — prevents opening in a tab  [P13]
     ============================================================ */
  function triggerPdfDownload(filename) {
    fetch(filename)
      .then(function (resp) { return resp.blob(); })
      .then(function (blob) {
        // always treat it as PDF type
        var pdfBlob = blob.type ? blob : new Blob([blob], { type: 'application/pdf' });
        var url = URL.createObjectURL(pdfBlob);
        var a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      })
      .catch(function (err) {
        // no tab opening — just log. The dropdown remains the visual proof.
        console.warn('PDF-Download blockiert (file://):', err);
      });
  }

  /* ============================================================
     Animate browser download dropdown (Chrome-style)     [P14]
     ============================================================ */
  function showDownloadDropdown() {
    var $dd = $('#downloadDropdown');
    $dd.css('display', 'block');
    // fade in (slide-in)
    setTimeout(function () {
      $dd.css({ transform: 'translateY(0)', opacity: 1 });
    }, 30);
    // progress bar 0→100%
    var pct = 0;
    var interval = setInterval(function () {
      pct += Math.random() * 18 + 8;
      if (pct >= 100) {
        pct = 100;
        clearInterval(interval);
        $('#ddProgress').css('width', '100%');
        setTimeout(function () {
          $('#ddProgressWrap').fadeOut(200);
          $('#ddStatus').text('Fertig — gerade eben');
          $('#ddCheck').show();
        }, 200);
      } else {
        $('#ddProgress').css('width', pct + '%');
      }
    }, 180);
  }

  /* ============================================================
     AR-DEMO — Phase 2: Smash It                            [P11]
     ============================================================ */
  function initPhase2(autoStart) {
    var smashDone = false;

    function revealAfterSmash() {
      if (smashDone) return;
      smashDone = true;
      // trigger real PDF download — via Blob so it does not open in a tab
      triggerPdfDownload('Work_instruction_Type_label.pdf');
      // animate browser download dropdown
      showDownloadDropdown();
      setTimeout(function () {
        storyAdvance('slidePhase2', 'slidePhase3');
        setTimeout(autoTriggerPhase3, 400);
      }, 1200);
    }

    function getBtn() {
      var btn = document.getElementById('passthroughDlBtn');
      var r = btn ? btn.getBoundingClientRect() : { left: window.innerWidth/2, top: window.innerHeight/2, width: 0, height: 0 };
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    // Shared hit flag — click during animation triggers immediate impact
    var hitNow = false;

    function registerHitClick() {
      $(document).off('click.smashHit'); // clear any stale handler first
      $(document).on('click.smashHit', function (e) {
        if ($(e.target).is('button, a')) return;
        hitNow = true;
        $(document).off('click.smashHit');
      });
    }

    function runAnimation() {
      var b = getBtn();
      hitNow = false;           // reset BEFORE registering handler
      registerHitClick();
      if (selectedMode === 'kopfball') {
        dropSoccerBall(revealAfterSmash);
      } else if (selectedMode === 'boxer') {
        punchingBagAnimation(revealAfterSmash);
      } else if (selectedMode === 'hadouken') {
        hadoukenToUserAnimation(b, revealAfterSmash);
      } else if (selectedMode === 'blinzeln') {
        // Blinzeln: single click anywhere (including buttons) triggers
        $(document).off('click.smashHit');
        $(document).one('click.smashHit', function () {
          hitNow = true;
          var $pt = $('#passthroughDlBtn');
          playSound('blinzeln');
          $pt.fadeOut(80).fadeIn(80).fadeOut(80).fadeIn(200, function () {
            blinzelnImpact(b.x, b.y, revealAfterSmash);
          });
        });
      }
    }

    /* --- Kopfball: ball falls to center, waits for click, then flies to button --- */
    function dropSoccerBall(callback) {
      var b = getBtn();
      var centerX = window.innerWidth / 2;
      var headY   = window.innerHeight * 0.52;
      var $ball   = $('#soccerBall');
      $ball.css({ left: centerX + 'px', top: '-64px', display: 'block' });
      var t0 = null, dur = 1400;

      function fall(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        $ball.css({ top: (-64 + (headY + 64) * p) + 'px', transform: 'translateX(-50%) rotate(' + (p * 360) + 'deg)' });
        if (p < 1) { requestAnimationFrame(fall); return; }
        waitForHit();
      }

      function waitForHit() {
        if (hitNow) {
          var imp = document.getElementById('sndKopfImpact');
          if (imp) { imp.currentTime = 0; imp.play().catch(function(){}); }
          flyToButton();
        }
        else { requestAnimationFrame(waitForHit); }
      }

      function flyToButton() {
        setTimeout(function () { playSound('kopfball'); }, 400);

        $ball.css({ fontSize: '56px' });
        setTimeout(function () {
          $ball.css({ fontSize: '48px' });
          var t1 = null, flyDur = 400;
          function flyTo(ts) {
            if (!t1) t1 = ts;
            var p2 = Math.min((ts - t1) / flyDur, 1), e = p2 * p2;
            $ball.css({
              left: (centerX + (b.x - centerX) * e) + 'px',
              top:  (headY  + (b.y - headY)  * e) + 'px',
              transform: 'translateX(-50%) rotate(' + (p2 * 720) + 'deg) scale(' + (1 - p2 * 0.6) + ')'
            });
            if (p2 < 1) { requestAnimationFrame(flyTo); return; }
            $ball.hide();
            soccerImpact(b.x, b.y, callback);
          }
          requestAnimationFrame(flyTo);
        }, 120);
      }

      requestAnimationFrame(fall);
    }

    /* --- Kopfball impact: mini balls fly out + net flash --- */
    function soccerImpact(cx, cy, callback) {
      // Net flash overlay
      var $net = $('<div>').css({
        position: 'fixed', inset: 0, zIndex: 60,
        background: 'repeating-linear-gradient(0deg,transparent,transparent 28px,rgba(255,255,255,0.18) 28px,rgba(255,255,255,0.18) 30px),repeating-linear-gradient(90deg,transparent,transparent 28px,rgba(255,255,255,0.18) 28px,rgba(255,255,255,0.18) 30px)',
        pointerEvents: 'none', opacity: 0
      }).appendTo('body');
      $net.animate({ opacity: 1 }, 80).animate({ opacity: 0 }, 300, function () { $net.remove(); });

      // Mini soccer balls explode outward
      var canvas = document.getElementById('particleCanvas');
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
      var ctx = canvas.getContext('2d');
      var balls = [];
      for (var i = 0; i < 12; i++) {
        var ang = (i / 12) * Math.PI * 2;
        var spd = 5 + Math.random() * 7;
        balls.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 3, life: 1, decay: 0.022 + Math.random() * 0.01, size: 14 + Math.random() * 8 });
      }
      function animBalls() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var alive = false;
        balls.forEach(function (b2) {
          if (b2.life <= 0) return;
          alive = true;
          b2.x += b2.vx; b2.y += b2.vy; b2.vy += 0.4; b2.vx *= 0.97; b2.life -= b2.decay;
          ctx.save();
          ctx.globalAlpha = Math.max(0, b2.life);
          ctx.font = b2.size + 'px serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('⚽', b2.x, b2.y);
          ctx.restore();
        });
        ctx.globalAlpha = 1;
        if (alive) requestAnimationFrame(animBalls);
        else { ctx.clearRect(0, 0, canvas.width, canvas.height); callback(); }
      }
      animBalls();
    }

    /* --- Boxer: canvas pendulum bag swings toward user, then flies to button --- */
    function punchingBagAnimation(callback) {
      var canvas = document.getElementById('punchingBag');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      var ctx = canvas.getContext('2d');
      canvas.style.display = 'block';

      var pivotX = window.innerWidth / 2;
      var ropeLen = 260, bagW = 70, bagH = 130;
      var angle = 0, angleVel = 0.06;
      var gravity = 0.004, damping = 0.995;
      var b = getBtn();

      function drawBag(cx, cy, ang) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.strokeStyle = 'rgba(200,160,80,0.9)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(pivotX, 0); ctx.lineTo(cx, cy - bagH/2); ctx.stroke();
        ctx.fillStyle = 'rgba(200,160,80,0.9)';
        ctx.beginPath(); ctx.arc(pivotX, 0, 5, 0, Math.PI*2); ctx.fill();
        ctx.translate(cx, cy); ctx.rotate(ang);
        ctx.fillStyle = '#c0392b'; ctx.strokeStyle = '#922b21'; ctx.lineWidth = 2;
        var r = 10;
        ctx.beginPath();
        ctx.moveTo(-bagW/2+r,-bagH/2); ctx.lineTo(bagW/2-r,-bagH/2);
        ctx.arcTo(bagW/2,-bagH/2,bagW/2,-bagH/2+r,r); ctx.lineTo(bagW/2,bagH/2-r);
        ctx.arcTo(bagW/2,bagH/2,bagW/2-r,bagH/2,r); ctx.lineTo(-bagW/2+r,bagH/2);
        ctx.arcTo(-bagW/2,bagH/2,-bagW/2,bagH/2-r,r); ctx.lineTo(-bagW/2,-bagH/2+r);
        ctx.arcTo(-bagW/2,-bagH/2,-bagW/2+r,-bagH/2,r);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle='rgba(0,0,0,0.25)'; ctx.lineWidth=1.5;
        [-14,0,14].forEach(function(y){ctx.beginPath();ctx.moveTo(-bagW/2+4,y);ctx.lineTo(bagW/2-4,y);ctx.stroke();});
        ctx.restore();
      }

      // Phase 1: swing until click
      function swing(ts) {
        angleVel = (angleVel - gravity * Math.sin(angle)) * damping;
        angle   += angleVel;
        var bx = pivotX + Math.sin(angle) * ropeLen;
        var by = Math.cos(angle) * ropeLen;
        drawBag(bx, by, angle);
        if (!hitNow) {
          requestAnimationFrame(swing);
        } else {
          var punch = document.getElementById('sndPunch');
          if (punch) { punch.currentTime = 0; punch.play().catch(function(){}); }
          startFly(bx, by);
        }
      }
      requestAnimationFrame(swing);

      // Phase 2: fly directly to button
      function startFly(fromX, fromY) {
        var flyStart = performance.now(), flyDur = 500;
        function fly(ts) {
          var fp = Math.min((ts - flyStart) / flyDur, 1);
          var fe = fp * fp;
          var fcx = fromX + (b.x - fromX) * fe;
          var fcy = fromY + (b.y - fromY) * fe;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.save();
          ctx.translate(fcx, fcy);
          ctx.rotate(fp * Math.PI * 2);
          ctx.scale(1 - fp*0.5, 1 - fp*0.5);
          ctx.fillStyle='#c0392b'; ctx.strokeStyle='#922b21'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.ellipse(0,0,bagW/2,bagH/2,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
          ctx.restore();
          if (fp < 1) {
            requestAnimationFrame(fly);
          } else {
            ctx.clearRect(0,0,canvas.width,canvas.height);
            canvas.style.display = 'none';
            glassBreak(b.x, b.y, function () { koFlash(callback); });
          }
        }
        requestAnimationFrame(fly);
      }
    }

    /* --- Glass break: button shatters into shards --- */
    function glassBreak(cx, cy, callback) {
      var glassCanvas = document.getElementById('particleCanvas');
      glassCanvas.width  = window.innerWidth;
      glassCanvas.height = window.innerHeight;
      var gctx = glassCanvas.getContext('2d');

      // Generate random Voronoi-ish shards around button center
      var shards = [];
      var numShards = 18;
      for (var i = 0; i < numShards; i++) {
        var angle2 = (i / numShards) * Math.PI * 2 + Math.random() * 0.4;
        var r1 = 8  + Math.random() * 14;
        var r2 = 20 + Math.random() * 28;
        shards.push({
          // Triangle shard: pivot, inner, outer points
          ax: cx, ay: cy,
          bx: cx + Math.cos(angle2) * r1,
          by: cy + Math.sin(angle2) * r1,
          cx2: cx + Math.cos(angle2 + 0.35) * r2,
          cy2: cy + Math.sin(angle2 + 0.35) * r2,
          vx: (Math.cos(angle2) * (3 + Math.random() * 5)),
          vy: (Math.sin(angle2) * (3 + Math.random() * 5)) - 2,
          vy2: 0,
          rot: 0,
          rotV: (Math.random() - 0.5) * 0.18,
          life: 1.0,
          decay: 0.018 + Math.random() * 0.01
        });
      }

      var t0 = null;
      function animShards(ts) {
        if (!t0) t0 = ts;
        gctx.clearRect(0, 0, glassCanvas.width, glassCanvas.height);
        var alive = false;
        shards.forEach(function (s) {
          if (s.life <= 0) return;
          alive = true;
          s.ax  += s.vx; s.ay  += s.vy;
          s.bx  += s.vx; s.by  += s.vy;
          s.cx2 += s.vx; s.cy2 += s.vy;
          s.vy  += 0.28; // gravity
          s.rot += s.rotV;
          s.life -= s.decay;
          gctx.save();
          gctx.globalAlpha = Math.max(0, s.life);
          // Rotate shard around its centroid
          var ox = (s.ax + s.bx + s.cx2) / 3;
          var oy = (s.ay + s.by + s.cy2) / 3;
          gctx.translate(ox, oy);
          gctx.rotate(s.rot);
          gctx.translate(-ox, -oy);
          gctx.beginPath();
          gctx.moveTo(s.ax, s.ay);
          gctx.lineTo(s.bx, s.by);
          gctx.lineTo(s.cx2, s.cy2);
          gctx.closePath();
          gctx.fillStyle = 'rgba(180,220,255,0.7)';
          gctx.strokeStyle = 'rgba(100,180,255,0.9)';
          gctx.lineWidth = 1;
          gctx.fill();
          gctx.stroke();
          gctx.restore();
        });
        if (alive) {
          requestAnimationFrame(animShards);
        } else {
          gctx.clearRect(0, 0, glassCanvas.width, glassCanvas.height);
          callback();
        }
      }
      requestAnimationFrame(animShards);
    }

    /* --- Boxer: emoji burst after glass break (💥⭐ cartoon style) --- */
    function koFlash(callback) {
      playSound('boxer');
      var canvas = document.getElementById('particleCanvas');
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
      var ctx = canvas.getContext('2d');
      var emojis = ['💥', '⭐', '💫', '⭐', '💥', '✨', '⭐', '💥'];
      var particles = [];
      var b = getBtn();
      for (var i = 0; i < emojis.length; i++) {
        var ang = (i / emojis.length) * Math.PI * 2;
        var spd = 6 + Math.random() * 6;
        particles.push({
          x: b.x, y: b.y,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2,
          life: 1, decay: 0.02 + Math.random() * 0.01,
          size: 28 + Math.random() * 16,
          emoji: emojis[i]
        });
      }
      function anim() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var alive = false;
        particles.forEach(function (p) {
          if (p.life <= 0) return;
          alive = true;
          p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.vx *= 0.97; p.life -= p.decay;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.font = p.size + 'px serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(p.emoji, p.x, p.y);
          ctx.restore();
        });
        ctx.globalAlpha = 1;
        if (alive) requestAnimationFrame(anim);
        else { ctx.clearRect(0, 0, canvas.width, canvas.height); callback(); }
      }
      anim();
    }

    /* --- Hadouken: kanji flash + energy rings --- */
    function hadoukenImpact(cx, cy, callback) {
      // Kanji flash
      var $kanji = $('<div>').html('波動拳').css({
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%) scale(0.5)',
        zIndex: 70, fontSize: '72px', fontWeight: 900,
        color: '#fff', textShadow: '0 0 20px #cc44ff, 0 0 50px #cc44ff',
        pointerEvents: 'none', opacity: 0
      }).appendTo('body');
      $kanji.animate({ opacity: 1 }, { duration: 60, step: function (n) {
        $(this).css('transform', 'translate(-50%,-50%) scale(' + (0.5 + n) + ')');
      }});
      setTimeout(function () {
        $kanji.animate({ opacity: 0 }, 300, function () { $kanji.remove(); });
      }, 500);

      // Energy rings from button
      var canvas = document.getElementById('particleCanvas');
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
      var ctx = canvas.getContext('2d');
      var rings = [
        { r: 0, maxR: 80,  life: 1, decay: 0.025, color: 'rgba(180,80,255,' },
        { r: 0, maxR: 130, life: 1, decay: 0.018, color: 'rgba(0,200,255,' },
        { r: 0, maxR: 180, life: 1, decay: 0.013, color: 'rgba(255,255,255,' }
      ];
      function animRings() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var alive = false;
        rings.forEach(function (rng) {
          if (rng.life <= 0) return;
          alive = true;
          rng.r += (rng.maxR - rng.r) * 0.1 + 2;
          rng.life -= rng.decay;
          ctx.save();
          ctx.globalAlpha = Math.max(0, rng.life);
          ctx.strokeStyle = rng.color + rng.life + ')';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, rng.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
        if (alive) requestAnimationFrame(animRings);
        else { ctx.clearRect(0, 0, canvas.width, canvas.height); callback(); }
      }
      animRings();
    }

    /* --- Blinzeln: screen blink + light rays --- */
    function blinzelnImpact(cx, cy, callback) {
      // Screen blink to black
      var $blink = $('<div>').css({
        position: 'fixed', inset: 0, background: '#000',
        zIndex: 70, pointerEvents: 'none', opacity: 0
      }).appendTo('body');
      $blink.animate({ opacity: 0.85 }, 60).animate({ opacity: 0 }, 250, function () { $blink.remove(); });

      // Light rays
      var canvas = document.getElementById('particleCanvas');
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
      var ctx = canvas.getContext('2d');
      var rays = [];
      for (var i = 0; i < 10; i++) {
        var ang = (i / 10) * Math.PI * 2;
        rays.push({ ang: ang, len: 0, maxLen: 120 + Math.random() * 80, life: 1, decay: 0.02 });
      }
      function animRays() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var alive = false;
        rays.forEach(function (ray) {
          if (ray.life <= 0) return;
          alive = true;
          ray.len = Math.min(ray.len + 14, ray.maxLen);
          ray.life -= ray.decay;
          ctx.save();
          ctx.globalAlpha = Math.max(0, ray.life * 0.7);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2 + ray.life * 3;
          ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ray.ang) * ray.len, cy + Math.sin(ray.ang) * ray.len);
          ctx.stroke();
          ctx.restore();
        });
        if (alive) requestAnimationFrame(animRays);
        else { ctx.clearRect(0, 0, canvas.width, canvas.height); callback(); }
      }
      setTimeout(animRays, 80);
    }

    /* --- Hadouken: fireball flies FROM button TOWARD user (center), user redirects it back --- */
    function hadoukenToUserAnimation(b, callback) {
      var $fire = $('#hadoukenBall');
      var centerX = window.innerWidth / 2;
      var centerY = window.innerHeight * 0.55;

      // Phase 1: auto-fly from button to screen center
      $fire.css({ left: b.x + 'px', top: b.y + 'px', display: 'block', transform: 'translateX(-50%) scale(0.4)' });
      var t0 = null, dur1 = 700;
      function flyToCenter(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur1, 1), e = p * p;
        var scale = 0.4 + p * 1.2;
        $fire.css({
          left: (b.x + (centerX - b.x) * e) + 'px',
          top:  (b.y + (centerY - b.y) * e) + 'px',
          transform: 'translateX(-50%) scale(' + scale + ')'
        });
        if (p < 1) { requestAnimationFrame(flyToCenter); return; }
        // Arrived at center — wait for click (Hadouken!)
        hitNow = false;
        registerHitClick();
        waitForHadouken();
      }
      requestAnimationFrame(flyToCenter);

      // Phase 2: wait at center for click, then deflect back
      function waitForHadouken() {
        if (hitNow) {
          deflectBack();
        } else {
          setTimeout(waitForHadouken, 80);
        }
      }

      function deflectBack() {
        playSound('hadouken');
        $fire.css({ fontSize: '72px' });
        setTimeout(function () {
          $fire.css({ fontSize: '48px' });
          var t1 = null, dur2 = 400;
          function flyBack(ts) {
            if (!t1) t1 = ts;
            var p2 = Math.min((ts - t1) / dur2, 1), e2 = p2 * p2;
            $fire.css({
              left: (centerX + (b.x - centerX) * e2) + 'px',
              top:  (centerY + (b.y - centerY) * e2) + 'px',
              transform: 'translateX(-50%) scale(' + (1.6 - p2 * 1.2) + ')'
            });
            if (p2 < 1) { requestAnimationFrame(flyBack); return; }
            $fire.hide();
            hadoukenImpact(b.x, b.y, callback);
          }
          requestAnimationFrame(flyBack);
        }, 200);
      }
    }

    if (autoStart) {
      setTimeout(runAnimation, 600);
    }
  }

  /* ============================================================
     AR-DEMO — Phase 3: Hear It (auto-triggered)            [P15][P16]
     ============================================================ */
  var modeSuccessText = {
    kopfball: '⚽ Traumtor! Download war erfolgreich!',
    boxer:    '🥊 Starker Treffer — Download war erfolgreich!',
    hadouken: '🔥 波動拳 trifft! Download war erfolgreich!',
    blinzeln: '😌 Ein Blinzeln genügte — Download war erfolgreich!'
  };

  function autoTriggerPhase3() {
    $('#startPhase3').hide();

    // set mode-specific success message — larger
    var msg = modeSuccessText[selectedMode] || '✅ Download erfolgreich!';
    $('#p3Success').html('✅<br><span style="font-size:30px;font-weight:bold;color:#6bffb8;text-shadow:0 2px 12px rgba(0,0,0,0.6);">' + msg + '</span>');
    $('#successOverlay').css('display', 'block');

    if (selectedMode === 'kopfball') {
      emojiRain(['⚽', '🏆', '🎽', '⚽', '⚽'], 4000);
    } else if (selectedMode === 'boxer') {
      konfettiRain(4000, ['#c0392b', '#e74c3c', '#f39c12', '#2c3e50', '#ffffff', '#f1c40f']);
    } else if (selectedMode === 'hadouken') {
      emojiRain(['⭐', '🔥', '✨', '💫', '⭐'], 4000);
    } else if (selectedMode === 'blinzeln') {
      lightDotsRain(4000);
    } else {
      konfettiRain(4000);
    }
    setTimeout(function () {
      $('#p3Success').fadeIn(600);
    }, 300);
    // show "Back to start" button after the animation
    setTimeout(function () {
      $('#btnBackToStart').fadeIn(500);
    }, 2200);
  }

  function initPhase3() {
    // Manual fallback if button still visible
    $('#startPhase3').on('click', function () {
      autoTriggerPhase3();
    });
    // "Back to start" — reload the demo
    $('#btnBackToStart').on('click', function () {
      window.location.reload();
    });
  }

  /* ============================================================
     AR-DEMO — Story navigation wiring                      [P05][P17][P18]
     ============================================================ */
  var modeConfig = {
    kopfball: { icon: '⚽', label: 'KOPFBALL AUSFÜHREN', instruction: 'Kopfball → Download auslösen' },
    boxer:    { icon: '🥊', label: 'BOXER-PUNCH AUSFÜHREN', instruction: 'Punch → Download auslösen' },
    hadouken: { icon: '🔥', label: 'HADOUKEN AUSFÜHREN', instruction: 'Hadouken → Download auslösen' },
    blinzeln: { icon: '😌', label: 'BLINZELN', instruction: 'Blinzeln → Download auslösen' }
  };

  /* ============================================================
     FEATURE: Factory noise simulation (Web Audio API)        [P06]
     ============================================================ */
  function playFabrikNoise(duration, callback) {
    var ctx = new (window.AudioContext || window.webkitAudioContext)();
    var bufferSize = ctx.sampleRate * duration;
    var buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);

    var source = ctx.createBufferSource();
    source.buffer = buffer;

    // Fabrik-Profil: Bandpass ~200-2000Hz, boosted low-mid
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 0.4;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.1);
    gain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + duration - 0.3);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    source.stop(ctx.currentTime + duration);
    setTimeout(callback, duration * 1000);
  }

  /* ============================================================
     FEATURE: Glove jitter (Thomas hands simulation)    [P07]
     ============================================================ */
  function initHandschuhJitter() {
    // Fake cursor: white arrow (SVG), jitters for the glove effect — no orange dot
    var arrowSvg = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><path d='M4 2 L4 20 L9 15 L12 22 L15 21 L12 14 L19 14 Z' fill='white' stroke='black' stroke-width='1.2'/></svg>\")";
    var $cursor = $('<div id="jitterCursor">').css({
      position: 'fixed', width: 24, height: 24,
      background: arrowSvg, backgroundSize: 'contain', backgroundRepeat: 'no-repeat',
      pointerEvents: 'none', zIndex: 9999, marginLeft: '-2px', marginTop: '-2px'
    }).appendTo('body');
    $('body').css('cursor', 'none');

    $(document).on('mousemove.jitter', function (e) {
      var jx = (Math.random() - 0.5) * 22;
      var jy = (Math.random() - 0.5) * 22;
      $cursor.css({ left: (e.clientX + jx) + 'px', top: (e.clientY + jy) + 'px' });
    });

    return function stopJitter() {
      $(document).off('mousemove.jitter');
      $cursor.remove();
      $('body').css('cursor', '');
    };
  }

  function initStoryNav() {
    var stopJitter = null;

    function goToFanSelect() {
      $('#fabrikNoise').fadeOut(400);
      storyAdvance('slideFabrik', 'slideFanSelect');
      $('#arInstruction').text('Wie willst du downloaden?');
    }

    $('#btnStartDemo').on('click', function () {
      $('#slideKacheln').fadeOut(400, function () {
        storyAdvance('slideIntro', 'slideFabrik');
      });
      $('#arBadge').css('display', 'flex');
      $('#arInstruction').css('display', 'block').text('Willkommen in Halle 3');

      setTimeout(function () {
        $('#fabrikNoise').animate({ opacity: 0.9 }, 600);
        playFabrikNoise(2, function () {
          // auto-advance after 1s of silence
          setTimeout(goToFanSelect, 1000);
        });
      }, 300);
    });

    var modeIntroTexts = {
      kopfball: 'Finde den <strong>⬇ Download Button</strong>. Ball fällt? Mach einen Kopfball!',
      boxer:    'Finde den <strong>⬇ Download Button</strong>. Boxsack schwingt? Schlag zu!',
      hadouken: 'Finde den <strong>⬇ Download Button</strong>. Lenke den Feuerball zurück zum Button!',
      blinzeln: 'Finde den <strong>⬇ Download Button</strong>. Blinzle einmal — Download läuft!'
    };

    $(document).on('click', '.fan-card', function () {
      selectedMode = $(this).data('mode');

      // Skip mode — go directly to index.html
      if (selectedMode === 'skip') {
        window.location.href = 'index.html';
        return;
      }

      $('.fan-card').removeClass('selected');
      $(this).addClass('selected');

      // stop glove jitter when the user picks a mode
      if (stopJitter) { stopJitter(); stopJitter = null; }

      // Show mode intro screen
      $('#modeIntroText').html(modeIntroTexts[selectedMode]);
      storyAdvance('slideFanSelect', 'slideModeIntro');
      $('#arInstruction').text('Deine Aufgabe');

      // Auto-advance to Phase 1 after 3.5s
      setTimeout(function () {
        storyAdvance('slideModeIntro', 'slidePhase1');
        setTimeout(initPhase1, 200);
      }, 6000);
    });

    // nextPhase1/nextPhase2 no longer shown — auto-transition handles phase1→2→3
  }

  /* ============================================================
     INIT — detect page and wire up
     ============================================================ */
  if ($('#downloadBtn').length) {
    downloadHandler();
  }

  if ($('#slideIntro').length) {
    initStoryNav();
  }

});
