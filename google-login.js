(function(){
  (function(){
function montar(){
var h=[].slice.call(document.querySelectorAll('h1,h2,h3')).filter(function(x){return /Crie seu acesso|Planilha bloqueada/.test(x.textContent)})[0];
var card=h?h.parentElement:null;
if(!card||document.getElementById('g-wrap'))return !!card;
var botoes=card.querySelectorAll('button');
for(var i=0;i<botoes.length;i++){if(botoes[i].textContent.indexOf('Conectar ao GitHub')>=0)botoes[i].style.display='none'}
var wrap=document.createElement('div');
wrap.id='g-wrap';
wrap.style.cssText='margin-top:18px;font-family:Roboto,system-ui,-apple-system,Segoe UI,Arial,sans-serif';
var g='<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
var gh='<svg width="20" height="20" viewBox="0 0 16 16" fill="#fff" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
var base='width:100%;height:48px;border-radius:24px;font:500 15px Roboto,system-ui,Arial,sans-serif;display:flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;';
wrap.innerHTML='<div style="display:flex;align-items:center;gap:12px;color:#8a8f98;font-size:12px;margin:0 0 14px"><span style="flex:1;height:1px;background:#e3e6ea"></span>ou continue com<span style="flex:1;height:1px;background:#e3e6ea"></span></div>'
+'<button id="g-login" type="button" style="'+base+'border:1px solid #747775;background:#fff;color:#1f1f1f;box-shadow:0 1px 2px rgba(60,64,67,.15)">'+g+'<span id="g-label">Continuar com o Google</span></button>'
+'<button id="gh-login" type="button" style="'+base+'margin-top:10px;border:1px solid #1f2328;background:#1f2328;color:#fff;box-shadow:0 1px 2px rgba(31,35,40,.25)">'+gh+'<span>Continuar com o GitHub</span></button>'
+'<div id="g-status" style="text-align:center;color:#6b7280;font-size:12px;margin-top:10px;min-height:16px"></div>'
+'<button id="g-sair" type="button" hidden style="display:block;margin:4px auto 0;background:none;border:0;color:#1a73e8;font:500 13px Roboto,system-ui,Arial;cursor:pointer">Sair</button>';
card.appendChild(wrap);
return true;
}
var tentativas=0;
setInterval(montar,900);
var s=document.createElement('script');
s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
s.onload=async function(){
if(!montar())return;
var sb=supabase.createClient('https://forgzbfqtbbvkowrojsy.supabase.co','sb_publishable_NYronf7SHLkjK1tHrYrRWA_qnVGkX3f');
var st=document.getElementById('g-status');
function entrar(p){sb.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin+location.pathname+'?teste-google=1'}})}
document.getElementById('g-login').onclick=function(){entrar('google')};
document.getElementById('gh-login').onclick=function(){entrar('github')};
document.getElementById('g-sair').onclick=async function(){await sb.auth.signOut();location.reload()};
var r=await sb.auth.getSession();
var session=r.data.session;
if(!session)return;
var u=session.user;
document.getElementById('g-label').textContent=u.email||'Conta conectada';
document.getElementById('g-sair').hidden=false;
if(location.search.indexOf('teste-google=1')>=0){
var ficticio={teste:true,valor_ficticio:123.45,origem:'app-principal-google',quando:new Date().toISOString()};
var up=await sb.from('dados').upsert({user_id:u.id,conteudo:ficticio,atualizado_em:new Date().toISOString()});
if(up.error){st.textContent='Erro no teste fictício: '+up.error.message;return}
var sel=await sb.from('dados').select('user_id,conteudo');
st.textContent=sel.error?sel.error.message:'Teste fictício OK · RLS: '+sel.data.length+' linha(s), só próprio='+(sel.data.every(function(x){return x.user_id===u.id}));
}else{st.textContent='Conta conectada';}
};
document.head.appendChild(s);
})();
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

})();

/* Primeiro acesso: criar conta (Google/GitHub) como acao principal.
   Acessos seguintes: entrar com a mesma conta, pela opcao secundaria.
   Nao altera a autenticacao nem o acesso local existente. */
