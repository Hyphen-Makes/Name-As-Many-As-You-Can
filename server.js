const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

const ASSETS = {
  "public/index.html": "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n  <meta name=\"theme-color\" content=\"#111018\">\n  <title>Character Rush</title>\n  <link rel=\"stylesheet\" href=\"/style.css\">\n</head>\n<body>\n  <div class=\"noise\"></div>\n  <header class=\"topbar\">\n    <div class=\"brand\"><span class=\"brand-mark\">CR</span><span>CHARACTER <b>RUSH</b></span></div>\n    <div class=\"top-right\"><span class=\"online-dot\"></span> ONLINE PARTY GAME</div>\n  </header>\n\n  <main>\n    <section id=\"home\" class=\"screen active\">\n      <div class=\"hero\">\n        <div class=\"eyebrow\"><span class=\"spark\">\u2726</span> THINK FAST. TYPE FASTER.</div>\n        <h1>HOW MANY<br><em>CAN YOU NAME?</em></h1>\n        <p class=\"sub\">Race your friends to name as many characters as you can before time runs out.</p>\n      </div>\n      <div class=\"home-grid\">\n        <article class=\"panel create-panel\">\n          <div class=\"panel-kicker\">01 / HOST A GAME</div>\n          <h2>Create a room</h2>\n          <label>Your player name<input id=\"hostName\" maxlength=\"24\" placeholder=\"e.g. Hyphen\"></label>\n          <div class=\"field-title\">Categories <small>Choose at least 3</small></div>\n          <div class=\"category-grid\">\n            <label class=\"category-choice\"><input type=\"checkbox\" value=\"Anime\" checked><span class=\"cat-icon\">\u30a2</span><b>Anime</b></label>\n            <label class=\"category-choice\"><input type=\"checkbox\" value=\"Movies\" checked><span class=\"cat-icon\">\u25a3</span><b>Movies</b></label>\n            <label class=\"category-choice\"><input type=\"checkbox\" value=\"TV Shows\" checked><span class=\"cat-icon\">\u25a4</span><b>TV Shows</b></label>\n            <label class=\"category-choice\"><input type=\"checkbox\" value=\"Cartoons\" checked><span class=\"cat-icon\">\u263b</span><b>Cartoons</b></label>\n          </div>\n          <div class=\"field-title\">Round timer</div>\n          <div class=\"timer-options\">\n            <label><input type=\"radio\" name=\"timer\" value=\"30\" checked><span>30 <small>SECONDS</small></span></label>\n            <label><input type=\"radio\" name=\"timer\" value=\"60\"><span>60 <small>SECONDS</small></span></label>\n          </div>\n          <label class=\"toggle-row\"><span><b>Underrated content</b><small>Include more lesser-known titles and characters</small></span><input id=\"underrated\" type=\"checkbox\" class=\"switch\"></label>\n          <button id=\"createBtn\" class=\"btn btn-primary\">CREATE ROOM <span>\u2197</span></button>\n        </article>\n        <article class=\"panel join-panel\">\n          <div class=\"panel-kicker\">02 / JOIN THE CHAOS</div>\n          <h2>Join a room</h2>\n          <label>Your player name<input id=\"joinName\" maxlength=\"24\" placeholder=\"Your name\"></label>\n          <label>Room code<input id=\"roomCode\" maxlength=\"6\" class=\"code-input\" placeholder=\"ABC123\"></label>\n          <button id=\"joinBtn\" class=\"btn btn-secondary\">JOIN ROOM <span>\u2192</span></button>\n          <div class=\"mini-note\"><span>\u2726</span> Up to 12 players per room</div>\n        </article>\n      </div>\n      <div class=\"how\"><span>HOW TO PLAY</span><b>01</b> Join a room <i>\u2192</i> <b>02</b> Name characters <i>\u2192</i> <b>03</b> Top the leaderboard</div>\n    </section>\n\n    <section id=\"lobby\" class=\"screen\">\n      <div class=\"section-head\"><div><div class=\"panel-kicker\">ROOM LOBBY</div><h1>GET READY.</h1></div><div class=\"room-code-box\">ROOM CODE <strong id=\"lobbyCode\">------</strong><button id=\"copyCode\" class=\"icon-btn\" title=\"Copy room code\">\u25a3</button></div></div>\n      <div class=\"lobby-layout\">\n        <article class=\"panel players-panel\"><div class=\"panel-heading\"><h2>Players <span id=\"playerCount\">0</span></h2><span class=\"live-label\">\u25cf LIVE</span></div><div id=\"playerList\" class=\"player-list\"></div></article>\n        <article class=\"panel rules-panel\"><div class=\"panel-kicker\">GAME SETTINGS</div><h2>Three rounds. One winner.</h2><div id=\"settingsSummary\" class=\"settings-summary\"></div><p class=\"muted\">The host starts when everyone is ready. Each player gets their own points, even if someone else enters the same character.</p><button id=\"startBtn\" class=\"btn btn-primary\">START GAME <span>\u2197</span></button><p id=\"hostHint\" class=\"tiny muted\">Waiting for the host to start\u2026</p></article>\n      </div>\n    </section>\n\n    <section id=\"game\" class=\"screen\">\n      <div class=\"game-top\"><div class=\"round-chip\">ROUND <b id=\"roundNo\">1</b><span>/ 3</span></div><div class=\"round-progress\"><i id=\"progressBar\"></i></div><button id=\"soundBtn\" class=\"sound-btn\">\u266b SOUND ON</button></div>\n      <div class=\"game-stage\">\n        <div class=\"round-label\">YOUR CATEGORY</div>\n        <h1 id=\"categoryTitle\">ANIME</h1>\n        <div class=\"timer-wrap\"><div class=\"timer-ring\"><strong id=\"timer\">30</strong><small>SECONDS</small></div></div>\n        <p class=\"instruction\">TYPE EVERY CHARACTER YOU CAN THINK OF</p>\n        <div class=\"answer-entry\"><input id=\"answerInput\" autocomplete=\"off\" placeholder=\"Type a character name\u2026\" maxlength=\"50\"><button id=\"submitAnswer\" class=\"btn btn-primary\">ADD <span>\uff0b</span></button></div>\n        <div id=\"answerFeedback\" class=\"feedback\" aria-live=\"polite\">Every valid new name earns you +1 point.</div>\n        <div class=\"game-actions\"><button id=\"skipBtn\" class=\"skip-btn\">\u21bb VOTE TO SKIP CATEGORY</button><span id=\"voteStatus\">No skip vote active</span></div>\n      </div>\n      <div class=\"scoreboard\"><div class=\"scoreboard-head\"><h2>LIVE SCORES</h2><span>UPDATING LIVE</span></div><div id=\"scoreList\" class=\"score-list\"></div></div>\n    </section>\n\n    <section id=\"between\" class=\"screen\">\n      <div class=\"intermission panel\"><div class=\"panel-kicker\">ROUND COMPLETE</div><div class=\"big-check\">\u2726</div><h1>TIME'S UP.</h1><p>Catch your breath. Next round is coming.</p><div id=\"roundScores\" class=\"round-scores\"></div></div>\n    </section>\n\n    <section id=\"result\" class=\"screen\">\n      <div class=\"result-card panel\"><div class=\"panel-kicker\">CHARACTER RUSH / FINAL RESULTS</div><div class=\"trophy\">\u265b</div><h1 id=\"resultTitle\">VICTORY.</h1><p id=\"winnerText\">The room champion.</p><div id=\"finalScores\" class=\"final-scores\"></div><button id=\"backHome\" class=\"btn btn-primary\">BACK TO HOME <span>\u2197</span></button></div>\n    </section>\n  </main>\n  <div id=\"toast\" class=\"toast\"></div>\n  <div id=\"voteModal\" class=\"modal hidden\"><div class=\"modal-card\"><div class=\"panel-kicker\">ROOM VOTE</div><h2>SKIP THIS CATEGORY?</h2><p>Vote to reroll the category for everyone.</p><div class=\"vote-buttons\"><button id=\"voteYes\" class=\"btn btn-primary\">YES, REROLL</button><button id=\"voteNo\" class=\"btn btn-secondary\">NO, KEEP IT</button></div><small id=\"voteCount\">Waiting for votes\u2026</small></div></div>\n  <script src=\"/socket.io/socket.io.js\"></script>\n  <script src=\"/app.js\"></script>\n</body>\n</html>\n",
  "public/style.css": "@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800;900&family=DM+Mono:wght@400;500&family=Inter:wght@400;500;600;700;800&display=swap');\n:root{--bg:#111018;--panel:#1b1924;--panel2:#211e2b;--line:#353140;--text:#f5f1ea;--muted:#9a94a5;--hot:#ff5b47;--yellow:#ffd166;--green:#70e0a1}\n*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 50% -20%,#34223a 0%,transparent 50%),var(--bg);color:var(--text);font-family:Inter,Arial,sans-serif;min-height:100vh}.noise{position:fixed;inset:0;pointer-events:none;opacity:.035;background-image:url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")}\n.topbar{height:72px;border-bottom:1px solid #ffffff12;display:flex;align-items:center;justify-content:space-between;padding:0 max(5vw,22px);position:relative;z-index:2}.brand{display:flex;align-items:center;gap:11px;font-size:13px;letter-spacing:2px;font-weight:800}.brand b{color:var(--hot)}.brand-mark{display:grid;place-items:center;width:34px;height:34px;background:var(--hot);color:#160f16;font-family:\"Barlow Condensed\";font-size:17px;font-weight:900;transform:rotate(-5deg)}.top-right,.panel-kicker,.round-label,.instruction,.scoreboard-head span,.scoreboard-head h2,.round-chip,.field-title,.how,.live-label{font-family:\"DM Mono\",monospace;letter-spacing:1px;font-size:10px}.top-right{color:var(--muted)}.online-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--green);margin-right:7px;box-shadow:0 0 10px var(--green)}\nmain{width:min(1080px,92vw);margin:0 auto;padding:55px 0 45px}.screen{display:none;animation:rise .35s ease}.screen.active{display:block}@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.hero{text-align:center;margin-bottom:34px}.eyebrow{font:11px \"DM Mono\";letter-spacing:2px;color:var(--yellow)}.spark{font-size:15px;margin-right:7px}h1,h2,p{margin-top:0}.hero h1,.section-head h1,.game-stage h1,.intermission h1,.result-card h1{font:900 clamp(52px,8vw,88px)/.86 \"Barlow Condensed\";letter-spacing:-1px;margin:19px 0 17px}.hero h1 em{font-style:normal;color:var(--hot)}.sub{color:var(--muted);font-size:14px}.home-grid{display:grid;grid-template-columns:1.25fr .75fr;gap:17px}.panel{background:linear-gradient(145deg,#211e2b,#191722);border:1px solid var(--line);border-radius:13px;padding:25px;box-shadow:0 18px 50px #0003}.panel-kicker{color:var(--hot);margin-bottom:12px}.panel h2{font:700 26px \"Barlow Condensed\";margin-bottom:22px}.panel label{display:block;font-size:11px;color:#c6c0ce;font-weight:600;margin-bottom:17px}.panel input:not([type=checkbox]):not([type=radio]){display:block;width:100%;margin-top:8px;border:1px solid var(--line);border-radius:7px;background:#13111b;color:var(--text);padding:13px 14px;font:13px Inter;outline:none}.panel input:focus,.answer-entry input:focus{border-color:var(--hot);box-shadow:0 0 0 3px #ff5b471a}.field-title{color:#ddd6e3;margin:18px 0 10px}.field-title small{color:var(--muted);letter-spacing:0;margin-left:8px}.category-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.category-choice{position:relative;border:1px solid var(--line);background:#171520;border-radius:8px;padding:12px 5px;text-align:center;cursor:pointer!important;margin:0!important;display:flex!important;flex-direction:column;align-items:center;gap:5px;color:#cfc9d6!important}.category-choice input{position:absolute;opacity:0}.category-choice:has(input:checked){border-color:var(--hot);background:#ff5b4714;color:white!important}.cat-icon{font-size:21px;color:var(--yellow)}.category-choice b{font-size:10px}.timer-options{display:flex;gap:9px}.timer-options label{margin:0;flex:1}.timer-options input{position:absolute;opacity:0}.timer-options span{display:block;text-align:center;padding:11px;border:1px solid var(--line);border-radius:7px;background:#171520;font:700 20px \"Barlow Condensed\";cursor:pointer}.timer-options input:checked+span{border-color:var(--yellow);color:var(--yellow);background:#ffd16612}.timer-options small{font:9px \"DM Mono\";color:var(--muted);display:block}.toggle-row{display:flex!important;justify-content:space-between;align-items:center;margin:20px 0!important}.toggle-row b,.toggle-row small{display:block}.toggle-row small{color:var(--muted);font-size:10px;margin-top:4px}.switch{appearance:none;width:36px;height:20px;background:#4a4554;border-radius:20px;position:relative;cursor:pointer}.switch:after{content:\"\";position:absolute;width:14px;height:14px;top:3px;left:3px;background:white;border-radius:50%;transition:.2s}.switch:checked{background:var(--hot)}.switch:checked:after{left:19px}.btn{border:0;border-radius:7px;padding:14px 17px;font:800 12px Inter;letter-spacing:.8px;cursor:pointer;transition:transform .15s,filter .15s}.btn:hover{transform:translateY(-2px);filter:brightness(1.1)}.btn span{font-size:17px;margin-left:8px}.btn-primary{background:var(--hot);color:#1b1117;box-shadow:0 5px 18px #ff5b4730}.btn-secondary{background:#302b3b;border:1px solid #494254;color:var(--text)}.create-panel>.btn,.join-panel>.btn{width:100%;margin-top:5px}.join-panel{display:flex;flex-direction:column}.join-panel h2{margin-bottom:22px}.code-input{text-transform:uppercase;letter-spacing:5px!important;font:700 19px \"DM Mono\"!important}.mini-note{margin-top:auto;padding-top:27px;color:var(--muted);font:10px \"DM Mono\"}.mini-note span{color:var(--yellow);margin-right:6px}.how{text-align:center;color:var(--muted);margin-top:28px}.how b{color:var(--yellow);margin:0 10px 0 20px}.how i{color:var(--hot);font-style:normal}\n.section-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:25px}.section-head h1{font-size:62px;margin:10px 0}.room-code-box{font:10px \"DM Mono\";color:var(--muted);letter-spacing:1px}.room-code-box strong{display:block;color:var(--yellow);font:700 27px \"DM Mono\";letter-spacing:5px;margin-top:7px}.icon-btn{background:#2b2735;border:1px solid var(--line);color:white;border-radius:5px;padding:5px 8px;cursor:pointer}.lobby-layout{display:grid;grid-template-columns:1fr 1fr;gap:17px}.panel-heading{display:flex;justify-content:space-between;align-items:center}.panel-heading h2{margin:0}.panel-heading h2 span{color:var(--yellow);font:13px \"DM Mono\";margin-left:7px}.live-label{color:var(--green)}.player-list{display:grid;gap:9px;margin-top:19px}.player-row,.score-row{display:flex;align-items:center;gap:10px;padding:11px;background:#171520;border:1px solid #302c39;border-radius:7px}.avatar{width:30px;height:30px;border-radius:7px;background:#393044;color:var(--yellow);display:grid;place-items:center;font:700 14px \"Barlow Condensed\"}.player-row .name,.score-row .name{font-size:12px;font-weight:700}.host-tag{font:9px \"DM Mono\";color:var(--yellow);margin-left:auto}.settings-summary{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:18px}.pill{border:1px solid #494254;background:#171520;border-radius:20px;padding:7px 10px;font:10px \"DM Mono\";color:#ddd}.muted{color:var(--muted);font-size:12px;line-height:1.7}.tiny{font-size:10px;text-align:center;margin:10px 0 0}.rules-panel .btn{width:100%;margin-top:10px}\n.game-top{display:flex;align-items:center;gap:17px}.round-chip{background:#292433;border:1px solid var(--line);padding:9px 12px;border-radius:5px;color:var(--muted)}.round-chip b{color:var(--yellow);font-size:14px}.round-chip span{color:#625c6c}.round-progress{height:5px;background:#302b39;border-radius:9px;flex:1;overflow:hidden}.round-progress i{display:block;height:100%;width:33%;background:var(--hot);transition:width .4s}.sound-btn{border:1px solid var(--line);background:#211e2b;color:#ddd;border-radius:5px;padding:8px 10px;font:10px \"DM Mono\";cursor:pointer}.game-stage{text-align:center;padding:43px 0 30px}.round-label{color:var(--yellow)}.game-stage h1{font-size:clamp(60px,10vw,105px);color:var(--hot);margin:10px 0 16px;text-shadow:0 7px 35px #ff5b4720}.timer-wrap{display:flex;justify-content:center;margin:10px 0 18px}.timer-ring{width:104px;height:104px;border:3px solid #4c3540;border-radius:50%;display:flex;flex-direction:column;justify-content:center;align-items:center;box-shadow:0 0 0 8px #ff5b470b,0 0 30px #ff5b4710}.timer-ring.urgent{border-color:var(--hot);animation:pulse .65s infinite alternate}.timer-ring strong{font:800 39px \"Barlow Condensed\"}.timer-ring small{font:8px \"DM Mono\";color:var(--muted);letter-spacing:1px}@keyframes pulse{to{box-shadow:0 0 0 12px #ff5b4717,0 0 30px #ff5b4740}}.instruction{color:var(--muted);margin:20px 0 12px}.answer-entry{display:flex;max-width:540px;margin:auto;gap:8px}.answer-entry input{flex:1;min-width:0;background:#1b1924;border:1px solid var(--line);border-radius:7px;padding:15px;color:white;font:13px Inter;outline:none}.feedback{height:24px;margin-top:10px;font:11px \"DM Mono\";color:var(--green)}.feedback.bad{color:var(--hot)}.game-actions{display:flex;justify-content:center;align-items:center;gap:12px;margin-top:13px}.skip-btn{background:transparent;border:1px solid #51434d;color:#d8b9c0;padding:9px 12px;border-radius:5px;font:10px \"DM Mono\";cursor:pointer}.game-actions span{font:10px \"DM Mono\";color:var(--muted)}.scoreboard{max-width:720px;margin:15px auto 0;border-top:1px solid var(--line);padding-top:18px}.scoreboard-head{display:flex;justify-content:space-between;align-items:center}.scoreboard-head h2{font-size:11px}.scoreboard-head span{color:var(--muted);font-size:9px}.score-list{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}.score-row .points{margin-left:auto;color:var(--yellow);font:700 17px \"Barlow Condensed\"}.score-row .points.bump{animation:bump .35s}@keyframes bump{50%{transform:scale(1.6);color:white}}\n.intermission,.result-card{max-width:600px;margin:25px auto;text-align:center;padding:42px}.big-check,.trophy{font-size:48px;color:var(--yellow);margin:15px 0}.intermission h1,.result-card h1{font-size:72px}.round-scores,.final-scores{display:grid;gap:8px;margin:24px 0}.result-card .btn{width:100%;margin-top:10px}.final-scores .score-row:first-child{border-color:#a8873d;background:#ffd16612}.modal{position:fixed;inset:0;background:#09070dcc;display:grid;place-items:center;z-index:10;padding:20px}.modal.hidden{display:none}.modal-card{background:#211e2b;border:1px solid #514254;border-radius:12px;padding:27px;width:min(400px,100%);text-align:center;box-shadow:0 20px 80px #0008}.modal-card h2{font:800 31px \"Barlow Condensed\"}.modal-card p,.modal-card small{color:var(--muted);font-size:12px}.vote-buttons{display:flex;gap:8px;margin:20px 0}.vote-buttons .btn{flex:1;font-size:10px;padding:13px 8px}.toast{position:fixed;bottom:22px;left:50%;transform:translate(-50%,20px);opacity:0;background:#f5f1ea;color:#1a1520;padding:11px 16px;border-radius:6px;font-size:12px;font-weight:700;z-index:20;transition:.25s;pointer-events:none}.toast.show{opacity:1;transform:translate(-50%,0)}\n@media(max-width:700px){main{padding-top:35px}.home-grid,.lobby-layout{grid-template-columns:1fr}.hero h1{font-size:58px}.panel{padding:20px}.category-grid{grid-template-columns:repeat(2,1fr)}.how{line-height:2.5}.section-head{align-items:flex-start;gap:10px}.section-head h1{font-size:48px}.room-code-box{text-align:right}.score-list{grid-template-columns:1fr}.game-stage{padding-top:32px}.answer-entry{flex-direction:column}.game-actions{flex-direction:column}.intermission,.result-card{padding:28px 20px}.top-right{font-size:8px}}\n",
  "public/app.js": "const socket = io();\nlet room = null, myId = null, isHost = false, soundOn = true, audioCtx = null;\nlet localTimer = null;\n\nconst $ = id => document.getElementById(id);\nconst screens = [\"home\",\"lobby\",\"game\",\"between\",\"result\"];\nfunction showScreen(id){ screens.forEach(s => $(s).classList.toggle(\"active\",s===id)); }\nfunction toast(msg){ const el=$(\"toast\"); el.textContent=msg; el.classList.add(\"show\"); setTimeout(()=>el.classList.remove(\"show\"),2300); }\nfunction beep(freq=650,duration=.09,type=\"sine\",volume=.045){\n  if(!soundOn) return;\n  try{\n    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();\n    const o=audioCtx.createOscillator(), g=audioCtx.createGain();\n    o.type=type;o.frequency.value=freq;g.gain.value=volume;\n    o.connect(g);g.connect(audioCtx.destination);o.start();\n    g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);\n    o.stop(audioCtx.currentTime+duration);\n  }catch(e){}\n}\nfunction sfx(kind){\n  if(kind===\"join\"){beep(520,.08);setTimeout(()=>beep(760,.1),75)}\n  if(kind===\"score\"){beep(740,.07);setTimeout(()=>beep(1040,.12),65)}\n  if(kind===\"start\"){[440,554,659].forEach((f,i)=>setTimeout(()=>beep(f,.12,\"triangle\"),i*110))}\n  if(kind===\"end\"){beep(220,.22,\"sawtooth\",.035);setTimeout(()=>beep(165,.3,\"triangle\"),100)}\n  if(kind===\"win\"){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.18,\"triangle\"),i*130))}\n  if(kind===\"vote\"){beep(390,.12,\"square\",.025)}\n}\nfunction myRoom(){return room && room.players.find(p=>p.id===myId)}\nfunction createRoom(){\n  const categories=[...document.querySelectorAll(\".category-choice input:checked\")].map(x=>x.value);\n  socket.emit(\"room:create\",{name:$(\"hostName\").value,categories,timer:Number(document.querySelector('input[name=\"timer\"]:checked').value),underrated:$(\"underrated\").checked});\n}\nfunction joinRoom(){socket.emit(\"room:join\",{name:$(\"joinName\").value,code:$(\"roomCode\").value.trim().toUpperCase()})}\n$(\"createBtn\").onclick=createRoom;$(\"joinBtn\").onclick=joinRoom;\n$(\"roomCode\").addEventListener(\"keydown\",e=>{if(e.key===\"Enter\")joinRoom()});\n$(\"copyCode\").onclick=()=>{if(room)navigator.clipboard?.writeText(room.code).then(()=>toast(\"Room code copied!\"))};\n$(\"startBtn\").onclick=()=>socket.emit(\"game:start\");\n$(\"soundBtn\").onclick=()=>{soundOn=!soundOn;$(\"soundBtn\").textContent=soundOn?\"\u266b SOUND ON\":\"\u266b SOUND OFF\";if(soundOn)sfx(\"join\")};\n$(\"submitAnswer\").onclick=submitAnswer;\n$(\"answerInput\").addEventListener(\"keydown\",e=>{if(e.key===\"Enter\")submitAnswer()});\nfunction submitAnswer(){const v=$(\"answerInput\").value.trim();if(!v)return;socket.emit(\"answer:submit\",v);$(\"answerInput\").value=\"\";$(\"answerInput\").focus()}\n$(\"skipBtn\").onclick=()=>{$(\"voteModal\").classList.remove(\"hidden\");sfx(\"vote\")};\n$(\"voteYes\").onclick=()=>castVote(\"yes\");$(\"voteNo\").onclick=()=>castVote(\"no\");\nfunction castVote(v){socket.emit(\"skip:vote\",v);$(\"voteModal\").classList.add(\"hidden\");toast(\"Vote submitted\");}\n$(\"backHome\").onclick=()=>{room=null;showScreen(\"home\")};\n\nsocket.on(\"connect\",()=>{myId=socket.id});\nsocket.on(\"app:error\",toast);\nsocket.on(\"room:created\",r=>{room=r;isHost=true;showScreen(\"lobby\");renderRoom();sfx(\"join\")});\nsocket.on(\"room:joined\",r=>{room=r;isHost=false;showScreen(\"lobby\");renderRoom();sfx(\"join\")});\nsocket.on(\"room:update\",r=>{room=r;isHost=r.hostId===myId;renderRoom();if(r.status===\"playing\"||r.status===\"tiebreaker\")renderScores()});\nfunction renderRoom(){\n  if(!room)return;\n  $(\"lobbyCode\").textContent=room.code;$(\"playerCount\").textContent=room.players.length;\n  $(\"playerList\").innerHTML=room.players.map(p=>`<div class=\"player-row\"><div class=\"avatar\">${escapeHtml(p.name[0]||\"?\").toUpperCase()}</div><span class=\"name\">${escapeHtml(p.name)}</span>${p.id===room.hostId?'<span class=\"host-tag\">HOST</span>':''}${!p.connected?'<span class=\"host-tag\">DISCONNECTED</span>':''}</div>`).join(\"\");\n  $(\"settingsSummary\").innerHTML=[...room.settings.categories.map(c=>`<span class=\"pill\">${c}</span>`),`<span class=\"pill\">${room.settings.timer}s rounds</span>`,`<span class=\"pill\">${room.settings.underrated?\"Underrated ON\":\"Underrated OFF\"}</span>`].join(\"\");\n  $(\"startBtn\").style.display=isHost?\"block\":\"none\";$(\"hostHint\").textContent=isHost?\"You're the host. Start when at least one other player has joined.\":\"Waiting for the host to start\u2026\";\n}\nfunction escapeHtml(s){return String(s).replace(/[&<>\"']/g,c=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c]))}\nsocket.on(\"round:start\",data=>{\n  $(\"voteModal\").classList.add(\"hidden\");showScreen(\"game\");$(\"roundNo\").textContent=data.round;\n  $(\"categoryTitle\").textContent=data.category.toUpperCase();$(\"timer\").textContent=data.duration;\n  $(\"progressBar\").style.width=(data.round/3*100)+\"%\";$(\"answerFeedback\").textContent=\"Every valid new name earns you +1 point.\";\n  $(\"answerFeedback\").classList.remove(\"bad\");$(\"voteStatus\").textContent=\"No skip vote active\";\n  $(\"timer\").parentElement.classList.remove(\"urgent\");$(\"answerInput\").disabled=false;$(\"submitAnswer\").disabled=false;\n  renderScores();sfx(\"start\");setTimeout(()=>$(\"answerInput\").focus(),250);\n});\nsocket.on(\"timer:tick\",t=>{$(\"timer\").textContent=t;$(\"timer\").parentElement.classList.toggle(\"urgent\",t<=10);if(t===10)sfx(\"end\")});\nsocket.on(\"answer:result\",r=>{\n  const el=$(\"answerFeedback\");el.textContent=r.ok?`+1 POINT \u2014 ${r.answer}`:r.message;\n  el.classList.toggle(\"bad\",!r.ok);if(r.ok)sfx(\"score\");\n});\nsocket.on(\"score:update\",data=>{renderScores();if(data.id!==myId)beep(560,.045,\"sine\",.018)});\nfunction renderScores(){\n  if(!room)return;\n  const sorted=[...room.players].sort((a,b)=>b.score-a.score);\n  $(\"scoreList\").innerHTML=sorted.map((p,i)=>`<div class=\"score-row\"><div class=\"avatar\">${i+1}</div><span class=\"name\">${escapeHtml(p.name)}${p.id===myId?\" (YOU)\":\"\"}</span><span class=\"points\">${p.score}</span></div>`).join(\"\");\n}\nsocket.on(\"skip:status\",v=>{$(\"voteStatus\").textContent=`Skip vote: ${v.yes} YES / ${v.no} NO`;$(\"voteCount\").textContent=`${v.yes} yes \u00b7 ${v.no} no \u00b7 ${v.eligible} players`;});\nsocket.on(\"skip:passed\",d=>{toast(`Category rerolled: ${d.category}`);sfx(\"start\")});\nsocket.on(\"skip:failed\",d=>toast(d.message));\nsocket.on(\"round:end\",data=>{\n  showScreen(\"between\");sfx(\"end\");\n  $(\"roundScores\").innerHTML=[...data.scores].sort((a,b)=>b.score-a.score).map((p,i)=>`<div class=\"score-row\"><span class=\"name\">${i+1}. ${escapeHtml(p.name)}</span><span class=\"points\">${p.score} pts</span></div>`).join(\"\");\n});\nsocket.on(\"tiebreaker:start\",data=>{\n  showScreen(\"game\");$(\"roundNo\").textContent=\"\u2694\";$(\"categoryTitle\").textContent=data.category.toUpperCase();\n  $(\"timer\").textContent=data.duration;$(\"progressBar\").style.width=\"100%\";\n  $(\"answerFeedback\").textContent=\"SUDDEN DEATH \u2014 tied players only. First valid answer wins!\";\n  $(\"answerInput\").disabled=!data.players.some(p=>p.id===myId);$(\"submitAnswer\").disabled=$(\"answerInput\").disabled;\n  $(\"skipBtn\").style.display=\"none\";sfx(\"start\");\n});\nsocket.on(\"tiebreaker:won\",d=>{toast(`${d.name} wins sudden death!`);sfx(\"win\")});\nsocket.on(\"game:finished\",data=>{\n  showScreen(\"result\");sfx(\"win\");\n  const sorted=[...data.players].sort((a,b)=>b.score-a.score);\n  const winners=sorted.filter(p=>data.winnerIds.includes(p.id));\n  $(\"resultTitle\").textContent=winners.length>1?\"IT'S A DRAW!\":\"VICTORY.\";\n  $(\"winnerText\").textContent=winners.length>1?`Shared win: ${winners.map(p=>p.name).join(\" & \")}`:`${winners[0]?.name||\"No winner\"} takes the crown.`;\n  $(\"finalScores\").innerHTML=sorted.map((p,i)=>`<div class=\"score-row\"><div class=\"avatar\">${i+1}</div><span class=\"name\">${escapeHtml(p.name)} ${data.winnerIds.includes(p.id)?\"\u265b\":\"\"}</span><span class=\"points\">${p.score}</span></div>`).join(\"\");\n});\n",
};
const TYPES = {"public/index.html": "text/html; charset=utf-8", "public/style.css": "text/css; charset=utf-8", "public/app.js": "application/javascript; charset=utf-8"};
const ROUTES = {"/": "public/index.html", "/index.html": "public/index.html", "/style.css": "public/style.css", "/app.js": "public/app.js"};
app.get(Object.keys(ROUTES), (req, res) => {
  const key = ROUTES[req.path];
  res.type(TYPES[key]).send(ASSETS[key]);
});
app.get("/health", (req, res) => res.send("ok"));


