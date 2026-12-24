function domain(address) {
  try {
    const url = new URL(address);
    const host = url.hostname.replace(/\.$/, "");
    if (["https:", "http:"].includes(url.protocol) && host.length <= 253 &&
        !/^[\d.]+$/.test(host) && host.split(".").every(part =>
          /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))) return host;
  } catch {}
  return "";
}
