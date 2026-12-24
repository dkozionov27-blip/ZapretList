importScripts("domain.js","files.js");
const origins = ["http://*/*","https://*/*"];
const bridge = (action,names) => chrome.runtime.sendNativeMessage("local.zapretlist",{action,names});
let busy=false;
async function report(message,badge) {
  await chrome.storage.session.set({message,running:busy});
  await chrome.action.setBadgeText({text:badge});
}
async function scan(tabId,host,local) {
  const tab=await chrome.tabs.get(tabId);
  if (!host || domain(tab.url)!==host) throw Error("Открой сайт заново.");
  const found=new Set([host]);
  let first, moved=false;
  function collect(event) {
    if(event.type==="main_frame") {
      if(first && first!==event.requestId) moved=true;
      first=event.requestId;
    }
    const name=domain(event.url);
    if(first && !moved && name) found.add(name);
  }
  chrome.webRequest.onBeforeRequest.addListener(collect,{tabId,urls:origins});
  try {
    await chrome.tabs.reload(tabId,{bypassCache:true});
    await new Promise(resolve=>setTimeout(resolve,10000));
  } finally {
    chrome.webRequest.onBeforeRequest.removeListener(collect);
  }
  if(moved || !first) throw Error("Страница изменилась. Повтори поиск.");
  const result=local ? await appendLocal(found) : await bridge("append",[...found]);
  if(result.error || result.count===undefined) throw Error(result.error || "Выбери файл заново.");
  return [host+" · Найдено доменов: "+found.size+". Добавлено: "+result.count+".",String(result.count)];
}
async function start(msg) {
  busy=true;
  let outcome;
  try {
    await report(msg.choose?"Выбери файл в окне Windows.":"Ищу домены · 10 секунд…","…");
    if(msg.choose) {
      const result=await bridge("choose");
      if(result.error) throw Error(result.error);
      outcome=[result.cancel?"Выбор отменён.":"Файл выбран.",""];
    } else outcome=await scan(msg.tabId,msg.host,msg.local);
  } catch(e) {outcome=[e.message,"!"];}
  busy=false;
  await report(...outcome);
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.url!==chrome.runtime.getURL("panel.html")) return;
  if(!busy) start(msg);
  reply(true);
});
