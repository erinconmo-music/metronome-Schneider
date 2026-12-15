// Reproduce the separately replaceable LGPL resampler. No global SDK/profile changes.
import {readFile,writeFile,mkdtemp,mkdir}from'node:fs/promises';import{createHash}from'node:crypto';import{spawnSync}from'node:child_process';import{tmpdir}from'node:os';import{join,resolve}from'node:path';import{fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)), vendor=join(root,'src/vendor/wls-soxr');
const metadata=JSON.parse(await readFile(join(vendor,'source.json'),'utf8'));
const sdk=process.env.WLS_EMSDK_ROOT;if(!sdk)throw Error('Set WLS_EMSDK_ROOT to an activated Emscripten 3.1.74 SDK. See src/vendor/wls-soxr/README.md.');
const env={...process.env,EMSDK:sdk,EM_CONFIG:join(sdk,'.emscripten'),PATH:join(sdk,'upstream/emscripten')+':'+process.env.PATH};
const run=(cmd,args,options={})=>{const result=spawnSync(cmd,args,{env,stdio:'inherit',...options});if(result.error)throw result.error;if(result.status!==0)throw Error(cmd+' failed with '+result.status);};
const response=await fetch(metadata.url);if(!response.ok)throw Error('Source download failed');const bytes=Buffer.from(await response.arrayBuffer());const hash=b=>createHash('sha256').update(b).digest('hex');if(hash(bytes)!==metadata.sha256)throw Error('Source identity mismatch');
const stage=await mkdtemp(join(tmpdir(),'wls-soxr-rebuild-'));await writeFile(join(stage,'source.tar.gz'),bytes);await mkdir(join(stage,'soxr'));
run('tar',['-xzf',join(stage,'source.tar.gz'),'-C',join(stage,'soxr'),'--strip-components=1']);run('git',['apply',join(vendor,'emscripten.patch')],{cwd:join(stage,'soxr')});await writeFile(join(stage,'glue.c'),await readFile(join(vendor,'glue.c')));
run(join(sdk,'upstream/emscripten/emcmake'),['cmake','-S',join(stage,'soxr'),'-B',join(stage,'build'),'-DBUILD_SHARED_LIBS=OFF','-DWITH_CR32S=OFF','-DWITH_CR64=OFF','-DWITH_CR64S=OFF','-DWITH_VR32=OFF','-DBUILD_TESTS=OFF','-DWITH_LSR_BINDINGS=OFF','-DWITH_OPENMP=OFF','-DBUILD_EXAMPLES=OFF','-DCMAKE_BUILD_TYPE=Release','-DCMAKE_C_FLAGS=-Wno-c99-extensions -Wno-error=incompatible-function-pointer-types']);
run('cmake',['--build',join(stage,'build'),'-j','4']);
run(join(sdk,'upstream/emscripten/emcc'),['-O3','-s','INITIAL_MEMORY=67108864','-s','ALLOW_MEMORY_GROWTH=1','-s','MODULARIZE=1','-s','EXPORT_ES6=1','-s','ENVIRONMENT=web,worker,node','-s','EXPORTED_RUNTIME_METHODS=["getValue","setValue","UTF8ToString"]','-s','EXPORTED_FUNCTIONS=["_malloc","_free","_soxr_create","_soxr_process","_soxr_delete","_soxr_io_spec","_soxr_quality_spec","_soxr_delay","_sizeof_soxr_io_spec_t","_sizeof_soxr_quality_spec_t"]','-I',stage,join(stage,'build/src/libsoxr.a'),join(stage,'glue.c'),'-o',join(stage,'soxr-factory.mjs')]);
const wasm=await readFile(join(stage,'soxr-factory.wasm')),digest=hash(wasm);
await writeFile(join(vendor,'soxr-factory.mjs'),await readFile(join(stage,'soxr-factory.mjs')));
await writeFile(join(vendor,'wasm-base64.mjs'),`// Generated from verifiable libsoxr source; LGPL-2.1-or-later. See README.md.\nexport const SHA256='${digest}';\nexport const WASM_BASE64='${wasm.toString('base64')}';\n`);
await writeFile(join(vendor,'identity.mjs'),`export const SOXR_SHA256 = '${digest}';\n`);
console.log({stage,wasmBytes:wasm.length,sha256:digest});
