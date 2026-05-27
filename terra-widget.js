/* TERRA member widget — standalone build served via jsDelivr (public repo: terra-loyalty-widget).
   Embed on a Shopify page (Custom Liquid):
     <div id="terra-widget"></div>
     <script src="https://cdn.jsdelivr.net/gh/<GH_USER>/terra-loyalty-widget@main/terra-widget.js" defer></script>
   Contains NO secrets — only the public backend URL + shop domain. */
(function () {
  var BACKEND_URL  = 'https://terra-loyalty.onrender.com';
  var STORE_DOMAIN = 'abc-12345679279.myshopify.com';
  var TOKEN_KEY    = 'terra_token';
  var root = null;

  function getToken(){ try { return localStorage.getItem(TOKEN_KEY) || ''; } catch(e){ return ''; } }
  function setToken(t){ try { localStorage.setItem(TOKEN_KEY, t); } catch(e){} }
  function clearToken(){ try { localStorage.removeItem(TOKEN_KEY); } catch(e){} }

  function refCode(){
    try {
      var u = new URLSearchParams(location.search).get('ref');
      return (u || localStorage.getItem('terra_ref') || '').toUpperCase().trim();
    } catch(e){ return ''; }
  }

  async function api(path, opts){
    opts = opts || {};
    var headers = {};
    if (opts.body) headers['Content-Type'] = 'application/json';
    var tok = getToken();
    if (opts.auth && tok) headers['Authorization'] = 'Bearer ' + tok;
    var res, data = {};
    try {
      res = await fetch(BACKEND_URL + path, {
        method: opts.method || 'GET',
        headers: headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined
      });
    } catch (e) {
      return { ok:false, status:0, data:{ error:'Network/CORS error — is BACKEND_URL correct and ALLOWED_ORIGINS set on the backend?' } };
    }
    try { data = await res.json(); } catch(e){}
    return { ok: res.ok, status: res.status, data: data };
  }

  // ---------- TIER CONFIG ----------
  var TIER_CONFIG = {
    'Aura': { accent:'#B0C4DE', accentDim:'rgba(176,196,222,0.12)', accentMid:'rgba(176,196,222,0.25)', shellBg:'#0D1220', cardBg:'linear-gradient(145deg,#131C30 0%,#0F1828 60%,#0A1220 100%)', barFill:'linear-gradient(90deg,rgba(176,196,222,.4),#B0C4DE)', btnBg:'linear-gradient(135deg,#C8D8EC,#B0C4DE,#7898B8)', btnColor:'#080E18', badgeIcon:'ti-moon', watermark:'A' },
    'Essence': { accent:'#D4A060', accentDim:'rgba(210,160,100,0.12)', accentMid:'rgba(210,160,100,0.25)', shellBg:'#0C0B14', cardBg:'linear-gradient(145deg,#16101C 0%,#120E18 60%,#0E0A14 100%)', barFill:'linear-gradient(90deg,rgba(180,120,60,.6),#D4A060)', btnBg:'linear-gradient(135deg,#E8C08A,#D4A060,#A07030)', btnColor:'#100800', badgeIcon:'ti-flame', watermark:'E' },
    'Zenith': { accent:'#60C898', accentDim:'rgba(100,190,150,0.12)', accentMid:'rgba(100,190,150,0.25)', shellBg:'#090E0C', cardBg:'linear-gradient(145deg,#0B1610 0%,#091210 60%,#060E0A 100%)', barFill:'linear-gradient(90deg,rgba(40,160,100,.6),#60C898)', btnBg:'linear-gradient(135deg,#90E0B8,#60C898,#309860)', btnColor:'#040E08', badgeIcon:'ti-crown', watermark:'Z' },
    'Infinite': { accent:'#D4AF37', accentDim:'rgba(212,175,55,0.08)', accentMid:'rgba(212,175,55,0.25)', shellBg:'#060504', cardBg:'linear-gradient(160deg,#181410 0%,#0E0C08 40%,#0A0804 70%,#0E0A06 100%)', barFill:'linear-gradient(90deg,#6B4E10,#A87C20,#D4AF37,#E8D060,#D4AF37,#A87C20)', btnBg:'linear-gradient(135deg,#F2E080,#D4AF37,#A07C18,#C9A030)', btnColor:'#080600', badgeIcon:'ti-infinity', watermark:'∞' }
  };
  function getTierConfig(name){ if(!name) return TIER_CONFIG['Aura']; for (var k in TIER_CONFIG){ if (name.toLowerCase().includes(k.toLowerCase())) return TIER_CONFIG[k]; } return TIER_CONFIG['Aura']; }

  function getRewardIcon(name){
    var n=(name||'').toLowerCase();
    if (n.includes('ship')||n.includes('compliment')) return 'ti-truck';
    if (n.includes('30')||n.includes('diamond')) return 'ti-diamond';
    if (n.includes('early')||n.includes('access')) return 'ti-key';
    return 'ti-gift';
  }

  function ensureTablerIcons(){
    if (document.getElementById('terra-tabler-css')) return;
    var l=document.createElement('link'); l.id='terra-tabler-css'; l.rel='stylesheet';
    l.href='https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/tabler-icons.min.css';
    document.head.appendChild(l);
  }

  function injectCss(){
    if (document.getElementById('terra-widget-css')) return;
    var css = [
      '#terra-widget *,#terra-member *{box-sizing:border-box}',
      '#terra-widget,#terra-member{max-width:500px;margin:0 auto;padding:8px;font-family:Jost,system-ui,-apple-system,sans-serif;color:#ECE7DB}',
      '.tm-shell{border-radius:14px;padding:24px;position:relative;overflow:hidden;border:0.5px solid}',
      '.tm-shell::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.018) 0px,rgba(255,255,255,.018) 1px,transparent 1px,transparent 10px)}',
      '.tm-mc{border-radius:10px;padding:20px 20px 18px;margin-bottom:20px;position:relative;overflow:hidden;border:0.5px solid}',
      '.tm-mc-watermark{position:absolute;right:-8px;bottom:-20px;font-size:110px;font-weight:700;line-height:1;pointer-events:none;opacity:.06;color:#fff}',
      '.tm-mc-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px}',
      '.tm-brand{font-size:11px;letter-spacing:.4em;text-transform:uppercase;font-weight:400}',
      '.tm-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:20px;font-size:9px;letter-spacing:.18em;text-transform:uppercase;font-weight:500;border:0.5px solid}',
      '.tm-member-lbl{font-size:9px;letter-spacing:.22em;text-transform:uppercase;opacity:.45;margin-bottom:2px}',
      '.tm-member-name{font-size:17px;font-weight:500;letter-spacing:.02em;margin-bottom:16px}',
      '.tm-pts-lbl{font-size:9px;letter-spacing:.22em;text-transform:uppercase;opacity:.45;margin-bottom:3px}',
      '.tm-pts{font-size:42px;font-weight:700;line-height:1;letter-spacing:-.01em}',
      '.tm-pts-unit{font-size:9px;letter-spacing:.18em;text-transform:uppercase;opacity:.35;margin-left:6px;font-weight:400;vertical-align:middle}',
      '.tm-tw{font-size:22px;font-weight:600;line-height:1;margin-top:10px;color:rgba(216,178,90,.6)}',
      '.tm-tw-cap{font-size:9px;letter-spacing:.18em;text-transform:uppercase;margin-top:4px;color:rgba(216,178,90,.45)}',
      '.tm-prog{margin-top:14px}',
      '.tm-prog-row{display:flex;justify-content:space-between;font-size:9px;margin-bottom:5px;opacity:.45}',
      '.tm-bar{height:2px;border-radius:1px;overflow:hidden;background:rgba(255,255,255,.07)}',
      '.tm-bar-fill{height:100%;border-radius:1px}',
      '#terra-widget h3,#terra-member h3{font-size:9px;letter-spacing:.22em;text-transform:uppercase;margin:18px 0 10px;font-weight:400;opacity:.45;border:none;padding:0}',
      '.tm-rw{display:flex;justify-content:space-between;align-items:center;border-radius:6px;padding:11px 13px;margin-bottom:7px;position:relative;overflow:hidden;border:0.5px solid}',
      '.tm-rw::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(180deg,transparent,currentColor,transparent);opacity:.4}',
      '.tm-rw-left{display:flex;align-items:center;gap:10px}',
      '.tm-rw-icon{width:32px;height:32px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;border:0.5px solid}',
      '.tm-rw-name{font-size:12px;font-weight:500;color:rgba(240,235,220,.9)}',
      '.tm-rw-sub{font-size:9px;margin-top:2px;letter-spacing:.05em;opacity:.35}',
      '.tm-rw.dim{opacity:.3}',
      '.tm-btn{font-size:8px;letter-spacing:.14em;text-transform:uppercase;padding:8px 12px;border:0;border-radius:3px;cursor:pointer;font-weight:600;font-family:Jost,sans-serif;white-space:nowrap;transition:opacity .15s,transform .1s}',
      '.tm-btn:hover:not([disabled]){opacity:.85;transform:translateY(-1px)}',
      '.tm-btn:active:not([disabled]){transform:translateY(0)}',
      '.tm-btn[disabled]{background:rgba(255,255,255,.05);color:#2A2E40;cursor:not-allowed}',
      '.tm-btn.full{width:100%;margin-top:8px;padding:14px;font-size:.75rem}',
      '.tm-field{display:block;width:100%;margin:8px 0;padding:13px 14px;border:0.5px solid rgba(216,178,90,.2);border-radius:4px;background:rgba(10,14,28,.6);color:#ECE7DB;font-size:.95rem;font-family:Jost,sans-serif;transition:border-color .2s}',
      '.tm-field:focus{outline:none;border-color:rgba(216,178,90,.5)}',
      '.tm-field::placeholder{color:#2E3450}',
      '.tm-tabs{display:flex;gap:8px;margin-bottom:18px}',
      '.tm-tab{flex:1;padding:11px;text-align:center;border:0.5px solid rgba(216,178,90,.18);border-radius:4px;background:transparent;color:#4A5070;cursor:pointer;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;font-family:Jost,sans-serif;transition:all .2s}',
      '.tm-tab.on{background:rgba(216,178,90,.1);color:#D4AF37;border-color:rgba(216,178,90,.35)}',
      '.tm-msg{margin-top:14px;font-size:.88rem;min-height:1.2em;line-height:1.6}',
      '.tm-refer-box{border-radius:6px;padding:12px 14px;margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;border:0.5px solid}',
      '.tm-link{word-break:break-all;font-size:.8rem}',
      '.tm-copy-btn{flex-shrink:0;font-size:.65rem;letter-spacing:.1em;text-transform:uppercase;padding:6px 11px;border-radius:3px;background:transparent;cursor:pointer;white-space:nowrap;font-family:Jost,sans-serif;transition:all .2s}',
      '.tm-foot{display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:14px}',
      '.tm-email{font-size:9px;letter-spacing:.04em;opacity:.2}',
      '.tm-ghost{font-size:8px;letter-spacing:.14em;text-transform:uppercase;padding:6px 11px;border-radius:3px;background:transparent;cursor:pointer;font-family:Jost,sans-serif;transition:all .2s;border:0.5px solid}'
    ].join('');
    var style=document.createElement('style'); style.id='terra-widget-css'; style.textContent=css; document.head.appendChild(style);
  }

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function fmt1(n){ return (Number(n)||0).toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1}); }

  function applyTierStyles(tc){
    var old=document.getElementById('tm-tier-dynamic'); if(old) old.remove();
    var s=document.createElement('style'); s.id='tm-tier-dynamic';
    s.textContent=[
      '.tm-shell{background:'+tc.shellBg+';border-color:'+tc.accentDim+'}',
      '.tm-mc{background:'+tc.cardBg+';border-color:'+tc.accentMid+'}',
      '.tm-brand{color:'+tc.accent+'80}',
      '.tm-badge{background:'+tc.accentDim+';border-color:'+tc.accentMid+';color:'+tc.accent+'}',
      '.tm-member-lbl{color:'+tc.accent+'}',
      '.tm-member-name{color:'+tc.accent+'}',
      '.tm-pts-lbl{color:'+tc.accent+'}',
      '.tm-pts{color:'+tc.accent+'}',
      '.tm-pts-unit{color:'+tc.accent+'}',
      '.tm-prog-row{color:'+tc.accent+'}',
      '.tm-bar{background:'+tc.accentDim+'}',
      '.tm-bar-fill{background:'+tc.barFill+'}',
      '#terra-widget h3,#terra-member h3{color:'+tc.accent+'}',
      '.tm-rw{background:'+tc.accentDim+';border-color:'+tc.accentDim+';color:'+tc.accent+'}',
      '.tm-rw-icon{background:'+tc.accentDim+';border-color:'+tc.accentMid+';color:'+tc.accent+'}',
      '.tm-rw-sub{color:'+tc.accent+'}',
      '.tm-btn-tier{background:'+tc.btnBg+';color:'+tc.btnColor+'}',
      '.tm-refer-box{background:'+tc.accentDim+';border-color:'+tc.accentMid+'}',
      '.tm-link{color:'+tc.accent+'}',
      '.tm-copy-btn{border:0.5px solid '+tc.accentMid+';color:'+tc.accent+'}',
      '.tm-foot{border-top:0.5px solid '+tc.accentDim+'}',
      '.tm-email{color:'+tc.accent+'}',
      '.tm-ghost{border-color:'+tc.accentMid+';color:'+tc.accent+'80}'
    ].join('');
    document.head.appendChild(s);
  }

  function showAuth(tab){
    tab = tab || 'login';
    root.innerHTML =
      '<div class="tm-shell" style="background:#0D1220;border-color:rgba(216,178,90,.15)">'
      + '<div class="tm-tabs">'
      + '<button class="tm-tab '+(tab==='login'?'on':'')+'" data-tab="login">Sign in</button>'
      + '<button class="tm-tab '+(tab==='register'?'on':'')+'" data-tab="register">Join</button>'
      + '</div>'
      + (tab==='login'
        ? '<input class="tm-field" id="tm-email" type="email" placeholder="Email" autocomplete="email">'
          + '<input class="tm-field" id="tm-pw" type="password" placeholder="Password" autocomplete="current-password">'
          + '<button class="tm-btn full" id="tm-login" style="background:linear-gradient(135deg,#F2E080,#D4AF37,#A07C18);color:#080600">Sign in</button>'
        : '<input class="tm-field" id="tm-name" type="text" placeholder="Name (optional)" autocomplete="name">'
          + '<input class="tm-field" id="tm-email" type="email" placeholder="Email" autocomplete="email">'
          + '<input class="tm-field" id="tm-pw" type="password" placeholder="Password (6+ characters)" autocomplete="new-password">'
          + '<input class="tm-field" id="tm-bday" type="text" placeholder="Birthday MM-DD (optional, e.g. 03-15)" maxlength="5">'
          + '<button class="tm-btn full" id="tm-register" style="background:linear-gradient(135deg,#F2E080,#D4AF37,#A07C18);color:#080600">Create account</button>')
      + '<div class="tm-msg" id="tm-msg" style="color:#D4AF37"></div>'
      + '</div>';
    root.querySelectorAll('.tm-tab').forEach(function(b){ b.onclick=function(){ showAuth(b.dataset.tab); }; });
    var lb=document.getElementById('tm-login'); if(lb) lb.onclick=doLogin;
    var rb=document.getElementById('tm-register'); if(rb) rb.onclick=doRegister;
  }

  function msg(t,color){ var m=document.getElementById('tm-msg'); if(m){ m.style.color=color||'#D4AF37'; if(typeof t==='string') m.textContent=t; else m.innerHTML=t; } }

  async function doLogin(){
    var email=(document.getElementById('tm-email').value||'').trim();
    var pw=document.getElementById('tm-pw').value||'';
    if(!email||!pw){ msg('Enter your email and password.'); return; }
    msg('Signing in…');
    var r=await api('/auth/login',{method:'POST',body:{email:email,password:pw}});
    if(r.ok&&r.data.token){ setToken(r.data.token); renderMember(r.data); } else msg(r.data.error||'Wrong email or password.');
  }

  async function doRegister(){
    var name=(document.getElementById('tm-name').value||'').trim();
    var email=(document.getElementById('tm-email').value||'').trim();
    var pw=document.getElementById('tm-pw').value||'';
    var bday=(document.getElementById('tm-bday').value||'').trim();
    if(!email||pw.length<6){ msg('Email and a 6+ character password are required.'); return; }
    if(bday&&!/^\d{2}-\d{2}$/.test(bday)){ msg('Birthday must be MM-DD, e.g. 03-15.'); return; }
    msg('Creating your account…');
    var body={email:email,password:pw,name:name,ref:refCode()};
    if(bday) body.birthday=bday;
    var r=await api('/auth/register',{method:'POST',body:body});
    if(r.ok&&r.data.token){ setToken(r.data.token); renderMember(r.data); } else msg(r.data.error||'Could not create account.');
  }

  async function loadMe(){
    var r=await api('/auth/me',{auth:true});
    if(r.ok){ renderMember(r.data); return; }
    if(r.status===401){ clearToken(); showAuth('login'); return; }
    showAuth('login'); msg(r.data.error||'Could not load your account.');
  }

  function renderMember(p){
    p=p||{};
    var terraPoints=Number(p.terra_points)||0;
    var terraWealth=Number(p.terra_wealth)||0;
    var tierName=p.tier||'Aura';
    var tc=getTierConfig(tierName);
    var spend=Number(p.spend_12mo)||0;
    var toNextCad=Number(p.toNext)||0;
    var target=spend+toNextCad;
    var pct=p.next?Math.max(2,Math.min(97,Math.round(spend/(spend+toNextCad||1)*100))):100;
    var toNext=p.next?'$'+Math.round(spend).toLocaleString()+' / $'+Math.round(target).toLocaleString()+' to '+p.next:'✦ Top tier';
    var firstName=(p.name||'').split(' ')[0]||'';
    var isInfinite=tierName.toLowerCase().includes('infinite');
    applyTierStyles(tc);
    var rewardsHtml=(p.rewards||[]).map(function(x){
      var ok=terraPoints>=Number(x.cost);
      var icon=getRewardIcon(x.name);
      return '<div class="tm-rw'+(ok?'':' dim')+'">'
        + '<div class="tm-rw-left">'
        + '<div class="tm-rw-icon"><i class="ti '+icon+'" aria-hidden="true"></i></div>'
        + '<div><div class="tm-rw-name">'+esc(x.name)+'</div><div class="tm-rw-sub">'+Number(x.cost)+' TP</div></div>'
        + '</div>'
        + '<button class="tm-btn tm-btn-tier tm-redeem" data-id="'+esc(x.id)+'" '+(ok?'':'disabled')+'>Redeem</button>'
        + '</div>';
    }).join('');
    var referHtml='';
    if(p.referral_link){
      var safeLink=esc(p.referral_link);
      referHtml='<h3>Refer a friend</h3>'
        + '<div style="font-size:10px;opacity:.4;line-height:1.7;margin-bottom:6px">Share your link — earn bonus Terra Points when a friend places their first order.</div>'
        + '<div class="tm-refer-box"><a class="tm-link" href="'+safeLink+'">'+safeLink+'</a>'
        + '<button class="tm-copy-btn" onclick="var self=this;navigator.clipboard&&navigator.clipboard.writeText(\''+safeLink+'\').then(function(){self.textContent=\'Copied!\';setTimeout(function(){self.textContent=\'Copy\'},2000)})">Copy</button></div>';
    }
    root.innerHTML=
      '<div class="tm-shell">'
      + (isInfinite?'<div style="position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(212,175,55,.6),rgba(232,210,80,.8),rgba(212,175,55,.6),transparent)"></div>':'')
      + '<div class="tm-mc"><div class="tm-mc-watermark">'+tc.watermark+'</div>'
      + '<div class="tm-mc-top"><div class="tm-brand">Terra</div>'
      + '<div class="tm-badge"><i class="ti '+tc.badgeIcon+'" aria-hidden="true" style="font-size:10px"></i> '+esc(tierName)+'</div></div>'
      + (firstName?'<div class="tm-member-lbl">Member</div><div class="tm-member-name">'+esc(firstName)+'</div>':'')
      + '<div style="height:0.5px;background:linear-gradient(90deg,transparent,currentColor,transparent);opacity:.15;margin:'+(firstName?'0 0 14px':'6px 0 14px')+'"></div>'
      + '<div class="tm-pts-lbl">Terra Points</div>'
      + '<div class="tm-pts">'+fmt1(terraPoints)+'<span class="tm-pts-unit">TP</span></div>'
      + '<div class="tm-tw">'+fmt1(terraWealth)+'</div>'
      + '<div class="tm-tw-cap">Terra Wealth · 5-year reserve</div>'
      + '<div class="tm-prog"><div class="tm-prog-row"><span>'+esc(tierName)+'</span><span>'+esc(toNext)+'</span></div>'
      + '<div class="tm-bar"><div class="tm-bar-fill" style="width:'+pct+'%"></div></div></div>'
      + '</div>'
      + '<h3>Rewards</h3>'
      + '<div id="tm-rewards">'+(rewardsHtml||'<div style="font-size:.85rem;opacity:.3">No rewards configured.</div>')+'</div>'
      + referHtml
      + '<div class="tm-msg" id="tm-msg"></div>'
      + '<div class="tm-foot"><span class="tm-email">'+esc(p.email||'')+'</span><button class="tm-ghost" id="tm-logout">Sign out</button></div>'
      + '</div>';
    root.querySelectorAll('.tm-redeem').forEach(function(b){ b.onclick=function(){ doRedeem(b.dataset.id); }; });
    document.getElementById('tm-logout').onclick=function(){ clearToken(); showAuth('login'); };
  }

  async function doRedeem(id){
    msg('Creating your reward…');
    var body={rewardId:id};
    if(STORE_DOMAIN) body.shop=STORE_DOMAIN;
    var r=await api('/auth/redeem',{method:'POST',auth:true,body:body});
    if(r.ok&&r.data.code){
      msg('✦ Redeemed! Your code: <strong style="letter-spacing:.05em">'+esc(r.data.code)+'</strong>'
        + ' &nbsp;<span style="cursor:pointer;text-decoration:underline;opacity:.6;font-size:.8rem" onclick="navigator.clipboard&&navigator.clipboard.writeText(\''+esc(r.data.code)+'\')">copy</span>');
      loadMe();
    } else if(r.status===401){ clearToken(); showAuth('login'); msg('Please sign in again.'); }
    else { msg(r.data.error||'Could not redeem.'); }
  }

  function boot(){
    root = document.getElementById('terra-widget') || document.getElementById('terra-member');
    if(!root){ console.warn('[terra-widget] no #terra-widget (or #terra-member) element on page'); return; }
    if(root.getAttribute('data-terra-init')==='1') return;   // idempotent: don't double-init
    root.setAttribute('data-terra-init','1');
    ensureTablerIcons();
    injectCss();
    if(getToken()) loadMe(); else showAuth('login');
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
