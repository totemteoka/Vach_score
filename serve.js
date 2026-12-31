// Máy chủ tĩnh nhỏ để chạy thử: node serve.js
const h=require('http'),f=require('fs'),p=require('path');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
h.createServer((q,r)=>{const x=p.join(__dirname,p.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^[\\/]$/,'index.html'));if(!x.startsWith(__dirname)||!T[p.extname(x)]){r.writeHead(404);return r.end()}f.readFile(x,(e,d)=>{r.writeHead(e?404:200,{'content-type':(T[p.extname(x)])+';charset=utf-8','cache-control':'no-store'});r.end(d)})}).listen(5177,'127.0.0.1');
