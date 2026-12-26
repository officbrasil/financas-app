(function(){
var box=document.createElement('div');
box.style.cssText='position:fixed;left:12px;bottom:12px;z-index:99999;background:#fff;color:#111;border:1px solid #ccc;border-radius:12px;padding:10px 12px;font:14px system-ui;box-shadow:0 4px 20px #0003;max-width:92vw';
box.innerHTML='<b>Google (offic)</b> <span id="g-status">verificando…</span> <button id="g-login" type="button">Entrar com Google</button> <button id="g-sair" type="button" hidden>Sair</button><div style="font-size:12px">Teste fictício — sem migrar dados reais.</div>';
document.body.appendChild(box);
var s=document.createElement('script');
s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
s.onload=async function(){
var sb=supabase.createClient('https://forgzbfqtbbvkowrojsy.supabase.co','sb_publishable_NYronf7SHLkjK1tHrYrRWA_qnVGkX3f');
var st=document.getElementById('g-status');
document.getElementById('g-login').onclick=function(){sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname+'?teste-google=1'}})};
document.getElementById('g-sair').onclick=async function(){await sb.auth.signOut();location.reload()};
var r=await sb.auth.getSession();
var session=r.data.session;
if(!session){st.textContent='sem sessão';return}
document.getElementById('g-login').hidden=true;
document.getElementById('g-sair').hidden=false;
var u=session.user;
if(location.search.indexOf('teste-google=1')>=0){
var ficticio={teste:true,valor_ficticio:123.45,origem:'app-principal-google',quando:new Date().toISOString()};
var up=await sb.from('dados').upsert({user_id:u.id,conteudo:ficticio,atualizado_em:new Date().toISOString()});
if(up.error){st.textContent='Login OK: '+u.email+' · erro upsert: '+up.error.message;return}
}
var sel=await sb.from('dados').select('user_id,conteudo');
st.textContent='Login OK: '+u.email+' · fictício/RLS: '+(sel.error?sel.error.message:sel.data.length+' linha(s), só próprio='+(sel.data.every(function(x){return x.user_id===u.id})));
};
document.head.appendChild(s);
})();