const CATEGORIES = ["Anime", "Movies", "TV Shows", "Cartoons"];
const ANSWERS = {
  "Anime": [
    ["Naruto Uzumaki", "Naruto"], ["Sasuke Uchiha", "Sasuke"], ["Sakura Haruno", "Sakura"],
    ["Kakashi Hatake", "Kakashi"], ["Monkey D. Luffy", "Luffy"], ["Roronoa Zoro", "Zoro"],
    ["Nami", "Nami"], ["Son Goku", "Goku"], ["Vegeta", "Vegeta"], ["Pikachu", "Pikachu"],
    ["Light Yagami", "Light"], ["L", "L Lawliet"], ["Eren Yeager", "Eren"], ["Mikasa Ackerman", "Mikasa"],
    ["Levi Ackerman", "Levi"], ["Tanjiro Kamado", "Tanjiro"], ["Nezuko Kamado", "Nezuko"],
    ["Satoru Gojo", "Gojo"], ["Yuji Itadori", "Yuji"], ["Anya Forger", "Anya"]
  ],
  "Movies": [
    ["Jack Sparrow", "Captain Jack Sparrow"], ["Indiana Jones", "Indy"], ["Harry Potter", "Harry"],
    ["Hermione Granger", "Hermione"], ["Darth Vader", "Anakin Skywalker"], ["Luke Skywalker", "Luke"],
    ["Tony Stark", "Iron Man"], ["Peter Parker", "Spider-Man"], ["Bruce Wayne", "Batman"],
    ["Shrek", "Shrek"], ["Woody", "Sheriff Woody"], ["Buzz Lightyear", "Buzz"],
    ["Katniss Everdeen", "Katniss"], ["Rocky Balboa", "Rocky"], ["Forrest Gump", "Forrest"]
  ],
  "TV Shows": [
    ["Walter White", "Heisenberg"], ["Jesse Pinkman", "Jesse"], ["Saul Goodman", "Jimmy McGill"],
    ["Dexter Morgan", "Dexter"], ["Rick Grimes", "Rick"], ["Daryl Dixon", "Daryl"],
    ["Eleven", "Jane Hopper"], ["Jim Hopper", "Hopper"], ["Sherlock Holmes", "Sherlock"],
    ["Wednesday Addams", "Wednesday"], ["Michael Scott", "Michael"], ["Dwight Schrute", "Dwight"],
    ["Jon Snow", "Jon"], ["Tyrion Lannister", "Tyrion"], ["Geralt of Rivia", "Geralt"]
  ],
  "Cartoons": [
    ["SpongeBob SquarePants", "SpongeBob"], ["Patrick Star", "Patrick"], ["Squidward Tentacles", "Squidward"],
    ["Homer Simpson", "Homer"], ["Bart Simpson", "Bart"], ["Mickey Mouse", "Mickey"],
    ["Bugs Bunny", "Bugs"], ["Tom Cat", "Tom"], ["Jerry Mouse", "Jerry"],
    ["Finn the Human", "Finn"], ["Jake the Dog", "Jake"], ["Steven Universe", "Steven"],
    ["Courage", "Courage the Cowardly Dog"], ["Popeye", "Popeye"], ["Doraemon", "Doraemon"]
  ]
};

