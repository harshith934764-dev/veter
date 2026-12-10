(() => {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const style = document.createElement('style');
  style.textContent = `
    #veter-loading-screen{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:radial-gradient(circle at 50% 42%,#eaf5fb 0%,#f8fcff 58%,#e9f6f4 100%);opacity:1;visibility:visible;transition:opacity .45s ease,visibility .45s ease}
    #veter-loading-screen.veter-loader-hide{opacity:0;visibility:hidden;pointer-events:none}
    .veter-loader-inner{display:flex;flex-direction:column;align-items:center;gap:18px;padding:24px}
    .veter-loader-mark{width:104px;height:104px;position:relative;display:grid;place-items:center;perspective:500px;filter:drop-shadow(0 12px 30px #3d9caa33)}
    .veter-loader-orbit{position:absolute;inset:5px;border:1px solid #4baeb288;border-radius:28px;transform:rotateX(62deg) rotateZ(0deg);animation:veterOrbit 2.2s linear infinite}
    .veter-loader-orbit:before{content:"";position:absolute;width:9px;height:9px;border-radius:50%;background:#269d9a;top:8px;left:12px;box-shadow:0 0 18px #54e5e5}
    .veter-loader-core{width:78px;height:78px;display:grid;place-items:center;border:1px solid #8bc9d066;border-radius:22px;background:linear-gradient(145deg,#ffffff,#eaf4f8 58%,#dff1ee);box-shadow:inset 4px 4px 12px #ffffffcc,inset -8px -8px 16px #7b9aaa22,0 0 26px #54e5e544;transform:rotateX(12deg) rotateY(-17deg);animation:veterFloat 1.8s ease-in-out infinite;overflow:hidden}
    .veter-loader-core img{width:100%;height:100%;object-fit:contain;border-radius:17px}
    .veter-loader-core span{font:900 38px/1 system-ui,sans-serif;letter-spacing:-4px;color:#1b3547;text-shadow:0 2px 14px #269d9a44}
    .veter-loader-name{font:900 19px/1 system-ui,sans-serif;letter-spacing:.24em;color:#20394b}
    .veter-loader-caption{font:12px/1.4 system-ui,sans-serif;letter-spacing:.12em;color:#71889a}
    .veter-loader-track{width:112px;height:3px;overflow:hidden;border-radius:8px;background:#dce8ee}
    .veter-loader-track:after{content:"";display:block;width:42%;height:100%;border-radius:8px;background:linear-gradient(90deg,#5799df,#39b8a8);animation:veterProgress 1.1s ease-in-out infinite}
    @keyframes veterOrbit{to{transform:rotateX(62deg) rotateZ(360deg)}}
    @keyframes veterFloat{0%,100%{transform:translateY(0) rotateX(12deg) rotateY(-17deg)}50%{transform:translateY(-7px) rotateX(18deg) rotateY(17deg)}}
    @keyframes veterProgress{0%{transform:translateX(-120%)}100%{transform:translateX(260%)}}
    @media(max-width:480px){.veter-loader-mark{width:90px;height:90px}.veter-loader-core{width:64px;height:64px}}
    @media(prefers-reduced-motion:reduce){#veter-loading-screen,.veter-loader-orbit,.veter-loader-core,.veter-loader-track:after{animation:none!important;transition:none!important}}
  `;
  document.head.appendChild(style);
  const logoUrl = new URL('./assets/veter-native-logo.png', document.currentScript.src);
  const show = () => {
    if (document.getElementById('veter-loading-screen')) return;
    const overlay = document.createElement('div');
    overlay.id = 'veter-loading-screen';
    overlay.setAttribute('role','status');
    overlay.setAttribute('aria-label','Loading VETER');
    overlay.innerHTML = '<div class="veter-loader-inner"><div class="veter-loader-mark" aria-hidden="true"><div class="veter-loader-orbit"></div><div class="veter-loader-core"><img alt="VETER logo"></div></div><div class="veter-loader-name">VETER</div><div class="veter-loader-caption">BUILDING WHAT\'S NEXT</div><div class="veter-loader-track" aria-hidden="true"></div></div>';
    overlay.querySelector('img').src = logoUrl.href;
    document.body.appendChild(overlay);
    const started = Date.now();
    let dismissed = false;
    const hide = () => {
      if (dismissed) return;
      dismissed = true;
      const wait = Math.max(0, 520 - (Date.now() - started));
      setTimeout(() => {
        overlay.classList.add('veter-loader-hide');
        setTimeout(() => overlay.remove(), 500);
      }, wait);
    };
    window.addEventListener('load', hide, {once:true});
    setTimeout(hide, 2200);
    window.addEventListener('pageshow', hide, {once:true});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show, {once:true});
  else show();
})();