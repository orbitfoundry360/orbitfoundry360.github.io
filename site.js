const button=document.querySelector('.install'),storeURL=window.gameConfig.APP_STORE_URL;
if(button&&/^https:\/\/apps\.apple\.com\/[a-z0-9/%._-]+\/id\d+$/i.test(storeURL)){
  button.href=storeURL;button.removeAttribute('aria-disabled');button.textContent='App Store에서 받기';
}
const friend=document.querySelector('#friend'),q=new URLSearchParams(location.search);
if(friend){
  const modes=new Map([['basic','기본 인생'],['debt','흙수저'],['unknown','기억을 잃은 회귀자'],['lifetime','일생']]);
  const mode=q.get('mode')||'basic',year=q.get('year'),net=q.get('net'),months=q.get('months');
  const link=new URL('/test/start.html',location.origin);
  if(modes.has(mode)&&/^(199\d|20[012]\d)$/.test(year)&&Number(year)<=2027&&/^-?\d{1,80}$/.test(net)
      &&(months===null||(/^\d{1,3}$/.test(months)&&Number(months)<=(mode==='lifetime'?720:300)))){
    const span=months===null?'':' · '+[months>=12?Math.floor(months/12)+'년':'',months%12||+months===0?months%12+'개월':''].filter(Boolean).join(' ');
    friend.textContent=year+'년 시작 · '+modes.get(mode)+span+'\n최종 순자산 '+BigInt(net).toLocaleString('ko-KR')+'원';
    friend.style.whiteSpace='pre-line';
    friend.style.overflowWrap='anywhere';
    link.search=new URLSearchParams({year,net,mode,...(months===null?{}:{months})}).toString();
  }
  if(button?.hasAttribute('aria-disabled')){
    button.href=link.href;
    button.removeAttribute('aria-disabled');
    button.textContent='웹 테스트판에서 시작하기';
  }
}
