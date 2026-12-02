import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const problems=[];
const allowedRoots=new Set(['extension','skills','docs','examples','scripts','patches']);
const allowedFiles=new Set(['.gitignore','.gitattributes','README.md','LICENSE','THIRD_PARTY_NOTICES.md','SHA256SUMS.txt']);
const files=[];
function walk(dir) {
  for(const ent of fs.readdirSync(dir,{withFileTypes:true})) {
    if(ent.name==='.git') continue;
    const full=path.join(dir,ent.name), rel=path.relative(root,full).replaceAll('\\','/');
    if(ent.isSymbolicLink()) {problems.push({file:rel,rule:'symbolic-link'});continue;}
    if(!allowedRoots.has(rel.split('/')[0])&&!allowedFiles.has(rel)) problems.push({file:rel,rule:'outside-allowlist'});
    if(ent.isDirectory()) walk(full); else files.push(rel);
  }
}
walk(root);
const rules={
  'github-token':/\bgh[pousr]_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/,
  'private-key':/-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----/,
  'aws-access-key':/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  'bearer-literal':/\bBearer\s+[A-Za-z0-9_-]{24,}\.[A-Za-z0-9_-]{10,}/,
  'credential-literal':/(?:api[_-]?key|access[_-]?token|refresh[_-]?token|password|pairing[_-]?secret)["']?\s*[:=]\s*["'](?!example|placeholder|your[-_]|test[-_]|dummy|\$|<)[A-Za-z0-9+/_=-]{24,}["']/i,
  'private-machine-path':/[CD]:[\\/]+(?:Users[\\/]+k(?:[\\/])|User[\\/]+Desktop)/i,
};
for(const rel of files) {
  const full=path.join(root,rel), buf=fs.readFileSync(full);
  if(buf.length>25*1024*1024) problems.push({file:rel,rule:'large-file'});
  if(/(?:^|\/)(?:data|private|local|logs|screenshots|recordings|node_modules|\.env(?:\..*)?)(?:\/|$)|\.(?:mp4|mov|webm|zip|exe|crx|pem|key|db|sqlite\w*|log|jsonl|map)$/i.test(rel)) problems.push({file:rel,rule:'private-or-runtime-file'});
  if(rel.endsWith('.png')) {
    if(rel!=='extension/icon/logo.png') problems.push({file:rel,rule:'unreviewed-image'});
    continue;
  }
  if(buf.includes(0)) {problems.push({file:rel,rule:'unreviewed-binary'});continue;}
  const txt=buf.toString('utf8');
  for(const [rule,re] of Object.entries(rules)) if(re.test(txt)) problems.push({file:rel,rule});
  if(/\.(json|md)$/.test(rel)) {
    if(rel.endsWith('.json')) {try{JSON.parse(txt);}catch{problems.push({file:rel,rule:'invalid-json'});}}
    else for(const m of txt.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      const target=m[1].split('#')[0];
      if(target&&!/^[a-z]+:|^\/|^</i.test(target)&&!fs.existsSync(path.resolve(path.dirname(full),target))) problems.push({file:rel,rule:'broken-link'});
    }
  }
}
const manifest=JSON.parse(fs.readFileSync(path.join(root,'extension/manifest.json'),'utf8'));
const assets=[manifest.background.service_worker,manifest.action.default_popup,...Object.values(manifest.icons),...manifest.content_scripts.flatMap(x=>x.js??[])];
for(const asset of assets) if(!fs.existsSync(path.join(root,'extension',asset))) problems.push({file:asset,rule:'missing-manifest-asset'});
if(manifest.version!=='0.5.0'||manifest.manifest_version!==3) problems.push({file:'extension/manifest.json',rule:'unexpected-version'});
for(const rel of files.filter(x=>x.endsWith('.html'))) {
  const txt=fs.readFileSync(path.join(root,rel),'utf8');
  for(const m of txt.matchAll(/(?:src|href)="(\.\/[^"?#]+)"/g)) if(!fs.existsSync(path.resolve(root,path.dirname(rel),m[1]))) problems.push({file:rel,rule:'missing-html-asset'});
}
const sumsPath=path.join(root,'SHA256SUMS.txt');
if(!fs.existsSync(sumsPath)) problems.push({file:'SHA256SUMS.txt',rule:'missing-checksums'});
else {
  const covered=new Set();
  for(const line of fs.readFileSync(sumsPath,'utf8').trim().split('\n')) {
    const match=/^([a-f0-9]{64})  (.+)$/.exec(line.trim());
    if(!match||!files.includes(match[2])) {problems.push({file:'SHA256SUMS.txt',rule:'invalid-checksum-entry'});continue;}
    covered.add(match[2]);
    const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,match[2]))).digest('hex');
    if(hash!==match[1]) problems.push({file:match[2],rule:'checksum-mismatch'});
  }
  for(const rel of files) if(rel!=='SHA256SUMS.txt'&&!covered.has(rel)) problems.push({file:rel,rule:'missing-file-checksum'});
}
try {
  const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).split('\0').filter(Boolean);
  for(const rel of tracked) if(!files.includes(rel)) problems.push({file:rel,rule:'unreviewed-tracked-file'});
} catch { /* A downloaded ZIP does not have Git metadata. */ }
console.log(JSON.stringify({files:files.length,problems},null,2));
if(problems.length) process.exitCode=1;
