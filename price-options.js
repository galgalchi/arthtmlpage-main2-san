// 가격 데이터는 현재 iframe을 포함한 아트머그 주문란에서만 받습니다.
function connectArtmugPrices(estList, render) {
  function status(message) {
    const line = document.createElement('p');
    line.className = 'estimate-note';
    line.setAttribute('role', 'status');
    line.textContent = message;
    estList.replaceChildren(line);
  }
  if (window.parent === window) {
    status('가격 옵션은 아트머그 상세페이지에서 확인하실 수 있습니다.');
    return;
  }
  status('아트머그 가격 옵션을 불러오는 중입니다.');
  const timeout = setTimeout(() => status('가격 옵션을 불러오지 못했습니다. 아트머그 상세페이지에서 확인해 주세요.'), 10000);
  let previous;
  window.addEventListener('message', event => {
    if (event.source !== window.parent || !/^https:\/\/(?:www\.|m\.)?artmug\.kr$/.test(event.origin)) return;
    const data = event.data;
    if (data?.channel !== 'artmug-embed-v1' || data.type !== 'price-options') return;
    const groups = data.groups;
    if (!Array.isArray(groups) || !groups.every(group =>
      Array.isArray(group) && typeof group[0] === 'string' && Array.isArray(group[1]) &&
      group[1].every(item => Array.isArray(item) && typeof item[0] === 'string' && Number.isSafeInteger(item[1]))
    )) return;
    clearTimeout(timeout);
    const signature = JSON.stringify(groups);
    if (signature === previous) return;
    previous = signature;
    estList.replaceChildren();
    render(groups);
    if (!groups.length) status('등록된 가격 옵션이 없습니다.');
  });
  window.parent.postMessage({channel:'artmug-embed-v1', type:'request-prices'}, '*');
}
