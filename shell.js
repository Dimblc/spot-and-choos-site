'use strict'
// Общая навигация, корзина и символы для всех страниц.
document.body.insertAdjacentHTML('afterbegin', `
<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>
<symbol id="arrow" viewBox="0 0 32 32"><path d="M3 16h26M17 4l12 12-12 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></symbol>
<symbol id="star" viewBox="0 0 40 40"><path fill="currentColor" d="M20 0l3.2 13.3L34 6l-7.3 10.8L40 20l-13.3 3.2L34 34l-10.8-7.3L20 40l-3.2-13.3L6 34l7.3-10.8L0 20l13.3-3.2L6 6l10.8 7.3Z"/></symbol>
<symbol id="bag" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"><path d="M4 7h16l1 14H3z"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></g></symbol>
</defs></svg>
<header>
<a class="logo" href="index.html" aria-label="Spot и Чуз, главная"><i>S<span>&</span>C</i></a>
<nav id="links" aria-label="Страницы"><a href="index.html">Главная</a><a href="menu.html">Меню</a><a href="about.html">О нас</a><a href="spots.html">Адреса</a></nav>
<div class="tools"><button id="sound" aria-label="Включить бит" aria-pressed="false"><span class="play"></span><span class="wave"></span><span class="radioText">S&C радио</span></button>
<button id="cart" class="pill"><svg><use href="#bag"/></svg><span>Корзина</span><b>0</b></button>
<button id="toggle" aria-expanded="false" aria-label="Навигация" aria-controls="links"><i></i><i></i></button></div>
</header>
<div id="navShade" hidden aria-hidden="true"></div>
`)
document.body.insertAdjacentHTML('beforeend', `
<footer id="contacts"><div class="footNav"><h2>На связи</h2><a href="https://t.me/spotandchoo" target="_blank" rel="noopener">Телеграм ↗</a><a href="spots.html">Адреса и телефоны</a><a href="#top">Наверх ↑</a></div>
<div class="signature">SPOT&amp;CHOO'S</div><small>© Spot&Choo’s · Новосибирск</small><small>Независимый дизайн-концепт</small></footer>
<dialog id="drawer" aria-label="Корзина"><div class="cartHead"><h2>Корзина</h2><button aria-label="Закрыть" id="close">×</button></div><div id="order"></div>
<div id="checkout"><div class="total">Итого <strong></strong></div>
<label for="pickup">Где заберёшь?</label>
<div class="pickupField"><select id="pickup"></select><span aria-hidden="true"></span></div>
<p>Скопируй список или продиктуй его по телефону. Подтверди цену и время с командой точки.</p><button class="pill black" id="copy">Скопировать заказ</button><a id="call" class="pill"></a></div></dialog>
<div id="toast" role="status"></div>
<div id="wipe" aria-hidden="true"><div><i class="logo">S<span>&amp;</span>C</i></div></div>
`)
