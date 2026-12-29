#!/usr/bin/env python3
"""Turns the shaders of the web version (WGSL, in src/65 and src/70) into ios/JellyMarble/Shaders.metal, so both versions share one picture.
usage: metal.py NAGA   (the naga command: cargo install naga-cli). Needs node. Run again whenever a shader changes."""
import sys,re,json,subprocess,pathlib,tempfile
R=pathlib.Path(__file__).resolve().parents[2];naga=sys.argv[1]
js='''const fs=require('fs'),vm=require('vm'),out={};const S=fs.readFileSync(process.argv[1]+'/src/70-webgpu.js','utf8'),F=fs.readFileSync(process.argv[1]+'/src/65-fluid3d.js','utf8'),A=fs.readFileSync(process.argv[1]+'/src/10-state.js','utf8');
const num=k=>+A.match(new RegExp('\\\\b'+k+'=(-?[\\\\d.]+)'))[1];const ctx={M:num('M'),BACK:num('BACK'),EYE:num('EYE'),console,GPUTextureUsage:{},GPUBufferUsage:{},GPUShaderStage:{},GPUBuffer:class{}};vm.createContext(ctx);
const a=S.indexOf('const INK='),b=S.indexOf('async function startGPU');vm.runInContext(S.slice(a,b)+';this.X={WG_HEAD,WG}',ctx);for(const k in ctx.X.WG)out[k]=ctx.X.WG_HEAD+ctx.X.WG[k];
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any(),apply:()=>any()});ctx.dev=new Proxy({},{get:(t,k)=>k==='createShaderModule'?o=>(out['f_'+o.label]=o.code,any()):()=>any()});
vm.runInContext(F+';makeFluid3D(dev)',ctx);console.log(JSON.stringify(out))'''
W=json.loads(subprocess.run(['node','-e',js,str(R)],check=True,capture_output=True,text=True).stdout)
def v(s,*L):
    for a,b in L:
        assert a in s,a; s=s.replace(a,b)
    return s
src={}
for k in('motes','scene'):src[k]=v(W[k],('override VOL:bool=true;','const VOL:bool=true;'))
src['motes']=v(src['motes'],('arrayLength(&P0)','24096u'));src['dots']=v(W['dots'],('arrayLength(&P0)','24096u'));src['grade']=W['grade'];src['tube']=W['tube']
src['blurx']=v(W['blur'],('override dx:f32=1.;override dy:f32=0.;','const dx=1.1;const dy=0.;'));src['blury']=v(W['blur'],('override dx:f32=1.;override dy:f32=0.;','const dx=0.;const dy=1.1;'))
# the fluid's grid size becomes a number handed over at run time, so one set of programs fits every screen
for k in('carry','push','thick','gather','free','middle'):
    s=W['f_'+k];s=re.sub(r'const N=vec3i\([\d,]+\);','',s);s=s.replace('hn:array<vec4f,4>};','hn:array<vec4f,4>,dims:vec4i};');src['f_'+k]=re.sub(r'(?<![\w.])N(?![\w(])','u.dims.xyz',s).replace('u.dims.xyz.x','u.dims.x').replace('u.dims.xyz.y','u.dims.y')
for k in('smooth','down','sizes','up'):
    s=v(W['f_'+k],('override nx:i32;override ny:i32;override nz:i32;override of0:i32;override of1:i32;override col:i32=0;','struct Lv{nx:i32,ny:i32,nz:i32,of0:i32,of1:i32,col:i32,p0:i32,p1:i32};@group(0) @binding(3) var<uniform> lv:Lv;'))
    h,t=s.split('var<uniform> lv:Lv;');src['f_'+k]=h+'var<uniform> lv:Lv;'+re.sub(r'(?<![\w.])(nx|ny|nz|of0|of1|col)(?!\w)',r'lv.\1',t)
T=pathlib.Path(tempfile.mkdtemp());out=['// Made by ios/tools/metal.py from the web version. Do not edit by hand.\n#include <metal_stdlib>\n#include <simd/simd.h>\nusing metal::uint;\n']
KIND=[('sampler','sampler'),('texture','texture'),('','buffer')]
for k,s in src.items():
    s=re.sub(r'fn (vs|fs|main)\(',lambda m:f"fn {k}_{m[1]}(",s);(T/f'{k}.wgsl').write_text(s)
    p=subprocess.run([naga,str(T/f'{k}.wgsl'),str(T/f'{k}.metal'),'--metal-version','3.0'],capture_output=True,text=True)
    if p.returncode:sys.exit(f'{k}: {p.stdout}{p.stderr}')
    m=(T/f'{k}.metal').read_text();B={n:int(b) for b,n in re.findall(r'@binding\((\d+)\) var(?:<[^>]*>)? (\w+)',s)}
    m=re.sub(r',? *constant _mslBufferSizes& _buffer_sizes(?: \[\[user\(fake\d+\)\]\])?\n?','',m);m=re.sub(r', _buffer_sizes(?=[,)])','',m);assert '_buffer_sizes' not in m,k # nothing asks for the length of an array
    def fix(x):
        line=x[0];n=re.search(r'(\w+) \[\[user\(fake\d+\)\]\]',line)[1];base=n.rstrip('_');i=B.get(n,B.get(base));assert i is not None,(k,line)
        kind='sampler' if 'metal::sampler' in line else 'texture' if 'metal::texture' in line else 'buffer';return re.sub(r'\[\[user\(fake\d+\)\]\]',f'[[{kind}({i})]]',line)
    m=re.sub(r'[^\n]*\[\[user\(fake\d+\)\]\][^\n]*',fix,m);assert 'fake' not in m and '_buffer_sizes' not in m,(k,[l for l in m.split('\n') if 'sizes' in l][:3])
    # the translator leaves names behind that nothing reads: take them out, function by function, until none is left
    def tidy(f):
        while True:
            dead=[x for x in re.finditer(r'\n[ \t]+(?:const )?[\w:<>]+ (\w+) = [^;\n]*;',f) if len(re.findall(rf'\b{x[1]}\b',f))==1]
            if not dead:return f
            for x in reversed(dead):f=f[:x.start()]+f[x.end():]
    m=re.sub(r'\n[^\n]*\) \{\n.*?\n\}',lambda x:tidy(x[0]),m,flags=re.S)
    m=re.sub(r'\nconstant \w[\w:]* (\w+) = [^;\n]*;',lambda x:x[0] if len(re.findall(rf'\b{x[1]}\b',m))>1 else '',m)
    body='\n'.join(l for l in m.split('\n') if not l.startswith('#include') and not l.startswith('using metal::uint') and not l.startswith('// '))
    out.append(f'\n// ===== {k} =====\nnamespace n_{k} {{\n{body}\n}}\nusing namespace n_{k};\n' if False else f'\n// ===== {k} =====\n'+body);src[k]=(s,m)
# each shader keeps its own copies of the shared helpers in a namespace; only the entry points are seen from outside
full=out[0]
for k,b in zip(src,out[1:]):full+=b.split('\n',2)[0]+'\n'+b.split('\n',2)[1]+f'\nnamespace n_{k} {{\n'+b.split('\n',2)[2]+'\n}\n'
full=re.sub(r',\s*\n\)','\n)',full);(R/'ios/JellyMarble/Shaders.metal').write_text(full);print('entry points:',re.findall(r'(?:kernel void|vertex \w+|fragment \w+) (\w+)\(',full),len(full))
