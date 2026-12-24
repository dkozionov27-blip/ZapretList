function fileStore(handle) {
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open("zapret-files",1);
    open.onupgradeneeded=()=>open.result.createObjectStore("files");
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result;
      const tx=db.transaction("files",handle?"readwrite":"readonly");
      const store=tx.objectStore("files");
      const req=handle?store.put(handle,"list"):store.get("list");
      tx.oncomplete=()=>{db.close();resolve(req.result);};
      tx.onabort=()=>{db.close();reject(tx.error);};
    };
  });
}
async function appendLocal(names) {
  const handle=await fileStore();
  if(!handle || await handle.queryPermission({mode:"readwrite"})!=="granted")
    throw Error("Выбери файл заново и разреши запись.");
  const original=await handle.getFile();
  const text=await original.text();
  if(text.includes("\0")) throw Error("Выбери список UTF-8.");
  const seen=new Set(text.split(/\r?\n/).map(line=>line.split("#")[0].trim().toLowerCase().replace(/\.$/,"")));
  const fresh=[...new Set(names)].filter(name=>!seen.has(name));
  if(!fresh.length) return {count:0};
  const nl=text.includes("\n")&&!text.includes("\r\n")?"\n":"\r\n";
  const prefix=text&&!text.endsWith("\n")?nl:"";
  const stream=await handle.createWritable({keepExistingData:true});
  try {
    await stream.write({type:"write",position:original.size,data:prefix+fresh.join(nl)+nl});
    await stream.close();
  } catch(e) {
    await stream.abort().catch(()=>{});
    throw e;
  }
  return {count:fresh.length};
}
