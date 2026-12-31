// Quảng cáo mẫu dính đáy: nhãn hàng bịa, không có link thật
const ADS = [
  { c: ['#0b3f91', '#ffd21f', '#0b2350'], n: 'ĐẾ ĐINH', t: ['Giày sân cỏ giảm 30%', 'Football boots 30% off'], s: ['Đổi size miễn phí trong 7 ngày', 'Free size swaps for 7 days'], b: ['Mua ngay', 'Shop now'], g: '<path d="M8 14c6 2 11 0 14-5l7 8c4 4 12 5 19 7 5 1 7 4 7 8H8z" fill="currentColor"/><path d="m27 19 5-3M32 22l4-4M38 24l3-4" stroke="#fff" stroke-width="2"/><path d="M12 32v5M21 32v5M38 32v5M48 32v5" stroke="currentColor" stroke-width="4"/>' },
  { c: ['#12603a', '#c9f26b', '#0d3a24'], n: 'SÂN SỐ 7', t: ['Đặt sân tối nay từ 200k', 'Book a pitch tonight from 200k'], s: ['Giữ chỗ trong 30 giây', 'Reserved in 30 seconds'], b: ['Đặt sân', 'Book'], g: '<g fill="none" stroke="currentColor" stroke-width="2.500"><rect x="5" y="6" width="54" height="32"/><path d="M32 6v32M5 14h9v16H5M59 14h-9v16h9"/><circle cx="32" cy="22" r="6"/></g>' },
  { c: ['#7a2a12', '#ffd9a0', '#46170a'], n: 'CÀ PHÊ HIỆP HAI', t: ['Mua 1 tặng 1 giờ bóng lăn', 'Buy one, get one at kick-off'], s: ['Từ 19:00 đến hết trận', 'From 19:00 to full time'], b: ['Lấy mã', 'Get code'], g: '<path d="M14 16h30v12a11 11 0 0 1-11 11h-8a11 11 0 0 1-11-11z" fill="currentColor"/><path d="M44 19h4a5 5 0 0 1 0 11h-5M23 11c-3-3 3-4 0-8M34 11c-3-3 3-4 0-8" fill="none" stroke="currentColor" stroke-width="2.500"/>' },
];
let ADI = 0, ADX = false;
function adH() {
  const e = $('#ad'), a = ADS[ADI % ADS.length], l = x => L(...x); e.hidden = ADX; document.body.classList.toggle('hasad', !ADX); if (ADX) return;
  e.setAttribute('aria-label', L('Quảng cáo mẫu', 'Sample ad')); e.style.cssText = `--a1:${a.c[0]};--a2:${a.c[1]};--a3:${a.c[2]}`;
  setH(e, `<button class="adb" data-act="adgo"><i class="adl">AD</i><span class="adg"><svg viewBox="0 0 64 44" aria-hidden="true">${a.g}</svg></span><span class="adt"><small>${a.n}</small><b>${l(a.t)}</b><span>${l(a.s)}</span></span><em>${l(a.b)}</em></button><button class="adx" data-act="adx" aria-label="${L('Đóng quảng cáo', 'Close ad')}">${ic('x')}</button>`);
}
Object.assign(ACT, { adgo() { toast(L('Quảng cáo mẫu, chưa gắn link', 'Sample ad, no link attached')) }, adx() { ADX = true; adH() } });
setInterval(() => { if (ADX || document.hidden || $('#ad').matches(':hover,:focus-within')) return; ADI++; adH() }, 8000);
