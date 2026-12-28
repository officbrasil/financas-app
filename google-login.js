/* Acesso com Google/GitHub (Supabase) e formulário local da tela de bloqueio.
   Uma inclusão só, um cliente só, uma tela só. Entrar na conta NÃO libera, envia, importa nem apaga
   os dados deste aparelho: a planilha local continua protegida pelo acesso local. */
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
    sb.auth.onAuthStateChange(function(_ev,sessao){usuario=sessao?sessao.user:null;if(usuario){aviso='';ruim=false}pinta()});
    return sb.auth.initialize();
  }).then(function(ini){
    return sb.auth.getSession().then(function(r){
      usuario=r.data&&r.data.session?r.data.session.user:null;
      var e=(ini&&ini.error)||r.error;
      if(!usuario&&(volta.erro||volta.codigo)){ruim=true;aviso=textoErro(volta.erro||'',volta.desc||(e&&e.message)||'')}
      limpaUrl();pinta();
    });
  }).catch(function(e){
    pronto=null;sb=null;
    if(volta.erro||volta.codigo||ocupado){ruim=true;aviso='Não consegui falar com o serviço de login. Verifique a internet e tente de novo.'}
    pinta();throw e;
  });
  return pronto;
}
function entrar(p){
  if(ocupado)return;ocupado=true;ruim=false;aviso='Abrindo '+NOME[p]+'…';pinta();
  iniciar().then(function(){
    var o={redirectTo:location.origin+location.pathname+'?teste-google=1'};
    /* Sempre a tela "Escolha uma conta" do Google, com "Usar outra conta"; sem isto ele segue com a última usada. */
    if(p==='google')o.queryParams={prompt:'select_account'};
    return sb.auth.signInWithOAuth({provider:p,options:o});
  }).then(function(r){if(r&&r.error)throw r.error}).catch(function(e){
    ruim=true;if(sb)aviso=textoErro('',e&&e.message);
  }).then(function(){ocupado=false;pinta()});
}
function sair(){
  if(!sb||ocupado)return;ocupado=true;
  sb.auth.signOut().then(function(r){if(r&&r.error)throw r.error;usuario=null;modo='entrar';ruim=false;aviso='Você saiu da conta. Os dados deste aparelho continuam aqui.'})
  .catch(function(e){ruim=true;aviso='Não consegui sair da conta: '+((e&&e.message)||'tente de novo')+'.'})
  .then(function(){ocupado=false;pinta()});
}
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
  +'/* v7.23 padrao unico Google/GitHub */#lk button,#lk input{font:inherit}#lk button{min-height:54px;padding:13px 22px;border:1.5px solid var(--bd);border-radius:27px;font-size:16px;font-weight:600;line-height:1.25;text-decoration:none;box-shadow:0 3px 10px rgba(20,35,20,.13);transition:transform .15s ease,box-shadow .15s ease,background .15s ease;cursor:pointer}#lk button:hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(20,35,20,.16)}#lk button:active{transform:none;box-shadow:0 2px 6px rgba(20,35,20,.14)}#lk button:focus-visible,#lk input:focus-visible{outline:3px solid color-mix(in srgb,var(--tx) 45%,transparent);outline-offset:2px}#lk button:disabled{opacity:.55;box-shadow:none;transform:none;cursor:default}#lk button svg{flex:none;vertical-align:-4px}#lk [role=group]{display:flex;gap:6px;padding:6px;border:1.5px solid var(--bd);border-radius:33px;background:color-mix(in srgb,var(--tx) 5%,transparent);box-shadow:inset 0 1px 4px rgba(0,0,0,.07)}#lk [role=group]>button{flex:1;min-height:46px;padding:10px 8px;border-color:transparent;border-radius:24px;font-size:15px;box-shadow:none;background:transparent}#lk [role=group]>button[aria-pressed=true]{box-shadow:0 3px 10px rgba(20,35,20,.18)}#g-wrap{margin:18px 0 6px}#g-wrap .g-b{height:54px;min-height:54px;border-radius:27px;font-size:16px;font-weight:600;gap:12px}#g-wrap .g-b svg{width:22px;height:22px}#lk .g-linha{font-size:14px;font-weight:600;letter-spacing:.02em;margin:18px 0 14px}#lk label{font-size:14px;font-weight:600}#lk input{width:100%;min-height:54px;padding:14px 20px;border:1.5px solid var(--bd);border-radius:27px!important;background:color-mix(in srgb,var(--tx) 4%,transparent);color:var(--tx);font-size:16px;box-sizing:border-box;box-shadow:inset 0 1px 3px rgba(0,0,0,.06)}#lk .pw input{padding-right:58px}#lk input[type=file]{display:none}#lk button[aria-label^="Mostrar"],#lk button[aria-label^="Ocultar"]{width:44px;height:44px;min-height:44px;padding:0;border-color:transparent;border-radius:50%;background:transparent;box-shadow:none;display:grid;place-items:center}#lk button[aria-label^="Mostrar"]:hover,#lk button[aria-label^="Ocultar"]:hover{background:color-mix(in srgb,var(--tx) 8%,transparent);transform:none;box-shadow:none}#lk button[aria-label^="Mostrar"] svg,#lk button[aria-label^="Ocultar"] svg{width:22px;height:22px}#g-acao,#g-continuar{width:100%;min-height:54px;border-radius:27px;font-size:16px;font-weight:600}#g-conta{border-radius:24px;padding:18px}#g-status{font-size:14px;line-height:1.5;margin-top:12px}#lk p{font-size:14px;line-height:1.55}@media(max-width:480px){#lk button{padding:13px 16px}#lk [role=group]>button{padding:10px 4px}}#lk button{min-height:54px!important;font-size:16px!important}#lk [role=group]{width:100%;box-sizing:border-box}#lk [role=group]>button{min-height:46px!important;font-size:15px!important}#lk button.g2{display:block;width:100%;margin:10px 0 0}#lk .pw{position:relative}#lk button[aria-label^="Mostrar"],#lk button[aria-label^="Ocultar"]{position:absolute;right:6px;top:50%;transform:translateY(-50%);min-height:44px!important}#lk button[aria-label^="Mostrar"]:hover,#lk button[aria-label^="Ocultar"]:hover{transform:translateY(-50%)}#g-alternar,#g-sair{display:block;width:100%;margin:8px auto 0;min-height:44px;padding:6px 10px;background:none;border:0;color:var(--tx);font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
  +'#g-status{font-size:13px;color:var(--mu);margin-top:8px}#g-status:empty{display:none}#g-status.g-ruim{color:var(--bad);font-weight:600}'
  +'#g-conta{border:1px solid var(--bd);border-radius:16px;padding:14px}#g-conta b{display:block;color:var(--ok);font-size:15px}#g-email{color:var(--tx);font-size:14px;margin:4px 0;overflow-wrap:anywhere}#g-conta p{font-size:13px;margin:6px 0 10px}';
  document.head.appendChild(s);
}
function monta(){
  if(!el('lku')||el('g-wrap'))return;
  estilo();
  var local=temLocal(),h=card.querySelector('h3'),sub=h&&h.nextElementSibling;
  if(modo===null||S.lock)modo=S.lock?'entrar':'criar';
  if(window.AC_AVISO){aviso=window.AC_AVISO;ruim=false;window.AC_AVISO=''}
  var w=document.createElement('div');w.id='g-wrap';
  w.innerHTML='<div id="g-fora">'+(local?linha('ou entre na sua conta'):'')
   +'<button id="g-login" class="g-b" type="button">'+IC.google+'<span></span></button>'
   +'<button id="gh-login" class="g-b" type="button">'+IC.github+'<span></span></button>'
   +'<button id="g-alternar" type="button"></button></div>'
   +'<div id="g-conta"><b>✓ Conta conectada</b><div id="g-email"></div><p class="mu">Os dados deste aparelho continuam só aqui: nada foi enviado, importado ou apagado.</p>'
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
  el('g-continuar').onclick=function(){var i=el('lku');i.scrollIntoView({block:'center'});i.focus()};
  el('g-alternar').onclick=function(){modo=modo==='entrar'?'criar':'entrar';aviso='';ruim=false;var e=el('lke');if(e)e.textContent='';pinta()};
  pinta();
}
/* Com a conta conectada e sem acesso local, o próximo passo é sempre criar o acesso do aparelho. */
function formCriar(){return S.lock?!usuario&&modo==='criar':!!usuario||modo==='criar'}
function entraLocal(){
  if(S.lock)return unlock();
  var e=el('lke');e.className='bad';e.textContent='Este aparelho ainda não tem acesso local. Toque em “Criar conta” ou em “Restaurar backup”.';
}
function pinta(){
  if(!el('g-wrap'))return;
  var local=temLocal(),entra=modo==='entrar',con=!!usuario,v=entra?'Entrar com ':'Criar conta com ';
  mostra(el('g-fora'),!con);mostra(el('g-conta'),con);
  if(con)el('g-email').textContent=[usuario.email||(usuario.user_metadata&&usuario.user_metadata.user_name)||'Conta sem e-mail',provedor(usuario)].filter(Boolean).join(' · ');
  el('g-login').lastElementChild.textContent=v+'Google';el('gh-login').lastElementChild.textContent=v+'GitHub';
  el('g-login').disabled=el('gh-login').disabled=el('g-sair').disabled=ocupado;
  el('g-alternar').textContent=entra?'Ainda não tenho conta — Criar conta':'Já tenho conta — Entrar';
  var st=el('g-status');st.textContent=aviso;st.className=ruim?'g-ruim':'';
  if(local)return;
  var cria=formCriar(),h=card.querySelector('h3'),p2=el('lkp2');
  h.textContent=con?'Conta conectada':entra?'Entre na sua conta':'Crie sua conta';
  h.nextElementSibling.textContent=con?(S.lock?'Entre com o usuário e a senha deste aparelho para continuar.':'Falta só um passo: crie o acesso deste aparelho para abrir a planilha.')
    :entra?'Entre com o mesmo Google ou GitHub usado no primeiro acesso.'
    :'Primeiro acesso? Crie sua conta com Google ou GitHub. Nos próximos acessos, é só entrar com a mesma conta.';
  el('g-local').querySelector('span').textContent=con?'acesso deste aparelho':'ou use o acesso local neste aparelho';
  el('g-local').querySelector('p').textContent=cria?'Escolha um usuário e uma senha. Maiúsculas e minúsculas fazem diferença.'+(S.lock?' O novo acesso substitui o que você criou antes; a planilha ainda está vazia.':''):'Entre com o usuário e a senha deste aparelho.';
  mostra(p2.closest('.pw')||p2,cria);if(!cria)p2.value='';
  el('lkp').placeholder=cria?'Senha (mín. 6 caracteres)':'Senha';
  el('lkp').autocomplete=cria?'new-password':'current-password';
  el('g-acao').textContent=cria?'Criar acesso':'Entrar';
}
/* O app reescreve o cartão ao trocar de estado; aí, e só aí, a tela é montada de novo. */
new MutationObserver(monta).observe(card,{childList:true});
/* a primeira tela foi desenhada antes deste arquivo chegar */
if(!lk.hidden&&S.lock){LKM='';lockCheck()}
monta();
iniciar().catch(function(){});


