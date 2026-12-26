/* Acesso com Google/GitHub (Supabase), planilha da conta e formulário local da tela de bloqueio.
   Aparelho vazio + conta: a planilha da conta abre sozinha (ou nasce vazia, já vinculada).
   Aparelho que já tem planilha: nada sobe, baixa ou é trocado sem a pessoa confirmar em "Vincular". */
(function(){
'use strict';
if(window.__finLogin)return;window.__finLogin=true;
var URL_SB='https://forgzbfqtbbvkowrojsy.supabase.co',CHAVE='sb_publishable_NYronf7SHLkjK1tHrYrRWA_qnVGkX3f';
var LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
var lk=document.getElementById('lk'),card=lk&&lk.firstElementChild;if(!card)return;
var modo=null,usuario=null,aviso='',ruim=false,sb=null,pronto=null,ocupado=false;
var NOME={google:'Google',github:'GitHub'};
var IC={google:'<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>',
github:'<svg width="20" height="20" viewBox="0 0 16 16" fill="#fff" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>'};
function el(id){return document.getElementById(id)}
function mostra(e,v){if(e)e.style.display=v?'':'none'}
function temLocal(){return !!(el('lku')&&!el('lkp2'))}

/* ---------- retorno do provedor ---------- */
var volta=(function(){
  var q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1));
  var erro=q.get('error')||h.get('error');
  return{erro:erro,cod:q.get('error_code')||h.get('error_code')||'',desc:q.get('error_description')||h.get('error_description')||'',codigo:q.get('code'),marca:q.has('teste-google')};
})();
function limpaUrl(){
  var u=new URL(location.href);
  ['code','state','error','error_code','error_description','teste-google'].forEach(function(k){u.searchParams.delete(k)});
  if(/(^#|&)(access_token|error)=/.test(u.hash))u.hash='';
  if(u.href!==location.href)history.replaceState(history.state,'',u.href);
}
function textoErro(cod,desc){
  if(/access_denied/.test(cod))return'Acesso cancelado ou recusado pelo provedor. Nada mudou neste aparelho. Tente de novo.';
  return'Não foi possível entrar na conta'+(desc?': '+desc:'')+'. Tente de novo.';
}

/* ---------- cliente único ---------- */
function carregaLib(){
  return new Promise(function(ok,falha){
    if(window.supabase&&window.supabase.createClient)return ok();
    var s=document.createElement('script');s.src=LIB;
    s.onload=function(){ok()};s.onerror=function(){s.remove();falha(new Error('sem biblioteca'))};
    document.head.appendChild(s);
  });
}
function iniciar(){
  if(pronto)return pronto;
  pronto=carregaLib().then(function(){
    /* PKCE: o retorno vem em ?code=. No fluxo implícito o token viria no #, que o app troca por #painel ao abrir. */
    sb=window.supabase.createClient(URL_SB,CHAVE,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    sb.auth.onAuthStateChange(function(ev,sessao){
      usuario=sessao?sessao.user:null;if(usuario){aviso='';ruim=false}pinta();
      /* fora do retorno do evento: a biblioteca não aceita novas chamadas aqui dentro */
      if(usuario)setTimeout(decide,0);else if(ev==='SIGNED_OUT'&&!saindo)setTimeout(contaCaiu,0);
    });
    return sb.auth.initialize();
  }).then(function(ini){
    return sb.auth.getSession().then(function(r){
      usuario=r.data&&r.data.session?r.data.session.user:null;
      var e=(ini&&ini.error)||r.error;
      if(!usuario&&(volta.erro||volta.codigo)){ruim=true;aviso=textoErro(volta.erro||'',volta.desc||(e&&e.message)||'')}
      limpaUrl();pinta();avisaLink(e);
      if(usuario)decide();else if(!e&&!volta.erro)contaCaiu();
    });
  }).catch(function(e){
    pronto=null;sb=null;
    if(volta.erro||volta.codigo||ocupado){ruim=true;aviso='Não consegui falar com o serviço de login. Verifique a internet e tente de novo.'}
    pinta();throw e;
  });
  return pronto;
}
function opcoes(p){
  var o={redirectTo:location.origin+location.pathname+'?teste-google=1'};
  /* Sempre a tela "Escolha uma conta" do Google, com "Usar outra conta"; sem isto ele segue com a última usada. */
  if(p==='google')o.queryParams={prompt:'select_account'};
  return o;
}
function entrar(p){
  if(ocupado)return;ocupado=true;ruim=false;aviso='Abrindo '+NOME[p]+'…';pinta();
  iniciar().then(function(){
    return sb.auth.signInWithOAuth({provider:p,options:opcoes(p)});
  }).then(function(r){if(r&&r.error)throw r.error}).catch(function(e){
    ruim=true;if(sb)aviso=textoErro('',e&&e.message);
  }).then(function(){ocupado=false;pinta()});
}
function sair(){
  if(!sb||ocupado)return;ocupado=true;saindo=true;pinta();
  var uid=usuario&&usuario.id,minha=ligada();
  /* envia o que faltar; sem internet, o que ficou fica guardado neste aparelho para esta mesma conta */
  Promise.race([minha?sincroniza().catch(function(){}):null,new Promise(function(r){setTimeout(r,6000)})])
  .then(function(){return sb.auth.signOut()}).then(function(r){
    if(r&&r.error)throw r.error;
    usuario=null;doc=minha?null:doc;modo='entrar';ruim=false;aviso='Você saiu da conta. Os dados deste aparelho continuam aqui.';
    if(minha&&!S.lock)return guarda(uid,'Você saiu da conta. Entre de novo para abrir a sua planilha.');
    if(S.lock){try{$('dl').close()}catch(e){}LKD=false;lockCheck()}
  }).catch(function(e){ruim=true;aviso='Não consegui sair da conta: '+((e&&e.message)||'tente de novo')+'.';if(!el('lk')||lk.hidden)toast(aviso)})
  .then(function(){ocupado=false;saindo=false;pinta()});
}

/* ---------- planilha da conta (tabela "dados", uma linha por pessoa) ---------- */
var LC='finConta',saindo=false,uidDecidido='',base,isolado=false,fila=Promise.resolve(),primeira=true,abrindo=false;
var MINHAS=['fin','finBk','finBkD','finFotos','finBancoImg'];
var dono=function(){try{return localStorage.getItem(LC)||''}catch(e){return''}};
var ligada=function(){return !!usuario&&dono()===usuario.id};
var limpo=function(){return lkIsEmpty()&&!S.lock};
/* base: a última versão igual nos dois lados. É ela que diz o que mudou aqui e o que mudou na conta. */
function banco(modoTx,fn){return new Promise(function(ok){try{var q=indexedDB.open('finConta',1);
  q.onupgradeneeded=function(){q.result.createObjectStore('base')};q.onerror=function(){ok(null)};
  q.onsuccess=function(){try{var t=q.result.transaction('base',modoTx),r=fn(t.objectStore('base'));t.oncomplete=function(){ok(r.result||null);q.result.close()};t.onerror=t.onabort=function(){ok(null);q.result.close()}}catch(e){ok(null)}}}catch(e){ok(null)}})}
function poeBase(b){base=b;return banco('readwrite',function(o){return o.put(b,usuario.id)})}
function canon(x){if(Array.isArray(x))return'['+x.map(function(y){return canon(y===undefined?null:y)}).join()+']';
  if(x&&typeof x==='object')return'{'+Object.keys(x).filter(function(k){return x[k]!==undefined}).sort().map(function(k){return JSON.stringify(k)+':'+canon(x[k])}).join()+'}';return JSON.stringify(x)}
var igual=function(a,b){return canon(a)===canon(b)},semTs=function(o){var c=Object.assign({},o);delete c.ts;return c};
/* Junta as duas mudanças feitas a partir da mesma base, campo a campo. Saldo e guardado somam as diferenças dos dois lados. */
function junta(b,l,r,daqui,campo){
  if(igual(l,b))return r;if(igual(r,b)||igual(l,r))return l;
  if(l===undefined)return r;if(r===undefined)return l;
  var obj=function(x){return !!x&&typeof x==='object'&&!Array.isArray(x)};
  if(Array.isArray(l)&&Array.isArray(r)){
    var bb=Array.isArray(b)?b:[],ch=function(x){return obj(x)?(x.id!=null?'i'+x.id:x.n!=null&&campo==='cats'?'n'+x.n:null):null},tem=function(L){var v={};return L.every(function(x){var c=ch(x);if(c==null||v[c])return false;return v[c]=1})};
    if(tem(l)&&tem(r)&&tem(bb)){var mapa=function(L){var m=new Map();L.forEach(function(x){m.set(ch(x),x)});return m},B=mapa(bb),Lm=mapa(l),Rm=mapa(r),out=[];
      new Set(Array.from(Rm.keys()).concat(Array.from(Lm.keys()))).forEach(function(k){var a=Lm.get(k),z=Rm.get(k),x=junta(B.get(k),a,z,a&&z&&a.u!==z.u?(a.u||0)>(z.u||0):daqui,campo+'.');if(x!==undefined)out.push(x)});return out}
    if(bb.length<=l.length&&bb.length<=r.length&&igual(l.slice(0,bb.length),bb)&&igual(r.slice(0,bb.length),bb))return r.concat(l.slice(bb.length));
    return daqui?l:r}
  if(obj(l)&&obj(r)){var o={},bo=obj(b)?b:{};Object.keys(Object.assign({},r,l)).forEach(function(k){var x=junta(bo[k],l[k],r[k],daqui,campo==='acc.'||campo==='goals.'?campo+k:campo?'':k);if(x!==undefined)o[k]=x});return o}
  if((campo==='acc.b'||campo==='goals.sv')&&[b,l,r].every(function(x){return typeof x==='number'&&isFinite(x)}))return Math.round((r+l-b)*100)/100;
  return daqui?l:r;
}
var vaziaObj=function(o){return !['tx','rec','inst','dv','ast','goals','cards','pp'].some(function(k){return(o[k]||[]).length})&&!(o.acc||[]).some(function(a){return+a.b})};
async function ler(){
  var uid=usuario.id;
  if(!isolado){var x=await sb.from('dados').select('user_id').neq('user_id',uid).limit(1);if(x.error)throw x.error;if((x.data||[]).length)throw{code:'aberto'};isolado=true}
  var r=await sb.from('dados').select('conteudo,atualizado_em').eq('user_id',uid).maybeSingle();if(r.error)throw r.error;
  if(!r.data)return null;var c=r.data.conteudo;
  if(!c||c.teste===true)return{v:r.data.atualizado_em,json:null};
  if(c.tipo==='planilha'&&typeof c.json==='string'){var o=null;try{o=JSON.parse(c.json)}catch(e){}if(o&&o.acc&&o.tx)return{v:r.data.atualizado_em,json:c.json,o:o}}
  throw{code:'formato'};
}
/* só grava por cima da versão que foi lida; se outro aparelho gravou antes, devolve null e lê de novo */
async function gravar(json,v){
  var linhaN={conteudo:{tipo:'planilha',json:json},atualizado_em:new Date().toISOString()},q;
  if(v==null)q=await sb.from('dados').insert(Object.assign({user_id:usuario.id},linhaN)).select('atualizado_em');
  else q=await sb.from('dados').update(linhaN).eq('user_id',usuario.id).eq('atualizado_em',v).select('atualizado_em');
  if(q.error){if(q.error.code==='23505')return null;throw q.error}
  return q.data&&q.data[0]?q.data[0].atualizado_em:null;
}
function aplica(json){
  if(!load(json))throw{code:'formato'};
  Object.keys(SN).forEach(function(k){delete SN[k]});snap();HI=[];PV=JSON.stringify(S);
  try{localStorage.setItem('fin',PV)}catch(e){}
  LKM='';if(!document.querySelector('dialog[open]'))render();lockCheck();
}
async function passo(){
  if(!ligada())return;
  if(base===undefined)base=await banco('readonly',function(o){return o.get(usuario.id)});
  for(var n=0;n<6;n++){
    var r=await ler();if(!ligada())return;
    var R=r&&r.o,b=base&&JSON.parse(base.json),rs=R?(S.rs||0)-(R.rs||0):0;
    if(R&&primeira&&lkIsEmpty()&&!vaziaObj(R)&&rs<=0)aplica(r.json);
    else if(R&&(!base||base.v!==r.v)){
      if((b&&igual(semTs(S),semTs(b)))||rs<0){if(rs<0)bkSnap('Antes de receber a planilha da conta');aplica(r.json)}
      else if(rs===0){bkSnap('Antes de juntar com a planilha da conta');
        if(b)aplica(JSON.stringify(junta(b,S,R,(S.ts||0)>(R.ts||0),'')));else{mergeIn(r.json);aplica(JSON.stringify(S))}}
    }
    primeira=false;
    if(R){base={v:r.v,json:r.json};if(igual(semTs(S),semTs(R))){await poeBase(base);return}}
    var json=JSON.stringify(S),v=await gravar(json,r?r.v:null);
    if(v!=null){await poeBase({v:v,json:json});return}
  }
  throw{message:'outro aparelho está gravando agora; tente de novo'};
}
function sincroniza(){
  var p=fila.then(passo).then(function(){if(ligada())st('\u2601 Conta sincronizada')},function(e){if(dono())st('Local (sem sync)');window.LERR=erroConta(e);throw e});
  fila=p.catch(function(){});return p;
}
var DOC={conta:1,get:async function(){return{exists:false}},set:function(){st('Enviando para a conta…');return sincroniza()}};
function erroConta(e){var c=(e&&e.code)||'',m=(e&&e.message)||'';
  if(c==='aberto')return'O banco está sem proteção entre contas. Por segurança, nada foi enviado.';
  if(c==='formato')return'Não reconheci a planilha guardada na conta. Nada foi alterado.';
  if(/^(42P01|42501|42703|PGRST)/.test(c))return'O banco da conta ainda não está preparado ('+c+'). Nada foi alterado.';
  if(/fetch|network|load failed/i.test(m))return'Sem conexão com a conta. Verifique a internet e tente de novo.';
  return'Não consegui abrir a planilha da conta'+(m?': '+m:'')+'.'}
/* Sem acesso local, a planilha é da conta: ao sair, ela some da tela e fica guardada para quando a mesma conta voltar. */
function guarda(uid,msg){
  save=function(){};clearTimeout(tm);
  MINHAS.forEach(function(k){try{var v=localStorage.getItem(k);if(v!=null){localStorage.removeItem(k);try{localStorage.setItem(k+'~'+uid,v)}catch(e){localStorage.setItem(k,v)}}}catch(e){}});
  try{localStorage.removeItem(LC);localStorage.removeItem('finLA');sessionStorage.setItem('finMsg',msg||'')}catch(e){}
  location.reload();return new Promise(function(){});
}
function devolve(uid){
  if(localStorage.getItem('fin~'+uid)==null)return false;save=function(){};clearTimeout(tm);
  MINHAS.forEach(function(k){try{var v=localStorage.getItem(k+'~'+uid);if(v!=null){localStorage.removeItem(k+'~'+uid);localStorage.setItem(k,v)}}catch(e){}});
  localStorage.setItem(LC,uid);location.reload();return true;
}
function contaCaiu(){var d=dono();if(d&&!S.lock&&!FRESH)guarda(d,'Sua sessão terminou. Entre de novo para abrir a sua planilha.')}
function liga(){try{localStorage.setItem(LC,usuario.id);localStorage.removeItem(GHK)}catch(e){}doc=DOC}
async function decide(){
  if(!usuario||saindo||uidDecidido===usuario.id)return;
  var uid=usuario.id,d=dono();uidDecidido=uid;
  try{
    /* os dados daqui foram apagados na tela de bloqueio: a conta não reabre a planilha sem um login novo */
    if(limpo()&&(FRESH||d!==uid)&&!volta.codigo){localStorage.removeItem(LC);saindo=true;await sb.auth.signOut({scope:'local'});saindo=false;usuario=null;uidDecidido='';pinta();return}
    if(d===uid&&!(FRESH&&limpo())){doc=DOC;await sincroniza();return}
    if(d&&!S.lock&&!limpo())return guarda(d,'Este aparelho estava com outra conta. Entre de novo para abrir a sua.');
    if(!limpo()){pinta();oferece();return}
    if(devolve(uid))return;
    abrindo=true;pinta();
    var r=await ler();localStorage.setItem(LC,uid);doc=DOC;
    if(r&&r.o){aplica(r.json);await poeBase({v:r.v,json:r.json})}else localStorage.setItem('fin',JSON.stringify(S));
    FRESH=false;
    /* este login já é a prova de quem é: não pede também a senha da planilha */
    LKD=true;touch();abrindo=false;lockCheck();render();
    await sincroniza();
    toast(r&&r.o?'Sua planilha está aqui.':'Conta criada. Sua planilha fica guardada nela e abre em qualquer aparelho.');
  }catch(e){
    uidDecidido='';abrindo=false;
    if(dono()!==uid||!lk.hidden){ruim=true;aviso=erroConta(e)}
    pinta();
  }
}
/* aparelho que já tem planilha: pergunta uma vez; depois fica em Mais › Minha conta */
function oferece(){
  if(!usuario||ligada()||!S.lock||!LKD||!lk.hidden)return;
  try{if(localStorage.getItem('finContaNao')===usuario.id)return}catch(e){}
  if(document.querySelector('dialog[open]')){setTimeout(oferece,1500);return}
  try{localStorage.setItem('finContaNao',usuario.id)}catch(e){}vincula();
}
async function vincula(){
  var resumo=ctUI.resumo,bloco=ctUI.bloco,mesmaOrigem=ctUI.mesmaOrigem;
  var r;try{r=await ler()}catch(e){toast(erroConta(e));return}
  var quem=esc(usuario.email||'sua conta'),gh=ghCfg()?'<p>A sincronização deste aparelho com o repositório do GitHub será desligada; o repositório não é alterado.</p>':'';
  var pronto2=function(m){toast(m)},falhou=function(e){toast(erroConta(e))};
  if(!r||!r.o){ask('Vincular esta planilha à sua conta?',bloco('Vai para a conta ('+quem+')','ok',resumo(S))+'<p>Depois disso, ela abre em qualquer aparelho em que você entrar com esta conta. Nada sai deste aparelho.</p>'+gh,
    {ok:'Vincular',fn:function(){bkSnap('Antes de vincular à conta');liga();primeira=false;base=null;sincroniza().then(function(){pronto2('Planilha vinculada à sua conta.')},falhou)}});return}
  var usa=function(){bkSnap('Antes de usar a planilha da conta');liga();primeira=false;base={v:r.v,json:r.json};aplica(r.json);sincroniza().then(function(){pronto2('Este aparelho agora usa a planilha da conta. A cópia de antes ficou em Versões salvas.')},falhou)};
  ask('Este aparelho e a sua conta já têm planilha',bloco('Sai deste aparelho','bad',resumo(S))+bloco('Entra (da conta '+quem+')','ok',resumo(r.o))+gh+'<p class="mu">Uma cópia do que está aqui fica guardada em <b>Versões salvas</b>.</p>',
    {ok:'Usar a da conta',fn:usa,alt:mesmaOrigem(S,r.o)?{l:'Juntar as duas',fn:function(){bkSnap('Antes de juntar com a conta');liga();primeira=false;base=null;sincroniza().then(function(){pronto2('As duas planilhas foram juntadas.')},falhou)}}:null});
}

/* ---------- Mais › Minha conta ---------- */
function vinculados(){return(usuario.identities||[]).map(function(i){return i.provider})}
function ligaProvedor(p){
  if(ocupado)return;ocupado=true;try{sessionStorage.setItem('finLink',p)}catch(e){}
  toast('Abrindo '+NOME[p]+'…');
  Promise.resolve(ligada()?sincroniza().catch(function(){}):null).then(function(){return sb.auth.linkIdentity({provider:p,options:opcoes(p)})})
  .then(function(r){if(r&&r.error)throw r.error}).catch(function(e){try{sessionStorage.removeItem('finLink')}catch(x){}toast(erroLink(p,(e&&e.code)||'',(e&&e.message)||''))}).then(function(){ocupado=false});
}
function erroLink(p,c,m){
  if(/identity_already_exists/.test(c)||/already linked/i.test(m))return'Este '+NOME[p]+' já pertence a outra conta do app. Nada mudou.';
  if(/manual_linking/.test(c)||/manual linking/i.test(m))return'Vincular outro login ainda não está ativado no servidor.';
  if(/access_denied/.test(c))return'Você cancelou. Nada mudou.';
  return'Não consegui vincular o '+NOME[p]+(m?': '+m:'')+'.'}
function avisaLink(e){
  var p='';try{p=sessionStorage.getItem('finLink')||'';sessionStorage.removeItem('finLink')}catch(x){}
  if(!NOME[p]||!usuario){if(volta.erro&&lk.hidden)toast(textoErro(volta.erro,volta.desc));return}
  if(volta.erro||e)toast(erroLink(p,volta.cod||volta.erro||(e&&e.code)||'',volta.desc||(e&&e.message)||''));
  else if(volta.codigo)toast(vinculados().indexOf(p)>=0?NOME[p]+' vinculado. Agora você entra com qualquer um dos dois.':'O '+NOME[p]+' não foi vinculado. Tente de novo.');
}
A.conta=function(){
  var h='';
  if(!usuario)h='<p class="mu">Entre para guardar sua planilha na conta e abrir em qualquer aparelho. Nada é enviado sem você confirmar.</p>'+['google','github'].map(function(p){return'<button type="button" class="act" data-e="'+p+'">Entrar com '+NOME[p]+'</button>'}).join('');
  else{var v=vinculados();
    h='<p id="ct-mail" style="overflow-wrap:anywhere"><b>'+esc(usuario.email||'Conta conectada')+'</b></p>'
    +'<p class="mu">'+(ligada()?'Sua planilha está guardada nesta conta.':'A planilha deste aparelho ainda não está nesta conta.')+'</p>'
    +(ligada()?'<button type="button" class="act" data-s="1">Sincronizar agora</button>':'<button type="button" class="act" data-v="1">Vincular esta planilha à conta</button>')
    +'<label style="margin-top:14px">Formas de entrar</label>'
    +['google','github'].map(function(p){return v.indexOf(p)>=0?'<div class="row"><span>'+NOME[p]+'</span><b class="ok">✓ Vinculado</b></div>':'<button type="button" class="act" data-l="'+p+'">Vincular '+NOME[p]+'</button>'}).join('')
    +'<button type="button" class="act" data-x="1">Sair da conta</button>'}
  form('Minha conta',[],function(){});
  var fm=$('fm');fm.innerHTML='<b>Minha conta</b><div id="ct" style="display:flex;flex-direction:column">'+h+'</div><div style="margin-top:16px;text-align:right"><button type="button" class="b g2" onclick="$(\'dl\').close()">Fechar</button></div>';
  if(!$('dl').open)$('dl').showModal();
  el('ct').onclick=function(ev){var b=ev.target.closest('button');if(!b)return;var d=b.dataset;$('dl').close();
    if(d.e)entrar(d.e);else if(d.l)ligaProvedor(d.l);else if(d.v)vincula();else if(d.x)sair();
    else sincroniza().then(function(){toast('Sincronizado com a sua conta.')},function(e){toast(erroConta(e))})};
};
/* pontos do app que passam a conhecer a conta */
(function(){
  var more=A.more;A.more=function(){var r=more.apply(this,arguments),c=$('fm').querySelector('.chips');if(c&&!el('ct-mais'))c.insertAdjacentHTML('afterend','<button type="button" id="ct-mais" class="act" style="margin-top:14px" onclick="$(\'dl\').close();A.conta()">Minha conta</button>');return r};
  var acts=A.acts;if(acts)A.acts=function(){var r=acts.apply(this,arguments),c=$('fm').querySelector('.act');if(c)c.insertAdjacentHTML('beforebegin','<button type="button" class="act" onclick="$(\'dl\').close();A.conta()">Minha conta</button>');return r};
  var sai=A.sair;A.sair=function(){if(contaOn()&&!S.lock){if(sb&&usuario)return sair();toast('Sem conexão com a conta. Verifique a internet e tente de novo.');return}return sai.apply(this,arguments)};
  var sy=A.sync;A.sync=function(){return contaOn()?A.conta():sy.apply(this,arguments)};
  ['gh','ghForm'].forEach(function(k){var f=A[k];if(f)A[k]=function(){if(contaOn()){toast('Este aparelho já sincroniza pela sua conta.');return}return f.apply(this,arguments)}});
  /* apagar tudo sem saber a senha não pode apagar também a planilha guardada na conta */
  var w=wipe;wipe=async function(){if(!LKD&&S.lock){try{localStorage.removeItem(LC)}catch(e){}doc=null;if(sb&&usuario){saindo=true;try{await sb.auth.signOut({scope:'local'})}catch(e){}saindo=false;usuario=null;uidDecidido=''}}return w.apply(this,arguments)};
  var lc=lockCheck;lockCheck=function(){var r=lc.apply(this,arguments);if(usuario&&!ligada())setTimeout(oferece,600);return r};
  setInterval(function(){if(!document.hidden&&ligada()&&!document.querySelector('dialog[open]'))sincroniza().catch(function(){})},60000);
  document.addEventListener('visibilitychange',function(){if(ligada()&&!document.querySelector('dialog[open]'))sincroniza().catch(function(){})});
  window.addEventListener('online',function(){if(ligada())sincroniza().catch(function(){});else if(dono()&&!usuario)iniciar().catch(function(){})});
})();
/* voltar do provedor pelo botão Voltar do navegador reabre a página guardada */
window.addEventListener('pageshow',function(e){if(e.persisted){ocupado=false;aviso='';pinta()}});

/* ---------- tela ---------- */
function provedor(u){
  var l=(u.identities||[]).slice().sort(function(a,b){return String(b.last_sign_in_at||'').localeCompare(String(a.last_sign_in_at||''))});
  var p=(l[0]&&l[0].provider)||(u.app_metadata&&u.app_metadata.provider)||'';
  return NOME[p]||p;
}
function linha(t){return'<div class="g-linha"><i></i><span>'+t+'</span><i></i></div>'}
function estilo(){
  if(el('g-css'))return;
  var s=document.createElement('style');s.id='g-css';
  s.textContent='#g-wrap{margin:16px 0 4px}#lk .g-linha{display:flex;align-items:center;gap:10px;color:var(--mu);font-size:13px;margin:16px 0 10px}#lk .g-linha i{flex:1;height:1px;background:var(--bd)}'
  +'#g-wrap .g-b{width:100%;min-height:52px;border-radius:26px;font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;margin-top:10px}#g-wrap .g-b:disabled{opacity:.6}'
  +'#g-login{background:#fff;color:#1f1f1f;border:1px solid #747775}#gh-login{background:#1f2328;color:#fff;border:1px solid #59636e}'
  +'#g-alternar,#g-sair{display:block;margin:8px auto 0;min-height:44px;padding:6px 10px;background:none;border:0;color:var(--tx);font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
  +'#g-status{font-size:13px;color:var(--mu);margin-top:8px}#g-status:empty{display:none}#g-status.g-ruim{color:var(--bad);font-weight:600}'
  +'#lk .g-so>:not(.seg):not(h3):not(h3+p):not(#g-wrap):not(:last-child){display:none!important}'
  +'#g-conta{border:1px solid var(--bd);border-radius:16px;padding:14px}#g-conta b{display:block;color:var(--ok);font-size:15px}#g-email{color:var(--tx);font-size:14px;margin:4px 0;overflow-wrap:anywhere}#g-conta p{font-size:13px;margin:6px 0 10px}';
  document.head.appendChild(s);
}
function monta(){
  if(!el('lku')||el('g-wrap'))return;
  estilo();
  var local=temLocal(),h=card.querySelector('h3'),sub=h&&h.nextElementSibling;
  if(modo===null||local)modo=local?'entrar':'criar';
  var w=document.createElement('div');w.id='g-wrap';
  w.innerHTML='<div id="g-fora">'+(local?linha('ou entre na sua conta'):'')
   +'<button id="g-login" class="g-b" type="button">'+IC.google+'<span></span></button>'
   +'<button id="gh-login" class="g-b" type="button">'+IC.github+'<span></span></button>'
   +'<button id="g-alternar" type="button"></button></div>'
   +'<div id="g-conta"><b>✓ Conta conectada</b><div id="g-email"></div><p class="mu"></p>'
   +'<button id="g-continuar" class="b" type="button">Continuar neste aparelho</button><button id="g-sair" type="button">Sair da conta</button></div>'
   +'<div id="g-status" role="status" aria-live="polite"></div>';
  if(local)card.insertBefore(w,card.lastElementChild);
  else{
    sub.after(w);
    var d=document.createElement('div');d.id='g-local';d.innerHTML=linha('ou use o acesso local neste aparelho')+'<p class="mu"></p>';w.after(d);
    var b=card.querySelector('button[onclick="lkSetup()"]');b.id='g-acao';b.removeAttribute('onclick');
    b.addEventListener('click',function(){if(formCriar())lkSetup();else entraLocal()});
    el('lkp').addEventListener('keydown',function(e){if(e.key==='Enter'&&!formCriar())entraLocal()});
    var gh=card.querySelector('button[onclick="A.ghForm()"]');if(gh)gh.textContent='Conectar ao GitHub para sincronizar dados';
  }
  el('g-login').onclick=function(){entrar('google')};
  el('gh-login').onclick=function(){entrar('github')};
  el('g-sair').onclick=sair;
  el('g-continuar').onclick=function(){if(limpo()){aviso='';ruim=false;decide();return}var i=el('lku');i.scrollIntoView({block:'center'});i.focus()};
  el('g-alternar').onclick=function(){modo=modo==='entrar'?'criar':'entrar';aviso='';ruim=false;var e=el('lke');if(e)e.textContent='';pinta()};
  pinta();
}
/* Com a conta conectada e sem acesso local, o próximo passo é sempre criar o acesso do aparelho. */
function formCriar(){return !!usuario||modo==='criar'}
function entraLocal(){
  if(S.lock)return unlock();
  var e=el('lke');e.className='bad';e.textContent='Este aparelho ainda não tem acesso local. Toque em “Criar conta” ou em “Restaurar backup”.';
}
function pinta(){
  if(!el('g-wrap'))return;
  var local=temLocal(),entra=modo==='entrar',con=!!usuario,v=entra?'Entrar com ':'Criar conta com ';
  var so=con&&limpo();card.classList.toggle('g-so',so);
  mostra(el('g-fora'),!con);mostra(el('g-conta'),con);
  mostra(el('g-continuar'),!so||ruim);el('g-continuar').textContent=so?'Tentar de novo':'Continuar neste aparelho';
  el('g-conta').querySelector('p').textContent=so?'':'A planilha deste aparelho continua só aqui. Depois de abrir, você escolhe se quer vincular à conta.';
  if(con)el('g-email').textContent=[usuario.email||(usuario.user_metadata&&usuario.user_metadata.user_name)||'Conta sem e-mail',provedor(usuario)].filter(Boolean).join(' · ');
  el('g-login').lastElementChild.textContent=v+'Google';el('gh-login').lastElementChild.textContent=v+'GitHub';
  el('g-login').disabled=el('gh-login').disabled=el('g-sair').disabled=ocupado;
  el('g-alternar').textContent=entra?'Ainda não tenho conta — Criar conta':'Já tenho conta — Entrar';
  var st=el('g-status');st.textContent=aviso;st.className=ruim?'g-ruim':'';
  if(local)return;
  var cria=formCriar(),h=card.querySelector('h3'),p2=el('lkp2');
  h.textContent=con?'Conta conectada':entra?'Entre na sua conta':'Crie sua conta';
  h.nextElementSibling.textContent=so?(ruim?'Sua planilha ainda não abriu.':'Abrindo sua planilha…'):con?'Este aparelho já tem uma planilha. Crie o acesso dela para abrir.'
    :entra?'Entre com o mesmo Google ou GitHub usado no primeiro acesso.'
    :'Primeiro acesso? Crie sua conta com Google ou GitHub. Nos próximos acessos, é só entrar com a mesma conta.';
  el('g-local').querySelector('span').textContent=con?'acesso deste aparelho':'ou use o acesso local neste aparelho';
  el('g-local').querySelector('p').textContent=cria?'Escolha um usuário e uma senha. Maiúsculas e minúsculas fazem diferença.':'Entre com o usuário e a senha deste aparelho.';
  mostra(p2.closest('.pw')||p2,cria);if(!cria)p2.value='';
  el('lkp').placeholder=cria?'Senha (mín. 6 caracteres)':'Senha';
  el('lkp').autocomplete=cria?'new-password':'current-password';
  el('g-acao').textContent=cria?'Criar acesso':'Entrar';
}
/* O app reescreve o cartão ao trocar de estado; aí, e só aí, a tela é montada de novo. */
new MutationObserver(monta).observe(card,{childList:true});
try{var msg0=sessionStorage.getItem('finMsg');if(msg0){aviso=msg0;modo='entrar';sessionStorage.removeItem('finMsg')}}catch(e){}
monta();
iniciar().catch(function(){});
})();

/* Logos dos bancos */
(function(){
var bancos=[['nubank','nubank.com.br'],['itau','itau.com.br'],['bradesco','bradesco.com.br'],['santander','santander.com.br'],['banco do brasil','bb.com.br'],['caixa economica','caixa.gov.br'],['banco inter','bancointer.com.br'],['c6 bank','c6bank.com.br'],['picpay','picpay.com'],['mercado pago','mercadopago.com.br'],['pagbank','pagbank.com.br'],['pagseguro','pagseguro.uol.com.br'],['neon','neon.com.br'],['banco next','next.me'],['banco original','original.com.br'],['safra','safra.com.br'],['sicoob','sicoob.com.br'],['sicredi','sicredi.com.br'],['xp investimentos','xpi.com.br'],['btg','btgpactual.com'],['stone','stone.com.br'],['infinitepay','infinitepay.io'],['will bank','willbank.com.br'],['banco pan','bancopan.com.br'],['banrisul','banrisul.com.br'],['banco bv','bv.com.br'],['daycoval','daycoval.com.br'],['ame digital','amedigital.com'],['recargapay','recargapay.com.br'],['99pay','99app.com'],['visa','visa.com.br'],['mastercard','mastercard.com.br']];
function norm(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function aplicar(){
var els=document.querySelectorAll('h1,h2,h3,h4,strong,b,span,div,td,li');
for(var i=0;i<els.length;i++){
var el=els[i];
if(el.dataset.bancoLogo||el.children.length>2)continue;
var txt=(el.textContent||'').trim();
if(txt.length<3||txt.length>42)continue;
var n=norm(txt);
for(var j=0;j<bancos.length;j++){
if(n.indexOf(bancos[j][0])>=0){
el.dataset.bancoLogo='1';
var img=document.createElement('img');
img.src='https://www.google.com/s2/favicons?domain='+bancos[j][1]+'&sz=128';
img.alt=bancos[j][0];
img.loading='lazy';
img.style.cssText='width:30px;height:30px;object-fit:contain;border-radius:9px;background:#fff;padding:3px;box-sizing:border-box;box-shadow:0 2px 8px rgba(0,0,0,.18);vertical-align:middle;margin-right:9px';
el.insertBefore(img,el.firstChild);
break;
}
}
}
}
setInterval(aplicar,900);
})();
