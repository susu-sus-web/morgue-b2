@echo off
setlocal
chcp 65001 >nul
set "MORGUE_B2_DIR=%~dp0"
set "NODE_EXE="
for /f "delims=" %%I in ('where node 2^>nul') do if not defined NODE_EXE set "NODE_EXE=%%I"
if not defined NODE_EXE if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
if not defined NODE_EXE if exist "%ProgramFiles(x86)%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles(x86)%\nodejs\node.exe"
if not defined NODE_EXE if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "NODE_EXE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if not defined NODE_EXE (
  echo [启动失败] 未检测到 Node.js，无法启动本地游戏服务器。
  echo 请安装 Node.js ^(https://nodejs.org^) 后重新运行。
  pause
  exit /b 1
)
set "URL_FILE=%TEMP%\morgue_b2_standalone_url_%RANDOM%_%RANDOM%.tmp"
"%NODE_EXE%" -e "const http=require('node:http'),net=require('node:net'),path=require('node:path'),cp=require('node:child_process');const gameDir=path.resolve(process.env.MORGUE_B2_DIR||process.cwd());const normDir=gameDir.toLowerCase();function probeSelf(port,ms){return new Promise((res)=>{let done=false;const fin=(v)=>{if(!done){done=true;res(v);}};const req=http.get({host:'127.0.0.1',port,path:'/__morgue_root',timeout:ms},(r)=>{let b='';r.setEncoding('utf8');r.on('data',(c)=>{if(b.length<4096)b+=c;});r.on('end',()=>{let ok=false;if(r.statusCode===200){try{const j=JSON.parse(b);ok=j&&j.app==='morgue-b2-standalone'&&typeof j.root==='string'&&path.resolve(j.root).toLowerCase()===normDir;}catch{}}fin({port,ok,responded:true});});r.on('error',()=>fin({port,ok:false,responded:true}));});req.on('timeout',()=>{req.destroy();fin({port,ok:false,responded:true});});req.on('error',()=>fin({port,ok:false,responded:false}));});}function canBind(port){return new Promise((res)=>{const s=net.createServer();s.unref();s.once('error',()=>res(false));s.listen({host:'127.0.0.1',port,exclusive:true},()=>{s.close(()=>res(true));});});}async function waitReady(port,maxMs){const end=Date.now()+maxMs;while(Date.now()<end){const r=await probeSelf(port,300);if(r.ok)return true;await new Promise((r2)=>setTimeout(r2,100));}return false;}(async()=>{const ports=[];for(let p=4150;p<=4170;p++)ports.push(p);const checks=await Promise.all(ports.map((p)=>probeSelf(p,250)));const existing=checks.find((c)=>c.ok);if(existing){process.stdout.write('http://127.0.0.1:'+existing.port+'/\n');process.exit(0);}let freePort=0;for(const c of checks){if(!c.responded&&(await canBind(c.port))){freePort=c.port;break;}}if(!freePort){process.stderr.write('No available port in 4150-4170\n');process.exit(2);}const env=Object.assign({},process.env,{PORT:String(freePort)});const ch=cp.spawn(process.execPath,[path.join(gameDir,'server.cjs')],{cwd:gameDir,env,detached:true,stdio:'ignore',windowsHide:true});ch.on('error',()=>{});ch.unref();const ok=await waitReady(freePort,5000);if(!ok){process.stderr.write('Server failed to become ready on port '+freePort+'\n');process.exit(3);}process.stdout.write('http://127.0.0.1:'+freePort+'/\n');process.exit(0);})();" > "%URL_FILE%"
if errorlevel 1 (
  if exist "%URL_FILE%" del /f /q "%URL_FILE%" >nul 2>&1
  echo [启动失败] 本地游戏服务器未能正常就绪，请检查端口 4150-4170 或 Node.js 环境。
  pause
  exit /b 1
)
set "GAME_URL="
set /p GAME_URL=<"%URL_FILE%"
del /f /q "%URL_FILE%" >nul 2>&1
if not defined GAME_URL (
  echo [启动失败] 未获取到有效游戏访问地址。
  pause
  exit /b 1
)
if not defined MORGUE_NO_BROWSER start "" "%GAME_URL%"
if defined MORGUE_NO_BROWSER echo %GAME_URL%
endlocal
