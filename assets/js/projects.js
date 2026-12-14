(()=>{const reduced=matchMedia('(prefers-reduced-motion: reduce)'),intro=document.querySelector(".intro, .showcase");
let scheduled=false;
function refresh(){if(!intro?.isConnected)return;
 scheduled=false;
 if(document.body.dataset.testCloudMotion==='true')document.querySelector('.drift').style.transform='translateY('+ (reduced.matches?0:Math.min(innerWidth*.013,Math.max(0,document.querySelector(".rm-foot").getBoundingClientRect().bottom-innerHeight)*.11))+'px)';
 const d=reduced.matches?0:Math.min(innerHeight,scrollY);
 intro.style.setProperty('--back',d*.20+'px');
 intro.style.setProperty('--mid',d*.115+'px');
 intro.style.setProperty('--front',-d*.018+'px');
}
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(refresh)}},{passive:true});
reduced.addEventListener('change',refresh);refresh();
if ('IntersectionObserver' in window) {
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){
 e.target.classList.remove('pending');e.target.classList.add('reveal');io.unobserve(e.target)
}}),{threshold:.06});
document.querySelectorAll('article, .about').forEach(el=>{
 el.classList.add('pending');io.observe(el);
 el.onfocusin=()=>el.classList.remove('pending')
});
}
})();