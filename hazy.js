/* ==========================================================
   hazy.js — shared header, footer, menu and page effects.
   Every page has <header id="siteHeader"></header> and
   <footer id="siteFooter"></footer>; this file fills them in.
   ========================================================== */

var HWS = window.HWS || {};
window.HWS = HWS;
HWS.config = window.HWS_CONFIG || {};

/* =================
Logo (inline SVG so it can be gold and crisp everywhere)
================= */
HWS.logo = function(){
    return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <defs><linearGradient id="logoGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#F6E8BE"/><stop offset=".55" stop-color="#CEAB67"/><stop offset="1" stop-color="#8A6E3C"/></linearGradient></defs>
        <path d="M32 2 L46 8 L58 18 L62 32 L58 46 L46 56 L32 62 L18 56 L6 46 L2 32 L6 18 L18 8 Z" fill="none" stroke="url(#logoGold)" stroke-width="1.6"/>
        <path d="M32 7 L43 12 L53 20 L57 32 L53 44 L43 52 L32 57 L21 52 L11 44 L7 32 L11 20 L21 12 Z" fill="#0B0D12" stroke="#8A6E3C" stroke-width=".8"/>
        <g stroke="url(#logoGold)" stroke-width=".8" opacity=".75">
            <line x1="32" y1="46" x2="12" y2="26"/><line x1="32" y1="46" x2="16" y2="18"/><line x1="32" y1="46" x2="48" y2="18"/><line x1="32" y1="46" x2="52" y2="26"/>
        </g>
        <path d="M32 11 L38.5 27 Q44 39 40 44 L24 44 Q20 39 25.5 27 Z" fill="url(#logoGold)"/>
        <path d="M32 11 Q29 9 26 12" fill="none" stroke="url(#logoGold)" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="15" y="44" width="34" height="4" fill="url(#logoGold)"/>
        <rect x="19" y="49.5" width="26" height="1.6" fill="#8A6E3C"/>
        <path d="M32 29 l1.4 3 3.2.4 -2.4 2.2 .7 3.2 -2.9-1.7 -2.9 1.7 .7-3.2 -2.4-2.2 3.2-.4z" fill="#0B0D12"/>
    </svg>`;
};

/* =================
Navigation data
================= */
HWS.nav = [
    { id:'games',    href:'games.html',          label:'Games',          note:'All projects' },
    { id:'spooky-investigation', href:'spooky-investigation.html', label:'Spooky Investigation', note:'Demo available now' },
    { id:'wiki',     href:'wiki.html',           label:'Wiki',           note:'Lore + rules' },
    { id:'arcade',   href:'arcade.html',         label:'Arcade',         note:'Leaderboards' },
    { id:'lair',     href:'lair.html',           label:'Wizard Lair',    note:'3D demo' },
    { id:'news',     href:'news.html',           label:'News',           note:'Devlog' },
    { id:'about',    href:'about.html',          label:'About',          note:'Our pillars' }
];
HWS.navExtra = [
    { id:'crown',     href:'crown-and-blood.html', label:'Crown and Blood', note:'Tabletop RPG' },
    { id:'community', href:'community.html',       label:'Community',       note:'Discord & socials' }
];

/* =================
Header
================= */
HWS.renderHeader = function(){
    var page = $('body').data('page');
    var desktopLinks = HWS.nav.map(function(item){
        var current = item.id === page ? ' aria-current="page"' : '';
        return `<a href="${item.href}"${current}>${item.label}</a>`;
    }).join('');
    var menuLinks = HWS.nav.concat(HWS.navExtra).map(function(item){
        var current = item.id === page ? ' aria-current="page"' : '';
        return `<a href="${item.href}"${current}>${item.label}<small>${item.note}</small></a>`;
    }).join('');

    $('#siteHeader').html(`
        <a class="skipLink" href="#main">Skip to content</a>
        <div class="wrap">
            <a class="brand" href="index.html" aria-label="Hazy Wizard Studios home">
                ${HWS.logo()}
                <span class="brandName">Hazy Wizard<small>STUDIOS</small></span>
            </a>
            <nav id="mainNav" aria-label="Main">${desktopLinks}</nav>
            <div class="headerActions">
                <button id="accountButton" type="button" aria-haspopup="dialog"><span class="avatar">✦</span><span class="acctLabel">Sign in</span></button>
                <button id="menuButton" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menuOverlay"><span></span></button>
            </div>
        </div>
    `);

    $('body').append(`
        <div id="menuOverlay" role="dialog" aria-modal="true" aria-label="Menu">
            <div class="menuTop">
                <a class="brand" href="index.html">${HWS.logo()}<span class="brandName">Hazy Wizard<small>STUDIOS</small></span></a>
                <button id="menuClose" type="button" aria-label="Close menu">×</button>
            </div>
            <nav aria-label="Menu">${menuLinks}</nav>
            <div class="menuFoot">
                <a class="btn btnGold" href="${HWS.config.discordInvite}" target="_blank" rel="noopener">Join the Discord</a>
                <p class="mono dim">${HWS.config.contactEmail}</p>
            </div>
        </div>
        <div id="toast" role="status" aria-live="polite"></div>
    `);
};

/* =================
Footer
================= */
HWS.renderFooter = function(){
    var c = HWS.config;
    var year = new Date().getFullYear();
    $('#siteFooter').html(`
        <div class="wrap">
            <div class="footGrid">
                <div class="footBrand">
                    <a class="brand" href="index.html">${HWS.logo()}<span class="brandName">Hazy Wizard<small>STUDIOS</small></span></a>
                    <p>Small studio, big spells. Games built on fair prices, real demos and excellent music.</p>
                    <p class="script" style="margin-top:.8rem">It's Magic!</p>
                </div>
                <div class="footCols">
                    <div><h4>Games</h4><ul>
                        <li><a href="spooky-investigation.html">Spooky Investigation</a></li>
                        <li><a href="only-guns.html">Only Guns</a></li>
                        <li><a href="no-angels.html">No Angels: Criminal Trespass</a></li>
                        <li><a href="proving-grounds.html">Meridian: Proving Grounds</a></li>
                        <li><a href="games.html">All projects</a></li>
                    </ul></div>
                    <div><h4>Explore</h4><ul>
                        <li><a href="wiki.html">Wiki</a></li>
                        <li><a href="crown-and-blood.html">Crown and Blood</a></li>
                        <li><a href="arcade.html">Arcade</a></li>
                        <li><a href="lair.html">Wizard Lair</a></li>
                    </ul></div>
                    <div><h4>Studio</h4><ul>
                        <li><a href="news.html">News</a></li>
                        <li><a href="about.html">About</a></li>
                        <li><a href="community.html">Community</a></li>
                        <li><a href="mailto:${c.contactEmail}">Email us</a></li>
                    </ul></div>
                </div>
            </div>
            <div class="footBase">
                <span>© ${year} Hazy Wizard Studios. All rights reserved.</span>
                <span><a href="mailto:${c.contactEmail}">${c.contactEmail}</a> · Web design by Skippy_zk</span>
            </div>
        </div>
    `);
};

/* =================
Menu open / close
================= */
HWS.openMenu = function(){
    $('#menuOverlay').addClass('isOpen');
    $('body').addClass('menuOpen');
    $('#menuButton').attr('aria-expanded','true');
    $('#menuClose').trigger('focus');
};
HWS.closeMenu = function(){
    $('#menuOverlay').removeClass('isOpen');
    $('body').removeClass('menuOpen');
    $('#menuButton').attr('aria-expanded','false');
};

/* =================
Modals + toast
================= */
HWS.openModal = function(id){
    var $m = $('#' + id);
    HWS.lastFocus = document.activeElement;
    $m.addClass('isOpen').attr('aria-hidden','false');
    setTimeout(function(){ $m.find('button, a, input').filter(':visible').first().trigger('focus'); }, 30);
};
HWS.closeModal = function(id){
    $('#' + id).removeClass('isOpen').attr('aria-hidden','true');
    if (HWS.lastFocus) { HWS.lastFocus.focus(); }
};
HWS.toast = function(message){
    var $t = $('#toast');
    $t.text(message).addClass('isShown');
    clearTimeout(HWS.toastTimer);
    HWS.toastTimer = setTimeout(function(){ $t.removeClass('isShown'); }, 3200);
};

/* small helper for putting user text into HTML safely */
HWS.escape = function(text){
    return String(text == null ? '' : text).replace(/[&<>"']/g, function(ch){
        return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
    });
};

/* =================
Scroll reveal + marquee
================= */
HWS.initReveal = function(){
    var $items = $('.reveal');
    if (!('IntersectionObserver' in window)) { $items.addClass('isIn'); return; }
    var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
            if (entry.isIntersecting) { $(entry.target).addClass('isIn'); io.unobserve(entry.target); }
        });
    }, { rootMargin:'0px 0px -8% 0px' });
    $items.each(function(){ io.observe(this); });
};
HWS.initMarquee = function(){
    /* duplicate the ticker content so the loop is seamless */
    $('.marqueeTrack').each(function(){ $(this).append($(this).children().clone().attr('aria-hidden','true')); });
};

/* fill any <a data-link="discordInvite"> etc. from the config */
HWS.fillLinks = function(){
    $('[data-link]').each(function(){
        var path = $(this).data('link').split('.');
        var value = path.reduce(function(obj, key){ return obj ? obj[key] : null; }, HWS.config);
        if (value) { $(this).attr('href', value); }
    });
    $('[data-email]').each(function(){ $(this).attr('href','mailto:' + HWS.config.contactEmail).text(HWS.config.contactEmail); });
};

/* =================
Start
================= */
$(function(){
    HWS.renderHeader();
    HWS.renderFooter();
    HWS.fillLinks();
    HWS.initMarquee();
    HWS.initReveal();

    $('#menuButton').on('click', HWS.openMenu);
    $('#menuClose').on('click', HWS.closeMenu);
    $('#menuOverlay nav a').on('click', HWS.closeMenu);

    $(document).on('click', '[data-close]', function(){ HWS.closeModal($(this).data('close')); });
    $(document).on('click', '.modal', function(e){ if (e.target === this) { HWS.closeModal(this.id); } });
    $(document).on('keydown', function(e){
        if (e.key === 'Escape') {
            HWS.closeMenu();
            $('.modal.isOpen').each(function(){ HWS.closeModal(this.id); });
        }
    });
});