const rooms = new Map();

function code() {
  return crypto.randomBytes(3).toString("hex").toUpperCase();
}
function cleanName(value) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, 32);
}
function normalize(value) {
  return String(value || "").toLowerCase().normalize("NFKD")
    .replace(/[^\p{L}\p{N}]/gu, "");
}
function publicRoom(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    settings: room.settings,
    players: [...room.players.values()].map(p => ({
      id: p.id, name: p.name, score: p.score, connected: p.connected,
      answers: p.answers.length
    })),
    round: room.round,
    totalRounds: 3,
    currentCategory: room.currentCategory,
    timeLeft: room.timeLeft,
    votes: room.votes ? { yes: room.votes.yes.size, no: room.votes.no.size, total: room.players.size } : null,
    winnerIds: room.winnerIds || []
  };
}
function emitRoom(room) {
  io.to(room.code).emit("room:update", publicRoom(room));
}
function sendError(socket, message) {
  socket.emit("app:error", message);
}
function allVoters(room) {
  return [...room.players.keys()];
}
function clearTimer(room) {
  if (room.interval) clearInterval(room.interval);
  room.interval = null;
}
function pickCategory(room) {
  const remaining = room.settings.categories.filter(c => !room.usedCategories.includes(c));
  if (!remaining.length) return null;
  return remaining[Math.floor(Math.random() * remaining.length)];
}
function beginRound(room, category, duration) {
  clearTimer(room);
  room.status = "playing";
  room.currentCategory = category;
  room.usedCategories.push(category);
  room.timeLeft = duration;
  room.votes = { yes: new Set(), no: new Set() };
  for (const p of room.players.values()) p.answers = [];
  io.to(room.code).emit("round:start", {
    round: room.round, category, duration,
    underrated: room.settings.underrated
  });
  emitRoom(room);
  room.interval = setInterval(() => {
    room.timeLeft -= 1;
    io.to(room.code).emit("timer:tick", room.timeLeft);
    if (room.timeLeft <= 0) endRound(room);
  }, 1000);
}
function endRound(room) {
  clearTimer(room);
  room.status = "between";
  io.to(room.code).emit("round:end", {
    round: room.round,
    scores: [...room.players.values()].map(p => ({ id: p.id, name: p.name, score: p.score }))
  });
  emitRoom(room);
  setTimeout(() => {
    if (!rooms.has(room.code) || room.status !== "between") return;
    if (room.round < 3) {
      room.round += 1;
      const next = pickCategory(room);
      if (next) beginRound(room, next, room.settings.timer);
      else finishGame(room);
    } else {
      finishGame(room);
    }
  }, 3500);
}
function finishGame(room) {
  clearTimer(room);
  const highest = Math.max(0, ...[...room.players.values()].map(p => p.score));
  const tied = [...room.players.values()].filter(p => p.score === highest);
  if (tied.length > 1) {
    room.status = "tiebreaker";
    room.tiedIds = tied.map(p => p.id);
    room.currentCategory = pickCategoryForTie(room);
    room.timeLeft = 30;
    room.tieAnswered = false;
    io.to(room.code).emit("tiebreaker:start", {
      players: tied.map(p => ({ id: p.id, name: p.name })),
      category: room.currentCategory,
      duration: 30
    });
    room.interval = setInterval(() => {
      room.timeLeft -= 1;
      io.to(room.code).emit("timer:tick", room.timeLeft);
      if (room.timeLeft <= 0) {
        // If nobody answers in sudden death, the tied players share the win.
        clearTimer(room);
        room.status = "finished";
        room.winnerIds = room.tiedIds;
        io.to(room.code).emit("game:finished", finalResult(room));
        emitRoom(room);
      }
    }, 1000);
  } else {
    room.status = "finished";
    room.winnerIds = tied.map(p => p.id);
    io.to(room.code).emit("game:finished", finalResult(room));
    emitRoom(room);
  }
}
function pickCategoryForTie(room) {
  const remaining = room.settings.categories.filter(c => c !== room.currentCategory);
  const pool = remaining.length ? remaining : room.settings.categories;
  return pool[Math.floor(Math.random() * pool.length)];
}
function finalResult(room) {
  return {
    players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, score: p.score })),
    winnerIds: room.winnerIds || []
  };
}
function voteResult(room) {
  const yes = room.votes.yes.size;
  const no = room.votes.no.size;
  const eligible = room.players.size;
  // Majority of all players, not just votes cast, avoids one person forcing a reroll.
  const passed = yes > eligible / 2;
  const rejected = no >= Math.ceil(eligible / 2);
  return { yes, no, eligible, passed, rejected };
}

