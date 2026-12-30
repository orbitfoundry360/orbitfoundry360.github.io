const button=document.querySelector('.install'),storeURL=window.gameConfig.APP_STORE_URL;
if(button&&/^https:\/\/apps\.apple\.com\/[a-z0-9/%._-]+\/id\d+$/i.test(storeURL)){
  button.href=storeURL;button.removeAttribute('aria-disabled');button.textContent='App Store에서 받기';
}
const friend=document.querySelector('#friend'),q=new URLSearchParams(location.search);
if(friend&&/^20[012]\d$|^199\d$/.test(q.get('year'))&&/^-?\d{1,40}$/.test(q.get('net'))){
  friend.textContent=q.get('year')+'년에 시작한 친구의 인생. 최종 순자산 '+BigInt(q.get('net')).toLocaleString('ko-KR')+'원. 당신이라면 어땠을까요?';
  friend.style.overflowWrap='anywhere';
}
