/* Original artwork, drawn in code. Every scene uses a 600 x 600 space. */
(() => {
const K = '#121212';
const g = (s, w = 9) => `<g fill="none" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .09}" fill="${K}" opacity=".22"/>`;

const ART = {
cow: () => g(`
  <path d="M70 620C70 500 170 440 300 440S530 500 530 620Z" fill="#7a3cf0"/>
  <path d="M400 455C480 470 528 520 530 620H440C450 560 380 520 400 455Z" fill="#4d1fb0" stroke="none"/>
  <path d="M178 158C120 140 92 90 112 40C132 84 176 96 222 104Z" fill="#fff3d6"/>
  <path d="M422 158C480 140 508 90 488 40C468 84 424 96 378 104Z" fill="#fff3d6"/>
  <g class="ear-l"><path d="M168 196C110 150 50 160 28 196C50 250 120 262 172 240Z" fill="#7a3cf0"/><path d="M140 202C108 184 76 184 60 200C80 226 114 230 142 222Z" fill="#ff9cc8" stroke="none"/></g>
  <g class="ear-r"><path d="M432 196C490 150 550 160 572 196C550 250 480 262 428 240Z" fill="#7a3cf0"/><path d="M460 202C492 184 524 184 540 200C520 226 486 230 458 222Z" fill="#ff9cc8" stroke="none"/></g>
  <path d="M176 120C214 80 386 80 424 120C462 168 444 280 436 344C428 430 376 462 300 462S172 430 164 344C156 280 138 168 176 120Z" fill="#8f52ff"/>
  <path d="M318 92C372 92 410 104 424 120C458 164 446 260 438 326C390 330 326 290 322 220C320 170 340 130 318 92Z" fill="#5a27c8" stroke="none"/>
  <path d="M176 120C214 80 386 80 424 120C462 168 444 280 436 344C428 430 376 462 300 462S172 430 164 344C156 280 138 168 176 120Z"/>
  <path d="M236 106C230 60 262 44 276 70C284 30 322 30 322 68C344 48 372 66 358 106C330 130 268 132 236 106Z" fill="#ffc400"/>
  <ellipse cx="232" cy="218" rx="46" ry="54" fill="#fff"/><ellipse cx="368" cy="218" rx="46" ry="54" fill="#fff"/>
  <g class="pupils"><circle cx="236" cy="226" r="23" fill="${K}" stroke="none"/><circle cx="364" cy="226" r="23" fill="${K}" stroke="none"/><circle cx="244" cy="217" r="7" fill="#fff" stroke="none"/><circle cx="372" cy="217" r="7" fill="#fff" stroke="none"/></g>
  <path d="M184 196C204 172 258 172 280 200L280 158C250 142 206 146 184 170Z" fill="#8f52ff" stroke="none"/><path d="M184 200C204 180 258 180 280 204"/>
  <path d="M320 204C342 180 396 180 416 200"/>
  <ellipse cx="300" cy="370" rx="140" ry="88" fill="#ffb0d3"/>
  <path d="M408 318C440 350 446 392 410 426C380 452 330 458 300 458C370 430 420 390 408 318Z" fill="#f47fb4" stroke="none"/>
  <ellipse cx="300" cy="370" rx="140" ry="88"/>
  <ellipse cx="244" cy="346" rx="15" ry="20" fill="${K}"/><ellipse cx="356" cy="346" rx="15" ry="20" fill="${K}"/>
  <path d="M262 410C284 424 316 424 338 410"/>
  <path d="M150 502C230 560 370 560 450 502L456 540C376 596 224 596 144 540Z" fill="#e4002b"/>
  <circle cx="300" cy="578" r="36" fill="#ffc400"/><path d="M276 584H324M300 584V604"/>
  <g class="bubble"><circle cx="300" cy="470" r="104" fill="#ff4f9e"/><path d="M236 434C246 410 266 396 288 392" stroke="#fff" stroke-width="15"/><path d="M382 496C370 530 344 552 312 556C356 540 376 520 382 496Z" fill="#d42a78" stroke="none"/></g>`),

lens: () => shadow(330, 566, 200) + g(`
  <g class="sheet"><rect x="26" y="150" width="270" height="350" rx="12" fill="#1b1036" transform="rotate(-7 160 320)"/>
  <g transform="rotate(-7 160 320)" stroke="none"><rect x="56" y="196" width="120" height="12" rx="6" fill="#a98bff"/><rect x="56" y="224" width="200" height="26" rx="4" fill="#c8b4ff"/><rect x="56" y="260" width="150" height="26" rx="4" fill="#8fb4ff"/><rect x="56" y="308" width="100" height="34" rx="17" fill="#8b46ff"/><rect x="56" y="376" width="60" height="78" rx="8" fill="#35215f"/><rect x="128" y="376" width="60" height="78" rx="8" fill="#35215f"/><rect x="200" y="376" width="60" height="78" rx="8" fill="#35215f"/></g></g>
  <g class="lens"><path d="M388 420L370 556M446 420L468 552" stroke-width="15"/><path d="M370 556C352 556 336 560 330 572H386V556ZM468 552C486 552 504 556 510 570H456Z" fill="#e4002b"/>
  <path d="M500 330C552 340 574 300 560 262" stroke-width="15"/><circle cx="560" cy="254" r="16" fill="#fff"/>
  <path d="M320 344C284 372 262 356 250 330" stroke-width="15"/><circle cx="248" cy="322" r="16" fill="#fff"/>
  <circle cx="414" cy="270" r="166" fill="#ffc400"/><circle cx="414" cy="270" r="128" fill="#dff1ff"/>
  <path d="M414 142C484 142 542 200 542 270S484 398 414 398C470 370 500 330 500 270S470 170 414 142Z" fill="#a9d6f5" stroke="none"/><circle cx="414" cy="270" r="128"/>
  <circle cx="400" cy="276" r="66" fill="#fff"/><g class="pupils"><circle cx="386" cy="284" r="34" fill="${K}" stroke="none"/><circle cx="398" cy="270" r="11" fill="#fff" stroke="none"/></g>
  <path d="M328 194C360 172 420 170 462 196" stroke-width="20"/>
  <path d="M316 120C300 60 400 10 480 46C520 64 530 110 520 142C450 104 380 102 316 120Z" fill="#7a4a22"/><path d="M280 132C340 92 480 84 560 160C480 128 380 122 280 132Z" fill="#94602f"/><path d="M318 104C390 80 470 86 524 122" stroke="#e4002b" stroke-width="16"/></g>`),

patient: () => shadow(300, 566, 270) + g(`
  <path d="M40 210V560M560 330V560" stroke-width="18"/><path d="M40 420H560V500H40Z" fill="#dbe6f0"/>
  <path d="M50 352C70 310 170 310 196 352L200 420H50Z" fill="#fff"/>
  <g class="breathe"><g transform="rotate(-11 250 300)"><rect x="120" y="88" width="250" height="330" rx="10" fill="#ffc400"/><path d="M330 88H370V418H300C330 330 340 200 330 88Z" fill="#e0a000" stroke="none"/><rect x="120" y="88" width="250" height="330" rx="10"/>
  <path d="M166 210L200 232L166 252M324 210L290 232L324 252"/><path d="M196 316C222 288 268 288 294 316"/>
  <path d="M286 304L400 268" stroke="#fff" stroke-width="16"/><path d="M286 304L400 268M392 258L408 278" stroke-width="5"/><circle cx="286" cy="304" r="12" fill="#e4002b"/>
  <g fill="#fff"><path d="M112 108L378 162V204L112 148Z"/></g><path d="M180 122V163M250 137V178M320 151V192" stroke-width="5"/><path d="M206 130L222 152M224 130L206 154" stroke="#e4002b" stroke-width="8"/></g></g>
  <path d="M180 420C210 340 330 330 400 346C500 360 556 380 556 430V500H150C150 460 160 440 180 420Z" fill="#23a6f0"/><path d="M470 364C530 376 556 396 556 430V500H440C480 460 490 410 470 364Z" fill="#127ab8" stroke="none"/><path d="M180 420C210 340 330 330 400 346C500 360 556 380 556 430V500H150C150 460 160 440 180 420Z"/><path d="M196 398C280 376 420 380 540 420" stroke="#fff" stroke-width="20"/>
  <path d="M494 60V336M450 60H538"/><path d="M462 76H526V160C526 180 462 180 462 160Z" fill="#ff4f9e"/><path class="drip" d="M494 176C494 230 440 250 430 340" stroke="#ff4f9e" stroke-width="6"/>`),

blender: () => shadow(300, 570, 210) + g(`
  <g class="fly f1"><circle cx="110" cy="110" r="44" fill="#ff4f9e"/></g><g class="fly f2"><path d="M470 44L528 140H412Z" fill="#23a6f0"/></g><g class="fly f3"><rect x="236" y="14" width="76" height="76" fill="#ffc400" transform="rotate(14 274 52)"/></g>
  <path d="M428 190H500C530 190 536 220 530 250L512 330C506 360 480 368 436 364" stroke-width="30"/><path d="M428 190H500C530 190 536 220 530 250L512 330C506 360 480 368 436 364" stroke="#e9f7ff" stroke-width="12"/>
  <path d="M146 136H454L416 408H184Z" fill="#e9f7ff"/>
  <path d="M160 238C200 210 240 266 300 236S400 214 440 236L416 408H184Z" fill="#e4002b"/><path d="M172 316C220 290 260 340 320 310S400 296 428 316L416 408H184Z" fill="#ffc400"/><path d="M180 372C230 350 270 390 330 368S400 356 420 372L416 408H184Z" fill="#7a3cf0"/>
  <g class="spin"><path d="M300 392L246 372M300 392L354 372" stroke-width="13"/></g>
  <path d="M146 136H454L416 408H184Z"/><path d="M190 168L212 352" stroke="#fff" stroke-width="16"/>
  <path d="M176 408H424L462 556H138Z" fill="#fff"/><path d="M370 408H424L462 556H392Z" fill="#c9d3da" stroke="none"/><path d="M176 408H424L462 556H138Z"/>
  <circle cx="244" cy="466" r="15" fill="${K}"/><circle cx="356" cy="466" r="15" fill="${K}"/><path d="M262 500C280 526 320 526 338 500Z" fill="#e4002b"/>`),

snail: () => shadow(300, 540, 260) + g(`
  <g class="flame"><path d="M112 300C60 280 20 310 4 350C34 346 40 362 14 390C58 386 90 390 124 372Z" fill="#ff7a00"/><path d="M116 314C84 306 62 322 50 342C76 344 70 356 62 366C88 364 104 362 124 356Z" fill="#ffe14a" stroke="none"/></g>
  <path d="M100 524C150 460 380 500 430 420C446 390 430 330 444 290C456 250 530 250 540 300C550 380 520 520 420 530Z" fill="#ffd08a"/><path d="M100 524C200 500 440 520 500 420C480 500 460 526 420 530Z" fill="#e0a052" stroke="none"/><path d="M100 524C150 460 380 500 430 420C446 390 430 330 444 290C456 250 530 250 540 300C550 380 520 520 420 530Z"/>
  <path d="M466 264L446 176M516 262L540 176"/><circle cx="444" cy="164" r="25" fill="#fff"/><circle cx="542" cy="164" r="25" fill="#fff"/><circle cx="452" cy="164" r="10" fill="${K}"/><circle cx="550" cy="164" r="10" fill="${K}"/><path d="M478 340C500 356 520 350 532 334"/>
  <circle cx="276" cy="360" r="146" fill="#e4002b"/><path d="M346 232C420 280 440 400 368 474C330 506 280 508 250 504C350 470 400 350 346 232Z" fill="#a30020" stroke="none"/><circle cx="276" cy="360" r="146"/>
  <path d="M276 360C276 330 320 330 322 366C324 416 250 426 230 376C210 310 280 270 332 296C400 330 390 440 312 466" stroke-width="13"/>
  <path d="M120 250H330C374 250 400 280 414 306C396 334 372 356 330 356H120Z" fill="#fff" transform="rotate(-6 260 300)"/><path d="M330 250C374 250 400 280 414 306C396 334 372 356 330 356Z" fill="#23a6f0" transform="rotate(-6 260 300)"/><path d="M190 356V500M330 346V480" stroke-width="12"/><circle cx="250" cy="304" r="25" fill="#dff1ff"/>`),

ghost: () => shadow(300, 556, 200) + g(`
  <path d="M-20 74C160 130 440 130 620 74"/>
  <g class="sway"><path d="M150 134C160 80 440 80 450 134C490 260 500 400 510 500C480 540 450 540 424 502C396 548 356 548 332 506C306 550 268 548 246 506C220 546 180 546 160 504C140 536 110 534 92 500C100 400 112 260 150 134Z" fill="#fff"/>
  <path d="M400 104C430 110 446 118 450 134C490 260 500 400 510 500C480 540 450 540 424 502C450 380 440 220 400 104Z" fill="#c5d4ff" stroke="none"/>
  <path d="M150 134C160 80 440 80 450 134C490 260 500 400 510 500C480 540 450 540 424 502C396 548 356 548 332 506C306 550 268 548 246 506C220 546 180 546 160 504C140 536 110 534 92 500C100 400 112 260 150 134Z"/>
  <ellipse cx="246" cy="248" rx="24" ry="36" fill="${K}"/><ellipse cx="354" cy="248" rx="24" ry="36" fill="${K}"/><circle cx="254" cy="234" r="8" fill="#fff" stroke="none"/><circle cx="362" cy="234" r="8" fill="#fff" stroke="none"/><path d="M268 324C284 352 316 352 332 324Z" fill="#e4002b"/><circle cx="196" cy="302" r="22" fill="#ff9cc8" stroke="none"/><circle cx="404" cy="302" r="22" fill="#ff9cc8" stroke="none"/>
  <path d="M176 60V138H204V60ZM396 60V138H424V60Z" fill="#ffc400"/></g>`),

egg: () => shadow(300, 540, 270) + g(`
  <path d="M60 60L300 20L520 130Z" fill="#e4002b"/><path d="M60 60L300 20L230 74Z" fill="#fff"/><path d="M300 20L520 130L390 104Z" fill="#fff"/><path d="M292 82L230 500" stroke-width="13"/>
  <path d="M44 520L120 330L560 430L548 476L150 392L96 530Z" fill="#23a6f0"/><path d="M500 466V536M220 412V536"/>
  <g class="breathe"><path d="M150 380C120 330 180 300 220 312C240 250 330 236 370 284C420 270 480 300 468 344C530 350 560 410 510 430C420 440 220 420 150 380Z" fill="#fff"/><path d="M468 344C530 350 560 410 510 430C440 438 330 428 250 408C360 420 460 400 468 344Z" fill="#d5dfe8" stroke="none"/><path d="M150 380C120 330 180 300 220 312C240 250 330 236 370 284C420 270 480 300 468 344C530 350 560 410 510 430C420 440 220 420 150 380Z"/>
  <path d="M212 366C212 290 260 250 316 260C370 268 400 320 392 384C330 396 260 388 212 366Z" fill="#ffc400"/><path d="M356 280C390 306 398 344 392 384C360 390 330 390 300 386C350 370 366 330 356 280Z" fill="#f09a00" stroke="none"/><path d="M212 366C212 290 260 250 316 260C370 268 400 320 392 384C330 396 260 388 212 366Z"/>
  <path d="M236 302H372L364 330C356 350 324 350 316 324H294C286 346 252 344 244 326Z" fill="${K}"/><path d="M286 362C300 372 320 370 330 358"/></g>
  <path d="M470 330L486 250H548L536 340Z" fill="#ff7a00"/><path d="M520 250L556 190"/><circle cx="486" cy="250" r="22" fill="#7ed957"/>`),

cactus: () => shadow(300, 562, 190) + g(`
  <g class="float"><path d="M330 330C340 380 316 400 328 440" stroke-width="6"/><path d="M322 316L342 316L332 296Z" fill="#ff4f9e"/><path d="M332 306C250 260 226 190 240 130C254 70 300 46 344 50C410 56 450 110 440 176C430 240 390 280 332 306Z" fill="#ff4f9e"/><path d="M404 78C440 104 446 140 440 176C430 240 390 280 332 306C390 240 420 160 404 78Z" fill="#cf2873" stroke="none"/><path d="M332 306C250 260 226 190 240 130C254 70 300 46 344 50C410 56 450 110 440 176C430 240 390 280 332 306Z"/><path d="M274 136C280 110 294 96 312 90" stroke="#fff" stroke-width="15"/><path d="M320 170L330 180M376 172L366 182M334 214C344 204 356 206 362 216"/></g>
  <path d="M128 480V256C128 170 236 170 236 256V480Z" fill="#17a75a"/><path d="M198 200C228 214 236 230 236 256V480H196C210 400 214 280 198 200Z" fill="#0b7339" stroke="none"/><path d="M128 480V256C128 170 236 170 236 256V480Z"/>
  <path d="M236 390C330 410 430 380 446 280" stroke-width="58"/><path d="M236 390C330 410 430 380 446 280" stroke="#17a75a" stroke-width="40"/>
  <path d="M128 372C70 370 56 330 60 288" stroke-width="54"/><path d="M128 372C70 370 56 330 60 288" stroke="#17a75a" stroke-width="36"/>
  <path d="M150 206L134 190M180 188V168M128 300L108 294M236 320L256 312M300 384L304 362M360 370L352 348M448 256L446 236M154 430L142 424M206 440L220 432" stroke-width="7"/>
  <circle cx="160" cy="276" r="9" fill="${K}"/><circle cx="210" cy="276" r="9" fill="${K}"/><path d="M168 304C178 318 194 318 204 304"/>
  <path d="M90 474H278L254 566H114Z" fill="#ff7a00"/><path d="M234 474H278L254 566H214Z" fill="#c75400" stroke="none"/><path d="M90 474H278L254 566H114Z"/><path d="M80 452H288V492H80Z" fill="#ff9a3d"/>`),

washer: () => shadow(300, 566, 230) + g(`
  <rect x="90" y="50" width="420" height="506" rx="22" fill="#fff"/><path d="M430 50H488C500 50 510 60 510 72V534C510 546 500 556 488 556H430Z" fill="#cfdbe6" stroke="none"/><rect x="90" y="50" width="420" height="506" rx="22"/>
  <path d="M90 146H510"/><circle cx="446" cy="98" r="22" fill="#e4002b"/><rect x="126" y="80" width="130" height="38" rx="6" fill="#ffc400"/>
  <circle cx="300" cy="346" r="158" fill="#23a6f0"/><circle cx="300" cy="346" r="118" fill="#e9f7ff"/><path d="M184 352C220 326 260 376 304 350S390 326 416 352C414 420 360 464 300 464S186 420 184 352Z" fill="#7cc9f5"/>
  <g class="spin"><path d="M250 300L286 280L300 294L316 280L352 300L338 336L324 328V390H278V328L264 336Z" fill="#ff4f9e"/></g><circle cx="300" cy="346" r="118"/><path d="M216 300C226 276 240 262 260 252" stroke="#fff" stroke-width="14"/>
  <circle cx="86" cy="226" r="24" fill="#fff" stroke-width="6"/><circle cx="50" cy="176" r="15" fill="#fff" stroke-width="6"/><circle cx="530" cy="300" r="20" fill="#fff" stroke-width="6"/>`),
};
window.ART = ART;
window.artSVG = (name, cls = '') => `<svg class="art ${cls}" viewBox="0 0 600 600" aria-hidden="true">${ART[name]()}</svg>`;
})();
