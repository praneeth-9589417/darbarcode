'use strict';
// Workers live in an opaque-origin frame. Only task data and responses cross
// the message port. No code ever runs in the UI or on the HTTP server.
const PythonRunner = (()=>{
  let assetPromise, job;
  function preload(){
    if (!assetPromise) assetPromise=new Promise((resolve,reject)=>{
      if(window.DarbarRuntime){resolve(window.DarbarRuntime);return}
      const s=document.createElement('script');s.src='python.js?v=24.0';
      s.onload=()=>{if(window.DarbarRuntime)resolve(window.DarbarRuntime);else reject(Error('Could not unpack Python.'))};
      s.onerror=()=>{assetPromise=null;reject(Error('Cannot load Python. Check that python.js is present, then try again.'))};
      document.head.append(s);
    });
    return assetPromise;
  }
  function workerMain(){
    const decode=b=>Uint8Array.fromBase64?Uint8Array.fromBase64(b):Uint8Array.from(atob(b),c=>c.charCodeAt(0));
    self.onmessage=async({data:{assets,request}})=>{
      self.onmessage=null;
      const send=self.postMessage.bind(self);
      try{
        const folder='https://runtime.invalid/';
        self.fetch=async url=>{
          const name=String(url).slice(folder.length);
          if(!String(url).startsWith(folder)||!Object.hasOwn(assets,name))throw Error('Network access is disabled.');
          return new Response(decode(assets[name]),{headers:{'content-type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}});
        };
        // Cap the interpreter's linear memory at 256 MiB; JS/browser overhead is separate.
        const create=self._createPyodideModule;
        self._createPyodideModule=module=>{
          module.wasmMemory=new WebAssembly.Memory({initial:320,maximum:4096});
          return create(module);
        };
        const py=await self.loadPyodide({indexURL:folder,jsglobals:Object.create(null)});
        self.fetch=()=>Promise.reject(Error('Network access is disabled.'));
        py.globals.set('_payload',JSON.stringify(request));
        send({state:'running'});
        const output=py.runPython(assets.grader);
        send({state:'complete',report:JSON.parse(output)});
      }catch(e){send({state:'error',reason:String(e.message||e).slice(-800)})}
    };
  }
  function host(){
    onmessage=event=>{
      if(event.source!==parent||!event.ports[0])return;
      onmessage=null;
      const channel=event.ports[0];
      let worker;
      function fail(e){channel.postMessage({state:'error',reason:e.message||'This browser cannot start Python. Try a recent version of Chrome, Edge, or Firefox.'})}
      try{
        const {assets,script,request}=event.data;
        const parts=[atob(assets['pyodide.js']),'\n',atob(assets['pyodide.asm.js']),'\n;',script];
        const src=URL.createObjectURL(new Blob(parts,{type:'text/javascript'}));
        worker=new Worker(src);URL.revokeObjectURL(src);worker.onerror=fail;
        let started=false,finished=false;
        worker.onmessage=({data})=>{
          if(finished)return;
          if(data?.state==='running'&&!started){started=true;channel.postMessage({state:'running'});return}
          finished=true;worker.terminate();
          if(data?.state==='complete'&&started&&Array.isArray(data.report))channel.postMessage({state:'complete',report:data.report});
          else channel.postMessage({state:'error',reason:String(data?.reason||'Invalid worker response.').slice(0,800)});
        };
        channel.onmessage=()=>{finished=true;worker.terminate()};
        worker.postMessage({assets,request});
      }catch(e){fail(e)}
    }
  }
  function cancel(){if(job)job(false,Error('Stopped. You can edit your code and run again.'))}
  function run(request,onstate){
    cancel();
    if(typeof request.source!=='string'||request.source.length>131072||typeof request.stdin!=='string'||request.stdin.length>131072||!Array.isArray(request.inputs)||request.inputs.length<1||request.inputs.length>256||JSON.stringify(request.inputs).length>262144)
      return Promise.reject(Error('Code or input exceeds the size limit.'));
    return new Promise((resolve,reject)=>{
      let timer,hostFrame,port,started=false;
      function done(ok,value){
        if(job!==done)return;
        clearTimeout(timer);job=null;
        if(port){port.postMessage('stop');port.close()}
        hostFrame?.remove();
        if(ok)resolve(value);else reject(value);
      }
      job=done;
      timer=setTimeout(()=>done(false,Error('Python took too long to load. Check your connection and try again.')),60000);
      preload().then(assets=>{
        if(job!==done)return;
        const pair=new MessageChannel();
        port=pair.port1;
        port.onmessage=({data})=>{
          if(job!==done)return;
          if(data?.state==='running'&&!started){
            started=true;onstate();
            clearTimeout(timer);timer=setTimeout(()=>done(false,Error('Time limit reached after 6 seconds. Check loops and recursion.')),6000);
          }else if(data?.state==='complete'&&started&&Array.isArray(data.report)&&data.report.length>0&&data.report.length<=request.inputs.length&&data.report.every(r=>r&&typeof r.printed==='string'&&r.printed.length<=16000&&(r.error===null||typeof r.error==='string'&&r.error.length<=3500)&&Object.hasOwn(r,'value'))&&JSON.stringify(data.report).length<=4000000)done(true,data.report);
          else done(false,Error(String(data?.reason||'The Python worker stopped.')));
        };
        hostFrame=document.createElement('iframe');
        hostFrame.setAttribute('sandbox','allow-scripts');hostFrame.hidden=true;
        hostFrame.onload=()=>{if(job!==done)return;hostFrame.onload=null;hostFrame.contentWindow.postMessage({assets,request,script:'('+workerMain.toString()+')()'},'*',[pair.port2]);};
        hostFrame.srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; worker-src blob:; script-src \'sha256-rgTr4u3Knlq82dNlO3IsPK1PYOWeNk8LpD8WSsF/0cw=\' \'wasm-unsafe-eval\' blob:; connect-src \'none\'"><script>('+host.toString()+')()<\/script>';
        document.body.append(hostFrame);
      }).catch(e=>done(false,e));
    });
  }
  return {preload,run,cancel};
})();
