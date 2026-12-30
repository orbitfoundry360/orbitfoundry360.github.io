// Place <script src="jy-games.js"></script> just inside <body>.
// The game can load behind the film. Await window.jyGamesReady to start its sound.
(() => {
  if (window.jyGamesReady) return;
  const script = document.currentScript;
  const src = script.dataset.video || new URL('jy-games.mp4', script.src).href;
  let done;
  window.jyGamesReady = new Promise(resolve => { done = resolve; });

  playFilm();

  // The film always runs first. Keep the title and its music gated on consent,
  // including when playback fails. Standalone studio embeds have no notice.
  function afterFilm() {
    const notice=document.getElementById('investNotice');
    if(!notice)return done();
    // The local record is historical only. Each studio opening needs a fresh
    // decision, while returning to the title within this game does not.
    let agreed=false;
    const waiting=document.getElementById('beforeTitle');
    const retry=document.getElementById('reviewNotice');
    function decline(){
      if(agreed)return;
      notice.close();
      waiting.hidden=false;
      retry.focus();
    }
    notice.oncancel=e=>{e.preventDefault();decline()};
    document.getElementById('noticeCancel').onclick=decline;
    document.getElementById('noticeClose').onclick=decline;
    document.getElementById('noticeAgree').onclick=()=>{
      if(agreed||!notice.open)return;
      agreed=true;
      try{localStorage.setItem('second-life.investment-notice.v2','yes')}catch{}
      notice.close();
      done();
    };
    retry.onclick=()=>{
      waiting.hidden=true;
      notice.showModal();
      notice.scrollTop=0;
    };
    retry.onclick();
  }

  function playFilm(){
    const host = document.createElement('div');
    host.id = 'jy-games';
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = `
      <style>
        dialog { position:fixed; inset:0; margin:0; padding:0; border:0; background:#11171b;
          overflow:hidden; width:100%; max-width:none; height:100%; max-height:none;
          touch-action:manipulation; user-select:none; outline:none; }
        dialog::backdrop { background:transparent; }
        video { position:absolute; top:0; left:50%; transform:translateX(-50%); height:100%;
          width:100%; filter:saturate(.32); object-fit:contain; pointer-events:none; }

        video::-webkit-media-controls { display:none !important; }
      </style>
      <dialog aria-label="JY Games">
        <video aria-hidden="true" playsinline webkit-playsinline preload="auto"
          disablepictureinpicture disableremoteplayback></video>
      </dialog>`;
    document.body.prepend(host);
    const stage = root.querySelector('dialog');
    const video = root.querySelector('video');
    let watchdog, finishing = false;
    let silent=false;
    try{silent=localStorage.getItem('second-life.payday-diary.music')==='off'}catch{}
    video.muted=silent;

    function finish() {
      if (finishing) return;
      finishing = true;
      clearTimeout(watchdog);
      document.removeEventListener('visibilitychange', watch);
      video.pause();
      const remove = () => {
        if (stage.open) stage.close();
        host.remove();
        video.removeAttribute('src');
        video.load();
        afterFilm();
      };
      if (video.ended && stage.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stage.animate([{opacity:1},{opacity:0}], {duration:250,fill:'forwards'}).finished.then(remove,remove);
      } else remove();
    }
    // Recover from missing media or a stalled decoder without blocking the title.
    function watch() {
      clearTimeout(watchdog);
      if (!finishing && !document.hidden) watchdog = setTimeout(finish, 6500);
    }
    function sound() {
      if (silent || finishing || !video.muted) return;
      video.muted = false;
      video.play().catch(() => {
        if (finishing) return;
        video.muted = true;
        video.play().catch(finish);
      });
    }

    if (!stage.showModal) return finish();
    stage.addEventListener('cancel', e => e.preventDefault());
    stage.addEventListener('click', sound);
    stage.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        sound();
      }
    });
    video.addEventListener('ended', finish);
    video.addEventListener('error', finish);
    video.addEventListener('timeupdate', watch);
    document.addEventListener('visibilitychange', watch);
    stage.showModal();
    watch();
    video.src = src;
    // Start with the original stereo track. A browser can require a gesture.
    video.play().catch(error => {
      if (finishing) return;
      if (error.name !== 'NotAllowedError') return finish();
      video.muted = true;
      video.play().catch(finish);
    });
  }
})();