var VINC='fin-conta-vinculo-v1',PEND='fin-conta-vinculo-pendente';
function lerV(){try{return JSON.parse(localStorage.getItem(VINC)||'{}')}catch(e){return{}}}
function gravaV(v){try{localStorage.setItem(VINC,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function ident(p){return usuario&&usuario.identities?usuario.identities.filter(function(i){return i.provider===p})[0]:null}
function quem(p){var i=ident(p),v=lerV()[p];return (i&&i.identity_data&&(i.identity_data.email||i.identity_data.user_name))||(v&&v.quem)||(i?usuario.email:null)||null}
function registra(p){var v=lerV();v[p]={quem:quem(p)||(usuario&&usuario.email)||NOME[p],em:new Date().toISOString()};gravaV(v);try{localStorage.removeItem(PEND)}catch(e){}}
async function vincular(p){
  if(!confirm('Vincular conta '+NOME[p]+' a este acesso?\n\nVocê confirma a propriedade entrando na sua conta '+NOME[p]+'. Vincular NÃO migra, copia nem apaga dados automaticamente: os dados continuam neste aparelho, protegidos pelo acesso local. Depois de vincular, saia e entre de novo para conferir os mesmos dados.'))return;
  await iniciar();
  if(ident(p)){registra(p);alert('Conta '+NOME[p]+' vinculada: '+(quem(p)||''));abreConta();return}
  try{localStorage.setItem(PEND,p)}catch(e){}
  var volta=location.origin+location.pathname+'?vinculo='+p,r=null;
  if(usuario&&sb.auth.linkIdentity){r=await sb.auth.linkIdentity({provider:p,options:{redirectTo:volta}});if(!r.error)return}
  r=await sb.auth.signInWithOAuth({provider:p,options:{redirectTo:volta}});
  if(r.error){try{localStorage.removeItem(PEND)}catch(e){}alert('Não foi possível vincular '+NOME[p]+': '+r.error.message)}
}
async function desvincular(p){
  if(!confirm('Desvincular conta '+NOME[p]+'?\n\nOs dados deste aparelho NÃO serão apagados nem migrados. Você continuará entrando com o acesso local.'))return;
  var v=lerV();delete v[p];gravaV(v);
  await iniciar();var i=ident(p);
  if(i&&usuario.identities.length>1&&sb.auth.unlinkIdentity)await sb.auth.unlinkIdentity(i);
  else if(i){await sb.auth.signOut();usuario=null;if(el('g-wrap'))pinta()}
  alert('Conta '+NOME[p]+' desvinculada. Os dados locais foram mantidos.');abreConta();
}
function linhaConta(p){
  var q=quem(p),bt='width:100%;padding:12px;border-radius:10px;border:1px solid #8886;background:transparent;color:inherit;font:inherit;cursor:pointer';
  return '<div style="border:1px solid #8884;border-radius:12px;padding:12px;margin:10px 0"><b>'+NOME[p]+'</b><p>'+(q?'Vinculada: '+esc(q):'Não vinculada')+'</p>'+(q?'<button data-desv="'+p+'" style="'+bt+'">Desvincular '+NOME[p]+'</button>':'<button data-vinc="'+p+'" style="'+bt+'">Vincular conta '+NOME[p]+'</button>')+'</div>';
}
async function abreConta(){
  await iniciar().catch(function(){});
  var old=el('fin-conta');if(old)old.remove();
  var o=document.createElement('div');o.id='fin-conta';
  o.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
  o.innerHTML='<div role="dialog" aria-label="Conta" style="background:var(--card,#fff);color:var(--tx,#111);max-width:440px;width:100%;max-height:90vh;overflow:auto;border-radius:16px;padding:20px;font:inherit"><h3 style="margin:0 0 8px">Conta</h3><p>Vincule sua conta Google ou GitHub a este acesso já logado. Vincular confirma a propriedade da conta e <b>não migra nem apaga dados automaticamente</b>: os dados continuam neste aparelho, protegidos pelo acesso local.</p>'+linhaConta('google')+linhaConta('github')+'<p>Depois de vincular, toque em <b>Sair</b> e entre de novo (Sai/Entra) para conferir que os mesmos dados continuam aqui.</p><button id="fin-conta-fechar" style="width:100%;padding:12px;border-radius:10px;border:1px solid #8886;background:transparent;color:inherit;font:inherit;cursor:pointer">Fechar</button></div>';
  document.body.appendChild(o);
  o.querySelector('#fin-conta-fechar').onclick=function(){o.remove()};
  o.addEventListener('click',function(e){if(e.target===o)o.remove()});
  o.querySelectorAll('[data-vinc]').forEach(function(b){b.onclick=function(){vincular(b.dataset.vinc)}});
  o.querySelectorAll('[data-desv]').forEach(function(b){b.onclick=function(){desvincular(b.dataset.desv)}});
}
function injetaConta(){
  document.querySelectorAll('button').forEach(function(b){
    if(b.textContent.trim()==='Versão 7.23')b.textContent='Versão 7.24';
    if(b.textContent.indexOf('Backup e restauração')>-1&&b.parentNode&&!b.parentNode.querySelector('#fin-conta-btn')){
      var n=document.createElement('button');n.id='fin-conta-btn';n.className=b.className;n.textContent='Conta — vincular Google/GitHub';n.onclick=abreConta;b.parentNode.insertBefore(n,b);
    }
  });
  var pend=null;try{pend=localStorage.getItem(PEND)}catch(e){}
  if(pend&&usuario&&ident(pend)){registra(pend);try{var u=new URL(location.href);u.searchParams.delete('vinculo');history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}alert('Conta '+NOME[pend]+' vinculada: '+(quem(pend)||'')+'. Entre com o acesso local e confira em Ações → Conta; depois faça Sai/Entra para validar os mesmos dados.')}
}
var contaT=null;
new MutationObserver(function(){clearTimeout(contaT);contaT=setTimeout(injetaConta,250)}).observe(document.body,{childList:true,subtree:true});
injetaConta();
})();
