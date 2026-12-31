export const css = `
.xp{position:fixed;inset:0;z-index:40;overflow-y:auto;overflow-x:hidden;background:radial-gradient(circle at 20% 10%,#14245c,transparent 45%),radial-gradient(circle at 85% 55%,#2c1256,transparent 45%),#040611;color:#e9eeff;font:16px/1.65 system-ui}
.xp p{position:static}
.xp button{display:inline-flex;align-items:center;gap:6px;background:#0b1230cc;border:1px solid #4aa8ff55;border-radius:10px;color:#fff;padding:9px 14px;font:600 13px system-ui;cursor:pointer;text-transform:capitalize}
.xp button:hover,.xp button.on{border-color:#4ad0ff;box-shadow:0 0 16px #3d7bff99}
.xp nav{position:sticky;top:0;z-index:5;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:10px;background:#040611cc;backdrop-filter:blur(10px)}
.xp header{position:relative;min-height:88vh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 20px;overflow:hidden}
.xp header>*:not(.dot,.orbit){position:relative;max-width:760px}
.xp small{letter-spacing:.5em;color:#4ad0ff}
.xp h1{font-size:clamp(42px,8vw,100px);line-height:1.02;margin:12px 0}
.xp em{font-style:normal;background:linear-gradient(90deg,#4ad0ff,#b36bff);-webkit-background-clip:text;background-clip:text;color:transparent}
.xp .who{color:#9fb0e8;font-size:14px}
.xp .dot{position:absolute;bottom:-8px;width:4px;height:4px;border-radius:50%;background:#7fc4ff;box-shadow:0 0 10px #4aa8ff;animation:xp-up linear infinite}
.xp .orbit{position:absolute;width:min(620px,90vw);aspect-ratio:1;perspective:800px;transform-style:preserve-3d;opacity:.45}
.xp .orbit b{position:absolute;inset:0;border:1px solid #4aa8ff;border-radius:50%;box-shadow:0 0 30px #7b4dff;animation:xp-spin 16s linear infinite}
.xp .orbit b:nth-child(2){animation-duration:23s;animation-direction:reverse}.xp .orbit b:nth-child(3){inset:14%;animation-duration:11s}
.xp .scroll{margin-top:30px;border-radius:50%;padding:12px;animation:xp-bob 1.6s ease-in-out infinite}
.xp section{max-width:900px;margin:auto;padding:80px 20px}
.xp h2{text-align:center;font-size:clamp(26px,4vw,42px);line-height:1.3}
.xp .glass{background:#0d1538aa;border:1px solid #ffffff1f;border-radius:18px;backdrop-filter:blur(12px)}
.xp .timeline{position:relative;padding-left:76px}
.xp .rail{position:absolute;left:36px;top:80px;bottom:80px;width:3px;background:#ffffff18}
.xp .rail div{width:100%;height:100%;transform-origin:top;background:linear-gradient(#4ad0ff,#b36bff);box-shadow:0 0 16px #4aa8ff}
.xp .card{position:relative;padding:26px;margin-bottom:40px;border-left:3px solid var(--c);transition:box-shadow .3s}
.xp .card:hover{box-shadow:0 0 36px -6px var(--c)}
.xp .node{position:absolute;left:-60px;top:26px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#070b1c;border:2px solid var(--c);color:var(--c)}
.xp .badge{color:var(--c);font:700 11px system-ui;letter-spacing:.2em;text-transform:uppercase}
.xp h3{margin:6px 0 0;font-size:24px}.xp h4{margin:18px 0 4px;color:var(--c)}.xp .org{color:#9fb0e8;margin-bottom:14px}
.xp .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px;perspective:900px}
.xp .tile{padding:24px;height:100%;box-sizing:border-box;color:#7fc4ff}.xp .tile p{color:#fff;margin:12px 0 0}
.xp .quote{padding:120px 20px}
.xp footer{text-align:center;padding:40px 20px;border-top:1px solid #4aa8ff33}.xp .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
@keyframes xp-up{to{translate:0 -95vh;opacity:0}}
@keyframes xp-spin{from{transform:rotateX(68deg) rotateZ(0)}to{transform:rotateX(68deg) rotateZ(360deg)}}
@keyframes xp-bob{50%{translate:0 10px}}
@media(prefers-reduced-motion:reduce){.xp *{animation:none!important}}
`
