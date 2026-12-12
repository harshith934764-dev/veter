// Only package complete, explicitly named blocks. Never execute project code.
export function projectFiles(reply) {
  const files = new Map();
  let path = "", fence = "", lines = [];
  for (const line of reply.split(/\r?\n/)) {
    if (fence) {
      if (line.trim() === fence) {
        if (path) files.set(path, lines.length ? lines.join("\n")+"\n" : "");
        fence = path = "";
      } else lines.push(line);
      continue;
    }
    const start = line.match(/^\s*(`{3,})[^`]*$/);
    if (start) {
      fence = start[1];
      lines = [];
      continue;
    }
    if (!line.trim()) continue;
    path = line.trim().replace(/[*`]/g,"").match(/^file:\s*([\w./-]{1,180})$/i)?.[1] || "";
    if (path.split("/").some(part => !/^[\w-][\w.-]*$/.test(part) || part.endsWith(".") ||
       /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part))) path = "";
  }
  return files;
}

// ZIP store method, little-endian headers. Input is bounded by one chat response.
export function projectZip(files) {
  const encoder = new TextEncoder(), body = [], directory = [];
  let offset = 0, size = 0;
  for (const [path, text] of files) {
    const name = encoder.encode(path), data = encoder.encode(text);
    let crc = -1;
    for (const byte of data) {
      crc ^= byte;
      for (let i=0; i<8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0,0x04034b50,true);
    local.setUint16(4,20,true);
    local.setUint16(6,0x800,true);
    local.setUint16(12,33,true);
    local.setUint32(14,~crc,true);
    local.setUint32(18,data.length,true);
    local.setUint32(22,data.length,true);
    local.setUint16(26,name.length,true);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0,0x02014b50,true);
    entry.setUint16(4,20,true);
    new Uint8Array(entry.buffer,6,26).set(new Uint8Array(local.buffer,4,26));
    entry.setUint32(42,offset,true);
    body.push(local,name,data);
    directory.push(entry,name);
    offset += 30+name.length+data.length;
    size += 46+name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.size,true);
  end.setUint16(10,files.size,true);
  end.setUint32(12,size,true);
  end.setUint32(16,offset,true);
  return new Blob([...body,...directory,end],{type:"application/zip"});
}

export function projectDownload(reply) {
  const files = projectFiles(reply);
  if (!files.size) return null;
  const box = document.createElement("section");
  box.className = "app-card code-project";
  box.innerHTML = '<strong>Project files</strong><small></small><div><button type="button">Download ZIP</button></div>';
  box.querySelector("small").textContent = "Complete files in this reply only · "+Array.from(files.keys()).join(", ");
  box.querySelector("button").onclick = () => {
    const a = document.createElement("a");
    a.download = "veter-project.zip";
    a.href = URL.createObjectURL(projectZip(files));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  return box;
}
