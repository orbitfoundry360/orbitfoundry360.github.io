// The game, including local saves, works without service worker permissions.
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache:'none' })
      .catch(() => console.info('오프라인 설치를 지원하지 않는 환경입니다.'));
  }, {once:true});
}
