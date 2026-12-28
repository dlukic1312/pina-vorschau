// Row of doors under the opening scene.
{
  const names = { '07':'Zakrivljeno staklo','01':'Puna vrata','24':'Okomita staklena traka','08':'Uski stakleni umetak','20':'Četiri staklena polja','10':'Uski stakleni umetak','29':'Okomita staklena traka','13':'Veća staklena površina','31':'Staklena polja u nizu','05':'Stakleni umetak','27':'Okomito staklo','34':'Ostakljena vrata' };
  const rail = document.getElementById('rail');
  rail.innerHTML = ['07','01','24','08','20','10','29','13','31','05','27','34'].map(n => `<a href="${+n < 14 ? '#konfigurator-ma' + n : 'konfigurator/?model=ma' + n}"><img loading="lazy" src="ulaz/img/ma${n}.webp" alt=""><b>MA${n}</b>${names[n]}</a>`).join('');
  const go = d => rail.scrollBy({ left: d * rail.clientWidth * .7, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  document.getElementById('prev').onclick = () => go(-1);
  document.getElementById('next').onclick = () => go(1);
  rail.onkeydown = e => { if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } };
}
