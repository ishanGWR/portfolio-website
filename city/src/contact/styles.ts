export const css = `
.ct{position:fixed;inset:0;z-index:40;overflow:hidden auto;background:#040611;color:#e9eeff;font:16px/1.6 system-ui;--mx:50vw;--my:30vh}
.ct p{position:static}.ct a{color:#7fd0ff}
.ct .bg{position:fixed;inset:0;pointer-events:none;background:radial-gradient(450px at var(--mx) var(--my),#3d5bff33,transparent),radial-gradient(circle at 90% 90%,#5a1f9a55,transparent 45%),linear-gradient(#4aa8ff12 1px,transparent 1px) 0 0/48px 48px,linear-gradient(90deg,#4aa8ff12 1px,transparent 1px) 0 0/48px 48px}
.ct .bg i{position:absolute;bottom:-6px;width:3px;height:3px;border-radius:50%;background:#8fd0ff;box-shadow:0 0 8px #4aa8ff;animation:ct-up linear infinite}
.ct>*:not(.bg){position:relative}
.ct button{display:inline-flex;align-items:center;gap:6px;justify-content:center;background:#0b1230cc;border:1px solid #4aa8ff55;border-radius:10px;color:#fff;padding:9px 14px;font:600 13px system-ui;cursor:pointer;text-transform:capitalize}
.ct button:hover,.ct button.on{border-color:#4ad0ff;box-shadow:0 0 18px #3d7bff99}
.ct nav{position:sticky;top:0;z-index:5;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:10px;background:#040611dd}
.ct .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.ct header{min-height:85vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 20px}
.ct header>*:not(.cube,.ring){max-width:800px}
.ct h1{font-size:clamp(38px,7vw,88px);line-height:1.08;margin:12px 0;background:linear-gradient(90deg,#fff,#4ad0ff,#b36bff);-webkit-background-clip:text;background-clip:text;color:transparent}
.ct h1 span{display:inline-block;margin-right:.25em;color:#e9eeff}
.ct h1 span:nth-child(n+3){color:#6fc0ff}.ct h1 span:last-child{color:#c08bff}
.ct small{letter-spacing:.15em;color:#8fbaff}
.ct .cube{position:absolute;left:10%;top:22%;width:70px;height:70px;transform-style:preserve-3d;animation:ct-spin 14s linear infinite}
.ct .cube s{position:absolute;inset:0;border:1px solid #4ad0ff;background:#4aa8ff14;transform:rotateY(calc(var(--a,0)*1deg)) translateZ(35px)}
.ct .cube s:nth-child(2){--a:90}.ct .cube s:nth-child(3){--a:180}.ct .cube s:nth-child(4){--a:270}.ct .cube s:nth-child(5){transform:rotateX(90deg) translateZ(35px)}.ct .cube s:nth-child(6){transform:rotateX(-90deg) translateZ(35px)}
.ct .ring{position:absolute;right:9%;bottom:20%;width:120px;height:120px;border:14px double #9b4dff;border-radius:50%;box-shadow:0 0 30px #9b4dff;animation:ct-spin 11s linear infinite}
.ct .scroll{border-radius:50%;padding:12px;animation:ct-bob 1.6s ease-in-out infinite}
.ct section{max-width:1040px;margin:auto;padding:60px 20px;text-align:center}.ct section.narrow{max-width:640px}
.ct h2{font-size:clamp(26px,4vw,40px)}.ct .lead{max-width:640px;margin:0 auto 28px}
.ct .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;perspective:900px}
.ct .glass{background:#0d1538aa;border:1px solid #4aa8ff33;border-radius:18px;backdrop-filter:blur(12px)}
.ct .tile{display:flex;flex-direction:column;align-items:center;padding:26px 16px;height:100%;box-sizing:border-box;text-decoration:none;color:#7fc4ff!important;overflow-wrap:anywhere;transition:translate .3s,box-shadow .3s}
.ct .tile:hover{translate:0 -6px;box-shadow:0 0 34px -6px #6b6bff}.ct .tile p,.ct .tile h3{color:#fff;margin:8px 0 0}.ct .tile p{font-size:14px}
.ct .live{display:inline-block;width:9px;height:9px;border-radius:50%;background:#35ff9a;margin-right:8px;animation:ct-live 1.6s infinite}
.ct form,.ct .done{padding:26px;text-align:left}.ct .done{text-align:center;color:#35ff9a}
.ct .field{position:relative;margin-bottom:22px}
.ct input,.ct textarea{width:100%;box-sizing:border-box;background:#060a1e;border:1px solid #ffffff2a;border-radius:10px;color:#fff;font:16px system-ui;padding:22px 14px 8px;outline:none;resize:vertical;transition:.25s}
.ct input:focus,.ct textarea:focus{border-color:#4ad0ff;box-shadow:0 0 18px #3d7bff77}
.ct label{position:absolute;left:15px;top:15px;color:#8fa0d0;pointer-events:none;transition:.2s}
.ct :focus+label,.ct :not(:placeholder-shown)+label{top:4px;font-size:11px;color:#4ad0ff}
.ct .err{color:#ff9b9b;font-size:13px}.ct .count{float:right;font-size:12px;color:#8fa0d0}
.ct .send{width:100%;padding:14px;background:linear-gradient(90deg,#1d6cff,#8b3dff);box-shadow:0 0 22px #5b4dff}.ct .send:disabled{opacity:.6}
.ct .social{display:grid;justify-items:center;gap:6px;text-decoration:none}
.ct .social b{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;border:1px solid #4ad0ff;box-shadow:0 0 20px #3d7bff77;color:#fff;font-size:20px;transition:.35s}
.ct a.social:hover b{transform:perspective(300px) rotateY(180deg) scale(1.1)}.ct .social.off{opacity:.5}
.ct footer{text-align:center;display:grid;gap:18px;justify-items:center;padding:40px 20px;border-top:1px solid #4aa8ff33}
@keyframes ct-up{to{translate:0 -100vh;opacity:0}}
@keyframes ct-spin{from{transform:rotateX(55deg) rotateY(0) rotateZ(0)}to{transform:rotateX(55deg) rotateY(360deg) rotateZ(360deg)}}
@keyframes ct-bob{50%{translate:0 10px}}
@keyframes ct-live{0%{box-shadow:0 0 0 0 #35ff9aaa}100%{box-shadow:0 0 0 10px transparent}}
@media(max-width:700px){.ct .cube,.ct .ring{opacity:.25}}
@media(prefers-reduced-motion:reduce){.ct *{animation:none!important}}
`