(function(){
  function rotulo(botao,texto){
    if(!botao)return;
    for(var i=0;i<botao.childNodes.length;i++){
      var no=botao.childNodes[i];
      if(no.nodeType===3&&no.nodeValue.trim()){no.nodeValue=' '+texto;return;}
    }
    botao.appendChild(document.createTextNode(' '+texto));
  }
  function aplicar(){
    var wrap=document.getElementById('g-wrap');
    if(!wrap)return;
    var titulos=[].slice.call(document.querySelectorAll('h1,h2,h3'));
    var h=null;
    for(var i=0;i<titulos.length;i++){
      if(/Crie seu acesso|Entrar no Controle|Crie sua conta|Entre na sua conta/.test(titulos[i].textContent)){h=titulos[i];break;}
    }
    if(!h||!h.parentElement)return;
    var card=h.parentElement;
    var sub=h.nextElementSibling&&h.nextElementSibling.tagName==='P'?h.nextElementSibling:null;
    if(!wrap.dataset.modo)wrap.dataset.modo='criar';
    var entrar=wrap.dataset.modo==='entrar';
    /* Botoes sociais logo abaixo do titulo: sao a acao principal da tela. */
    var referencia=sub?sub.nextSibling:h.nextSibling;
    if(wrap.parentElement!==card||wrap.previousElementSibling!==(sub||h))card.insertBefore(wrap,referencia);
    wrap.style.marginTop='18px';
    wrap.style.marginBottom='4px';
    var divisor=wrap.firstElementChild;
    if(divisor){
      divisor.style.cssText='display:flex;align-items:center;gap:10px;color:#6b7280;font-size:13px;margin-bottom:12px';
      divisor.innerHTML='<span style="flex:1;height:1px;background:#e5e7eb"></span><span>'+(entrar?'Quem j\u00e1 tem conta':'Primeiro acesso')+'</span><span style="flex:1;height:1px;background:#e5e7eb"></span>';
    }
    var google=document.getElementById('g-login');
    var github=document.getElementById('gh-login');
    [google,github].forEach(function(b){
      if(!b)return;
      b.style.height='52px';b.style.fontWeight='600';b.style.fontSize='16px';
      b.style.boxShadow='0 1px 3px rgba(15,23,42,.12)';b.style.cursor='pointer';
    });
    rotulo(google,entrar?'Entrar com Google':'Criar conta com Google');
    rotulo(github,entrar?'Entrar com GitHub':'Criar conta com GitHub');
    h.textContent=entrar?'Entre na sua conta':'Crie sua conta';
    if(sub)sub.textContent=entrar
      ?'J\u00e1 criou sua conta? Entre com o mesmo Google ou GitHub usado no primeiro acesso.'
      :'Primeiro acesso? Crie sua conta com Google ou GitHub. Nos pr\u00f3ximos acessos, \u00e9 s\u00f3 entrar com a mesma conta.';
    var alternar=document.getElementById('g-alternar');
    if(!alternar){
      alternar=document.createElement('button');
      alternar.id='g-alternar';alternar.type='button';
      alternar.style.cssText='display:block;margin:12px auto 2px;padding:6px 10px;background:none;border:none;color:#2563eb;font-size:14px;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px';
      var status=document.getElementById('g-status');
      if(status)wrap.insertBefore(alternar,status);else wrap.appendChild(alternar);
      alternar.addEventListener('click',function(){
        wrap.dataset.modo=wrap.dataset.modo==='entrar'?'criar':'entrar';
        aplicar();
      });
    }
    alternar.textContent=entrar?'Ainda n\u00e3o tenho conta \u2014 Criar conta':'J\u00e1 tenho conta \u2014 Entrar';
    /* Acesso local continua disponivel, abaixo e sem duplicar botoes. */
    if(!document.getElementById('g-local')){
      var local=document.createElement('div');
      local.id='g-local';
      local.style.cssText='display:flex;align-items:center;gap:10px;color:#6b7280;font-size:13px;margin:16px 0 4px;font-family:system-ui,sans-serif';
      local.innerHTML='<span style="flex:1;height:1px;background:#e5e7eb"></span><span>ou use o acesso local neste aparelho</span><span style="flex:1;height:1px;background:#e5e7eb"></span>';
      card.insertBefore(local,wrap.nextSibling);
    }
  }
  aplicar();
  setInterval(aplicar,700);
})();
/* Correcao de rotulo: o texto do botao fica num elemento interno;
   substitui esse texto (sem duplicar) e esconde Sair sem sessao. */
(function(){
  function corrigir(){
    var wrap=document.getElementById('g-wrap');
    if(!wrap)return;
    var entrar=wrap.dataset.modo==='entrar';
    [['g-login','Google'],['gh-login','GitHub']].forEach(function(par){
      var b=document.getElementById(par[0]);
      if(!b)return;
      var texto=(entrar?'Entrar com ':'Criar conta com ')+par[1];
      [].slice.call(b.childNodes).forEach(function(no){
        if(no.nodeType===3&&no.nodeValue.trim())no.nodeValue='';
      });
      var internos=b.querySelectorAll('span');
      for(var i=0;i<internos.length;i++){
        if(/Continuar|Criar conta|Entrar com/.test(internos[i].textContent)){
          if(internos[i].textContent.trim()!==texto)internos[i].textContent=texto;
          return;
        }
      }
      var s=document.createElement('span');s.textContent=texto;b.appendChild(s);
    });
    var status=document.getElementById('g-status');
    var sair=document.getElementById('g-sair');
    if(sair)sair.style.display=(status&&status.textContent.trim())?'':'none';
  }
  corrigir();
  setInterval(corrigir,250);
  if(window.MutationObserver)new MutationObserver(corrigir).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