io.on("connection", socket => {
  socket.on("room:create", ({ name, categories, timer, underrated }) => {
    const playerName = cleanName(name);
    const selected = [...new Set((categories || []).filter(c => CATEGORIES.includes(c)))];
    if (!playerName) return sendError(socket, "Enter a player name first.");
    if (selected.length < 3) return sendError(socket, "Choose at least 3 categories for the 3 rounds.");
    if (![30, 60].includes(Number(timer))) return sendError(socket, "Choose a 30 or 60 second timer.");
    let roomCode = code();
    while (rooms.has(roomCode)) roomCode = code();
    const room = {
      code: roomCode, hostId: socket.id, status: "lobby",
      settings: { categories: selected, timer: Number(timer), underrated: !!underrated },
      players: new Map(), round: 0, currentCategory: null, usedCategories: [],
      timeLeft: 0, votes: null, interval: null, winnerIds: []
    };
    room.players.set(socket.id, { id: socket.id, name: playerName, score: 0, answers: [], connected: true });
    rooms.set(roomCode, room);
    socket.join(roomCode);
    socket.emit("room:created", publicRoom(room));
    emitRoom(room);
  });

  socket.on("room:join", ({ code: roomCode, name }) => {
    const room = rooms.get(String(roomCode || "").toUpperCase());
    const playerName = cleanName(name);
    if (!playerName) return sendError(socket, "Enter a player name first.");
    if (!room) return sendError(socket, "Room not found. Check the code.");
    if (room.status !== "lobby") return sendError(socket, "This game has already started.");
    if (room.players.size >= 12) return sendError(socket, "This room is full (12 players max).");
    room.players.set(socket.id, { id: socket.id, name: playerName, score: 0, answers: [], connected: true });
    socket.join(room.code);
    socket.emit("room:joined", publicRoom(room));
    emitRoom(room);
  });

  socket.on("game:start", () => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room) return sendError(socket, "Join a room first.");
    if (room.hostId !== socket.id) return sendError(socket, "Only the host can start the game.");
    if (room.status !== "lobby") return;
    if (room.players.size < 2) return sendError(socket, "You need at least 2 players to start.");
    room.round = 1;
    room.usedCategories = [];
    for (const p of room.players.values()) p.score = 0;
    const category = pickCategory(room);
    beginRound(room, category, room.settings.timer);
  });

  socket.on("answer:submit", raw => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room || !["playing", "tiebreaker"].includes(room.status)) return;
    const player = room.players.get(socket.id);
    if (room.status === "tiebreaker" && !room.tiedIds.includes(socket.id)) return;
    const value = String(raw || "").trim().replace(/\s+/g, " ").slice(0, 50);
    if (!value) return;
    const key = normalize(value);
    const list = ANSWERS[room.currentCategory] || [];
    const found = list.find(item => item.some(alias => normalize(alias) === key));
    if (!found) {
      socket.emit("answer:result", { ok: false, message: "Not in the starter character list yet." });
      return;
    }
    const canonicalKey = normalize(found[0]);
    if (player.answers.some(a => a.key === canonicalKey)) {
      socket.emit("answer:result", { ok: false, message: "You already entered that character." });
      return;
    }
    if (room.status === "tiebreaker") {
      clearTimer(room);
      room.status = "finished";
      room.winnerIds = [socket.id];
      io.to(room.code).emit("tiebreaker:won", { playerId: socket.id, name: player.name, answer: found[0] });
      io.to(room.code).emit("game:finished", finalResult(room));
      emitRoom(room);
      return;
    }
    player.answers.push({ key: canonicalKey, name: found[0] });
    player.score += 1;
    socket.emit("answer:result", { ok: true, answer: found[0], score: player.score });
    io.to(room.code).emit("score:update", { id: socket.id, name: player.name, score: player.score, answer: found[0] });
    emitRoom(room);
  });

  socket.on("skip:vote", choice => {
    const room = [...rooms.values()].find(r => r.players.has(socket.id));
    if (!room || room.status !== "playing" || !room.votes) return;
    if (!["yes", "no"].includes(choice)) return;
    room.votes.yes.delete(socket.id);
    room.votes.no.delete(socket.id);
    room.votes[choice].add(socket.id);
    const result = voteResult(room);
    io.to(room.code).emit("skip:status", result);
    if (result.passed) {
      const remaining = room.settings.categories.filter(c => !room.usedCategories.includes(c));
      const categoriesNeeded = 4 - room.round; // one replacement for this round, plus each future round
      const replacement = remaining.length >= categoriesNeeded ? pickCategory(room) : null;
      if (replacement) {
        io.to(room.code).emit("skip:passed", { category: replacement });
        beginRound(room, replacement, room.settings.timer);
      } else {
        io.to(room.code).emit("skip:failed", { message: "Not enough unused categories remain to reroll and still complete all 3 rounds." });
      }
    } else if (result.rejected) {
      io.to(room.code).emit("skip:failed", { message: "The room voted to keep this category." });
    }
  });

  socket.on("disconnect", () => {
    for (const room of rooms.values()) {
      if (!room.players.has(socket.id)) continue;
      const player = room.players.get(socket.id);
      player.connected = false;
      if (room.status === "lobby" && room.hostId === socket.id) {
        room.hostId = [...room.players.keys()].find(id => id !== socket.id) || null;
      }
      emitRoom(room);
      if ([...room.players.values()].every(p => !p.connected)) {
        clearTimer(room);
        rooms.delete(room.code);
      }
    }
  });
});

server.listen(PORT, () => console.log(`Character Rush running at http://localhost:${PORT}`));
