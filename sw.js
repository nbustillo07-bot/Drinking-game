<!DOCTYPE html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#e4382a">
<title>Drinking Wrapped</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Wrapped">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;600;800&display=swap" rel="stylesheet">
<style>
/* VOICE: bar de barrio, pizarra de pedidos, cartel de cerveza pintado a mano
   IDEA: la app es una comanda de bar pegada sobre un afiche rojo
   PICTURE: tickets de papel con borde troquelado y sombra dura sobre rojo
   COLOUR+TYPE: rojo afiche, papel, tinta, amarillo limón; Anton para títulos y números, Archivo para texto
   LAYOUT: una columna, barra fija abajo como app, Wrapped en pantalla aparte */
:root{--red:#e4382a;--ink:#16110e;--paper:#fffaf0;--paper2:#f3eadb;--yel:#ffd23f;--mut:#6f6257;--line:#16110e;--bg:var(--red);--card:var(--paper);--fg:var(--ink);
--top:env(safe-area-inset-top,0px);--bot:env(safe-area-inset-bottom,0px)}
@media(prefers-color-scheme:dark){:root{--bg:#2a0d09;--card:#3b1712;--paper2:#4a2019;--fg:#fff3e2;--mut:#d3b9a6;--line:#000}}
*{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
button,.chip,.tile{user-select:none;-webkit-user-select:none}
.chip small{font-weight:600;opacity:.75;margin-left:4px}
html,body{margin:0}
body{background:var(--bg);color:var(--fg);font:16px/1.45 Archivo,system-ui,-apple-system,sans-serif;min-height:100vh;overflow-x:clip}
.wrap{max-width:540px;margin:0 auto;padding:calc(var(--top) + 14px) 14px calc(var(--bot) + 96px)}
.top{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.brand{font:400 34px/0.95 Anton,Impact,sans-serif;color:var(--paper);letter-spacing:.01em;text-transform:uppercase;text-shadow:3px 3px 0 var(--ink)}
.brand small{display:block;font:600 12px/1.2 Archivo,sans-serif;letter-spacing:0;text-transform:none;text-shadow:none;opacity:.85;margin-top:4px}
.icon{width:46px;height:46px;border-radius:12px;border:2px solid var(--ink);background:var(--paper);color:var(--ink);display:grid;place-items:center;cursor:pointer;box-shadow:3px 3px 0 var(--ink)}
.tk{background:var(--card);color:var(--fg);border:2px solid var(--line);border-radius:6px;padding:16px;margin-bottom:16px;box-shadow:5px 5px 0 var(--ink);position:relative}
.tk.cut{border-bottom-style:dashed}
.h{font:400 22px/1.1 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.02em;margin:0 0 10px}
.h.section-title{margin:18px 0 10px}
.h small{font:600 13px Archivo,sans-serif;text-transform:none;letter-spacing:0;color:var(--mut);margin-left:6px}
.mut{color:var(--mut)}
.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.tile{min-height:58px;border:2px solid var(--line);background:var(--paper2);color:var(--fg);font:700 14px/1.15 Archivo,sans-serif;border-radius:6px;padding:8px 6px;cursor:pointer;text-align:center}
.tile.on{background:var(--yel);color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:2px solid var(--line);background:var(--paper2);color:var(--fg);font:700 14px Archivo,sans-serif;padding:9px 14px;border-radius:99px;cursor:pointer;min-height:42px}
.chip.on{background:var(--ink);color:var(--yel)}
@media(prefers-color-scheme:dark){.chip.on{background:var(--yel);color:var(--ink)}}
input,select{width:100%;font:16px Archivo,sans-serif;color:var(--fg);background:var(--paper2);border:2px solid var(--line);border-radius:6px;padding:11px}
label.l{display:block;font-size:13px;font-weight:700;color:var(--mut);margin:14px 0 6px}
.qty{display:flex;align-items:center;gap:8px}
.qty button{width:44px;height:44px;border:2px solid var(--line);border-radius:6px;background:var(--paper2);color:var(--fg);font:800 18px Archivo,sans-serif;cursor:pointer}
.qty b{font:400 28px/1 Anton,sans-serif;min-width:36px;text-align:center}
.when{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:2px dashed var(--line)}
.when b{font-weight:800}
.lnk{border:0;background:none;color:inherit;font:700 14px Archivo,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:8px 0}
.group-back{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;margin:0 0 16px;padding:10px 16px;border:2px solid var(--ink);border-radius:6px;background:var(--yel);color:var(--ink);box-shadow:4px 4px 0 var(--ink);font:800 18px Archivo,system-ui,sans-serif;cursor:pointer}
.group-back:active{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink)}
.group-rename{display:block;width:100%;min-height:44px;margin-top:12px;border:2px solid var(--ink);border-radius:6px;background:var(--paper2);color:var(--fg);font:800 14px Archivo,sans-serif;cursor:pointer}.group-rename:active{background:var(--yel);color:var(--ink)}
.group-back:focus-visible{outline:3px solid var(--paper);outline-offset:3px}
.dt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.big{display:block;width:100%;border:2px solid var(--ink);background:var(--ink);color:var(--yel);font:400 24px/1 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:16px;border-radius:6px;cursor:pointer;margin-top:16px;box-shadow:4px 4px 0 var(--yel)}
.big.alt{background:var(--yel);color:var(--ink);box-shadow:4px 4px 0 var(--ink)}
.photo-box{margin-top:14px;padding-top:12px;border-top:2px dashed var(--line)}
.photo-pick{display:block;width:100%;text-align:center;border:2px dashed var(--line);border-radius:6px;padding:12px;background:var(--paper2);color:var(--fg);font-weight:700;cursor:pointer}
.photo-preview{display:block;width:100%;max-height:220px;object-fit:contain;margin-top:10px;border-radius:6px;background:var(--paper2)}
.photo-thumb{width:54px;height:54px;object-fit:cover;border:2px solid var(--line);border-radius:6px;display:block}
.photo-open{padding:0;border:0;background:none;cursor:pointer;flex:none}
#photoView img{display:block;max-width:100%;max-height:76vh;margin:16px auto;object-fit:contain}
.big:disabled{opacity:.55;cursor:wait}
.big:active,.icon:active{transform:translate(2px,2px);box-shadow:none}
.row{display:flex;gap:8px;align-items:stretch}
.row input{flex:1}
.row button{flex:none;border:2px solid var(--ink);background:var(--ink);color:var(--yel);font:800 15px Archivo,sans-serif;padding:0 16px;border-radius:6px;cursor:pointer}
.rc{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px}
.rl{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px dashed var(--mut)}
.rl:last-child{border-bottom:0}
.rl .q{font:400 22px/1 Anton,sans-serif;min-width:34px}
.rl .d{flex:1}
.rl .d small{display:block;color:var(--mut);font-size:12px}
.x{border:0;background:none;color:var(--mut);font-size:22px;cursor:pointer;width:40px;height:40px}
.dock{position:fixed;left:0;right:0;bottom:0;padding:8px 14px calc(var(--bot) + 8px);display:flex;justify-content:center;pointer-events:none;z-index:5}
.dock div{pointer-events:auto;display:flex;gap:6px;background:var(--ink);padding:6px;border-radius:14px;width:100%;max-width:420px;box-shadow:0 6px 24px rgba(0,0,0,.35)}
.dock button{flex:1;border:0;background:none;color:#cbbfb3;font:800 13px Archivo,sans-serif;padding:8px;border-radius:10px;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}
.dock button.on{background:var(--yel);color:var(--ink)}
.sheet,.over{position:fixed;inset:0;z-index:10}
.sheet{background:rgba(22,17,14,.55);display:flex;align-items:flex-end;justify-content:center}
.sheet>div{max-height:calc(100dvh - var(--top) - 12px);overflow-y:auto;overscroll-behavior:contain;background:var(--card);color:var(--fg);width:100%;max-width:540px;border:2px solid var(--line);border-radius:14px 14px 0 0;padding:18px 16px calc(var(--bot) + 18px)}
.mi{display:block;width:100%;border:0;border-bottom:1px dashed var(--mut);background:none;color:inherit;font:700 17px Archivo,sans-serif;padding:15px 4px;cursor:pointer;text-align:left}.mi:hover{opacity:.95}
.mi:last-child{border-bottom:0}
.mi span{color:var(--mut);font-weight:600;font-size:13px;display:block;margin-top:2px}.mi.close-action{margin-top:14px;border:2px solid var(--ink);border-bottom:2px solid var(--ink)!important;border-radius:8px;background:var(--yel);color:var(--ink);text-align:center;font:800 18px Archivo,sans-serif;padding:14px 16px;box-shadow:4px 4px 0 var(--ink)}.mi.close-action span{display:none}.mi.close-action:active{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink)}
.menu-link{display:flex;align-items:center;gap:12px}.menu-link>div{flex:1;overflow-wrap:anywhere}.menu-link>svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.menu-link>b{font-size:26px;line-height:1}.settings-label{font:400 18px Anton,Impact,sans-serif;text-transform:uppercase;margin:18px 0 0}.settings-status{cursor:default}.settings-status:hover{opacity:1}.over{background:var(--ink);color:var(--paper);overflow-y:auto;padding:calc(var(--top) + 14px) 14px calc(var(--bot) + 30px)}
.over .in{max-width:540px;margin:0 auto}
.over select{background:#2a221d;color:var(--paper);border-color:#4a3d34}
.hero{background:var(--red);border:2px solid var(--paper);border-radius:6px;padding:20px;margin:14px 0;box-shadow:5px 5px 0 var(--yel)}
.hero .n{font:400 clamp(72px,24vw,120px)/.9 Anton,Impact,sans-serif;color:var(--yel)}
.hero p{margin:6px 0 0;font-size:18px;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px}
.st{border:2px solid #4a3d34;border-radius:6px;padding:12px;background:#221b17}
.st b{display:block;font:400 28px/1.05 Anton,sans-serif;color:var(--yel);text-transform:capitalize}
.st span{font-size:13px;color:#cbbfb3}
.blk{border:2px solid #4a3d34;border-radius:6px;padding:14px;background:#221b17;margin-bottom:14px}
.bar{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:14px}
.bar i{flex:0 0 112px;font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bar u{display:block;height:14px;background:var(--yel);text-decoration:none;border-radius:2px}
.bar span{color:#cbbfb3;min-width:26px}
.months{display:flex;align-items:flex-end;gap:4px;height:110px;margin-top:8px}
.months div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:11px;color:#cbbfb3}
.months u{display:block;width:100%;background:var(--red);text-decoration:none;min-height:2px;border-radius:2px 2px 0 0}
.seg{display:flex;gap:4px;background:var(--ink);padding:4px;border-radius:8px;margin-bottom:10px}
.seg button{flex:1;border:0;background:none;color:#cbbfb3;font:800 14px Archivo,sans-serif;padding:9px;border-radius:6px;cursor:pointer}
.seg button.on{background:var(--yel);color:var(--ink)}
.per{display:flex;align-items:center;justify-content:space-between;margin:0 0 14px;color:var(--paper)}
.per b{font:400 20px Anton,sans-serif;text-transform:uppercase;letter-spacing:.02em;text-align:center}
.per button{width:44px;height:44px;border:2px solid var(--ink);border-radius:8px;background:var(--paper);color:var(--ink);font-size:20px;cursor:pointer}
.per button:disabled{opacity:.35}
table{width:100%;border-collapse:collapse;font-size:15px}
th{text-align:left;color:var(--mut);font-weight:700;font-size:12px;padding:6px 4px;border-bottom:2px solid var(--line)}
td{padding:10px 4px;border-bottom:1px dashed var(--mut)}
tr:last-child td{border-bottom:0}
td.n,th.n{text-align:right;white-space:nowrap}
tr.me td{font-weight:800}
.pos{font:400 20px Anton,sans-serif;width:30px}
.dot{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px;border:1.5px solid var(--line)}
.pie{width:190px;height:190px;border-radius:50%;margin:14px auto 10px;position:relative;border:2px solid var(--line)}
.pie::after{content:"";position:absolute;inset:28%;border-radius:50%;background:var(--card);border:2px solid var(--line)}
.pie span{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:1;font-size:12px;color:var(--mut)}
.pie span b{font:400 30px/1 Anton,sans-serif;color:var(--fg)}
.gi{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;text-align:left;border:2px solid var(--line);background:var(--paper2);color:var(--fg);font:inherit;padding:13px 14px;border-radius:6px;cursor:pointer;margin-top:8px}
.gi b{font:400 20px Anton,sans-serif;text-transform:uppercase;letter-spacing:.02em}
.gi small{display:block;color:var(--mut)}
.admin-tag{display:inline-block;font:700 11px Archivo,sans-serif;background:#ffd23f;color:#17120e;padding:3px 7px;border:1px solid #17120e;border-radius:4px;vertical-align:middle;margin-left:5px}
.member-admin-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
.member-admin-row:last-child{border-bottom:0}.member-admin-actions{display:flex;gap:12px;flex-wrap:wrap}.kick-btn{color:#a52525!important}
.inv{background:var(--yel);color:var(--ink);border:2px solid var(--ink);border-radius:6px;padding:14px;margin-top:12px}
.inv .u{font:13px ui-monospace,Menlo,monospace;word-break:break-all;margin:6px 0 10px}
.inv .acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.inv a,.inv button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;border:2px solid var(--ink);border-radius:6px;font:800 15px Archivo,sans-serif;text-decoration:none;cursor:pointer}
.inv a{background:#1f9d55;color:#fff}
.inv button{background:var(--paper);color:var(--ink)}
.notice{display:flex;align-items:flex-start;gap:10px;margin:0 0 14px;padding:10px 12px;border:2px solid var(--ink);border-radius:8px;background:var(--paper2);color:var(--fg);box-shadow:4px 4px 0 var(--ink);font-size:14px;line-height:1.35;font-weight:700}.notice strong{display:block;font-size:12px;line-height:1;text-transform:uppercase;letter-spacing:.04em;margin:0 0 4px}.notice .dotx{flex:none;width:12px;height:12px;border-radius:99px;border:2px solid var(--ink);margin-top:3px;background:var(--yel)}.notice.offline .dotx{background:var(--yel)}.notice.pending .dotx,.notice.sync .dotx{background:#79d983}.notice.warn .dotx{background:#ff9b54}.notice.error{background:var(--yel);color:var(--ink)}.notice.error .dotx{background:#ff6b57}.err{background:var(--yel);color:var(--ink);border:2px solid var(--ink);border-radius:6px;padding:10px 12px;margin-bottom:14px;font-weight:700;font-size:14px}
#toast{position:fixed;left:50%;bottom:calc(var(--bot) + 92px);transform:translateX(-50%) translateY(20px);background:var(--yel);color:var(--ink);border:2px solid var(--ink);font-weight:800;padding:10px 16px;border-radius:8px;opacity:0;transition:.25s;z-index:20;pointer-events:none;white-space:normal;width:max-content;max-width:calc(100vw - 32px);text-align:center}
#toast.on{opacity:1;transform:translateX(-50%) translateY(0)}
button:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid var(--yel);outline-offset:2px}
@media(prefers-reduced-motion:reduce){#toast{transition:none}}
.auth{position:fixed;inset:0;z-index:15;background:var(--bg);overflow-y:auto;padding:calc(var(--top) + 24px) 16px calc(var(--bot) + 30px)}
.auth .in{max-width:460px;margin:0 auto}
.atabs{display:flex;gap:4px;background:var(--ink);padding:4px;border-radius:8px;margin-bottom:14px}
.atabs button{flex:1;border:0;background:none;color:#cbbfb3;font:800 15px Archivo,sans-serif;padding:10px;border-radius:6px;cursor:pointer}
.atabs button.on{background:var(--yel);color:var(--ink)}
.aerr{color:#b3261e;font-weight:700;font-size:14px;margin-top:10px}
@media(prefers-color-scheme:dark){.aerr{color:var(--yel)}}
[hidden]{display:none!important}

.wr-select{display:flex;gap:8px;margin-bottom:12px}.wr-select select{flex:1;min-width:0}.wr-progress{display:flex;gap:5px;margin:14px 0 8px}.wr-progress button{flex:1;border:0;border-radius:4px;height:8px;background:#51443b;cursor:pointer;padding:0}.wr-progress button.on{background:var(--yel)}.wr-story{min-height:330px;border:2px solid var(--paper);border-radius:12px;padding:22px 16px;background:#221b17;display:flex;flex-direction:column;justify-content:center;overflow-wrap:anywhere}.wr-story .hero{margin:0 4px 12px 0}.wr-story h2{font:400 32px Anton,Impact,sans-serif;margin:0 0 16px;color:var(--yel);text-transform:uppercase}.wr-story .st b{font-size:clamp(22px,6vw,36px)}.wr-story .blk{margin:0 0 12px}.wr-nav{display:flex;gap:10px;margin-top:14px}.wr-nav button{flex:1;min-height:48px;border:2px solid var(--paper);border-radius:8px;background:var(--yel);color:var(--ink);font:800 15px Archivo,sans-serif;cursor:pointer}.wr-nav button:disabled{opacity:.35}.wr-gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.wr-memory{border:1px solid #65584d;background:#2a221d;color:var(--paper);border-radius:8px;overflow:hidden;padding:0;text-align:left;cursor:pointer;font:inherit}.wr-memory img{display:block;width:100%;aspect-ratio:1;object-fit:cover}.wr-memory span{display:block;padding:8px;font-size:13px}.wr-memory small{display:block;color:#cbbfb3;margin-top:4px}.wr-kicker{color:#cbbfb3;font-size:13px;margin-bottom:12px}#photoView{z-index:12}
.history-more{display:block;width:100%;margin-top:12px;min-height:44px;padding:10px 12px;background:var(--yel);color:var(--ink);border:2px solid var(--ink);border-radius:6px;box-shadow:3px 3px 0 var(--ink);font:800 15px Archivo,sans-serif;cursor:pointer}.history-more:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.share-box{margin-top:16px}.share-box .h{margin-bottom:6px}.share-box .chips{margin-top:8px;max-height:220px;overflow:auto}.share-box .chip{text-align:left}.share-box .share-info{font-size:13px;color:var(--mut);margin:0 0 8px}.share-note{font-size:12px;color:var(--mut);font-weight:700;display:block;margin-top:4px}.share-choice{margin-top:8px}.share-choice input{margin-bottom:6px}.share-choice .chip.on{background:var(--yel);color:var(--ink)}

/* v28: three distinct tickets on the drink entry screen */
#v-log>.tk{margin-bottom:20px}
#v-log .drink-card .section-title,#v-log .context-card .section-title{margin-top:20px;padding-top:16px;border-top:1px dashed var(--mut)}
#v-log .context-card .when{margin-top:0;padding-top:0;border-top:0}
#v-log .memory-card .share-box{margin-top:0}
#v-log .memory-card .photo-box{margin-top:20px;padding-top:16px;border-top:1px dashed var(--mut)}
/* Fixed registration action, aligned with the navigation dock. */
.dock{flex-direction:column;align-items:center;gap:10px}
.dock > #add{pointer-events:auto;display:block;flex:none;width:100%;max-width:420px;margin:0;border:2px solid var(--ink);background:var(--ink);color:var(--yel);font:400 24px/1.1 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:14px 12px;border-radius:8px;box-shadow:0 4px 0 var(--yel)}
.dock > #add:active{transform:translateY(2px);box-shadow:0 2px 0 var(--yel)}
body.log-dock-active .wrap{padding-bottom:max(calc(var(--bot) + 166px),var(--log-dock-space,0px))}
body.log-dock-active #toast{bottom:max(calc(var(--bot) + 166px),var(--log-dock-space,0px))}

.comment-box{margin-top:20px;padding-top:16px;border-top:1px dashed var(--mut)}.comment-box textarea{display:block;width:100%;min-height:88px;resize:vertical;border:2px solid var(--line);border-radius:6px;padding:11px;background:var(--paper2);color:var(--fg);font:16px/1.4 Archivo,system-ui,sans-serif}.entry-comment{display:block;white-space:pre-wrap;overflow-wrap:anywhere;font:400 13px/1.45 Archivo,system-ui,sans-serif;margin-top:6px}.wr-memory .entry-comment{padding:0;margin-top:6px;color:var(--paper)}.wr-note{border:1px solid #65584d;border-radius:8px;padding:12px;margin-bottom:10px;overflow-wrap:anywhere}.wr-note .entry-comment{color:var(--paper)}

.history-tools{display:grid;gap:10px;margin-bottom:12px}.cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}.cal-grid>b{font:800 12px/1.3 Archivo,sans-serif;text-align:center;white-space:nowrap;padding:2px 0}.cal-grid button{min-height:38px;border:1px solid var(--line);border-radius:5px;background:var(--paper2);color:var(--fg);font:700 13px Archivo,sans-serif}.cal-grid button.mark{border:2px solid var(--line)}.cal-grid button.on{background:var(--yel);color:var(--ink)}.cal-grid small{display:block;font-size:9px}.hist-edit{border:1px solid var(--line);border-radius:5px;background:var(--paper2);color:var(--fg);padding:7px;font-weight:700}.album-item{overflow-wrap:anywhere}.album-item img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:5px}.dock button{min-width:0;font-size:11px;padding:8px 3px}.edit-form{display:grid;gap:8px}.edit-form label{font-size:13px;font-weight:700}.edit-form textarea{width:100%}

.history-tools{grid-template-columns:minmax(0,1fr)}
#histMonth{display:block;width:100%;max-width:100%;min-width:0;min-height:48px;appearance:none;-webkit-appearance:none;text-align:center;font-weight:800;color:var(--fg);background:var(--paper2);box-sizing:border-box;margin:0;padding:10px 8px}
#histMonth::-webkit-date-and-time-value{text-align:center;margin:0;min-width:0}
#histMonth::-webkit-datetime-edit{padding:0;display:inline-block;max-width:100%}
#deleteAccountBtn{color:#a52525;border:2px solid currentColor;border-radius:6px;padding:12px;margin-top:8px;background:var(--paper2);text-align:center;font-weight:800}
@media(prefers-color-scheme:dark){#deleteAccountBtn{color:#ffaaaa}}

/* v41 — motion only; preserve layout and offline behavior */
button,.photo-pick{transition:transform 150ms ease,background-color 150ms ease,color 150ms ease,box-shadow 150ms ease,border-color 150ms ease;}
button:not(:disabled):active,.photo-pick:active{transform:scale(.965)}
.wr-progress button{transition:background-color 180ms ease}
@keyframes dwFade{from{opacity:0}to{opacity:1}}
@keyframes dwSheet{from{transform:translateY(36px);opacity:.5}to{transform:translateY(0);opacity:1}}
@keyframes dwZoom{from{transform:scale(.94);opacity:0}to{transform:scale(1);opacity:1}}
.sheet:not([hidden]){animation:dwFade 180ms ease both}
.sheet:not([hidden])>div{animation:dwSheet 250ms cubic-bezier(.2,.75,.25,1) both}
#wrapView:not([hidden]){animation:dwFade 200ms ease both}
#photoView:not([hidden]) img{animation:dwZoom 240ms ease-out both}
@media(prefers-reduced-motion:reduce){button,.photo-pick,.wr-progress button{transition:none!important}.sheet:not([hidden]),.sheet:not([hidden])>div,#wrapView:not([hidden]),#photoView:not([hidden]) img{animation:none!important}}
.pref-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}.pref-head .h{margin:0}.pref-edit,.pref-actions button{border:2px solid var(--line);background:var(--paper2);color:var(--fg);border-radius:6px;padding:8px;font:700 13px Archivo,sans-serif;cursor:pointer}.pref-row{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px dashed var(--mut)}.pref-row b{flex:1;overflow-wrap:anywhere}.pref-actions{display:flex;gap:5px;flex-wrap:wrap}.pref-dialog{margin:auto;max-height:85dvh;overflow:auto;width:min(92vw,440px)}.pref-dialog::backdrop{background:#0009}.pref-measure{display:grid;grid-template-columns:1fr 90px 40px;gap:6px;margin:8px 0}.pref-measure button{border:2px solid var(--line);border-radius:6px;background:var(--paper2);color:var(--fg)}#drinkSuggestion{margin-top:12px;padding:10px;border:2px dashed var(--line);border-radius:6px} #care .care-row{display:flex;gap:10px}#care .care-row>div{flex:1;background:var(--paper2);border:2px solid var(--line);border-radius:6px;padding:8px;text-align:center}
#care .care-row b{display:block;font:400 26px/1 Anton,Impact,sans-serif}#care .care-row span{font-size:12px;color:var(--mut)}
.care-bar{height:12px;border:2px solid var(--line);border-radius:6px;margin-top:12px;overflow:hidden;background:var(--paper2)}.care-bar u{display:block;height:100%;background:#2f7d6d}
.care-bar.near u{background:var(--yel)}.care-bar.over u{background:var(--red)}.care-msg{margin:6px 0 0;font-size:14px}
#care a,.adult-check a{color:inherit;font-weight:700}
.adult-check{display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:12px 0 4px;line-height:1.35}.adult-check input{width:20px;height:20px;flex:none;margin:0}
.member-safety{display:block;font-size:12px;margin-top:2px}.member-safety .lnk{font-size:12px;padding:0}
a.mi{text-decoration:none;color:inherit}
.chat-box{max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:2px 2px 6px;overscroll-behavior:contain}
.msg{background:var(--paper2);border:2px solid var(--line);border-radius:8px;padding:6px 10px;max-width:88%;align-self:flex-start}
.msg.me{align-self:flex-end;background:var(--yel);color:var(--ink)}.msg>div{display:flex;gap:8px;align-items:baseline}.msg small{font-size:11px;opacity:.7}
.msg p{margin:2px 0 0;overflow-wrap:anywhere;white-space:pre-wrap}.msg-acts{display:flex;gap:10px}.msg-acts .lnk{font-size:11px;padding:0;margin:0}
.chat-quick{margin:8px 0}.msg-act{align-self:center;font-size:13px;color:var(--mut);text-align:center;padding:2px 8px}.msg-act small{opacity:.8}.msg-act .lnk{font-size:13px;padding:0 4px}
.group-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 10px}.group-head .h{font-size:30px;margin:0;color:var(--paper);text-shadow:2px 2px 0 var(--ink);overflow-wrap:anywhere}.group-head span{color:var(--paper);font-weight:700;font-size:14px;opacity:.9}
.group-tabs{position:sticky;top:calc(var(--top) + 6px);z-index:5}.chat-quick .chip{font-size:13px}
.welcome-card{text-align:center}.welcome-card p{font-size:17px}.welcome-icon{font-size:56px;line-height:1;margin:6px 0 10px}
.welcome-dots{display:flex;gap:8px;justify-content:center;margin:14px 0 4px}.welcome-dots i{width:10px;height:10px;border-radius:50%;border:2px solid var(--line);background:transparent}.welcome-dots i.on{background:var(--fg)}
.welcome-card .lnk{display:block;width:100%;text-align:center}
#modal{z-index:30;background:rgba(22,17,14,.6)}#modal .in{margin-top:12vh}#adminView{z-index:25}
.report-kinds{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.report-kinds .chip{cursor:pointer}.report-kinds input{margin:0 4px 0 0}
.admin-top{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.admin-top small{color:var(--mut)}
.admin-msg{background:var(--paper2);border-left:4px solid var(--line);padding:6px 10px;margin:6px 0;overflow-wrap:anywhere}.admin-acts{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px}
</style>
</head>
<body class="log-dock-active">
<div class="wrap">
  <header class="top">
    <div class="brand">Drinking<br>Wrapped<small id="hello">Anotá lo que tomás</small></div>
    <button class="icon" id="menuBtn" aria-label="Menú">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
  </header>
  <div id="warn"></div>

  <section id="v-log">
    <div class="tk drink-card">
      <div class="pref-head"><h2 class="h">¿Qué tomaste?</h2><button class="pref-edit" id="editDrinks" type="button">Editar ✎</button></div>
      <div class="tiles" id="tiles"></div><div id="drinkSuggestion" hidden></div>
      <div id="otroBox" hidden><label class="l" for="otro">Otro trago</label><input id="otro" placeholder="Ej: Aperol spritz" autocomplete="off" maxlength="60"></div>
      <div class="pref-head section-title"><h2 class="h">¿De cuánto?</h2><button class="pref-edit" id="editMeasures" type="button">Editar ✎</button></div>
      <div class="chips" id="sizes"></div>
      <div id="mlBox" hidden><input id="ml-other" type="number" inputmode="numeric" min="10" max="5000" placeholder="Mililitros, ej: 600" style="margin-top:8px"></div>
      <h2 class="h section-title">¿Cuántos vasos?</h2>
      <div class="qty"><button id="m" aria-label="Menos">−</button><b id="qty">1</b><button id="p" aria-label="Más">+</button></div>
    </div>
    <div class="tk context-card">
      <div class="pref-head"><h2 class="h">¿Dónde?</h2><button class="pref-edit" id="editPlaces" type="button">Editar ✎</button></div>
      <div class="chips" id="places"></div>
      <div id="placeBox" hidden><input id="place-other" placeholder="Ej: Casa de Juan" autocomplete="off" maxlength="100" style="margin-top:8px"></div>
      <h2 class="h section-title">¿Cuándo?</h2>
      <div class="when"><span> <b id="whenTxt">ahora</b></span><button class="lnk" id="whenBtn">Cambiar</button></div>
      <div class="dt" id="dtBox" hidden><input id="fecha" type="date" aria-label="Fecha"><input id="hora" type="time" aria-label="Hora"></div>
    </div>
    <div class="tk memory-card">
      <div class="share-box">
        <h2 class="h">¿Con quién? <small>opcional</small></h2>
        <p class="share-info">Elegí con quién estabas.</p>
        <button type="button" class="history-more" id="shareOpen" aria-expanded="false">Elegir acompañantes ↓</button>
        <div class="share-choice" id="shareChoice" hidden><input id="shareSearch" placeholder="Buscar amigos…" aria-label="Buscar acompañantes" autocomplete="off"><div id="shareGroupsBox" hidden><h3 class="h" style="font-size:18px;margin-top:14px">Grupos</h3><div id="shareGroups" class="chips"></div><p class="share-info">Elegí un grupo para seleccionar a sus integrantes.</p></div><div id="sharePeople" class="chips"></div><p class="share-info" id="shareHint" role="status"></p><button type="button" class="history-more" id="customPersonOpen">+ Otro</button><div id="customPersonBox" hidden class="row" style="margin-top:8px"><input id="customPersonName" maxlength="60" placeholder="Nombre del acompañante" aria-label="Nombre del acompañante" autocomplete="off"><button type="button" id="customPersonAdd">Agregar</button></div><div id="customPeople" class="chips"></div><div id="creditBox" hidden style="margin-top:12px"><h3 class="h" style="font-size:18px">Sumar a otras cuentas</h3><p class="share-info">Opcional · Elegí quién tomó lo mismo. Se acredita la misma cantidad y lugar, sin compartir la foto.</p><div id="creditPeople" class="chips"></div></div></div>
      </div>
      <div class="photo-box">
        <h2 class="h">Foto del trago <small>opcional</small></h2>
        <label class="photo-pick" for="drinkPhoto" id="photoPick">📷 Agregar foto</label>
        <input id="drinkPhoto" type="file" accept="image/*" hidden>
        <img id="photoPreview" class="photo-preview" alt="Vista previa de tu foto" hidden>
        <button type="button" class="lnk" id="removePhoto" hidden>Quitar foto</button>
        <small class="mut" style="display:block;margin-top:6px">Privada · Se sincroniza con tu cuenta.</small>
      </div>
      <div class="comment-box"><h2 class="h"><label for="drinkComment">Comentario</label> <small>opcional</small></h2><textarea id="drinkComment" maxlength="500" rows="3" placeholder="¿Algo para recordar de este momento?"></textarea><small class="mut">Privado · Se guarda con tu trago.</small></div>
    </div>
    <div class="tk" id="care"></div>
    <div class="tk rc" id="list"></div>
  </section>

  <section id="v-hist" hidden>
    <div class="tk"><h2 class="h">Historial y recuerdos</h2><div class="seg" id="histMode"><button data-hmode="calendar" class="on">Calendario</button><button data-hmode="album">Álbum</button></div><div class="history-tools"><input type="month" id="histMonth" aria-label="Mes"><input id="histSearch" placeholder="Buscar lugar, trago o acompañante" aria-label="Buscar recuerdos"></div><div id="histCal"></div></div><div class="tk" id="histResults"></div>
  </section>
  <section id="v-gr" hidden>
    <div id="gerr"></div>
    <div id="gr"></div><div id="friendsPanel" hidden></div>
  </section>
</div>

<div class="over" id="photoView" hidden role="dialog" aria-label="Foto del trago"><div class="in"><button class="lnk" id="closePhoto">← Cerrar foto</button><img id="fullPhoto" alt="Foto del trago"></div></div>
<nav class="dock">
  <button class="big log-submit" id="add">Sumar trago</button>
  <div>
  <button id="t-log" class="on" data-v="log"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M6 3h12l-1.5 17a1 1 0 0 1-1 .9h-7a1 1 0 0 1-1-.9z"/><path d="M6.6 9h10.8"/></svg>Cargar</button>
  <button id="t-hist" data-v="hist"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>Historial</button>
  <button id="t-gr" data-v="gr"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.3c2.3.2 4 1.7 4.5 4.7"/></svg>Grupos</button>
  <button id="t-wr" data-v="wr"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h16M6 16V9M12 16V4M18 16v-5"/></svg>Wrapped</button>
</div></nav>

<div class="sheet" id="sheet" hidden><div role="dialog" aria-modal="true" aria-labelledby="menuHeading">
  <div id="menuMain">
    <h2 class="h" id="menuHeading">Menú principal</h2>
    <button class="mi menu-link" id="openWr" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16M6 16V9M12 16V4M18 16v-5"/></svg><div>Mi Wrapped<span>Tus recuerdos del mes y del año</span></div><b aria-hidden="true">›</b></button>
    <button class="mi menu-link" id="openSettings"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3"/><circle cx="12" cy="12" r="8"/></svg><div>Configuración<span>Tu perfil y tus datos</span></div><b aria-hidden="true">›</b></button>
    <button class="mi menu-link" id="openAdmin" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/></svg><div>Panel de admin<span>Reportes y cuentas</span></div><b aria-hidden="true">›</b></button>
    <a class="mi menu-link" href="legal.html#cuidarte"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.5-7-11a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 6.5-7 11-7 11z"/></svg><div>Cuidarte<span>Ayuda, línea 141 y consejos</span></div><b aria-hidden="true">›</b></a>
    <a class="mi menu-link" href="legal.html#privacidad"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><div>Privacidad y términos<span>Qué guardamos y cómo borrarlo</span></div><b aria-hidden="true">›</b></a>
    <button class="mi menu-link" id="logoutBtn" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4v16h6M10 12h10m-4-4 4 4-4 4"/></svg><div>Cerrar sesión<span id="logoutSub"></span></div></button>
    <button class="mi close-action" id="closeSheet">Cerrar</button>
  </div>
  <div id="menuSettings" hidden>
    <button type="button" class="group-back" id="settingsBack">← Atrás</button>
    <h2 class="h" id="settingsHeading" tabindex="-1">Configuración</h2>
    <h3 class="settings-label">Mi perfil</h3><div class="mi menu-link"><label for="appLanguage" style="flex:1" data-i18n="Idioma">Idioma</label><select id="appLanguage" aria-label="Idioma" style="width:auto;max-width:60%"><option value="es">Español</option><option value="en">English</option><option value="pt">Português</option><option value="it">Italiano</option><option value="fr">Français</option><option value="de">Deutsch</option></select></div>
    <button class="mi menu-link" id="renameBtn" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><div>Cambiar mi nombre<span id="renameSub"></span></div></button>
    <button class="mi menu-link" id="sharePref" type="button"><div>Tragos compartidos<span id="sharePrefStatus">Recibir registros automáticamente</span></div><b aria-hidden="true" id="sharePrefIcon">✓</b></button>
    <h3 class="settings-label">Mis datos</h3>
    <div class="mi menu-link settings-status"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a5 5 0 0 1-1-10 6 6 0 0 1 11-2 6 6 0 0 1 1 12H7"/><path d="m9 12 3 3 4-4"/></svg><div>Sincronización automática<span id="settingsSync" role="status">Tus registros están asociados a tu cuenta.</span></div></div>
    <button class="mi menu-link" id="exp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg><div>Descargar backup<span>Guardá una copia de tus recuerdos.</span></div></button>
    <button class="mi menu-link" id="importBackup" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5"/></svg><div>Cargar backup<span>Recuperá tus registros anteriores.</span></div></button>
    <input id="imp" type="file" accept=".json,application/json" hidden>
    <h3 class="settings-label">Cuenta</h3>
    <button class="mi" id="deleteAccountBtn" type="button">Eliminar cuenta definitivamente</button>
    <form id="deleteAccountForm" hidden style="margin-top:12px"><p>Se eliminarán tu cuenta, historial, fotos y comentarios de la nube. Saldrás de tus grupos y amistades. Los registros independientes de otras personas no se eliminan. Esta acción no se puede deshacer.</p><label class="l" for="deletePassword">Confirmá tu contraseña</label><input id="deletePassword" type="password" autocomplete="current-password" required><button class="big" type="submit">Eliminar mi cuenta</button><button class="lnk" id="cancelDelete" type="button">Cancelar</button><p id="deleteError" role="status"></p></form>
  </div>
</div></div>

<div class="over" id="wrapView" hidden><div class="in">
  <div class="top"><div class="brand" style="color:var(--yel)">Mi Wrapped</div><button class="icon" id="closeWr" aria-label="Cerrar">✕</button></div>
  <div class="seg" id="wrMode"><button type="button" class="on" data-mode="month" aria-pressed="true">Mensual</button><button type="button" data-mode="year" aria-pressed="false">Anual</button></div>
  <div class="wr-select"><select id="year" aria-label="Año"></select><select id="wrMonth" aria-label="Mes"></select></div>
  <div id="wr"></div><button class="history-more" id="exportStory">Compartir esta historia</button>
</div></div>

<div class="auth" id="modal" hidden><div class="in"><div class="tk" id="modalCard" role="dialog" aria-modal="true"></div></div></div>
<div class="auth" id="adminView" hidden><div class="in"><button class="group-back" id="closeAdmin">← Volver</button><div id="adminBody"></div></div></div>

<div class="auth" id="welcome" hidden><div class="in">
  <div class="brand" style="font-size:52px;margin:6px 0 18px">Drinking<br>Wrapped</div>
  <div class="tk welcome-card" id="welcomeCard" aria-live="polite"></div>
</div></div>

<div class="auth" id="auth" hidden><div class="in">
  <div class="brand" style="font-size:52px;margin:6px 0 18px">Drinking<br>Wrapped<small style="font-size:14px">Anotá lo que tomás. Guardá tus recuerdos.</small></div>
  <div class="tk" id="authCard"></div>
</div></div>

<div id="toast" role="status"></div>

<script>
(()=>{const dict={"Idioma": ["Language", "Idioma", "Lingua", "Langue", "Sprache"], "Configuración": ["Settings", "Configurações", "Impostazioni", "Paramètres", "Einstellungen"], "Mi perfil": ["My profile", "Meu perfil", "Il mio profilo", "Mon profil", "Mein Profil"], "Mis datos": ["My data", "Meus dados", "I miei dati", "Mes données", "Meine Daten"], "Cuenta": ["Account", "Conta", "Account", "Compte", "Konto"], "Menú principal": ["Main menu", "Menu principal", "Menu principale", "Menu principal", "Hauptmenü"], "Menú": ["Menu", "Menu", "Menu", "Menu", "Menü"], "← Atrás": ["← Back", "← Voltar", "← Indietro", "← Retour", "← Zurück"], "Cerrar": ["Close", "Fechar", "Chiudi", "Fermer", "Schließen"], "Cerrar sesión": ["Log out", "Sair", "Esci", "Se déconnecter", "Abmelden"], "Cambiar mi nombre": ["Change my name", "Alterar meu nome", "Cambia nome", "Changer mon nom", "Namen ändern"], "Tragos compartidos": ["Shared drinks", "Bebidas compartilhadas", "Drink condivisi", "Boissons partagées", "Geteilte Getränke"], "Recibir registros automáticamente": ["Receive entries automatically", "Receber registros automaticamente", "Ricevi registrazioni automaticamente", "Recevoir les entrées automatiquement", "Einträge automatisch erhalten"], "Recibir automáticamente · Activado": ["Receive automatically · On", "Receber automaticamente · Ativado", "Ricezione automatica · Attiva", "Réception automatique · Activée", "Automatisch empfangen · An"], "Recibir automáticamente · Desactivado": ["Receive automatically · Off", "Receber automaticamente · Desativado", "Ricezione automatica · Disattiva", "Réception automatique · Désactivée", "Automatisch empfangen · Aus"], "Sincronización automática": ["Automatic sync", "Sincronização automática", "Sincronizzazione automatica", "Synchronisation automatique", "Automatische Synchronisierung"], "Descargar backup": ["Download backup", "Baixar backup", "Scarica backup", "Télécharger la sauvegarde", "Backup herunterladen"], "Cargar backup": ["Import backup", "Importar backup", "Importa backup", "Importer la sauvegarde", "Backup importieren"], "Eliminar cuenta definitivamente": ["Delete account permanently", "Excluir conta permanentemente", "Elimina account definitivamente", "Supprimer définitivement le compte", "Konto dauerhaft löschen"], "Confirmá tu contraseña": ["Confirm your password", "Confirme sua senha", "Conferma la password", "Confirmez votre mot de passe", "Passwort bestätigen"], "Eliminar mi cuenta": ["Delete my account", "Excluir minha conta", "Elimina il mio account", "Supprimer mon compte", "Mein Konto löschen"], "Cancelar": ["Cancel", "Cancelar", "Annulla", "Annuler", "Abbrechen"], "Tu perfil y tus datos": ["Your profile and data", "Seu perfil e dados", "Il tuo profilo e dati", "Votre profil et vos données", "Dein Profil und deine Daten"], "¿Qué tomaste?": ["What did you drink?", "O que você bebeu?", "Cosa hai bevuto?", "Qu'as-tu bu ?", "Was hast du getrunken?"], "¿De cuánto?": ["What size?", "Qual tamanho?", "Quale formato?", "Quelle contenance ?", "Welche Größe?"], "¿Cuántos vasos?": ["How many glasses?", "Quantos copos?", "Quanti bicchieri?", "Combien de verres ?", "Wie viele Gläser?"], "¿Dónde?": ["Where?", "Onde?", "Dove?", "Où ?", "Wo?"], "¿Cuándo?": ["When?", "Quando?", "Quando?", "Quand ?", "Wann?"], "¿Con quién?": ["With whom?", "Com quem?", "Con chi?", "Avec qui ?", "Mit wem?"], "Editar ✎": ["Edit ✎", "Editar ✎", "Modifica ✎", "Modifier ✎", "Bearbeiten ✎"], "Otro trago": ["Other drink", "Outra bebida", "Altro drink", "Autre boisson", "Anderes Getränk"], "Otro": ["Other", "Outro", "Altro", "Autre", "Andere"], "+ Otro": ["+ Other", "+ Outro", "+ Altro", "+ Autre", "+ Andere"], "ahora": ["now", "agora", "adesso", "maintenant", "jetzt"], "Cambiar": ["Change", "Alterar", "Cambia", "Modifier", "Ändern"], "opcional": ["optional", "opcional", "facoltativo", "facultatif", "optional"], "Elegí con quién estabas.": ["Choose who you were with.", "Escolha com quem estava.", "Scegli con chi eri.", "Choisis avec qui tu étais.", "Wähle deine Begleitung."], "Elegir acompañantes ↓": ["Choose companions ↓", "Escolher acompanhantes ↓", "Scegli accompagnatori ↓", "Choisir les accompagnants ↓", "Begleitung wählen ↓"], "Foto del trago": ["Drink photo", "Foto da bebida", "Foto del drink", "Photo de la boisson", "Getränkefoto"], "📷 Agregar foto": ["📷 Add photo", "📷 Adicionar foto", "📷 Aggiungi foto", "📷 Ajouter une photo", "📷 Foto hinzufügen"], "Quitar foto": ["Remove photo", "Remover foto", "Rimuovi foto", "Retirer la photo", "Foto entfernen"], "Comentario": ["Comment", "Comentário", "Commento", "Commentaire", "Kommentar"], "Sumar trago": ["Log drink", "Registrar bebida", "Registra drink", "Ajouter une boisson", "Getränk erfassen"], "Cargar": ["Log", "Registrar", "Registra", "Ajouter", "Erfassen"], "Historial": ["History", "Histórico", "Cronologia", "Historique", "Verlauf"], "Grupos": ["Groups", "Grupos", "Gruppi", "Groupes", "Gruppen"], "Historial y recuerdos": ["History and memories", "Histórico e lembranças", "Cronologia e ricordi", "Historique et souvenirs", "Verlauf und Erinnerungen"], "Calendario": ["Calendar", "Calendário", "Calendario", "Calendrier", "Kalender"], "Álbum": ["Album", "Álbum", "Album", "Album", "Album"], "Buscar lugar, trago o acompañante": ["Search place, drink or companion", "Buscar local, bebida ou acompanhante", "Cerca luogo, drink o persona", "Chercher lieu, boisson ou personne", "Ort, Getränk oder Begleitung suchen"], "Mi Wrapped": ["My Wrapped", "Meu Wrapped", "Il mio Wrapped", "Mon Wrapped", "Mein Wrapped"], "Mensual": ["Monthly", "Mensal", "Mensile", "Mensuel", "Monatlich"], "Anual": ["Yearly", "Anual", "Annuale", "Annuel", "Jährlich"], "Año": ["Year", "Ano", "Anno", "Année", "Jahr"], "Mes": ["Month", "Mês", "Mese", "Mois", "Monat"], "Compartir esta historia": ["Share this story", "Compartilhar esta história", "Condividi questa storia", "Partager cette story", "Diese Story teilen"], "Cerveza": ["Beer", "Cerveja", "Birra", "Bière", "Bier"], "Fernet con coca": ["Fernet and cola", "Fernet com cola", "Fernet e cola", "Fernet-cola", "Fernet mit Cola"], "Vino": ["Wine", "Vinho", "Vino", "Vin", "Wein"], "Vino con pomelo": ["Wine and grapefruit soda", "Vinho com refrigerante de toranja", "Vino e soda al pompelmo", "Vin et soda au pamplemousse", "Wein mit Grapefruitlimonade"], "Casa": ["Home", "Casa", "Casa", "Maison", "Zuhause"], "Pre": ["Pre-party", "Esquenta", "Pre-serata", "Avant-soirée", "Vorglühen"], "Boliche": ["Nightclub", "Balada", "Discoteca", "Boîte de nuit", "Nachtclub"], "Joda": ["Party", "Festa", "Festa", "Fête", "Party"], "Vaso": ["Glass", "Copo", "Bicchiere", "Verre", "Glas"], "Vaso grande": ["Large glass", "Copo grande", "Bicchiere grande", "Grand verre", "Großes Glas"], "Copa": ["Wine glass", "Taça", "Calice", "Verre à vin", "Weinglas"], "Lata": ["Can", "Lata", "Lattina", "Canette", "Dose"], "Porrón": ["Small bottle", "Garrafa pequena", "Bottiglietta", "Petite bouteille", "Kleine Flasche"], "Pinta": ["Pint", "Pint", "Pinta", "Pinte", "Pint"], "Litro": ["Liter", "Litro", "Litro", "Litre", "Liter"], "Jarra": ["Pitcher", "Jarra", "Caraffa", "Pichet", "Krug"], "Botella": ["Bottle", "Garrafa", "Bottiglia", "Bouteille", "Flasche"], "Medida": ["Measure", "Dose", "Misura", "Dose", "Maß"], "Doble": ["Double", "Duplo", "Doppio", "Double", "Doppelt"], "Agregar": ["Add", "Adicionar", "Aggiungi", "Ajouter", "Hinzufügen"], "Guardar": ["Save", "Salvar", "Salva", "Enregistrer", "Speichern"], "Entrar": ["Log in", "Entrar", "Accedi", "Se connecter", "Anmelden"], "Crear cuenta": ["Create account", "Criar conta", "Crea account", "Créer un compte", "Konto erstellen"], "Contraseña": ["Password", "Senha", "Password", "Mot de passe", "Passwort"], "¿Olvidaste tu contraseña?": ["Forgot your password?", "Esqueceu sua senha?", "Password dimenticata?", "Mot de passe oublié ?", "Passwort vergessen?"], "Recuperar contraseña": ["Reset password", "Recuperar senha", "Recupera password", "Réinitialiser le mot de passe", "Passwort zurücksetzen"], "Tu Wrapped": ["Your Wrapped", "Seu Wrapped", "Il tuo Wrapped", "Ton Wrapped", "Dein Wrapped"], "Tu trago favorito": ["Your favorite drink", "Sua bebida favorita", "Il tuo drink preferito", "Ta boisson préférée", "Dein Lieblingsgetränk"], "Tus tragos": ["Your drinks", "Suas bebidas", "I tuoi drink", "Tes boissons", "Deine Getränke"], "Tus lugares": ["Your places", "Seus lugares", "I tuoi luoghi", "Tes lieux", "Deine Orte"], "Tu calendario": ["Your calendar", "Seu calendário", "Il tuo calendario", "Ton calendrier", "Dein Kalender"], "Mes a mes": ["Month by month", "Mês a mês", "Mese per mese", "Mois par mois", "Monat für Monat"], "vasos registrados": ["glasses logged", "copos registrados", "bicchieri registrati", "verres enregistrés", "Erfasste Gläser"], "días con registros": ["days with entries", "dias com registros", "giorni con registrazioni", "jours avec entrées", "Tage mit Einträgen"], "vasos por día registrado": ["glasses per logged day", "copos por dia registrado", "bicchieri per giorno registrato", "verres par jour enregistré", "Gläser pro erfasstem Tag"], "← Anterior": ["← Previous", "← Anterior", "← Precedente", "← Précédent", "← Zurück"], "Siguiente →": ["Next →", "Próximo →", "Avanti →", "Suivant →", "Weiter →"], "Volver al inicio": ["Back to start", "Voltar ao início", "Torna all'inizio", "Retour au début", "Zurück zum Anfang"], "Registros del mes": ["Monthly entries", "Registros do mês", "Registrazioni del mese", "Entrées du mois", "Monatseinträge"], "Anotá lo que tomás": ["Track your drinks", "Registre suas bebidas", "Registra i tuoi drink", "Note tes boissons", "Erfasse deine Getränke"]};const langs=['en','pt','it','fr','de'];let lang='es';try{lang=localStorage.getItem('dw-language')||'es'}catch(e){}if(!['es',...langs].includes(lang))lang='es';
window.dwT=(key)=>dict[key]?.[langs.indexOf(lang)]||key;
const staticNodes=[];const attrs=[];const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walk.nextNode()){const n=walk.currentNode;if(n.parentElement.closest('script,style,option,textarea'))continue;const k=n.nodeValue.trim();if(Object.hasOwn(dict,k))staticNodes.push([n,n.nodeValue,k]);}for(const el of document.querySelectorAll('[placeholder],[aria-label]'))for(const a of ['placeholder','aria-label']){const k=el.getAttribute(a);if(k&&Object.hasOwn(dict,k))attrs.push([el,a,k]);}
function apply(){document.documentElement.lang=lang;for(const [n,raw,k] of staticNodes)n.nodeValue=raw.replace(k,window.dwT(k));for(const [el,a,k] of attrs)el.setAttribute(a,window.dwT(k));document.getElementById('appLanguage').value=lang;}
apply();document.getElementById('appLanguage').addEventListener('change',e=>{try{localStorage.setItem('dw-language',e.target.value)}catch(err){}lang=e.target.value;apply();window.dispatchEvent(new Event('dw-language-change'));});})();
</script>
<script>
{
const DEF=["Cerveza","Fernet con coca","Vino","Vino con pomelo","Gin tonic","Campari","Whisky","Shot"];
const PLACES=["Casa","Pre","Boliche","Joda","Bar"];
const K="drinking-wrapped-v1",MK="drinking-wrapped-me";
// En la app de iPhone (Capacitor) la página no vive en el dominio web: el servidor y los links van a la web.
const WEB="https://drinking-wrapped.vercel.app";
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())||!/^https?:$/.test(location.protocol);
const API_BASE=NATIVE?WEB:"";
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const MESL=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIA=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const COL=["#e4382a","#ffd23f","#16110e","#2f7d6d","#f28c28","#6c4bd8","#e879a6","#8bc34a","#3d6fd1","#9a8f80"];
const SIZES={
  "Cerveza":[["Lata",473],["Porrón",330],["Pinta",500],["Litro",1000]],
  "Fernet con coca":[["Vaso",350],["Vaso grande",500],["Jarra",1000]],
  "Vino":[["Copa",150],["Vaso",250],["Botella",750]],
  "Vino con pomelo":[["Vaso",350],["Vaso grande",500],["Jarra",1000]],
  "Whisky":[["Medida",60],["Doble",120]],
  "Shot":[["Shot",40],["Doble",80]],
  "_":[["Vaso",300],["Vaso grande",500],["Jarra",1000]]
};
function cleanPrefs(p){
 const name=(v,n)=>typeof v==='string'?v.normalize('NFC').trim().replace(/\s+/g,' ').slice(0,n):'';
 const unique=(a,n,max)=>{const seen=new Set();return (Array.isArray(a)?a:[]).map(x=>name(x,n)).filter(x=>x&&!['otro','+ otro','__otro'].includes(x.toLowerCase())&&!seen.has(x.toLowerCase())&&seen.add(x.toLowerCase())).slice(0,max)};
 const drinks=unique(p?.drinks,60,30),places=unique(p?.places,100,30);
 const measures=(Array.isArray(p?.measures)?p.measures:[]).slice(0,30).flatMap(v=>{const d=name(v?.drink,60);const sizes=(Array.isArray(v?.sizes)?v.sizes:[]).slice(0,8).flatMap(x=>{const n=name(x?.[0],30),m=Number(x?.[1]);return n&&Number.isInteger(m)&&m>=10&&m<=5000?[[n,m]]:[]});return d&&sizes.length?[{drink:d,sizes}]:[]});
 return {drinks,places,measures,dismissed:unique(p?.dismissed,60,100)};
}
const suggestedSizes={"aperol spritz":[["Copa",250],["Vaso",350]],mojito:[["Vaso",300],["Vaso grande",500]],gancia:[["Vaso",350],["Vaso grande",500]],champagne:[["Copa",150],["Copa grande",200]],tequila:[["Shot",40],["Doble",80]],margarita:[["Copa",200],["Vaso",300]],"vodka con jugo":[["Vaso",350],["Vaso grande",500]],negroni:[["Vaso",100],["Vaso grande",150]]};
const defaultPrefs=()=>({drinks:[...DEF],places:[...PLACES],measures:[],dismissed:[]});
const prefs=()=>activeState?.prefs||defaultPrefs();
// Graduación aproximada (% de alcohol del vaso servido). Es una estimación.
const ABV={"cerveza":5,"fernet con coca":10,"fernet":10,"vino":12.5,"vino con pomelo":6,"gin tonic":8,"campari":8,"whisky":40,"shot":35,"vodka":40,"ron":38,"tequila":38,"sidra":5,"champagne":12,"espumante":12,"aperol":8,"aperol spritz":8};
const abvOf=d=>ABV[String(d||"").toLowerCase()]??8;
// 1 trago estándar = 10 g de alcohol puro.
const unitsOf=l=>Number(l.qty||1)*Number(l.ml||defMl(l.drink))*abvOf(l.drink)/100*0.789/10;
const fmtU=u=>(Math.round(u*10)/10).toString().replace(".",",");
function dryDays(period,used){const t=ds(new Date());const y=+period.slice(0,4);let s,e;if(period.length===7){const m=+period.slice(5,7);s=new Date(y,m-1,1,12);e=new Date(y,m,0,12)}else{s=new Date(y,0,1,12);e=new Date(y,11,31,12)}const end=ds(e)<t?e:new Date(t+"T12:00:00");if(end<s)return 0;return Math.max(0,Math.round((end-s)/864e5)+1-used)}
const baseSizes=d=>Object.hasOwn(SIZES,d)?SIZES[d]:Object.hasOwn(suggestedSizes,d.toLowerCase())?suggestedSizes[d.toLowerCase()]:SIZES._;
const sizesOf=d=>prefs().measures.find(x=>x.drink.toLowerCase()===d.toLowerCase())?.sizes||baseSizes(d);
const defMl=d=>sizesOf(d)[0][1];
const fmtMl=ml=>ml>=1000?(ml/1000).toString().replace(".",",")+" L":ml+" ml";
const fmtL=ml=>(Math.round(ml/100)/10).toFixed(1).replace(".",",");
const $=s=>document.querySelector(s);
const tr=window.dwT;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ds=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const hm=d=>String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
const dmy=s=>s.split("-").reverse().join("/");
const pct=(v,T)=>T?Math.round(v/T*100)+"%":"0%";

let log=[],storageOk=true,sel="Cerveza",otro=false,place="",qty=1,customWhen=false,me=null,size=0;
try{log=JSON.parse(localStorage.getItem(K)||"[]");if(!Array.isArray(log))log=[]}catch(e){storageOk=false}
try{me=JSON.parse(localStorage.getItem(MK)||"null")}catch(e){}
const G={metric:"v",list:null,cur:null,data:null,per:"w",off:0,who:null,pendingJoin:null,fresh:false};

let tT;function toast(m,ms=2200){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tT);tT=setTimeout(()=>t.classList.remove("on"),ms)}
// Each account has its own durable offline history and outbox in IndexedDB.
let dbPromise, syncMessage="", ready=false, activeState=null;
function database(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
    const req=indexedDB.open("drinking-wrapped-offline",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("accounts");
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });return dbPromise;
}
const emptyState=()=>({entries:[],dirty:[],deleted:[]});
async function accountTx(id,change){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("accounts","readwrite"),store=tx.objectStore("accounts"),req=store.get(id);let result;
    req.onsuccess=()=>{try{result=change(req.result||null);store.put(result,id)}catch(e){tx.abort();reject(e)}};
    tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("No se pudo guardar"));
  });
}
function setState(state){activeState=state;log=state.entries;storageOk=true;warn();drawSharePeople();drawSharePref()}
let creditPeople=new Set(),chosenPeople=new Set(),customPeople=new Map(),shareBusy=false;
const customKey=n=>n.normalize("NFC").trim().replace(/\s+/g," ").toLowerCase();
function customNames(e){return [...new Map((Array.isArray(e.customCompanions)?e.customCompanions:[]).filter(n=>typeof n==="string"&&n.trim()).map(n=>[customKey(n),n.trim().slice(0,60)])).values()].slice(0,20)}
const validPerson=p=>p&&typeof p.id==="string"&&/^[a-f0-9]{24}$/.test(p.id)&&typeof p.name==="string";
function companionsOf(e){return [...(Array.isArray(e.companions)?e.companions.filter(validPerson):[]),...customNames(e).map(name=>({id:"custom:"+customKey(name),name}))]}
function shareNames(e){return companionsOf(e).map(p=>p.name).join(", ")}
function cleanComment(v){return typeof v==="string"?v.trim().slice(0,500):""}
function commentHtml(e){const c=cleanComment(e.comment);return c?`<span class="entry-comment">${esc(c)}</span>`:""}
function shareCaption(e){const names=shareNames(e);return (names?`<span class="share-note">Con ${esc(names)}</span>`:"")+(validPerson(e.sharedBy)?`<span class="share-note">Registrado por ${esc(e.sharedBy.name)}</span>`:"")+(Array.isArray(e.shareTargets)&&e.shareTargets.length?`<span class="share-note">Compartido · pendiente de sincronización</span>`:"")}
function drawSharePeople(){
 const people=(activeState?.people||[]).filter(validPerson);const q=$("#shareSearch").value.trim().toLowerCase();
 const groups=(activeState?.companionGroups||[]).filter(g=>g&&typeof g.code==="string"&&typeof g.name==="string"&&Array.isArray(g.members)).map(g=>({...g,members:[...new Set(g.members)].filter(id=>people.some(p=>p.id===id))})).filter(g=>g.members.length);
 const visibleGroups=groups.filter(g=>g.name.toLowerCase().includes(q)||g.members.every(id=>chosenPeople.has(id)));
 $("#shareGroupsBox").hidden=!visibleGroups.length;
 $("#shareGroups").innerHTML=visibleGroups.map(g=>{const on=g.members.every(id=>chosenPeople.has(id));return `<button type="button" class="chip ${on?"on":""}" data-group-index="${groups.indexOf(g)}" aria-pressed="${on}">${on?"✓ ":""}${esc(g.name)} (${g.members.length})</button>`}).join("");
 $("#shareGroups").onclick=e=>{const b=e.target.closest("[data-group-index]");if(!b)return;const g=groups[Number(b.dataset.groupIndex)];if(!g)return;if(g.members.every(id=>chosenPeople.has(id))){for(const id of g.members){chosenPeople.delete(id);creditPeople.delete(id)}}else{const next=new Set([...chosenPeople,...g.members]);if(next.size+customPeople.size>20)return toast("Máximo 20 acompañantes. Elegí integrantes individualmente.");chosenPeople=next}drawSharePeople()};
 const shown=people.filter(p=>p.name.toLowerCase().includes(q)||chosenPeople.has(p.id));
 $("#sharePeople").innerHTML=shown.map(p=>`<button type="button" class="chip ${chosenPeople.has(p.id)?"on":""}" data-person="${p.id}" aria-pressed="${chosenPeople.has(p.id)}">${chosenPeople.has(p.id)?"✓ ":""}${esc(p.name)}</button>`).join("");
 $("#shareHint").textContent=people.length?(navigator.onLine?"":"Sin conexión: usando los contactos guardados."):"Podés agregar acompañantes personalizados aunque no tengan la app.";
 $("#customPeople").innerHTML=[...customPeople.values()].map((name,i)=>`<button type="button" class="chip on" data-custom-index="${i}" aria-label="Quitar ${esc(name)}">${esc(name)} ×</button>`).join("");
 const eligible=people.filter(p=>chosenPeople.has(p.id)&&p.canReceive!==false);
 for(const id of creditPeople)if(!eligible.some(p=>p.id===id))creditPeople.delete(id);
 $("#creditBox").hidden=!eligible.length;
 $("#creditPeople").innerHTML=eligible.map(p=>`<button type="button" class="chip ${creditPeople.has(p.id)?"on":""}" data-credit="${p.id}" aria-pressed="${creditPeople.has(p.id)}">${creditPeople.has(p.id)?"✓":"+"} Sumar a ${esc(p.name)}</button>`).join("");
 const count=chosenPeople.size+customPeople.size;
 $("#shareOpen").textContent=count?`${count} acompañante${count===1?"":"s"} · Cambiar` : "Elegir acompañantes ↓";
}
function clearShare(){creditPeople.clear();chosenPeople.clear();customPeople.clear();$("#customPersonName").value="";$("#customPersonBox").hidden=true;$("#shareSearch").value="";$("#shareChoice").hidden=true;$("#shareOpen").setAttribute("aria-expanded","false");drawSharePeople()}
function drawSharePref(){const enabled=activeState?.shareEnabled!==false;$("#sharePrefStatus").textContent=tr(enabled?"Recibir automáticamente · Activado":"Recibir automáticamente · Desactivado");$("#sharePrefIcon").textContent=enabled?"✓":"×";$("#sharePref").setAttribute("aria-pressed",String(enabled))}
async function refreshPeople(account=me){if(!account||!navigator.onLine||!ready)return;try{const r=await api("companions",{},account);if(!Array.isArray(r.people))return;const state=await accountTx(account.id,st=>({...st,people:r.people.filter(validPerson).sort((a,b)=>a.name.localeCompare(b.name)),companionGroups:Array.isArray(r.groups)?r.groups:[]}));if(me?.id===account.id&&me?.token===account.token){for(const id of chosenPeople)if(!state.people.some(p=>p.id===id))chosenPeople.delete(id);setState(state)}}catch(e){}}
$("#shareOpen").onclick=()=>{const box=$("#shareChoice");box.hidden=!box.hidden;$("#shareOpen").setAttribute("aria-expanded",String(!box.hidden));drawSharePeople();if(!box.hidden){enterMotion(box);refreshPeople()}};
$("#shareSearch").oninput=drawSharePeople;
$("#sharePeople").onclick=e=>{const b=e.target.closest("[data-person]");if(!b)return;const id=b.dataset.person;if(chosenPeople.has(id))chosenPeople.delete(id);else if(chosenPeople.size+customPeople.size<20)chosenPeople.add(id);else return toast("Máximo 20 acompañantes");drawSharePeople()};
$("#creditPeople").onclick=e=>{const b=e.target.closest("[data-credit]");if(!b)return;const id=b.dataset.credit;if(creditPeople.has(id))creditPeople.delete(id);else if(chosenPeople.has(id))creditPeople.add(id);drawSharePeople()};
$("#customPersonOpen").onclick=()=>{const box=$("#customPersonBox");box.hidden=!box.hidden;if(!box.hidden)$("#customPersonName").focus()};
function addCustomPerson(){const input=$("#customPersonName"),name=input.value.normalize("NFC").trim().replace(/\s+/g," ");if(!name)return toast("Escribí un nombre");if(customPeople.has(customKey(name)))return toast("Ya agregaste ese nombre");if(chosenPeople.size+customPeople.size>=20)return toast("Máximo 20 acompañantes");customPeople.set(customKey(name),name);input.value="";drawSharePeople()}
$("#customPersonAdd").onclick=addCustomPerson;
$("#customPersonName").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();addCustomPerson()}};
$("#customPeople").onclick=e=>{const b=e.target.closest("[data-custom-index]");if(b){customPeople.delete([...customPeople.keys()][Number(b.dataset.customIndex)]);drawSharePeople()}};
$("#sharePref").onclick=async()=>{if(shareBusy||!me||!ready)return;if(!navigator.onLine)return toast("Necesitás conexión para cambiar esta preferencia");const account={...me},enabled=activeState?.shareEnabled===false;shareBusy=true;try{await api("sharePreference",{enabled},account);const st=await accountTx(account.id,x=>({...x,shareEnabled:enabled}));if(me?.id===account.id&&me?.token===account.token){setState(st);toast(enabled?"Tragos compartidos activados":"Tragos compartidos desactivados")}}catch(e){toast(e.message)}finally{shareBusy=false}};
function refreshHistory(){drawTiles();drawPlaces();drawList();if(!$("#v-hist").hidden)drawHistory();if(!$("#wrapView").hidden){drawYears();drawWrapMonths();drawWrapped()}}
async function openAccount(id,legacy=[]){
  const state=await accountTx(id,old=>{if(old)return old;return {entries:legacy,dirty:legacy.map(e=>Number(e.id)),deleted:[]}});
  if(me?.id!==id)return;
  setState(state);refreshHistory();
}
async function updateLocal(change){
  const id=me?.id;if(!id||!ready)throw Error("Abrí tu cuenta primero");
  try{const state=await accountTx(id,old=>change(old||emptyState()));if(me?.id===id){setState(state);refreshHistory();queueSync()}return state}
  catch(e){storageOk=false;warn();throw Error("No se pudo guardar en el dispositivo. Liberá espacio y volvé a intentar.")}
}
function putEntry(state,entry){
  const id=Number(entry.id);entry.id=id;
  state.entries=state.entries.filter(e=>Number(e.id)!==id);state.entries.push(entry);
  state.dirty=[...new Set([...state.dirty,id])];state.deleted=state.deleted.filter(x=>x!==id);return state;
}
function newEntryId(){const a=new Uint32Array(2);crypto.getRandomValues(a);return 2000000000000+(a[0]%1600)*4294967296+a[1]}

function saveMe(){try{me?localStorage.setItem(MK,JSON.stringify(me)):localStorage.removeItem(MK)}catch(e){}hello()}
function warn(){
  const pending=(activeState?.dirty.length||0)+(activeState?.deleted.length||0)+(activeState?.prefsPending?1:0);
  let msg="", tone="", title="";
  if(!storageOk){
    tone="error";title="Guardado local";msg="No se pudo guardar en este dispositivo. Descargá un backup.";
  }else if(syncMessage){
    if(/^Sincronizando/.test(syncMessage)){tone="sync";title="Sincronizando";msg="Estamos subiendo tus cambios a tu cuenta.";}
    else if(/^Sin conexión/.test(syncMessage)){tone="offline";title="Modo offline";msg="Podés seguir cargando tragos. Se sincronizan cuando vuelva internet.";}
    else if(/^No se pudo sincronizar/.test(syncMessage)){tone="warn";title="Pendiente";msg="Tus cambios siguen guardados. Se van a sincronizar apenas vuelva a funcionar internet.";}
    else if(/^Sesión vencida/.test(syncMessage)){tone="warn";title="Sesión vencida";msg="Tus tragos siguen guardados en este dispositivo. Volvé a iniciar sesión para sincronizarlos.";}
    else {tone="pending";title="Estado";msg=syncMessage;}
  }else if(!navigator.onLine){
    tone="offline";title="Modo offline";msg="Podés seguir cargando tragos. Se sincronizan cuando vuelva internet.";
  }else if(pending){
    tone="pending";title="Pendiente";msg=`${pending} cambio${pending===1?"":"s"} pendiente${pending===1?"":"s"} de sincronización.`;
  }
  $("#settingsSync").textContent=msg||"Tus registros están asociados a tu cuenta.";
  $("#warn").innerHTML=msg?`<div class="notice ${tone}" role="status"><span class="dotx" aria-hidden="true"></span><div><strong>${esc(title)}</strong>${esc(msg)}</div></div>`:"";
}
function hello(){$("#hello").textContent=me?"Hola, "+me.name:"Anotá lo que tomás";$("#renameBtn").hidden=!me;$("#logoutBtn").hidden=!me;if(me){$("#renameSub").textContent="Ahora sos "+me.name;$("#logoutSub").textContent=me.email||""}}

/* ---------- Cargar ---------- */
function drawTiles(){
  const names=prefs().drinks; if(!otro&&!names.includes(sel)){sel=names[0]||"";otro=!sel;size=0;}
  $("#tiles").innerHTML=names.map(n=>`<button class="tile${!otro&&n===sel?" on":""}" data-d="${esc(n)}">${esc(DEF.includes(n)?tr(n):n)}</button>`).join("")+`<button class="tile${otro?" on":""}" data-d="__otro">${tr("+ Otro")}</button>`;
  $("#otroBox").hidden=!otro;
  drawSizes();drawSuggestion();
}
function curDrink(){return otro?$("#otro").value.trim():sel}
function drawSizes(){
  const S=sizesOf(curDrink());if(size!=="o"&&!S[size])size=0;
  $("#sizes").innerHTML=S.map(([n,ml],i)=>`<button class="chip${size===i?" on":""}" data-sz="${i}">${esc(tr(n))}<small>${fmtMl(ml)}</small></button>`).join("")+`<button class="chip${size==="o"?" on":""}" data-sz="o">${tr("Otro")}</button>`;
  $("#mlBox").hidden=size!=="o";
}
function drawPlaces(){
  if(place!=="Otro"&&!prefs().places.includes(place))place="";
  $("#places").innerHTML=[...prefs().places,"Otro"].map(n=>`<button class="chip${place===n?" on":""}" data-pl="${esc(n)}">${esc(PLACES.includes(n)||n==="Otro"?tr(n):n)}</button>`).join("");
  $("#placeBox").hidden=place!=="Otro";
}
function clonePrefs(){return JSON.parse(JSON.stringify(prefs()))}
async function savePrefs(p){await updateLocal(st=>({...st,prefs:cleanPrefs(p),prefsPending:newEntryId()}));}
function drawSuggestion(){const box=$("#drinkSuggestion"),p=prefs(),known=new Set([...p.drinks,...p.dismissed].map(n=>n.toLowerCase())),counts=new Map();for(const l of log){const k=l.drink.toLowerCase();if(!known.has(k)){const v=counts.get(k)||{name:l.drink,count:0};v.count++;counts.set(k,v)}}const candidate=[...counts.values()].sort((a,b)=>b.count-a.count).find(x=>x.count>=3);box.hidden=!candidate||p.drinks.length>=30;if(box.hidden)return;box.innerHTML=`<b>Personalizá tu selección</b><p class="mut">Registraste ${esc(candidate.name)} varias veces. ¿Agregarlo?</p><div class="pref-actions"><button data-yes>Agregar</button><button data-no>Ahora no</button></div>`;box.querySelector('[data-yes]').onclick=()=>measureEditor(candidate.name,true);box.querySelector('[data-no]').onclick=async()=>{try{const next=clonePrefs();next.dismissed.push(candidate.name);await savePrefs(next)}catch(e){toast(e.message)}}}
function prefDialog(title){const d=document.createElement('dialog');d.className='tk pref-dialog';d.innerHTML=`<h2 class="h">${esc(title)}</h2><div data-body></div><button class="history-more" type="button" data-close>Cerrar</button>`;document.body.append(d);d.onclose=()=>d.remove();d.querySelector('[data-close]').onclick=()=>d.close();d.showModal();return d}
function listEditor(kind){const isDrink=kind==='drinks',d=prefDialog(isDrink?'Mis tragos':'Mis lugares'),body=d.querySelector('[data-body]'),draft=clonePrefs();function render(){body.innerHTML=`<p class="mut">Ordená o quitá opciones. Tu historial no cambia.</p>${draft[kind].map((n,i)=>`<div class="pref-row"><b>${esc(n)}</b><div class="pref-actions"><button data-up="${i}" ${i===0?'disabled':''} aria-label="Subir">↑</button><button data-down="${i}" ${i===draft[kind].length-1?'disabled':''} aria-label="Bajar">↓</button><button data-remove="${i}" aria-label="Quitar">×</button></div></div>`).join('')}<div class="row" style="margin-top:12px"><input data-name maxlength="${isDrink?60:100}" placeholder="${isDrink?'Nuevo trago':'Nuevo lugar'}"><button data-add>Agregar</button></div><button class="history-more" data-reset>Restablecer originales</button><button class="big" data-save>Guardar selección</button>`;body.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const a=draft[kind];if(b.hasAttribute('data-up')||b.hasAttribute('data-down')){const i=+(b.dataset.up??b.dataset.down),j=i+(b.hasAttribute('data-up')?-1:1);if(j>=0&&j<a.length)[a[i],a[j]]=[a[j],a[i]];render()}else if(b.hasAttribute('data-remove')){a.splice(+b.dataset.remove,1);render()}else if(b.hasAttribute('data-add')){const n=body.querySelector('[data-name]').value.trim();if(!n||cleanPrefs({...draft,[kind]:[...a,n]})[kind].length===a.length)return toast('Nombre inválido, repetido o límite alcanzado');a.push(n);render()}else if(b.hasAttribute('data-reset')){draft[kind]=[...(isDrink?DEF:PLACES)];render()}else if(b.hasAttribute('data-save')){try{await savePrefs(draft);d.close();toast('Selección guardada')}catch(err){toast(err.message)}}}}render()}
function measureEditor(drink,add=false){if(!drink)return toast('Primero elegí o escribí un trago');const d=prefDialog(add?'Nuevo trago':'Medidas de '+drink),body=d.querySelector('[data-body]');let rows=sizesOf(drink).map(x=>[...x]);function collect(){rows=[...body.querySelectorAll('.pref-measure')].map(el=>[el.querySelector('[data-label]').value,el.querySelector('[data-ml]').value])}function render(){body.innerHTML=`<p class="mut">Medidas orientativas de la bebida completa. Podés modificarlas.</p>${rows.map(([n,m],i)=>`<div class="pref-measure"><input data-label maxlength="30" aria-label="Nombre de medida" value="${esc(n)}"><input data-ml type="number" min="10" max="5000" aria-label="Mililitros" value="${esc(m)}"><button data-remove="${i}" aria-label="Quitar medida">×</button></div>`).join('')}<button class="history-more" data-add>+ Agregar medida</button><button class="history-more" data-reset>Usar medidas sugeridas</button><button class="big" data-save>Guardar medidas</button>`;body.onclick=async e=>{const b=e.target.closest('button');if(!b)return;collect();if(b.hasAttribute('data-remove')){rows.splice(+b.dataset.remove,1);render()}else if(b.hasAttribute('data-add')){if(rows.length>=8)return toast('Máximo 8 medidas');rows.push(['',300]);render()}else if(b.hasAttribute('data-reset')){rows=baseSizes(drink).map(x=>[...x]);render()}else if(b.hasAttribute('data-save')){if(!rows.length||rows.some(([n,m])=>!n.trim()||!Number.isInteger(+m)||+m<10||+m>5000))return toast('Completá medidas entre 10 y 5000 ml');const p=clonePrefs();if(add&&!p.drinks.some(n=>n.toLowerCase()===drink.toLowerCase())){if(p.drinks.length>=30)return toast('Máximo 30 tragos');p.drinks.push(drink)}p.measures=p.measures.filter(x=>x.drink.toLowerCase()!==drink.toLowerCase());if(p.measures.length>=30)return toast('Máximo 30 tragos con medidas personalizadas');p.measures.push({drink,sizes:rows.map(([n,m])=>[n,+m])});try{size=0;await savePrefs(p);d.close();toast('Medidas guardadas')}catch(err){toast(err.message)}}}}render()}
$("#editDrinks").onclick=()=>listEditor('drinks');$("#editPlaces").onclick=()=>listEditor('places');$("#editMeasures").onclick=()=>measureEditor(curDrink());$("#otro").addEventListener('input',()=>{size=0;drawSizes()});
function drawWhen(){
  if(!customWhen){const d=new Date();$("#fecha").value=ds(d);$("#hora").value=hm(d);$("#whenTxt").textContent="ahora · "+hm(d)}
  else $("#whenTxt").textContent=dmy($("#fecha").value||ds(new Date()))+" · "+($("#hora").value||"--:--");
}
let pendingPhoto="", photoJob=0;
function validPhoto(v){return typeof v==="string"&&v.length<=90000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)}
function resetPhoto(){photoJob++;pendingPhoto="";$("#drinkPhoto").value="";$("#photoPreview").removeAttribute("src");$("#photoPreview").hidden=true;$("#removePhoto").hidden=true;$("#photoPick").textContent="📷 Agregar foto";$("#add").disabled=false}
$("#removePhoto").onclick=resetPhoto;
$("#drinkPhoto").onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const job=++photoJob;$("#add").disabled=true;$("#photoPick").textContent="Preparando foto…";
  const url=URL.createObjectURL(f);
  try{
    const img=new Image();img.src=url;await img.decode();
    const c=document.createElement("canvas"),ctx=c.getContext("2d");let scale=Math.min(1,720/Math.max(img.width,img.height)),data;
    for(let i=0;i<12;i++){c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);data=c.toDataURL("image/jpeg",.65);if(validPhoto(data))break;scale*=.78}
    if(!validPhoto(data))throw Error("Foto demasiado grande");if(job!==photoJob)return;
    pendingPhoto=data;$("#photoPreview").src=data;$("#photoPreview").hidden=false;$("#removePhoto").hidden=false;$("#photoPick").textContent="📷 Cambiar foto";
  }catch(x){if(job===photoJob){resetPhoto();toast("No se pudo abrir la foto. Probá con JPG o PNG.")}}
  finally{URL.revokeObjectURL(url);if(job===photoJob)$("#add").disabled=false}
};
$("#closePhoto").onclick=()=>{$("#photoView").hidden=true;$("#fullPhoto").removeAttribute("src")};
let historyExpanded=false;
// Tarjeta "Tu semana": tragos estándar, días sin tomar y límite personal.
const limitKey=()=>"dw-limit:"+(me?.id||"local");
function weeklyLimit(){const n=Number(localStorage.getItem(limitKey()));return n>0?n:0}
function weekStats(){const d=new Date();d.setHours(12,0,0,0);const s=new Date(d);s.setDate(d.getDate()-((d.getDay()+6)%7));const a=ds(s),t=ds(d);
  const L=log.filter(l=>l.date>=a&&l.date<=t);const used=new Set(L.map(l=>l.date));const elapsed=Math.round((d-s)/864e5)+1;
  return{units:L.reduce((x,l)=>x+unitsOf(l),0),dry:elapsed-used.size,elapsed}}
let careEdit=false;
function drawCare(){const box=$("#care");if(!box)return;const w=weekStats(),lim=weeklyLimit(),p=lim?Math.min(100,Math.round(w.units/lim*100)):0;
  const tone=!lim?"":w.units>=lim?"over":w.units>=lim*.8?"near":"ok";
  box.innerHTML=`<h2 class="h">Tu semana</h2><div class="care-row"><div><b>${fmtU(w.units)}</b><span>tragos estándar</span></div><div><b>${w.dry}/${w.elapsed}</b><span>días sin tomar</span></div>${lim?`<div><b>${lim}</b><span>tu límite</span></div>`:""}</div>
  ${lim?`<div class="care-bar ${tone}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><u style="width:${p}%"></u></div><p class="mut care-msg">${tone==="over"?"Llegaste a tu límite de la semana. Hoy puede ser un buen día para frenar.":tone==="near"?"Estás cerca de tu límite semanal.":"Vas dentro de tu límite."}</p>`:""}
  ${careEdit?`<div class="row" style="margin-top:10px"><input id="limitInput" type="number" inputmode="numeric" min="1" max="100" placeholder="Tragos estándar por semana" value="${lim||""}" aria-label="Límite semanal"><button data-care="save">Guardar</button></div><p class="mut" style="font-size:12px;margin:6px 0 0">Muchas guías de salud sugieren no pasar de 10 por semana y dejar días sin tomar. Dejalo vacío para quitar el límite.</p>`:`<button class="lnk" data-care="edit">${lim?"Cambiar límite":"Ponerte un límite semanal"}</button>`}
  <p class="mut" style="font-size:12px;margin:8px 0 0">1 trago estándar ≈ 10 g de alcohol (una lata de cerveza ≈ 1,9). Es una estimación, no un consejo médico. <a href="legal.html#cuidarte">Cuidarte</a></p>`;}
$("#care").addEventListener("click",e=>{const b=e.target.closest("[data-care]");if(!b)return;
  if(b.dataset.care==="edit"){careEdit=true;drawCare();$("#limitInput").focus();return}
  const n=Math.round(Number($("#limitInput").value));if(n>0&&n<=100)localStorage.setItem(limitKey(),String(n));else localStorage.removeItem(limitKey());careEdit=false;drawCare();toast(n>0&&n<=100?"Límite guardado":"Límite quitado")});
// Avisos suaves después de anotar.
function careAlerts(entry){const lim=weeklyLimit(),w=weekStats(),before=w.units-unitsOf(entry);
  const today=log.filter(l=>l.date===entry.date).reduce((x,l)=>x+Number(l.qty||1),0),prevToday=today-Number(entry.qty||1);
  if(lim&&w.units>=lim&&before<lim)return toast("Llegaste a tu límite semanal. Tomá agua y cuidate 💧",5000);
  if(lim&&w.units>=lim*.8&&before<lim*.8)return toast("Estás cerca de tu límite de la semana",4000);
  if(today>=3&&Math.floor((today-1)/2)>Math.floor((prevToday-1)/2))return toast("¿Tomaste agua? Un vaso entre trago y trago ayuda 💧",4500);
  if(today>=6&&prevToday<6)return toast("Ya van varios hoy. Si tomaste, no manejes 🚕",5000);
}
function drawList(){drawCare();
  const L=[...log].sort((a,b)=>b.date.localeCompare(a.date)||String(b.time||"").localeCompare(String(a.time||""))||b.id-a.id);
  const visible=historyExpanded?L:L.slice(0,3);
  $("#list").innerHTML=`<h2 class="h" style="font-family:Anton,sans-serif">La cuenta<small>últimos tragos</small></h2>`+(L.length?visible.map(l=>`<div class="rl"><span class="q">${l.qty}×</span><div class="d">${esc(l.drink)}${l.ml?` · ${fmtMl(l.ml)}`:""}<small>${dmy(l.date)} · ${esc(l.time||"--:--")} · ${esc(l.place||"Sin lugar")}</small>${shareCaption(l)}${commentHtml(l)}</div>${validPhoto(l.photo)?`<button class="photo-open" data-photo="${Number(l.id)}" aria-label="Ver foto"><img class="photo-thumb" src="${l.photo}" alt="Foto del trago" loading="lazy"></button>`:""}<button class="hist-edit" data-edit="${Number(l.id)}" aria-label="Editar">Editar</button><button class="x" data-x="${esc(l.id)}" aria-label="Borrar">×</button></div>`).join(""):'<p class="mut" style="margin:0">Todavía no anotaste nada. Elegí un trago y tocá Sumar.</p>')+(L.length>3?`<button type="button" class="history-more" data-history-toggle aria-expanded="${historyExpanded}">${historyExpanded?"Ver menos ↑":"Ver más ↓ ("+(L.length-3)+")"}</button>`:"");
}
$("#tiles").addEventListener("click",e=>{const b=e.target.closest("[data-d]");if(!b)return;size=0;if(b.dataset.d==="__otro"){otro=true;drawTiles();$("#otro").focus()}else{otro=false;sel=b.dataset.d;drawTiles()}});
$("#sizes").addEventListener("click",e=>{const b=e.target.closest("[data-sz]");if(!b)return;size=b.dataset.sz==="o"?"o":Number(b.dataset.sz);drawSizes();if(size==="o")$("#ml-other").focus()});
$("#places").addEventListener("click",e=>{const b=e.target.closest("[data-pl]");if(!b)return;place=b.dataset.pl;drawPlaces();if(place==="Otro")$("#place-other").focus()});
$("#list").addEventListener("click",async e=>{if(e.target.closest("[data-edit]")){editEntry(Number(e.target.closest("[data-edit]").dataset.edit));return}if(e.target.closest("[data-history-toggle]")){historyExpanded=!historyExpanded;drawList();if(historyExpanded)$("#list").querySelectorAll(".rl").forEach((el,i)=>{if(i>=3&&i<12)enterMotion(el)});if(!historyExpanded)$("#list").scrollIntoView({block:"nearest"});return}const ph=e.target.closest("[data-photo]");if(ph){const l=log.find(l=>String(l.id)===ph.dataset.photo);if(l&&validPhoto(l.photo)){$("#fullPhoto").src=l.photo;$("#photoView").hidden=false}return}const b=e.target.closest("[data-x]");if(!b)return;const id=Number(b.dataset.x);if(!confirm("¿Borrar este trago?"))return;try{await updateLocal(st=>{st.entries=st.entries.filter(l=>Number(l.id)!==id);st.dirty=st.dirty.filter(x=>x!==id);st.deleted=[...new Set([...st.deleted,id])];return st});toast("Trago borrado")}catch(err){toast(err.message)}});
$("#m").onclick=()=>{qty=Math.max(1,qty-1);$("#qty").textContent=qty};
$("#p").onclick=()=>{qty=Math.min(50,qty+1);$("#qty").textContent=qty};
$("#whenBtn").onclick=()=>{customWhen=!customWhen;$("#dtBox").hidden=!customWhen;$("#whenBtn").textContent=customWhen?"Usar ahora":"Cambiar";drawWhen()};
$("#fecha").oninput=drawWhen;$("#hora").oninput=drawWhen;
$("#add").onclick=async()=>{
  const drink=otro?$("#otro").value.trim():sel;
  if(!drink){toast("Escribí qué tomaste");$("#otro").focus();return}
  const loc=place==="Otro"?$("#place-other").value.trim():place;
  if(!loc){toast("Elegí dónde");return}
  let ml;
  if(size==="o"){ml=Math.round(Number($("#ml-other").value));if(!(ml>=10&&ml<=5000)){toast("Poné los ml (entre 10 y 5000)");$("#ml-other").focus();return}}
  else ml=(sizesOf(curDrink())[size]||sizesOf(curDrink())[0])[1];
  drawWhen();
  const entry={id:newEntryId(),date:$("#fecha").value,time:$("#hora").value,drink,qty,place:loc,ml};
  if(pendingPhoto)entry.photo=pendingPhoto;
  const comment=cleanComment($("#drinkComment").value);if(comment)entry.comment=comment;
  if(chosenPeople.size){entry.companions=(activeState?.people||[]).filter(p=>chosenPeople.has(p.id));}
  if(creditPeople.size)entry.shareTargets=[...creditPeople];
  if(customPeople.size)entry.customCompanions=[...customPeople.values()];
  const accountId=me?.id;$("#add").disabled=true;
  try{await updateLocal(st=>putEntry(st,entry))}catch(e){toast(e.message);$("#add").disabled=false;return}
  if(me?.id!==accountId)return;
  resetPhoto();clearShare();$("#drinkComment").value="";
  sel=drink;otro=!prefs().drinks.includes(drink);$("#otro").value=otro?drink:"";$("#ml-other").value="";size=0;qty=1;$("#qty").textContent=1;
  drawTiles();drawList();motion($("#add"),[{transform:"scale(.97)"},{transform:"scale(1.02)"},{transform:"scale(1)"}],260);toast("¡Anotado!");setTimeout(()=>careAlerts(entry),1600);
};
setInterval(()=>{if(!customWhen)drawWhen()},30000);


const motionReduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function motion(el,frames,duration=220,delay=0){if(!el||motionReduced()||!el.animate)return;try{return el.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'})}catch{}}
function enterMotion(el,direction=0){motion(el,[{opacity:.35,transform:`translate(${direction*18}px,${direction?0:8}px)`},{opacity:1,transform:'translate(0,0)'}],230)}
function animateWrapped(){const root=$('#wr .wr-story');if(!root||motionReduced())return;
 enterMotion(root,wrMotionDirection);wrMotionDirection=0;
 root.querySelectorAll('.bar u,.months u').forEach((el,i)=>{const vertical=el.closest('.months');el.style.transformOrigin=vertical?'bottom':'left';motion(el,[{transform:vertical?'scaleY(0)':'scaleX(0)'},{transform:'scale(1)'}],280,Math.min(i*25,150))});
 root.querySelectorAll('.wr-memory img').forEach((el,i)=>motion(el,[{opacity:0,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],240,Math.min(i*25,150)));
 root.querySelectorAll('.hero .n,.st b').forEach(el=>{const final=el.textContent;const match=final.match(/^(\d+)(,\d+)?(%?)$/);if(!match)return;const value=Number(final.replace(',','.').replace('%','')),dec=match[2]?match[2].length-1:0;const start=performance.now();function tick(now){if(!el.isConnected)return;const t=Math.min(1,(now-start)/280);el.textContent=t===1?final:(value*(1-Math.pow(1-t,3))).toFixed(dec).replace('.',',')+match[3];if(t<1)requestAnimationFrame(tick)}requestAnimationFrame(tick)});
}
let wrMotionDirection=0,groupMotionDirection=0;

/* ---------- Menú y Wrapped ---------- */
function menuPage(settings=false){
  $("#menuMain").hidden=settings;$("#menuSettings").hidden=!settings;
  $("#sheet").firstElementChild.setAttribute("aria-labelledby",settings?"settingsHeading":"menuHeading");
  $("#sheet").firstElementChild.scrollTop=0;enterMotion(settings?$("#menuSettings"):$("#menuMain"),settings?1:-1);
}
$("#menuBtn").onclick=()=>{menuPage();$("#sheet").hidden=false};
$("#openSettings").onclick=()=>{menuPage(true);$("#settingsHeading").focus()};
$("#settingsBack").onclick=()=>{menuPage();$("#openSettings").focus()};
$("#importBackup").onclick=()=>$("#imp").click();
$("#closeSheet").onclick=()=>{$("#sheet").hidden=true};
$("#sheet").addEventListener("click",e=>{if(e.target.id==="sheet")$("#sheet").hidden=true});
$("#openWr").onclick=()=>{$("#sheet").hidden=true;$("#wrapView").hidden=false;document.body.style.overflow="hidden";drawYears();drawWrapMonths();drawWrapped()};
$("#closeWr").onclick=()=>{invalidateStory();$("#wrapView").hidden=true;document.body.style.overflow=""};
let wrMode="month",wrIndex=0,wrSlides=[],wrPhotos=[];
$("#year").onchange=()=>{drawWrapMonths();drawWrapped()};
$("#wrMonth").onchange=drawWrapped;
$("#wrMode").onclick=e=>{const b=e.target.closest("[data-mode]");if(!b)return;wrMode=b.dataset.mode;document.querySelectorAll("#wrMode button").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",String(x===b))});$("#wrMonth").hidden=wrMode==="year";drawWrapped()};
function drawWrapMonths(){const now=new Date(),max=+$("#year").value===now.getFullYear()?now.getMonth()+1:12;const prev=+$("#wrMonth").value||now.getMonth()+1;$("#wrMonth").innerHTML=MESL.slice(0,max).map((m,i)=>`<option value="${i+1}"${i+1===Math.min(prev,max)?" selected":""}>${new Intl.DateTimeFormat(document.documentElement.lang,{month:"long"}).format(new Date(2020,i,1))}</option>`).join("");}

$("#renameBtn").onclick=async()=>{$("#sheet").hidden=true;const n=prompt("Tu nuevo nombre",me.name);if(n&&n.trim()){try{const r=await api("rename",{name:n});me.name=r.name;saveMe();toast("Nombre cambiado");if(G.data)loadGroup(G.cur)}catch(e){toast(e.message)}}};
$("#exp").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(log)],{type:"application/json"}));a.download="drinking-wrapped-backup-"+ds(new Date())+".json";a.click();$("#sheet").hidden=true};
$("#imp").onchange=async e=>{
  const f=e.target.files[0],id=me?.id;if(!f)return;e.target.value="";$("#sheet").hidden=true;
  try{const d=JSON.parse(await f.text());if(!Array.isArray(d)||me?.id!==id)throw Error("Backup inválido");let n=0;
    await updateLocal(st=>{for(const l of d){if(!l||!/^\d{4}-\d{2}-\d{2}$/.test(l.date)||typeof l.drink!=="string"||!l.drink.trim()||!Number.isSafeInteger(Number(l.id))||Number(l.id)<=0||Number(l.id)>=1e14||!(Number(l.qty)>=1&&Number(l.qty)<=100))continue;
      const existing=st.entries.find(v=>Number(v.id)===Number(l.id));
      if(!validPhoto(l.photo))delete l.photo;
      l.comment=cleanComment(l.comment);if(!l.comment)delete l.comment;
      delete l.shareTargets; // restoring a backup must never send new credits
      if(!existing){putEntry(st,l);n++}else if((l.photo&&!existing.photo)||(l.comment&&!existing.comment))putEntry(st,{...existing,...(l.photo&&!existing.photo?{photo:l.photo}:{}),...(l.comment&&!existing.comment?{comment:l.comment}:{})});
    }return st});toast(n+" tragos recuperados");
  }catch(err){toast(err.message||"Ese archivo no es un backup válido")}
};
window.addEventListener("dw-language-change",()=>{drawTiles();drawPlaces();drawSharePref();if(!$("#wrapView").hidden){drawWrapMonths();drawWrapped()}if(!$("#v-hist").hidden)drawHistory();});
function drawYears(){
  const ys=new Set(log.map(l=>l.date.slice(0,4)));ys.add(String(new Date().getFullYear()));
  const cur=$("#year").value||String(new Date().getFullYear());
  $("#year").innerHTML=[...ys].sort().reverse().map(y=>`<option${y===cur?" selected":""}>${y}</option>`).join("");
}
function drawWrapped(){invalidateStory();
  const y=$("#year").value,m=+$("#wrMonth").value,monthly=wrMode==="month",period=monthly?y+"-"+String(m).padStart(2,"0"):y,label=monthly?MESL[m-1]+" de "+y:y;
  const L=log.filter(l=>l.date.slice(0,period.length)===period);wrIndex=0;wrSlides=[];wrPhotos=[];
  if(!L.length){$("#wr").innerHTML=`<div class="blk" style="margin-top:14px">No hay tragos anotados en ${esc(label)}.</div>`;return}
  const lit=L.reduce((a,l)=>a+l.qty*(l.ml||defMl(l.drink)),0),tot=L.reduce((a,l)=>a+l.qty,0),bp=Object.create(null),bd=Object.create(null),bm=Array(12).fill(0),dw=Array(7).fill(0),bday=Object.create(null);
  L.forEach(l=>{const p=l.place||"Sin lugar";bp[p]=(bp[p]||0)+l.qty;bd[l.drink]=(bd[l.drink]||0)+l.qty;bm[+l.date.slice(5,7)-1]+=l.qty;dw[new Date(l.date+"T12:00:00").getDay()]+=l.qty;bday[l.date]=(bday[l.date]||0)+l.qty});
  const rank=Object.entries(bd).sort((a,b)=>b[1]-a[1]),places=Object.entries(bp).sort((a,b)=>b[1]-a[1]),days=Object.keys(bday).length,top=Object.entries(bday).sort((a,b)=>b[1]-a[1])[0],mMax=Math.max(...bm),dMax=dw.indexOf(Math.max(...dw));
  const bars=arr=>arr.map(([n,c])=>`<div class="bar"><i title="${esc(n)}">${esc(n)}</i><u style="width:calc((100% - 160px) * ${c/arr[0][1]})"></u><span>${c}</span></div>`).join("");
  wrSlides=[{title:tr("Tu Wrapped"),html:`<div class="wr-kicker">${esc(label)}</div><div class="hero"><div class="n">${tot}</div><p>${tr("vasos registrados")}</p><p>${fmtL(lit)} litros de bebidas · ${fmtU(L.reduce((a,l)=>a+unitsOf(l),0))} tragos estándar</p></div><div class="grid"><div class="st"><b>${days}</b><span>${tr("días con registros")}</span></div><div class="st"><b>${(tot/days).toFixed(1).replace(".",",")}</b><span>${tr("vasos por día registrado")}</span></div></div>`},
  {title:tr("Tu trago favorito"),html:`<div class="st"><b>${esc(rank[0][0])}</b><span>${rank[0][1]} vasos · ${pct(rank[0][1],tot)}</span></div><div class="blk" style="margin-top:14px"><b>${tr("Tus tragos")}</b>${bars(rank)}</div>`},
  {title:tr("Tus lugares"),html:`<div class="st"><b>${esc(places[0][0])}</b><span>lugar más frecuente por vasos registrados</span></div><div class="blk" style="margin-top:14px">${bars(places)}</div>`},
  {title:tr("Tu calendario"),html:`<div class="grid"><div class="st"><b>${DIA[dMax]}</b><span>día de la semana más registrado (${dw[dMax]} vasos)</span></div><div class="st"><b>${dryDays(period,days)}</b><span>días sin tomar 💧</span></div></div>`}];
  if(!monthly)wrSlides.push({title:tr("Mes a mes"),html:`<div class="st"><b>${MESL[bm.indexOf(mMax)]}</b><span>mes con más vasos registrados (${mMax})</span></div><div class="blk" style="margin-top:14px"><div class="months">${bm.map((c,i)=>`<div title="${MESL[i]}: ${c}"><u style="height:${mMax?c/mMax*85:0}%"></u>${MES[i]}</div>`).join("")}</div></div>`});
  const byPerson=new Map();let sharedTotal=0;
  for(const l of L){const people=companionsOf(l);if(!people.length)continue;sharedTotal+=Number(l.qty);for(const p of people){const old=byPerson.get(p.id)||[p.name,0];byPerson.set(p.id,[p.name,old[1]+Number(l.qty)])}}
  const companionsRank=[...byPerson.values()].sort((a,b)=>b[1]-a[1]);
  if(companionsRank.length){wrSlides.push({title:"Con quién más tomaste",html:`<div class="st"><b>${esc(companionsRank[0][0])}</b><span>${companionsRank[0][1]} vasos en su compañía</span></div><div class="blk" style="margin-top:14px"><b>Tus acompañantes</b>${bars(companionsRank)}</div>`},{title:"Solo o acompañado",html:`<div class="hero"><div class="n">${pct(sharedTotal,tot)}</div><p>de tus vasos registrados fueron en compañía</p></div><div class="grid"><div class="st"><b>${sharedTotal}</b><span>Con acompañantes</span></div><div class="st"><b>${tot-sharedTotal}</b><span>Sin acompañantes registrados</span></div></div>`});}
  wrSlides.push({title:"Tu período en lugares",html:`<div class="hero"><div class="n">${new Set(L.map(l=>l.place).filter(Boolean)).size}</div><p>lugares diferentes registrados</p></div>`},{title:"En compañía",html:`<div class="hero"><div class="n">${byPerson.size}</div><p>personas diferentes en tus recuerdos</p></div>`},{title:"Recuerdos guardados",html:`<div class="hero"><div class="n">${L.filter(l=>validPhoto(l.photo)||cleanComment(l.comment)).length}</div><p>momentos con foto o comentario</p></div>`});
  wrPhotos=L.filter(l=>validPhoto(l.photo)).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
  if(wrPhotos.length)wrSlides.push({title:monthly?"Momentos del mes":"Momentos del año",html:`<p class="wr-kicker">${wrPhotos.length} recuerdos especiales · Tocá una foto para ampliarla.</p><div class="wr-gallery">${wrPhotos.map((l,i)=>`<button type="button" class="wr-memory" data-wr-photo="${i}"><img src="${l.photo}" alt="${esc(l.drink)}" loading="lazy"><span>${esc(l.drink)}<small>${dmy(l.date)} · ${esc(l.place||"Sin lugar")}${shareNames(l)?" · Con "+esc(shareNames(l)):""}</small>${commentHtml(l)}</span></button>`).join("")}</div>`});
  const notes=L.filter(l=>cleanComment(l.comment)&&!validPhoto(l.photo)).sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
  if(notes.length)wrSlides.push({title:"Recuerdos escritos",html:notes.map(l=>`<div class="wr-note"><b>${esc(l.drink)}</b><div class="wr-kicker">${dmy(l.date)} · ${esc(l.place||"Sin lugar")}</div>${commentHtml(l)}</div>`).join("")});
  renderWrStory();
}
function renderWrStory(){invalidateStory();const slide=wrSlides[wrIndex];if(!slide)return;$("#wr").innerHTML=`<div class="wr-progress" aria-label="Historias">${wrSlides.map((_,i)=>`<button type="button" data-wr-step="${i}" class="${i<=wrIndex?"on":""}" aria-label="Historia ${i+1}" ${i===wrIndex?'aria-current="step"':''}></button>`).join("")}</div><div class="wr-kicker">${wrIndex+1} de ${wrSlides.length}</div><section class="wr-story" aria-live="polite"><h2>${slide.title}</h2>${slide.html}</section><div class="wr-nav"><button type="button" data-wr-step="${wrIndex-1}" ${wrIndex===0?"disabled":""}>${tr("← Anterior")}</button><button type="button" data-wr-step="${wrIndex===wrSlides.length-1?0:wrIndex+1}">${tr(wrIndex===wrSlides.length-1?"Volver al inicio":"Siguiente →")}</button></div>`;$("#wrapView").scrollTop=0;preloadStory();animateWrapped();}
$("#wr").onclick=e=>{const ph=e.target.closest("[data-wr-photo]");if(ph){const l=wrPhotos[+ph.dataset.wrPhoto];if(l&&validPhoto(l.photo)){$("#fullPhoto").src=l.photo;$("#photoView").hidden=false}return}const b=e.target.closest("[data-wr-step]");if(b&&!b.disabled){const i=+b.dataset.wrStep;if(i>=0&&i<wrSlides.length){wrMotionDirection=i>wrIndex?1:-1;wrIndex=i;renderWrStory()}}};
let wrTouch=null;$("#wr").addEventListener("touchstart",e=>{if(e.target.closest("button")){wrTouch=null;return}const t=e.changedTouches[0];wrTouch=[t.clientX,t.clientY]},{passive:true});$("#wr").addEventListener("touchend",e=>{if(!wrTouch)return;const t=e.changedTouches[0],dx=t.clientX-wrTouch[0],dy=t.clientY-wrTouch[1];wrTouch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5){const i=wrIndex+(dx<0?1:-1);if(i>=0&&i<wrSlides.length){wrMotionDirection=i>wrIndex?1:-1;wrIndex=i;renderWrStory()}}},{passive:true});

/* ---------- Vistas ---------- */
function show(v){$("#add").hidden=v!=="log";document.body.classList.toggle("log-dock-active",v==="log");const changed=$("#v-"+v).hidden;["log","gr","hist"].forEach(k=>{$("#v-"+k).hidden=k!==v;$("#t-"+k).classList.toggle("on",k===v)});window.scrollTo(0,0);if(v==="gr")openGroups();if(v==="hist")drawHistory();if(changed)enterMotion($("#v-"+v))}
$("#t-hist").onclick=()=>show("hist");$("#t-wr").onclick=()=>$("#openWr").click();$("#t-log").onclick=()=>show("log");$("#t-gr").onclick=()=>show("gr");


let histMode="calendar",histDay="";
$("#histMonth").value=ds(new Date()).slice(0,7);
function drawHistory(){
 const month=$("#histMonth").value||ds(new Date()).slice(0,7),q=$("#histSearch").value.toLowerCase().trim();
 const rows=log.filter(l=>l.date.startsWith(month)).sort((a,b)=>(b.date+(b.time||"")).localeCompare(a.date+(a.time||"")));
 const [y,m]=month.split("-").map(Number),start=(new Date(y,m-1,1).getDay()+6)%7,days=new Date(y,m,0).getDate();
 $("#histCal").hidden=histMode!=="calendar";
 $("#histCal").innerHTML='<div class="cal-grid">'+["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"].map(x=>`<b>${x}</b>`).join("")+Array(start).fill("<span></span>").join("")+Array.from({length:days},(_,i)=>{const d=month+"-"+String(i+1).padStart(2,"0"),n=rows.filter(l=>l.date===d).length;return `<button data-day="${d}" aria-pressed="${d===histDay}" class="${n?'mark':''} ${d===histDay?'on':''}">${i+1}${n?`<small>${n} reg.</small>`:''}</button>`}).join("")+'</div>';
 const filtered=rows.filter(l=>(histMode!=="calendar"||!histDay||l.date===histDay)&&(!q||[l.drink,l.place,shareNames(l),l.comment].join(" ").toLowerCase().includes(q))&&(histMode!=="album"||validPhoto(l.photo)||cleanComment(l.comment)));
 $("#histResults").innerHTML=`<h2 class="h">${histMode==='album'?'Álbum':histDay?dmy(histDay):'Registros del mes'}</h2>`+(filtered.length?filtered.map(l=>`<article class="rl album-item"><div class="d"><b>${esc(l.drink)} · ${l.qty}×</b><small>${dmy(l.date)} · ${esc(l.time||'')} · ${esc(l.place||'')}</small>${shareCaption(l)}${commentHtml(l)}${validPhoto(l.photo)?`<button class="photo-open" data-hphoto="${Number(l.id)}"><img ${histMode==='album'?'':'class="photo-thumb"'} src="${l.photo}" alt="Recuerdo" loading="lazy"></button>`:''}<button class="hist-edit" data-edit="${Number(l.id)}">Editar</button></div></article>`).join(''):'<p class="mut">No hay recuerdos para esta selección.</p>');
}
$("#histMode").onclick=e=>{const b=e.target.closest('[data-hmode]');if(!b)return;histMode=b.dataset.hmode;histDay='';document.querySelectorAll('#histMode button').forEach(x=>x.classList.toggle('on',x===b));drawHistory()};
$("#histMonth").onchange=()=>{histDay='';drawHistory();enterMotion($("#histCal"),1);enterMotion($("#histResults"))};$("#histSearch").oninput=drawHistory;$("#histCal").onclick=e=>{const b=e.target.closest('[data-day]');if(b){histDay=histDay===b.dataset.day?"":b.dataset.day;drawHistory()}};
$("#histResults").onclick=e=>{const b=e.target.closest('[data-edit]'),ph=e.target.closest('[data-hphoto]');if(b)editEntry(+b.dataset.edit);if(ph){const l=log.find(l=>Number(l.id)===+ph.dataset.hphoto);if(l&&validPhoto(l.photo)){$("#fullPhoto").src=l.photo;$("#photoView").hidden=false}}};
function editEntry(id){const l=log.find(x=>Number(x.id)===id);if(!l)return;if(l.sharedBy)return toast('Este registro fue acreditado por otra cuenta. Podés eliminarlo desde La cuenta.');
 const d=document.createElement('dialog');d.className='tk';d.style.cssText='width:min(92vw,440px);max-height:85vh;overflow:auto';d.innerHTML=`<form class="edit-form"><h2 class="h">Editar registro</h2><label>Trago<input name="drink" required maxlength="60" value="${esc(l.drink)}"></label><label>Cantidad<input name="qty" type="number" min="1" max="100" required value="${Number(l.qty)}"></label><label>Mililitros<input name="ml" type="number" min="10" max="5000" required value="${Number(l.ml||defMl(l.drink))}"></label><label>Lugar<input name="place" maxlength="100" required value="${esc(l.place||'')}"></label><label>Fecha<input name="date" type="date" required value="${esc(l.date)}"></label><label>Hora<input name="time" type="time" required value="${esc(l.time||'12:00')}"></label><label>Comentario<textarea name="comment" maxlength="500" rows="3">${esc(l.comment||'')}</textarea></label><p class="mut">No modifica acreditaciones en otras cuentas. Para conservar los datos sincronizados, la foto y los acompañantes no se editan aquí.</p><button class="big" type="submit">Guardar cambios</button><button class="history-more" type="button" data-cancel>Cancelar</button></form>`;document.body.append(d);d.addEventListener('close',()=>d.remove());d.querySelector('[data-cancel]').onclick=()=>d.close();d.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{await updateLocal(st=>{const current=st.entries.find(x=>Number(x.id)===id);if(!current)throw Error('El registro ya no existe');const entry={...current,drink:String(f.get('drink')).trim(),qty:+f.get('qty'),ml:+f.get('ml'),place:String(f.get('place')).trim(),date:f.get('date'),time:f.get('time'),comment:cleanComment(f.get('comment'))};if(!entry.drink||!entry.place)throw Error('Completá los campos');if(!entry.comment&&current.comment)throw Error('Por ahora no se puede borrar un comentario sincronizado; podés reemplazarlo.');return putEntry(st,entry)});d.close();refreshHistory();toast('Cambios guardados')}catch(err){toast(err.message)}};d.showModal();}
// Render the actual story's semantic blocks directly to Canvas (no SVG/foreignObject).
async function prepareStoryPNG(){
 const source=$('#wr .wr-story');if(!source)throw Error('No hay registros');
 const root=source.cloneNode(true),period=wrMode==='month'?MESL[+$('#wrMonth').value-1]+' de '+$('#year').value:$('#year').value;
 const index=wrIndex+1, c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');
 const ink='#221b17',paper='#fffaf0',yellow='#ffd23f',mut='#cbbfb3',red='#e4382a';
 const font=(size,bold=false,display=false)=>`${display?'400':bold?'800':'400'} ${size}px ${display?'Anton, Impact, sans-serif':'Archivo, Arial, sans-serif'}`;
 function rect(a,b,w,h,fill,stroke){x.fillStyle=fill;x.fillRect(a,b,w,h);if(stroke){x.strokeStyle=stroke;x.lineWidth=4;x.strokeRect(a,b,w,h)}}
 function lines(text,w){let out=[],line='';for(const word of String(text).split(/\s+/)){if(!word)continue;for(const part of (x.measureText(word).width>w?Array.from(word):[word])){const next=line?(line+(part===word?' ':'')+part):part;if(x.measureText(next).width>w&&line){out.push(line);line=part}else line=next}}if(line)out.push(line);return out;}
 function txt(t,a,b,w,size,color,bold=false,display=false){x.font=font(size,bold,display);x.fillStyle=color;x.textBaseline='top';let ls=lines(t,w);for(let i=0;i<ls.length;i++)x.fillText(ls[i],a,b+i*size*1.28);return ls.length*size*1.28;}
 const get=(el,s)=>el.querySelector(s)?.textContent||'';
 const images=new Map();await Promise.all([...root.querySelectorAll('img')].map(async el=>{try{const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=el.src});images.set(el,im)}catch{}}));
 function blocks(el,a,b,w){let y=b;for(const n of el.children){const cl=n.classList;
 if(n.tagName==='H2'){y+=txt(n.textContent.toUpperCase(),a,y,w,64,yellow,true,true)+32;}
 else if(cl.contains('wr-kicker')){y+=txt(n.textContent.replace(/ · Tocá una foto para ampliarla\./,''),a,y,w,32,mut)+22;}
 else if(cl.contains('hero')){let h=40;const num=get(n,'.n');x.font=font(160,true,true);const ns=Math.min(160,160*w/Math.max(w,x.measureText(num).width));h+=txt(num,a+32,y+h,w-64,ns,yellow,true,true);for(const p of n.querySelectorAll('p'))h+=txt(p.textContent,a+32,y+h+8,w-64,42,paper,true)+8;h+=30;rect(a+12,y+12,w,h,yellow);rect(a,y,w,h,red,paper);let pY=y+40;pY+=txt(num,a+32,pY,w-64,ns,yellow,true,true);for(const p of n.querySelectorAll('p'))pY+=txt(p.textContent,a+32,pY+8,w-64,42,paper,true)+8;y+=h+35;}
 else if(cl.contains('grid')){const cells=[...n.children],cw=(w-20)/2;for(let i=0;i<cells.length;i+=2){let hh=0;for(let j=0;j<2&&cells[i+j];j++){const v=cells[i+j],xx=a+j*(cw+20);hh=Math.max(hh,stat(v,xx,y,cw,true));}for(let j=0;j<2&&cells[i+j];j++)stat(cells[i+j],a+j*(cw+20),y,cw,false,hh);y+=hh+20;}}
 else if(cl.contains('st')){y+=stat(n,a,y,w,false)+20;}
 else if(cl.contains('blk')){for(const k of n.children){if(k.classList.contains('bar')){const label=get(k,'i'),value=get(k,'span'),ratio=Number(k.querySelector('u')?.style.width.match(/\*\s*([\d.eE+-]+)/)?.[1]||0);y+=txt(label,a,y,w-120,35,paper,true)+5;txt(value,a+w-110,y-48,110,35,yellow,true);rect(a,y,w,20,'#51443b');rect(a,y,Math.max(0,Math.min(1,ratio))*w,20,yellow);y+=43;}else if(k.classList.contains('months')){const cols=[...k.children],cw=w/cols.length;for(let i=0;i<cols.length;i++){const v=cols[i],ratio=parseFloat(v.querySelector('u').style.height)/100||0;rect(a+i*cw+7,y+300-300*ratio,cw-14,300*ratio,yellow);txt(v.textContent,a+i*cw+4,y+312,cw-4,23,mut,true);const val=v.title.split(': ').pop();txt(val,a+i*cw+4,y+270-300*ratio,cw-4,22,paper,true);}y+=370;}else if(k.tagName==='B'){y+=txt(k.textContent,a,y,w,37,paper,true)+20;}}}
 else if(cl.contains('wr-gallery')){const cells=[...n.children],cw=(w-24)/2;for(let i=0;i<cells.length;i+=2){let h=0;for(let j=0;j<2&&cells[i+j];j++){const v=cells[i+j],xx=a+j*(cw+24),im=images.get(v.querySelector('img'));if(im){const side=Math.min(im.width,im.height);x.drawImage(im,(im.width-side)/2,(im.height-side)/2,side,side,xx,y,cw,cw);}else rect(xx,y,cw,cw,'#51443b');let yy=y+cw+10;yy+=txt(v.querySelector('span')?.firstChild?.textContent||'',xx,yy,cw,30,yellow,true);yy+=txt(get(v,'small'),xx,yy,cw,25,mut);yy+=txt(get(v,'.entry-comment'),xx,yy,cw,27,paper);h=Math.max(h,yy-y);}y+=h+26;}}
 else if(cl.contains('wr-note')){y+=txt(get(n,'b'),a,y,w,40,yellow,true)+10;y+=txt(get(n,'.wr-kicker'),a,y,w,29,mut)+8;y+=txt(get(n,'.entry-comment'),a,y,w,34,paper)+35;}
 }return y-b;}
 function stat(n,a,b,w,measure=false,forced=0){let h=32;const title=get(n,'b'),sub=get(n,'span');x.font=font(54,true,true);const hh=lines(title,w-48).length*54*1.28;x.font=font(33);const sh=lines(sub,w-48).length*33*1.28;h+=hh+sh+30;h=Math.max(h,forced);if(!measure){rect(a,b,w,h,ink,'#51443b');let yy=b+20;yy+=txt(title,a+24,yy,w-48,54,yellow,true,true);txt(sub,a+24,yy+4,w-48,33,mut);}return h;}
 // Measure using a tiny offscreen transform; then fit the full content inside the story safe area.
 x.save();x.scale(.001,.001);const height=blocks(root,0,0,880);x.restore();rect(0,0,1080,1920,'#16110e');rect(44,220,992,1430,ink,paper);txt(period.toUpperCase(),72,155,936,34,mut,true);
 const scale=Math.min(1,1320/Math.max(1,height));x.save();x.translate((1080-880*scale)/2,265+(1320-height*scale)/2);x.scale(scale,scale);blocks(root,0,0,880);x.restore();
 let logo;try{logo=new Image();await new Promise((ok,no)=>{logo.onload=ok;logo.onerror=no;logo.src='icon-512.png'});x.drawImage(logo,906,1685,100,100);}catch{txt('DRINKING WRAPPED',790,1720,230,24,yellow,true,true)}
 const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('No se pudo crear la imagen');return new File([blob],`wrapped-${$('#year').value}-${index}.png`,{type:'image/png'});
}
let storyFile=null,storyGeneration=0;
function invalidateStory(){storyGeneration++;storyFile=null;const b=$('#exportStory');b.disabled=true;b.textContent='Compartir esta historia';}
async function preloadStory(){const generation=storyGeneration,b=$('#exportStory');b.disabled=true;b.textContent='Preparando historia…';try{const file=await prepareStoryPNG();if(generation!==storyGeneration)return;storyFile=file;b.textContent='Compartir esta historia';b.disabled=false;}catch(e){if(generation!==storyGeneration)return;b.textContent='Reintentar preparación';b.disabled=false;}}
$('#exportStory').onclick=async()=>{if(!storyFile){preloadStory();return}const file=storyFile;try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};

/* ---------- Grupos ---------- */
async function api(action,data={},account=me){
  const body={action,...data};if(account){if(account.token)body.token=account.token;else{body.id=account.id;body.secret=account.secret}}
  let r;try{r=await fetch(API_BASE+"/api/api",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout?AbortSignal.timeout(20000):undefined})}catch(e){throw new Error("Sin conexión. Los grupos necesitan internet.")}
  const j=await r.json().catch(()=>({error:"El servidor respondió algo raro ("+r.status+")"}));
  if(r.status===401&&account?.id===me?.id&&! ["login","register"].includes(action)){syncMessage="Sesión vencida · Tus registros siguen guardados. Volvé a iniciar sesión para sincronizar.";warn()}
  if(account?.id===me?.id&&(j.code==="suspended"||j.code==="ageCheck"))setTimeout(()=>j.code==="suspended"?showSuspended(j.error):showAgeCheck(),0);
  if(!r.ok)throw new Error(j.error||"Error "+r.status);
  return j;
}
let syncT=null,syncRun=null;
function queueSync(){if(!me||!ready)return;clearTimeout(syncT);syncT=setTimeout(doSync,800)}
async function doSync(){
  if(!me||!ready)return false;
  if(syncRun)return syncRun;
  const account={...me},id=account.id;
  const current=()=>me?.id===id&&me?.token===account.token;
  syncRun=(async()=>{
    try{
      if(!navigator.onLine)throw Error("Sin conexión");
      syncMessage="Sincronizando…";warn();
      // Read durable state, send bounded, idempotent batches, and only acknowledge sent changes.
      let state=await accountTx(id,x=>x||emptyState());
      const dirty=new Set(state.dirty),entries=state.entries.filter(e=>dirty.has(Number(e.id))),deletes=[...state.deleted];
      const sharedRequests=entries.filter(e=>Array.isArray(e.shareTargets)&&e.shareTargets.length).map(e=>({id:e.id,count:e.shareTargets.length}));
      while(entries.length||deletes.length){
        const batch=entries.splice(0,10),removed=deletes.splice(0,100);
        if(!current())return false;
        await api("syncChanges",{entries:batch.map(({hasPhoto,...e})=>e),deleted:removed},account);
        state=await accountTx(id,st=>{st=st||emptyState();
          const sent=new Map(batch.map(e=>[Number(e.id),JSON.stringify(e)]));
          st.dirty=st.dirty.filter(k=>!sent.has(k)||JSON.stringify(st.entries.find(e=>Number(e.id)===k))!==sent.get(k));
          st.deleted=st.deleted.filter(k=>!removed.includes(k));return st;
        });if(current())setState(state);
      }
      if(!current())return false;
      if(state.prefsPending){const sent=state.prefsPending;await api("savePreferences",{prefs:state.prefs},account);state=await accountTx(id,st=>{if(st.prefsPending===sent)delete st.prefsPending;return st});if(!current())return false;}
      const remote=await api("me",{},account);
      if(current()){if(remote.suspended)showSuspended();else if(remote.ageCheck)showAgeCheck();$("#openAdmin").hidden=!remote.isAdmin}
      if(remote.schema!==2||typeof remote.shareEnabled!=="boolean"||!Array.isArray(remote.entries)||!Array.isArray(remote.deleted))throw Error("Actualizá también la API del servidor.");
      if(sharedRequests.some(x=>{const row=remote.entries.find(e=>Number(e.id)===Number(x.id));return row&&(Array.isArray(row.creditedTo)?row.creditedTo.length:0)<x.count}))toast("Algunos acompañantes no recibieron el trago");
      const applyRemote=st=>{
        st=st||emptyState();const old=new Map(st.entries.map(e=>[Number(e.id),e])),pending=new Set(st.dirty),cloudDeleted=new Set(remote.deleted.map(Number)),removed=new Set([...st.deleted,...cloudDeleted]),merged=new Map();
        for(const e of remote.entries){const k=Number(e.id);if(removed.has(k))continue;const local=old.get(k);merged.set(k,pending.has(k)&&local?local:{...e,...(validPhoto(local?.photo)?{photo:local.photo}:{})});}
        for(const e of st.entries){const k=Number(e.id);if(removed.has(k))continue;if(!merged.has(k)){merged.set(k,e);pending.add(k)}}
        st.dirty=[...pending].filter(k=>!removed.has(k));st.entries=[...merged.values()];if(typeof remote.shareEnabled==="boolean")st.shareEnabled=remote.shareEnabled;if(!st.prefsPending&&remote.prefs)st.prefs=cleanPrefs(remote.prefs);return st;
      };
      state=await accountTx(id,applyRemote);if(!current())return false;setState(state);refreshHistory();
      const missing=state.entries.filter(e=>e.hasPhoto&&!validPhoto(e.photo)).map(e=>Number(e.id));
      while(missing.length){if(!current())return false;const ids=missing.splice(0,10),r=await api("myPhotos",{ids},account);
        if(!Array.isArray(r.photos))throw Error("No se pudieron recuperar las fotos");
        state=await accountTx(id,st=>{const photos=new Map(r.photos.filter(x=>validPhoto(x.photo)).map(x=>[Number(x.id),x.photo]));for(const e of st.entries)if(!e.photo&&photos.has(Number(e.id)))e.photo=photos.get(Number(e.id));return st});
        if(!current())return false;setState(state);
        if(ids.some(k=>!r.photos.some(p=>Number(p.id)===k&&validPhoto(p.photo))))throw Error("Hay fotos pendientes de recuperar");
      }
      if(current()){syncMessage="";warn();refreshHistory();if(state.dirty.length||state.deleted.length||state.prefsPending)queueSync();refreshPeople(account)}
      return true;
    }catch(e){if(current()){syncMessage=navigator.onLine?"No se pudo sincronizar · Tus cambios siguen guardados. "+e.message:"Sin conexión · Tus cambios se sincronizarán al volver internet.";warn()}return false}
  })();
  try{return await syncRun}finally{syncRun=null}
}
window.addEventListener("online",()=>{syncMessage="";warn();queueSync()});
window.addEventListener("offline",()=>{syncMessage="";warn()});
window.addEventListener("focus",()=>queueSync());
document.addEventListener("visibilitychange",()=>{if(!document.hidden)queueSync()});
// Cada 5 minutos alcanza: además sincroniza al anotar, al volver a la app y al recuperar internet.
setInterval(()=>{if(!document.hidden&&navigator.onLine)queueSync()},300000);
function setErr(m){$("#gerr").innerHTML=m?`<div class="err">${esc(m)}</div>`:""}
function range(per,off){
  const d=new Date();d.setHours(12,0,0,0);let s,e,label;
  if(per==="w"){s=new Date(d);s.setDate(d.getDate()-((d.getDay()+6)%7)+7*off);e=new Date(s);e.setDate(s.getDate()+6);label=off===0?"Esta semana":`${s.getDate()} ${MES[s.getMonth()]} – ${e.getDate()} ${MES[e.getMonth()]}`}
  else if(per==="m"){s=new Date(d.getFullYear(),d.getMonth()+off,1,12);e=new Date(s.getFullYear(),s.getMonth()+1,0,12);label=MESL[s.getMonth()]+" "+s.getFullYear()}
  else{s=new Date(d.getFullYear()+off,0,1,12);e=new Date(d.getFullYear()+off,11,31,12);label=String(s.getFullYear())}
  return{a:ds(s),b:ds(e),label};
}
function pie(parts,big,small){
  const T=parts.reduce((s,p)=>s+p.v,0);if(!T)return"";let acc=0;
  const st=parts.map(p=>{const a=acc/T*360;acc+=p.v;return`${p.c} ${a}deg ${acc/T*360}deg`}).join(",");
  return`<div class="pie" style="background:conic-gradient(${st})" role="img" aria-label="Gráfico de torta"><span><b>${big}</b>${small}</span></div>`;
}
const inviteUrl=code=>(NATIVE?WEB:location.origin)+"/#join-"+code;
function inviteBox(code,name){
  const url=inviteUrl(code),msg=`Sumate a "${name}" en Drinking Wrapped para llevar la cuenta juntos 🙌 ${url}`;
  return`<div class="inv"><b>Invitá a tus amigos</b><div class="u">${esc(url)}</div><div class="acts">
  <a href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp</a>
  <button data-act="share">Compartir link</button></div></div>`;
}
async function openGroups(){
  setErr("");
  if(!me){gate();return}
  if(G.pendingJoin){const code=G.pendingJoin;G.pendingJoin=null;try{await doSync();const r=await api("joinGroup",{code});toast("Entraste a "+r.name);G.list=null;loadGroup(code);return}catch(e){setErr(e.message)}}
  if(G.cur){loadGroup(G.cur);return}
  drawGroupList();if(groupMotionDirection){enterMotion($("#gr"),groupMotionDirection);groupMotionDirection=0;}
  try{G.list=(await api("myGroups")).groups;drawGroupList()}catch(e){setErr(e.message)}
}
function drawGroupList(){
  $("#friendsPanel").hidden=true;$("#gr").hidden=false;
  const L=G.list;
  $("#gr").innerHTML=`<button class="group-back" data-act="friends">Mis amigos →</button><div class="tk"><h2 class="h">Tus grupos</h2>
  ${L===null?'<p class="mut" style="margin:0">Cargando…</p>':L.length?L.map(g=>`<button class="gi" data-act="open" data-g="${esc(g.code)}"><span><b>${esc(g.name)}</b>${g.isAdmin?'<span class="admin-tag">ADMIN</span>':""}<small>${g.members} ${g.members===1?"integrante":"integrantes"}</small></span><span aria-hidden="true" style="font-size:22px">›</span></button>`).join(""):'<p class="mut" style="margin:0">Todavía no estás en ningún grupo. Creá uno y mandale el link a tus amigos.</p>'}</div>
  <div class="tk"><h2 class="h">CREAR GRUPO</h2><div class="row"><input id="gname" maxlength="30" placeholder="Ej: Los del rugby" autocomplete="off" aria-label="Nombre del grupo"><button data-act="create">Crear</button></div>
  <h2 class="h" style="margin-top:20px">CÓDIGO DE INVITACIÓN</h2>
  <div class="row"><input id="gcode" maxlength="8" placeholder="Ej: K7MQ2P" autocomplete="off" autocapitalize="characters" aria-label="Código de invitación" style="text-transform:uppercase"><button data-act="join">Unirme</button></div></div>`;
}
async function loadGroup(code){
  $("#friendsPanel").hidden=true;$("#gr").hidden=false;G.cur=code;setErr("");
  if(!G.data||G.data.code!==code){$("#gr").innerHTML='<div class="tk mut">Cargando grupo…</div>';G.tab="cuenta"}
  try{await doSync();G.data=await api("group",{code});if(!G.who||(G.who!=="*"&&!G.data.members.some(m=>m.id===G.who)))G.who=me.id;drawGroup();if(G.tab==="charla"){drawChat();loadChat()}if(groupMotionDirection){enterMotion($("#gr"),groupMotionDirection);groupMotionDirection=0;}}
  catch(e){setErr(e.message);G.cur=null;G.data=null;if(me){G.list=null;drawGroupList();api("myGroups").then(r=>{G.list=r.groups;drawGroupList()}).catch(()=>{})}}
}
async function openFriends(){
 const panel=$("#friendsPanel"), account=me?.id;$("#gr").hidden=true;panel.hidden=false;
 panel.innerHTML='<button class="group-back" data-friend="back">← Atrás</button><div class="tk">Cargando amigos…</div>';
 try{const r=await api("friends");if(me?.id!==account||panel.hidden)return;
 panel.innerHTML=`<button class="group-back" data-friend="back">← Atrás</button><div class="tk"><h2 class="h">Mis amigos</h2><p class="mut">Agregá amigos sin necesidad de compartir un grupo.</p><h3 class="h">Mi código personal</h3><input id="myFriendCode" readonly value="${esc(r.code)}" aria-label="Mi código personal"><button class="lnk" data-friend="copy">Copiar código</button> · <button class="lnk" data-friend="rotate">Renovar código</button><h3 class="h" style="margin-top:18px">Agregar amigo</h3><div class="row"><input id="newFriendCode" placeholder="Código personal" maxlength="24" autocapitalize="off" autocomplete="off"><button data-friend="add">Agregar</button></div><p class="mut" style="font-size:13px">Compartí tu código solo con personas de confianza. Al usarlo se agrega la amistad en ambas cuentas.</p></div><div class="tk"><h2 class="h">Tus amigos (${r.friends.length})</h2>${r.friends.map(f=>`<div class="member-admin-row"><b>${esc(f.name)}</b><span><button class="lnk" data-friend="remove" data-id="${esc(f.id)}">Eliminar</button> · <button class="lnk" data-friend="block" data-id="${esc(f.id)}" data-name="${esc(f.name)}">Bloquear</button></span></div>`).join("")||'<p class="mut">Todavía no agregaste amigos.</p>'}</div>${blockedHtml(await api("blocked").catch(()=>({blocked:[]})))}`;
 }catch(e){if(me?.id===account&&!panel.hidden)panel.innerHTML='<button class="group-back" data-friend="back">← Atrás</button><div class="tk">'+esc(e.message)+'</div>'}
}
function blockedHtml(r){const L=r.blocked||[];return L.length?`<div class="tk"><h2 class="h">Bloqueados (${L.length})</h2>${L.map(u=>`<div class="member-admin-row"><b>${esc(u.name)}</b><button class="lnk" data-friend="unblock" data-id="${esc(u.id)}">Desbloquear</button></div>`).join("")}<p class="mut" style="font-size:12px">Las personas bloqueadas no pueden sumarte tragos ni agregarte de amigo.</p></div>`:""}
/* ---------- Moderación: motivo del reporte, edad, suspensión ---------- */
function modal(html){$("#sheet").hidden=true;$("#modalCard").innerHTML=html;$("#modal").hidden=false;return $("#modalCard")}
function closeModal(){$("#modal").hidden=true;$("#modalCard").innerHTML=""}
function askReport(name,isMsg){return new Promise(done=>{
  const card=modal(`<h2 class="h">Reportar${isMsg?" mensaje":""}</h2><p class="mut">¿Qué pasa con ${esc(name)}? Lo revisamos nosotros; un solo reporte no borra ninguna cuenta.</p>
  <div class="report-kinds">${[["minor","Es menor de 18"],["abuse","Insultos o acoso"],["spam","Spam"],["other","Otro"]].map(([k,n])=>`<label class="chip"><input type="radio" name="rk" value="${k}"> ${n}</label>`).join("")}</div>
  <label class="l" for="reportText">Contanos un poco más (opcional)</label><input id="reportText" maxlength="500" autocomplete="off">
  <button class="big" data-r="send">Enviar reporte</button><button class="lnk" data-r="cancel" style="display:block;margin:12px auto 0">Cancelar</button>`);
  card.onclick=e=>{const b=e.target.closest("[data-r]");if(!b)return;if(b.dataset.r==="cancel"){closeModal();return done(null)}
    const k=card.querySelector('input[name="rk"]:checked');if(!k)return toast("Elegí un motivo");const v={kind:k.value,reason:$("#reportText").value.trim()};closeModal();done(v)}})}
let ageShown=false;
function showAgeCheck(){if(ageShown||!me)return;ageShown=true;
  const card=modal(`<h2 class="h">Confirmá tu edad</h2><p>Algunas personas indicaron que podrías ser menor de 18. Drinking Wrapped es solo para mayores. Poné tu fecha de nacimiento para seguir usando la app.</p>
  <label class="l" for="birthInput">Fecha de nacimiento</label><input id="birthInput" type="date" max="${ds(new Date())}" required>
  <p class="mut" style="font-size:13px">Si sos menor de 18, tu cuenta y tus datos se eliminan.</p><button class="big" data-a="ok">Confirmar</button><button class="lnk" data-a="out" style="display:block;margin:12px auto 0">Cerrar sesión</button><p class="aerr" id="ageErr"></p>`);
  card.onclick=async e=>{const b=e.target.closest("[data-a]");if(!b)return;
    if(b.dataset.a==="out"){closeModal();ageShown=false;localSignOut();return}
    const birth=$("#birthInput").value;if(!birth)return $("#ageErr").textContent="Poné tu fecha de nacimiento";b.disabled=true;
    try{const r=await api("confirmAge",{birth});closeModal();ageShown=false;if(r.deleted){localSignOut();toast("Tu cuenta se eliminó porque la app es solo para mayores de 18",5000)}else{toast("Gracias, listo");queueSync()}}catch(x){$("#ageErr").textContent=x.message;b.disabled=false}}}
let suspShown=false;
function showSuspended(msg){if(suspShown||!me)return;suspShown=true;
  const card=modal(`<h2 class="h">Cuenta suspendida</h2><p>${esc(msg||"Tu cuenta está suspendida por reportes de otras personas.")}</p><p class="mut" style="font-size:14px">Tus tragos siguen guardados en este dispositivo. Si creés que es un error, escribinos a <a href="mailto:drinkingapp3@gmail.com">drinkingapp3@gmail.com</a>.</p>
  <button class="big" data-s="out">Cerrar sesión</button><button class="lnk" data-s="del" style="display:block;margin:12px auto 0">Eliminar mi cuenta</button>`);
  card.onclick=e=>{const b=e.target.closest("[data-s]");if(!b)return;closeModal();suspShown=false;
    if(b.dataset.s==="out")localSignOut();else{$("#sheet").hidden=false;menuPage(true);$("#deleteAccountForm").hidden=false}}}
function localSignOut(){const account=me;ready=false;clearTimeout(syncT);me=null;saveMe();activeState=null;log=[];clearShare();$("#drinkComment").value="";syncMessage="";warn();resetPhoto();G.list=null;G.cur=null;G.data=null;$("#openAdmin").hidden=true;drawTiles();drawList();show("log");aMode="login";gate();if(navigator.onLine&&account)api("logout",{},account).catch(()=>{})}

/* ---------- Panel de admin ---------- */
let adminData=null;
async function openAdmin(){$("#sheet").hidden=true;$("#adminView").hidden=false;document.body.style.overflow="hidden";$("#adminBody").innerHTML='<div class="tk">Cargando reportes…</div>';
  try{adminData=await api("adminReports");drawAdmin()}catch(e){$("#adminBody").innerHTML='<div class="tk">'+esc(e.message)+'</div>'}}
function drawAdmin(){const {reports,people,reasons}=adminData;const P=id=>people[id]||{name:"?"};
  const status=p=>p.gone?'<span class="admin-tag">BORRADA</span>':p.suspended?'<span class="admin-tag">SUSPENDIDA</span>':p.ageCheck?'<span class="admin-tag">CONFIRMANDO EDAD</span>':p.ageVerified?'<span class="admin-tag">EDAD CONFIRMADA</span>':"";
  $("#adminBody").innerHTML=`<div class="tk"><h2 class="h">Panel de admin</h2><p class="mut" style="margin:0">Reglas automáticas: 2 personas distintas que digan "menor" → la cuenta tiene que confirmar su edad (si es menor, se borra sola). Si ya confirmó y la reportan 4 → se suspende. 3 por insultos o spam → se suspende. 2 reportes a un mensaje → se oculta. Cuando algo se suspende te llega un mail.</p></div>
  ${reports.length?reports.map(x=>{const t=P(x.target);return`<div class="tk admin-report"><div class="admin-top"><b>${esc(reasons[x.kind]||x.reason||"Reporte")}</b><small>${(d=>dmy(ds(d))+" "+hm(d))(new Date(x.at))}</small></div>
    <p style="margin:6px 0"><b>${esc(t.name||x.targetName)}</b> ${status(t)}<br><span class="mut">reportado por ${esc(P(x.by).name)}${x.group?" · grupo "+esc(x.group):""} · ${x.count||1} ${x.count>1?"personas":"persona"}</span></p>
    ${x.message?`<p class="admin-msg">“${esc(x.message)}”</p>`:""}${x.reason&&x.kind?`<p class="mut" style="margin:4px 0">${esc(x.reason)}</p>`:""}${x.action?`<p class="mut" style="margin:4px 0">Automático: ${esc(x.action)}</p>`:""}
    <div class="admin-acts"><button class="lnk" data-adm="dismiss" data-rid="${esc(x.rid||"")}">Descartar</button>${t.gone?"":`${t.suspended?`<button class="lnk" data-adm="unsuspend" data-id="${esc(x.target)}">Reactivar</button>`:`<button class="lnk" data-adm="suspend" data-id="${esc(x.target)}">Suspender</button>`}<button class="lnk" data-adm="askAge" data-id="${esc(x.target)}">Pedir edad</button><button class="lnk kick-btn" data-adm="delete" data-id="${esc(x.target)}" data-name="${esc(t.name)}">Borrar cuenta</button>`}</div></div>`}).join(""):'<div class="tk mut">No hay reportes. 🎉</div>'}`}
$("#openAdmin").onclick=openAdmin;
$("#closeAdmin").onclick=()=>{$("#adminView").hidden=true;document.body.style.overflow=""};
$("#adminBody").addEventListener("click",async e=>{const b=e.target.closest("[data-adm]");if(!b)return;const op=b.dataset.adm;
  if(op==="delete"&&!confirm(`¿Borrar definitivamente la cuenta de ${b.dataset.name}? No se puede deshacer.`))return;
  if(op==="suspend"&&!confirm("¿Suspender esta cuenta? Vas a poder reactivarla."))return;
  b.disabled=true;try{await api("adminAction",{op,target:b.dataset.id,rid:b.dataset.rid});toast("Listo");await openAdmin()}catch(x){toast(x.message);b.disabled=false}});

async function safetyAction(act,m,code){
  if(act==="report"){const v=await askReport(m.name,false);if(!v)return;await api("report",{target:m.id,...v,code});toast("Gracias. Revisamos los reportes a la brevedad.",3500);return}
  if(!confirm(`¿Bloquear a ${m.name}? No va a poder sumarte tragos ni agregarte de amigo. Si son amigos, se elimina la amistad.`))return;
  await api("block",{target:m.id});await refreshPeople();toast(m.name+" bloqueado");
}
$("#friendsPanel").onclick=async e=>{const b=e.target.closest("[data-friend]");if(!b)return;const op=b.dataset.friend;
 if(op==="back"){drawGroupList();return}b.disabled=true;
 try{if(op==="copy"){const code=$("#myFriendCode").value;if(navigator.clipboard)await navigator.clipboard.writeText(code);else prompt("Copiá tu código",code);toast("Código listo");return}
 if(op==="add")await api("addFriend",{code:$("#newFriendCode").value});
 if(op==="rotate"){if(!confirm("¿Renovar código? El anterior dejará de funcionar."))return;await api("rotateFriendCode")}
 if(op==="remove"){if(!confirm("¿Eliminar esta amistad de ambas cuentas?"))return;await api("removeFriend",{target:b.dataset.id})}
 if(op==="block"){await safetyAction("block",{id:b.dataset.id,name:b.dataset.name})}
 if(op==="unblock"){await api("unblock",{target:b.dataset.id});toast("Desbloqueado")}
 await refreshPeople();await openFriends();}catch(e){toast(e.message)}finally{b.disabled=false}
};
// Días sin tomar de cada integrante en el período (hasta hoy).
function dryCard(D,a,b){
  const today=ds(new Date()),end=b<today?b:today;if(end<a)return"";
  const total=Math.round((new Date(end+"T12:00:00")-new Date(a+"T12:00:00"))/864e5)+1;
  const rows=D.members.map(m=>{const used=new Set(m.entries.filter(([d])=>d>=a&&d<=end).map(([d])=>d));return{m,dry:total-used.size}}).sort((x,y)=>y.dry-x.dry||x.m.name.localeCompare(y.m.name));
  return`<div class="tk"><h2 class="h">Días sin tomar 💧</h2><p class="mut" style="margin:0 0 8px;font-size:13px">De ${total} ${total===1?"día":"días"} del período hasta hoy.</p>${rows.map(({m,dry})=>`<div class="rl"><b>${esc(m.id===me.id?"Vos":m.name)}</b><span style="margin-left:auto">${dry}</span></div>`).join("")}</div>`;
}
// Quién sumó hoy (lo primero que se quiere ver al abrir el grupo).
function todayCard(D){const t=ds(new Date());const rows=D.members.map(m=>{const by={};let q=0;for(const [d,dr,n] of m.entries)if(d===t){q+=n;by[dr]=(by[dr]||0)+n}return{m,q,by}}).filter(x=>x.q).sort((x,y)=>y.q-x.q);
  return`<div class="tk today-card"><h2 class="h">Hoy</h2>${rows.length?rows.map(({m,q,by})=>`<div class="rl"><b>${esc(m.id===me.id?"Vos":m.name)}</b><span class="mut" style="margin-left:8px;font-size:13px">${esc(Object.entries(by).map(([d,n])=>n>1?n+"× "+d:d).join(", "))}</span><span style="margin-left:auto">${q} ${q===1?"vaso":"vasos"}</span></div>`).join(""):'<p class="mut" style="margin:0">Nadie sumó nada todavía hoy.</p>'}</div>`}
/* ---------- Charla del grupo ---------- */
function chatHtml(){const C=G.chat&&G.chat.code===G.data?.code?G.chat:null;const today=ds(new Date());
  const msgs=C?C.messages.map(m=>{const d=new Date(m.at),mine=m.uid===me.id,when=ds(d)===today?hm(d):dmy(ds(d))+" "+hm(d);
    if(m.type==="drink")return`<div class="msg-act">🍻 <b>${esc(mine?"Vos":m.name)}</b> ${mine?"sumaste":"sumó"} ${m.qty>1?m.qty+"× ":""}${esc(m.drink)} <small>${when}</small>${C.canModerate?` <button class="lnk" data-act="chat-del" data-id="${esc(m.id)}" aria-label="Borrar aviso">×</button>`:""}</div>`;
    return`<div class="msg${mine?" me":""}"><div><b>${esc(mine?"Vos":m.name)}</b><small>${ds(d)===today?hm(d):dmy(ds(d))+" "+hm(d)}</small></div><p>${esc(m.text)}</p><span class="msg-acts">${mine||C.canModerate?`<button class="lnk" data-act="chat-del" data-id="${esc(m.id)}">Borrar</button>`:""}${!mine?`<button class="lnk" data-act="chat-report" data-id="${esc(m.id)}">Reportar</button>`:""}</span></div>`}).join(""):"";
  return`<h2 class="h">Charla del grupo</h2><p class="mut" style="margin:0 0 8px;font-size:13px">Mensajes cortos para el grupo. Se borran solos a los 7 días.</p>
  <div class="chat-box" id="chatBox" aria-live="polite">${!C?'<p class="mut">Cargando…</p>':msgs||'<p class="mut">Todavía no hay mensajes. ¿Arrancás?</p>'}</div>
  <div class="chips chat-quick">${["¿Quiénes están hoy?","Hoy no tomo 💧","Estoy en "].map(t=>`<button type="button" class="chip" data-act="chat-quick" data-t="${esc(t)}">${esc(t.trim()==="Estoy en"?"Estoy en…":t)}</button>`).join("")}</div>
  <form class="row" id="chatForm"><input id="chatInput" maxlength="280" placeholder="Escribí algo corto" autocomplete="off" enterkeyhint="send" aria-label="Mensaje para el grupo"><button type="submit">Enviar</button></form>`}
function drawChat(){const card=$("#chatCard");if(!card)return;const inp=$("#chatInput"),val=inp?.value||"",focus=document.activeElement===inp;
  card.innerHTML=chatHtml();const ni=$("#chatInput");ni.value=val;if(focus)ni.focus();const box=$("#chatBox");box.scrollTop=box.scrollHeight}
async function loadChat(){const code=G.data?.code;if(!code||!me)return;try{const r=await api("groupChat",{code});if(G.data?.code!==code)return;const old=JSON.stringify(G.chat?.messages||null);G.chat={code,...r};if(old!==JSON.stringify(r.messages))drawChat()}catch(e){}}
setInterval(()=>{if(G.cur&&G.data&&G.tab==="charla"&&!$("#v-gr").hidden&&!$("#gr").hidden&&!document.hidden&&navigator.onLine)loadChat()},20000);
$("#gr").addEventListener("submit",async e=>{if(e.target.id!=="chatForm")return;e.preventDefault();const inp=$("#chatInput"),text=inp.value.trim();if(!text)return;
  const btn=e.target.querySelector("button");btn.disabled=true;try{const r=await api("sendGroupMessage",{code:G.data.code,text});inp.value="";G.chat={...G.chat,code:G.data.code,messages:r.messages};drawChat()}catch(x){toast(x.message,3500)}finally{const b=$("#chatForm button");if(b)b.disabled=false}});
async function chatAction(act,bt){const C=G.chat,m=C?.messages.find(x=>x.id===bt.dataset.id);
  if(act==="chat-quick"){const inp=$("#chatInput");inp.value=bt.dataset.t;inp.focus();if(bt.dataset.t.endsWith(" "))return;$("#chatForm").requestSubmit();return}
  if(!m)return;
  if(act==="chat-del"){if(!confirm("¿Borrar este mensaje?"))return;const r=await api("deleteGroupMessage",{code:G.data.code,mid:m.id});G.chat={...C,messages:r.messages};drawChat();return}
  if(act==="chat-report"){const v=await askReport(m.name,true);if(!v)return;await api("report",{target:m.uid,...v,code:G.data.code,message:m.text,mid:m.id});toast("Gracias. Revisamos los reportes a la brevedad.",3500);loadChat()}
}
function drawGroup(){
  const D=G.data,{a,b,label}=range(G.per,G.off);
  const order=[...D.members].sort((x,y)=>x.id.localeCompare(y.id)),cOf={};order.forEach((m,i)=>cOf[m.id]=COL[i%COL.length]);
  const L=G.metric==="l";
  const S=D.members.map(m=>{let v=0,ml=0;const by={};m.entries.forEach(([d,dr,q,u])=>{if(d>=a&&d<=b){const x=q*(u||defMl(dr));v+=q;ml+=x;by[dr]=(by[dr]||0)+(L?x:q)}});return{...m,v,ml,tot:L?ml:v,by}}).sort((x,y)=>y.tot-x.tot||x.name.localeCompare(y.name));
  const T=S.reduce((s,m)=>s+m.tot,0);
  const show=n=>L?fmtL(n):n,unit=L?"litros":"vasos";
  let pos=0,prev=null;
  const rows=S.map((m,i)=>{return`<tr class="${m.id===me.id?"me":""}"><td><span class="dot" style="background:${cOf[m.id]}"></span>${esc(m.name)}${m.id===me.id?" (vos)":""}${m.id===D.owner?'<span class="admin-tag">PROPIETARIO</span>':m.isAdmin?'<span class="admin-tag">ADMIN</span>':""}</td><td class="n">${show(m.tot)}</td><td class="n">${pct(m.tot,T)}</td></tr>`}).join("");
  const sel=G.who==="*"?{name:"El grupo",by:S.reduce((acc,m)=>{for(const k in m.by)acc[k]=(acc[k]||0)+m.by[k];return acc},{})}:S.find(m=>m.id===G.who);
  const dr=Object.entries(sel?.by||{}).sort((x,y)=>y[1]-x[1]),DT=dr.reduce((s,x)=>s+x[1],0);
  const solo=D.members.length===1;
  const dates=new Set(), types=new Map(); let records=0;
  for(const m of D.members)for(const [d,dr,q] of m.entries){if(d>=a&&d<=b){dates.add(d);records++;types.set(dr,(types.get(dr)||0)+q)}}
  const stats=`<div class="tk"><h2 class="h">Estadísticas del grupo</h2><div class="rl"><b>Días con registros</b><span style="margin-left:auto">${dates.size}</span></div><div class="rl"><b>Integrantes con registros</b><span style="margin-left:auto">${S.filter(m=>m.v>0).length}/${D.members.length}</span></div><div class="rl"><b>Tipos de bebida</b><span style="margin-left:auto">${types.size}</span></div><div class="rl"><b>Registros</b><span style="margin-left:auto">${records}</span></div><p class="mut" style="font-size:12px">Resumen de los registros de los integrantes actuales, no necesariamente de encuentros juntos.</p></div>`;
  const tab=G.tab||"cuenta";
  const tabs=`<div class="seg group-tabs" role="tablist">${[["cuenta","La cuenta"],["charla","Charla"],["gente","Integrantes"]].map(([k,n])=>`<button role="tab" aria-selected="${tab===k}" data-act="tab" data-t="${k}" class="${tab===k?"on":""}">${n}</button>`).join("")}</div>`;
  let body="";
  if(tab==="cuenta")body=`${solo?inviteBox(D.code,D.name):""}${todayCard(D)}
  <div class="seg">${[["w","Semana"],["m","Mes"],["y","Año"]].map(([k,n])=>`<button data-act="per" data-p="${k}" class="${G.per===k?"on":""}">${n}</button>`).join("")}</div>
  <div class="per"><button data-act="prev" aria-label="Anterior">‹</button><b>${esc(label)}</b><button data-act="next" aria-label="Siguiente" ${G.off>=0?"disabled":""}>›</button></div>
  <div class="seg" style="margin-top:-4px">${[["v","Por vasos"],["l","Por litros"]].map(([k,n])=>`<button data-act="metric" data-m="${k}" class="${(G.metric||"v")===k?"on":""}">${n}</button>`).join("")}</div>
  <div class="tk"><h2 class="h">La cuenta del grupo</h2>
  <table><thead><tr><th>Nombre</th><th class="n">${L?"Litros":"Vasos"}</th><th class="n">%</th></tr></thead><tbody>${rows}</tbody></table>
  ${T?pie(S.filter(m=>m.tot).map(m=>({v:m.tot,c:cOf[m.id]})),show(T),unit):'<p class="mut" style="margin:12px 0 0">Nadie anotó tragos en este período.</p>'}</div>
  ${dryCard(D,a,b)}
  <div class="tk"><h2 class="h">Qué toma cada uno</h2>
  <div class="chips">${[{id:"*",name:"Todos"},...S].map(m=>`<button class="chip${G.who===m.id?" on":""}" data-act="who" data-id="${esc(m.id)}">${esc(m.id===me.id?"Vos":m.name)}</button>`).join("")}</div>
  ${DT?pie(dr.map(([n,c],i)=>({v:c,c:COL[i%COL.length]})),show(DT),unit)+`<table><thead><tr><th>Trago</th><th class="n">${L?"Litros":"Vasos"}</th><th class="n">%</th></tr></thead><tbody>${dr.map(([n,c],i)=>`<tr><td><span class="dot" style="background:${COL[i%COL.length]}"></span>${esc(n)}</td><td class="n">${show(c)}</td><td class="n">${pct(c,DT)}</td></tr>`).join("")}</tbody></table>`:`<p class="mut" style="margin:12px 0 0">${esc(sel?.name||"El grupo")} no anotó tragos en este período.</p>`}</div>
  ${stats}
  <div style="display:flex;justify-content:center;color:var(--paper)"><button class="lnk" data-act="refresh">Actualizar</button></div>`;
  else if(tab==="charla")body=`<div class="tk chat-card" id="chatCard">${chatHtml()}</div>`;
  else body=`<div class="tk">${inviteBox(D.code,D.name)}${D.isAdmin?`<button class="group-rename" data-act="rename-group">✎ Cambiar nombre del grupo</button>`:""}</div>
  <div class="tk"><h2 class="h">${D.isAdmin?"Administrar integrantes":"Integrantes"} (${D.members.length})</h2>
  ${D.members.map(m=>`<div class="member-admin-row"><span><b>${esc(m.name)}</b>${m.id===me.id?" (vos)":""}${m.id===D.owner?'<span class="admin-tag">PROPIETARIO</span>':m.isAdmin?'<span class="admin-tag">ADMIN</span>':""}${m.id!==me.id?`<span class="member-safety"><button class="lnk" data-act="report" data-id="${esc(m.id)}">Reportar</button> · <button class="lnk" data-act="block" data-id="${esc(m.id)}">Bloquear</button></span>`:""}</span>${D.isAdmin&&m.id!==me.id&&m.id!==D.owner?`<span class="member-admin-actions">${!m.isAdmin?`<button class="lnk" data-act="promote" data-id="${esc(m.id)}">Hacer admin</button>`:me.id===D.owner?`<button class="lnk" data-act="demote" data-id="${esc(m.id)}">Quitar admin</button>`:""}${me.id===D.owner?`<button class="lnk" data-act="transfer" data-id="${esc(m.id)}">Transferir propiedad</button>`:""}${!m.isAdmin||me.id===D.owner?`<button class="lnk kick-btn" data-act="kick" data-id="${esc(m.id)}">Expulsar</button>`:""}</span>`:""}</div>`).join("")}
  ${D.isAdmin&&(D.banned||[]).length?`<h3 style="font-size:14px;margin:16px 0 4px">Expulsados</h3>${D.banned.map(m=>`<div class="member-admin-row"><span>${esc(m.name)}</span><button class="lnk" data-act="unban" data-id="${esc(m.id)}">Permitir volver</button></div>`).join("")}`:""}</div>
  <div style="display:flex;justify-content:center;color:var(--paper)"><button class="lnk" data-act="leave">Salir del grupo</button></div>`;
  $("#gr").innerHTML=`
  <button class="group-back" data-act="back" aria-label="Atrás, volver a mis grupos"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m7-7-7 7 7 7"/></svg> Atrás</button>
  <div class="group-head"><h2 class="h">${esc(D.name)}</h2><span>${D.members.length} ${D.members.length===1?"integrante":"integrantes"}</span></div>
  ${tabs}${body}`;
  if(tab==="charla"){const box=$("#chatBox");if(box)box.scrollTop=box.scrollHeight}
  G.fresh=false;
}
$("#gr").addEventListener("click",async e=>{
  const bt=e.target.closest("button[data-act]");if(!bt)return;const act=bt.dataset.act;
  try{
    if(act==="friends"){await openFriends()}
    else if(act==="tab"){G.tab=bt.dataset.t;drawGroup();if(G.tab==="charla"){drawChat();loadChat()}}
    else if(act.startsWith("chat-")){await chatAction(act,bt)}
    else if(act==="report"||act==="block"){const m=G.data?.members.find(x=>x.id===bt.dataset.id);if(!m)return;await safetyAction(act,m,G.data.code)}
    else if(act==="create"){const name=$("#gname").value.trim();if(!name){$("#gname").focus();return}bt.disabled=true;const r=await api("createGroup",{name});G.list=null;G.fresh=true;G.per="w";G.off=0;loadGroup(r.code)}
    else if(act==="join"){const code=$("#gcode").value.trim().toUpperCase();if(!code){$("#gcode").focus();return}bt.disabled=true;const r=await api("joinGroup",{code});G.list=null;toast("Entraste a "+r.name);loadGroup(r.code)}
    else if(act==="open"){groupMotionDirection=1;G.per="w";G.off=0;loadGroup(bt.dataset.g)}
    else if(act==="back"){groupMotionDirection=-1;G.cur=null;G.data=null;G.list=null;openGroups()}
    else if(act==="per"){G.per=bt.dataset.p;G.off=0;drawGroup()}
    else if(act==="prev"){G.off--;drawGroup()}
    else if(act==="next"){if(G.off<0)G.off++;drawGroup()}
    else if(act==="metric"){G.metric=bt.dataset.m;drawGroup()}
    else if(act==="who"){G.who=bt.dataset.id;drawGroup()}
    else if(act==="invite"){bt.hidden=true;$("#invSlot").innerHTML=inviteBox(G.data.code,G.data.name)}
    else if(act==="refresh"){await loadGroup(G.cur);toast("Actualizado")}
    else if(["kick","unban","transfer","promote","demote"].includes(act)){
      const D=G.data;if(!D?.isAdmin)return;const target=bt.dataset.id;
      const m=[...D.members,...(D.banned||[])].find(x=>x.id===target);if(!m)return;
      const msg=act==="kick"?`¿Expulsar a ${m.name}? No podrá volver con el link hasta que lo permitas.`:act==="transfer"?`¿Transferir la propiedad a ${m.name}? Seguirás siendo admin.`:act==="promote"?`¿Hacer administrador a ${m.name}? Vos seguirás siendo admin.`:act==="demote"?`¿Quitar el rol de admin a ${m.name}?`:`¿Permitir que ${m.name} vuelva a unirse con el link?`;
      if(!confirm(msg))return;bt.disabled=true;G.manageOpen=true;
      await api("manageMember",{code:D.code,target,op:act});G.list=null;await loadGroup(D.code);
      toast(act==="kick"?"Integrante expulsado":act==="transfer"?"Propiedad transferida":act==="promote"?"Administrador agregado":act==="demote"?"Rol de admin quitado":"Puede volver a unirse");
    }
    else if(act==="rename-group"){const D=G.data;if(!D?.isAdmin)return;const name=prompt("Nuevo nombre del grupo (máximo 30 caracteres)",D.name);if(name===null)return;if(!name.trim()){setErr("Poné un nombre para el grupo");return}bt.disabled=true;await api("renameGroup",{code:D.code,name});G.list=null;await loadGroup(D.code);toast("Nombre del grupo cambiado")}
    else if(act==="leave"){const D=G.data;const msg=D.members.length===1?"¿Eliminar este grupo vacío y salir?":D.owner===me.id?"¿Salir de "+D.name+"? La propiedad pasará automáticamente al integrante de mayor antigüedad registrada.":"¿Salir de "+D.name+"?";if(confirm(msg)){bt.disabled=true;await api("leaveGroup",{code:D.code});G.cur=null;G.data=null;G.list=null;openGroups()}}
    else if(act==="share"){
      const url=inviteUrl(G.data.code),text=`Sumate a "${G.data.name}" en Drinking Wrapped para llevar la cuenta juntos 🙌`;
      if(navigator.share){try{await navigator.share({title:"Drinking Wrapped",text,url})}catch(x){}}
      else{try{await navigator.clipboard.writeText(text+" "+url);toast("Link copiado")}catch(x){toast("Copiá el link de arriba")}}
    }
  }catch(err){setErr(err.message);bt.disabled=false}
});

/* ---------- Cuenta: entrar / crear / asegurar ---------- */
let aMode="login";
// Bienvenida: 3 pantallas para quien abre la app por primera vez.
const WELCOME=[
  ["📝","Anotá lo que tomás","Cada trago en dos toques: qué, cuánto, dónde y con quién. Funciona sin internet."],
  ["💧","Mirá tu semana","Tragos estándar, días sin tomar y un límite semanal opcional con avisos. La idea es que sepas cuánto tomás de verdad."],
  ["👥","Con tus amigos","Grupos para llevar la cuenta juntos, una charla corta y tu Wrapped del mes y del año para compartir."]];
let welcomeStep=0;
function drawWelcome(){const [icon,t,d]=WELCOME[welcomeStep],last=welcomeStep===WELCOME.length-1;
  $("#welcomeCard").innerHTML=`<div class="welcome-icon" aria-hidden="true">${icon}</div><h2 class="h">${t}</h2><p>${d}</p>
  <div class="welcome-dots" aria-hidden="true">${WELCOME.map((_,i)=>`<i class="${i===welcomeStep?"on":""}"></i>`).join("")}</div>
  ${last?`<p class="mut" style="font-size:13px">Solo para mayores de 18 años. Si tomaste, no manejes.</p><button class="big" data-w="register">Crear cuenta</button><button class="lnk" data-w="login" style="margin-top:12px">Ya tengo cuenta</button>`:`<button class="big" data-w="next">Siguiente</button><button class="lnk" data-w="skip" style="margin-top:12px">Saltar</button>`}`;}
$("#welcomeCard").addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(!b)return;const w=b.dataset.w;
  if(w==="next"){welcomeStep++;drawWelcome();return}
  try{localStorage.setItem("dw-welcome","1")}catch(x){}
  $("#welcome").hidden=true;aMode=w==="register"?"register":"login";gate()});
function gate(){
  if(me&&me.email){$("#auth").hidden=true;$("#welcome").hidden=true;hello();return}
  let seen=false;try{seen=!!localStorage.getItem("dw-welcome")}catch(x){seen=true}
  if(!me&&!seen&&!G.pendingJoin){welcomeStep=0;drawWelcome();$("#welcome").hidden=false;return}
  if(me&&!me.email)aMode="secure";else if(aMode==="secure")aMode="login";
  drawAuth();$("#auth").hidden=false;
}
function drawAuth(){
  const inv=G.pendingJoin?'<p style="margin:0 0 12px;font-weight:700">Te invitaron a un grupo 🍻 Entrá o creá tu cuenta para unirte.</p>':"";
  const f=(id,lab,type,ac,ph)=>`<label class="l" for="${id}">${lab}</label><input id="${id}" type="${type}" autocomplete="${ac}" placeholder="${ph}" ${type==="email"?'autocapitalize="off" spellcheck="false"':""} required>`;
  let h="";
  if(aMode==="secure"){
    h=`<h2 class="h">Asegurá tu cuenta</h2><p class="mut" style="margin:0">Ahora se entra con mail y contraseña. Ponéselos a tu cuenta de <b>${esc(me.name)}</b> así no perdés tus grupos ni tus tragos.</p>
    <form id="aform">${f("aemail","Tu mail","email","username","tu@gmail.com")}${f("apass","Elegí una contraseña","password","new-password","Mínimo 8 caracteres")}
    <button class="big" type="submit">Guardar</button><div class="aerr" id="aerr"></div></form>
    <button class="lnk" id="aother" style="margin-top:8px">Usar otra cuenta</button>`;
  }else if(aMode==="forgot"||aMode==="reset"){
    h=`<h2 class="h">Recuperar contraseña</h2><p class="mut">${aMode==="forgot"?"Te enviamos un código al correo de tu cuenta.":"Si el correo está registrado, recibirás un código válido durante 15 minutos."}</p><form id="aform">${f("aemail","Mail","email","username","tu@gmail.com")}${aMode==="reset"?f("resetCode","Código recibido","text","one-time-code","Pegá el código del correo")+f("apass","Nueva contraseña","password","new-password","Mínimo 8 caracteres"):""}<button class="big" type="submit">${aMode==="forgot"?"Enviar código":"Cambiar contraseña"}</button><div class="aerr" id="aerr" role="status"></div></form><button class="lnk" data-am="login">← Volver a entrar</button>${aMode==="reset"?'<button class="lnk" data-am="forgot">Pedir otro código</button>':""}`;
  }else{
    h=`<div class="atabs"><button type="button" data-am="login" class="${aMode==="login"?"on":""}">Entrar</button><button type="button" data-am="register" class="${aMode==="register"?"on":""}">Crear cuenta</button></div>${inv}
    <form id="aform">${aMode==="register"?f("aname","Tu nombre (lo ven tus amigos)","text","nickname","Ej: Nico"):""}
    ${f("aemail","Mail","email","username","tu@gmail.com")}${f("apass","Contraseña","password",aMode==="register"?"new-password":"current-password",aMode==="register"?"Mínimo 8 caracteres":"Tu contraseña")}
    ${aMode==="register"?'<label class="adult-check"><input type="checkbox" id="aadult" required> <span>Tengo 18 años o más y acepto los <a href="legal.html#terminos" target="_blank">Términos</a> y la <a href="legal.html#privacidad" target="_blank">Política de privacidad</a>.</span></label>':""}
    <button class="big" type="submit">${aMode==="register"?"Crear cuenta":"Entrar"}</button><div class="aerr" id="aerr"></div></form>
    ${aMode==="login"?'<button class="lnk" data-am="forgot">¿Olvidaste tu contraseña?</button>':""}${aMode==="register"?'<p class="mut" style="font-size:13px;margin:12px 0 0">No conectamos nada con Gmail: tu mail es solo tu usuario. Tus grupos ven qué tomaste, cuánto y cuándo. Si compartís un trago con alguien, también recibe el lugar.</p>':""}`;
  }
  $("#authCard").innerHTML=h;
}
$("#authCard").addEventListener("click",e=>{
  const t=e.target.closest("[data-am]");if(t){aMode=t.dataset.am;drawAuth();return}
  if(e.target.id==="aother"){me=null;saveMe();activeState=null;log=[];clearShare();historyExpanded=false;ready=false;aMode="login";drawAuth()}
});
$("#authCard").addEventListener("submit",async e=>{
  e.preventDefault();const btn=e.target.querySelector("button[type=submit]");btn.disabled=true;$("#aerr").textContent="";
  const email=$("#aemail").value.trim(),password=$("#apass")?.value||"";
  try{
    if(aMode==="forgot"){await api("requestReset",{email},null);aMode="reset";drawAuth();$("#aemail").value=email;return}
    if(aMode==="reset"){await api("resetPassword",{email,password,code:$("#resetCode").value},null);aMode="login";drawAuth();$("#aemail").value=email;$("#aerr").textContent="Contraseña actualizada. Ya podés entrar.";return}
    let r;
    if(aMode==="register"){const name=$("#aname").value.trim();if(!name)throw new Error("Poné tu nombre");if(!$("#aadult")?.checked)throw new Error("Tenés que ser mayor de 18 años para usar la app");r=await api("register",{name,email,password,adult:true})}
    else if(aMode==="secure")r=await api("setLogin",{email,password});
    else r=await api("login",{email,password});
    let unassigned=[];if(!me){try{unassigned=JSON.parse(localStorage.getItem(K)||"[]")}catch(e){}}
    const legacy=Array.isArray(unassigned)&&unassigned.length&&confirm("Hay registros anteriores sin cuenta en este dispositivo. ¿Importarlos a esta cuenta?")?unassigned:[];
    me={id:r.id,token:r.token,name:r.name,email:r.email};saveMe();ready=false;
    await openAccount(me.id);ready=true;
    if(legacy.length){await updateLocal(st=>{for(const e of legacy)if(!st.entries.some(x=>Number(x.id)===Number(e.id)))putEntry(st,e);return st});localStorage.removeItem(K)}
    $("#auth").hidden=true;hello();refreshHistory();toast(aMode==="register"?"¡Cuenta creada!":"Hola, "+me.name);
    queueSync();
    if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
    G.list=null;G.cur=null;G.data=null;
    if(G.pendingJoin||!$("#v-gr").hidden)show("gr");
  }catch(err){$("#aerr").textContent=err.message;btn.disabled=false}
});
$("#logoutBtn").onclick=async()=>{
  $("#sheet").hidden=true;
  if(!confirm("¿Cerrar sesión? Los cambios pendientes quedan guardados en este dispositivo y se sincronizarán cuando vuelvas a entrar con esta cuenta. Para entrar de nuevo necesitás internet."))return;
  const account=me;ready=false;clearTimeout(syncT);
  // Do not erase local account data, including unsent photos.
  me=null;saveMe();activeState=null;log=[];clearShare();$("#drinkComment").value="";syncMessage="";warn();resetPhoto();G.list=null;G.cur=null;G.data=null;drawTiles();drawList();show("log");aMode="login";gate();
  if(navigator.onLine)api("logout",{},account).catch(()=>{});
};

$("#deleteAccountBtn").onclick=()=>{ $("#deleteAccountForm").hidden=false;$("#deletePassword").focus() };
$("#cancelDelete").onclick=()=>{$("#deleteAccountForm").reset();$("#deleteAccountForm").hidden=true;$("#deleteError").textContent=""};
$("#deleteAccountForm").onsubmit=async e=>{
  e.preventDefault();if(!me||!navigator.onLine){$("#deleteError").textContent="Necesitás internet para eliminar tu cuenta.";return}
  if(!confirm("¿Eliminar definitivamente tu cuenta y tus recuerdos? No se puede deshacer."))return;
  const account={...me},btn=e.target.querySelector('button[type="submit"]');btn.disabled=true;ready=false;clearTimeout(syncT);
  try{
    if(syncRun)await syncRun;
    await api("deleteAccount",{password:$("#deletePassword").value},account);
  }catch(err){ready=true;queueSync();$("#deleteError").textContent=err.message;btn.disabled=false;return}
  me=null;saveMe();activeState=null;log=[];clearShare();resetPhoto();$("#drinkComment").value="";syncMessage="";G.list=null;G.cur=null;G.data=null;
  let localError=false;try{const db=await database();await new Promise((resolve,reject)=>{const tx=db.transaction("accounts","readwrite");tx.objectStore("accounts").delete(account.id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});localStorage.removeItem(K)}catch(err){localError=true}
  $("#deleteAccountForm").reset();$("#deleteAccountForm").hidden=true;btn.disabled=false;$("#sheet").hidden=true;warn();drawList();show("log");aMode="login";gate();toast(localError?"Cuenta eliminada; no se pudo limpiar la copia local":"Cuenta eliminada");
};

/* ---------- Arranque ---------- */
async function boot(){
  const legacy=log;log=[];
  drawTiles();drawPlaces();drawWhen();drawList();warn();hello();
  $("#add").disabled=true;
  if(me){try{await openAccount(me.id,legacy);localStorage.removeItem(K);ready=true}catch(e){storageOk=false;warn();toast("No se pudo abrir el historial local")}}
  else ready=false;
  $("#add").disabled=false;
  gate();
  {const m=location.hash.match(/^#join-([A-Z0-9]{4,8})$/i);if(m){G.pendingJoin=m[1].toUpperCase();history.replaceState(null,"",location.pathname);show("gr")}}
  if(me&&ready)queueSync();
}
boot();
if(typeof ResizeObserver!=="undefined"){
  const dock=$(".dock");
  new ResizeObserver(()=>document.body.style.setProperty("--log-dock-space",Math.ceil(dock.getBoundingClientRect().height+16)+"px")).observe(dock);
}
if(!NATIVE&&"serviceWorker" in navigator){navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{});let rl=false;const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(rl||!had)return;rl=true;toast("Actualización disponible. Cerrá y abrí la app para aplicarla.")})}
}
</script>
</body>
</html>
