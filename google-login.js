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
  +'#g-alternar,#g-sair{display:block;margin:8px auto 0;min-height:44px;padding:6px 10px;background:none;border:0;color:var(--tx);font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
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
