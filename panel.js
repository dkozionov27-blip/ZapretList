const $=s=>document.querySelector(s);
const pick=$("#pick"), add=$("#add"), statusLine=$("p");
let local=false,handle;
let tab,host,file=false,running=false;
function render() {
  add.disabled=running || !host || !file;
  pick.disabled=running;
  pick.textContent=file?"list-general-user.txt · Сменить":"Выбери файл list-general-user.txt";
}
async function refresh() {
  const state=await chrome.storage.session.get(["message","running"]);
  running=!!state.running;
  statusLine.textContent=state.message || "";
  if(!running) {
    handle=await fileStore();
    local=!!handle;
    if(!local) {
      try {
        const result=await chrome.runtime.sendNativeMessage("local.zapretlist",{action:"status"});
        file=!!result.file;
        if(result.error) statusLine.textContent=result.error;
      } catch(e) {
        if(typeof window.showOpenFilePicker!=="function") throw e;
        local=true;
      }
    }
    if(local) {
      file=!!handle;
      if(!file) statusLine.textContent="Выбери существующий файл в папке lists.";
    }
  }
  render();
}
function error(e) {
  statusLine.textContent="Проверь установку модуля Windows. "+e.message;
}
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==="session") refresh().catch(error);
});
pick.onclick=async()=>{
  if(!local) return chrome.runtime.sendMessage({choose:true}).catch(error);
  try {
    const [chosen]=await window.showOpenFilePicker();
    if(!/^list-general-user(\.txt)?$/i.test(chosen.name)) throw Error("Выбери list-general-user.txt");
    await fileStore(chosen);
    handle=chosen;
    file=true;
    render();
    statusLine.textContent="Файл выбран.";
  } catch(e) {if(e.name!=="AbortError") statusLine.textContent=e.message;}
};
add.onclick=async()=>{
  try {
    const access={origins:["http://*/*","https://*/*"]};
    const needsWrite=local && await handle.queryPermission({mode:"readwrite"})!=="granted";
    if(needsWrite && await handle.requestPermission({mode:"readwrite"})!=="granted") {
      statusLine.textContent="Разреши запись в выбранный файл.";
      return;
    }
    if(!await chrome.permissions.contains(access) && !navigator.userActivation.isActive) {
      statusLine.textContent="Доступ к файлу получен. Нажми «Добавить сайт» ещё раз для доступа к сайтам.";
      return;
    }
    if(!await chrome.permissions.contains(access) && !await chrome.permissions.request(access)) {
      statusLine.textContent="Для поиска доменов нужен доступ к сайтам.";
      return;
    }
    await chrome.runtime.sendMessage({tabId:tab.id,host,local});
  } catch(e){statusLine.textContent=e.message;}
};
(async()=>{
  [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  host=domain(tab.url);
  $("h1").textContent=host || "Открой веб-сайт";
  await refresh();
})().catch(error);
