/* ==========================================================
   hazy-auth.js — login, user roles and the shared database.

   Two modes:
   • LIVE  — HWS_CONFIG.firebase.apiKey is filled in. Google login
             (and Steam, once the function is deployed) through
             Firebase; wiki pages, roles and scores live in Firestore
             and are protected by firebase/firestore.rules.
   • DEMO  — no Firebase config yet. Everything works, but is stored
             only in this browser's localStorage so you can try the
             site before setting anything up. NOT secure.

   Roles:  member  → default for everyone who signs in
           officer → can create and edit wiki pages
           admin   → officer powers + can delete pages and set roles
   ========================================================== */

(function(){
    var HWS = window.HWS;
    var config = HWS.config;
    var ROLES = ['member','officer','admin'];
    var ROLE_LABEL = { member:'Member', officer:'Officer', admin:'Admin' };

    var auth = {
        mode: (config.firebase && config.firebase.apiKey) ? 'live' : 'demo',
        user: null,          // { uid, name, photo, role, provider }
        ready: false,
        listeners: []
    };
    HWS.auth = auth;
    HWS.ROLE_LABEL = ROLE_LABEL;

    var fb = { auth:null, db:null };   // filled in live mode

    /* =================
    Helpers
    ================= */
    function emit(){
        auth.ready = true;
        renderAccountButton();
        renderAuthModal();
        auth.listeners.forEach(function(fn){ fn(auth.user); });
    }
    auth.onChange = function(fn){
        auth.listeners.push(fn);
        if (auth.ready) { fn(auth.user); }
    };
    auth.is = function(role){
        if (!auth.user) { return false; }
        return ROLES.indexOf(auth.user.role) >= ROLES.indexOf(role);
    };
    auth.canEditWiki = function(){ return auth.is('officer'); };
    auth.canManageRoles = function(){ return auth.is('admin'); };

    function isOwner(email, verified){
        return !!email && verified !== false && (config.ownerEmails || []).indexOf(email.toLowerCase()) !== -1;
    }
    function store(key, value){
        if (value === undefined) {
            try { return JSON.parse(localStorage.getItem(key)); } catch(e){ return null; }
        }
        try { localStorage.setItem(key, JSON.stringify(value)); } catch(e){}
    }
    function toMillis(ts){
        if (!ts) { return null; }
        if (typeof ts === 'number') { return ts; }
        return ts.toMillis ? ts.toMillis() : null;
    }
    function loadScripts(list){
        return list.reduce(function(chain, src){
            return chain.then(function(){ return $.ajax({ url:src, dataType:'script', cache:true }); });
        }, $.Deferred().resolve().promise());
    }

    /* =================
    LIVE MODE (Firebase)
    ================= */
    function startLive(){
        loadScripts(['vendor/firebase/firebase-app-compat.js','vendor/firebase/firebase-auth-compat.js','vendor/firebase/firebase-firestore-compat.js'])
        .then(function(){
            firebase.initializeApp(config.firebase);
            fb.auth = firebase.auth();
            fb.db = firebase.firestore();

            /* Steam login comes back as #steamToken=... */
            var match = location.hash.match(/steamToken=([^&]+)/);
            if (match) {
                history.replaceState(null, '', location.pathname + location.search);
                fb.auth.signInWithCustomToken(decodeURIComponent(match[1])).catch(function(err){ HWS.toast('Steam sign-in failed: ' + err.message); });
            }
            fb.auth.getRedirectResult().catch(function(err){ HWS.toast(err.message); });

            fb.auth.onAuthStateChanged(function(u){
                if (!u) { auth.user = null; emit(); return; }
                var ref = fb.db.collection('users').doc(u.uid);
                var provider = (u.providerData[0] && u.providerData[0].providerId) || (u.uid.indexOf('steam:') === 0 ? 'steam' : 'custom');
                ref.get().then(function(snap){
                    if (!snap.exists) {
                        var profile = {
                            displayName: u.displayName || 'Traveller',
                            photoURL: u.photoURL || '',
                            provider: provider,
                            role: 'member',
                            createdAt: firebase.firestore.FieldValue.serverTimestamp()
                        };
                        return ref.set(profile).then(function(){
                            if (u.email) { ref.collection('private').doc('contact').set({ email:u.email }); }
                            return profile;
                        });
                    }
                    return snap.data();
                }).then(function(profile){
                    var role = profile.role || 'member';
                    if (isOwner(u.email, u.emailVerified)) { role = 'admin'; }
                    auth.user = { uid:u.uid, name:profile.displayName || u.displayName || 'Traveller', photo:profile.photoURL || u.photoURL, role:role, provider:provider, email:u.email || '' };
                    emit();
                }).catch(function(err){
                    console.error(err);
                    auth.user = { uid:u.uid, name:u.displayName || 'Traveller', photo:u.photoURL, role:'member', provider:provider };
                    emit();
                });
            });
        })
        .fail(function(){
            console.error('Could not load Firebase — falling back to demo mode');
            auth.mode = 'demo';
            startDemo();
        });
    }

    /* =================
    DEMO MODE (localStorage)
    ================= */
    function startDemo(){
        auth.user = store('hwsDemoUser');
        emit();
    }
    function demoUsers(){
        var users = store('hwsDemoUsers');
        if (!users) {
            users = [
                { uid:'demo-admin',   name:'skippy (demo)',     role:'admin',   provider:'google.com' },
                { uid:'demo-officer', name:'Mike (demo)',       role:'officer', provider:'google.com' },
                { uid:'demo-member',  name:'Traveller (demo)',  role:'member',  provider:'steam' }
            ];
            store('hwsDemoUsers', users);
        }
        return users;
    }
    auth.demoSignIn = function(role){
        var user = demoUsers().filter(function(u){ return u.role === role; })[0];
        auth.user = $.extend({ photo:'' }, user);
        store('hwsDemoUser', auth.user);
        HWS.closeModal('authModal');
        HWS.toast('Signed in as ' + ROLE_LABEL[role] + ' (demo)');
        emit();
    };

    /* =================
    Public sign in / out
    ================= */
    auth.signInGoogle = function(){
        if (auth.mode !== 'live') { HWS.toast('Demo mode: pick a role below to try the site'); return; }
        var provider = new firebase.auth.GoogleAuthProvider();
        fb.auth.signInWithPopup(provider).then(function(){ HWS.closeModal('authModal'); }).catch(function(err){
            if (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment') {
                fb.auth.signInWithRedirect(provider);
            } else if (err.code !== 'auth/popup-closed-by-user') {
                HWS.toast(err.message);
            }
        });
    };
    auth.signInSteam = function(){
        if (auth.mode !== 'live' || !config.steamLoginUrl) { HWS.toast('Steam login is coming soon'); return; }
        location.href = config.steamLoginUrl + '?return=' + encodeURIComponent(location.href.split('#')[0]);
    };
    auth.signOut = function(){
        HWS.closeModal('authModal');
        if (auth.mode === 'live') { fb.auth.signOut(); }
        else { store('hwsDemoUser', null); auth.user = null; emit(); }
        HWS.toast('Signed out. Safe travels!');
    };

    /* =================
    Account button + modal
    ================= */
    function avatar(user){
        if (user && user.photo) { return `<img src="${HWS.escape(user.photo)}" alt="" referrerpolicy="no-referrer">`; }
        var letter = user ? HWS.escape(user.name.charAt(0).toUpperCase()) : '✦';
        return `<span class="avatar">${letter}</span>`;
    }
    function renderAccountButton(){
        var u = auth.user;
        $('#accountButton').html(avatar(u) + `<span class="acctLabel">${u ? HWS.escape(u.name.split(' ')[0]) : 'Sign in'}</span>`)
            .attr('aria-label', u ? 'Account: ' + u.name : 'Sign in');
    }

    var googleIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F1DCA4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#CEAB67" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#8A6E3C" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#F6E2CA" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 5.9 12 5.9z"/></svg>';
    var steamIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="#CEAB67" stroke-width="1.5"/><circle cx="15.5" cy="9" r="2.6" fill="none" stroke="#F1DCA4" stroke-width="1.5"/><circle cx="8.5" cy="15" r="2" fill="#CEAB67"/><path d="M9.8 14 13.6 10.6" stroke="#CEAB67" stroke-width="1.5"/></svg>';

    function renderAuthModal(){
        if (!$('#authModal').length) {
            $('body').append('<div id="authModal" class="modal" role="dialog" aria-modal="true" aria-labelledby="authTitle" aria-hidden="true"><div class="modalBox"></div></div>');
        }
        var u = auth.user, html;
        if (u) {
            html = `
                <button class="modalClose" type="button" data-close="authModal" aria-label="Close">×</button>
                <p class="eyebrow">Signed in</p>
                <div class="row" style="margin:1rem 0">
                    <span id="authAvatar" style="width:56px;height:56px">${avatar(u)}</span>
                    <div><h2 id="authTitle" style="font-size:1.5rem">${HWS.escape(u.name)}</h2>
                    <span class="badge ${u.role === 'member' ? '' : 'badgeLive'}">${ROLE_LABEL[u.role]}</span></div>
                </div>
                <div class="loginButtons">
                    <a class="btn" href="account.html">My account${auth.canManageRoles() ? ' &amp; roles' : ''}</a>
                    ${auth.canEditWiki() ? '<a class="btn" href="wiki.html">Edit the wiki</a>' : ''}
                    <button class="btn btnDanger" type="button" id="signOutButton">Sign out</button>
                </div>`;
        } else {
            var steamReady = auth.mode === 'live' && config.steamLoginUrl;
            html = `
                <button class="modalClose" type="button" data-close="authModal" aria-label="Close">×</button>
                <p class="eyebrow">Members' entrance</p>
                <h2 id="authTitle" style="margin-top:.6rem">Enter the Lair</h2>
                <p class="dim" style="margin-top:.5rem">Sign in to post scores in the Arcade and, for officers, to edit the wiki.</p>
                <div class="loginButtons">
                    <button class="btn" type="button" id="googleButton">${googleIcon} Continue with Google</button>
                    <button class="btn ${steamReady ? '' : 'isDisabled'}" type="button" id="steamButton">${steamIcon} Continue with Steam${steamReady ? '' : ' · soon'}</button>
                </div>
                ${auth.mode === 'demo' ? `
                <div class="notice" style="margin-top:1.4rem">DEMO MODE — Firebase isn't connected yet, so nothing leaves this browser. Try the site as:</div>
                <div class="row" style="margin-top:.8rem">
                    <button class="btn btnSmall" type="button" data-demo-role="member">Member</button>
                    <button class="btn btnSmall" type="button" data-demo-role="officer">Officer</button>
                    <button class="btn btnSmall" type="button" data-demo-role="admin">Admin</button>
                </div>` : ''}`;
        }
        $('#authModal .modalBox').html(html);
    }

    /* =================
    DATA — wiki, users, scores
    Every function returns a Promise.
    ================= */
    var seed = function(){ return (window.HWS_WIKI_SEED || []).map(function(p){ return $.extend({ isSeed:true, updatedAt:null, updatedByName:'Hazy Wizard Studios' }, p); }); };
    var data = { wiki:{}, users:{}, scores:{} };
    HWS.data = data;

    function needRole(role){
        if (!auth.is(role)) { return Promise.reject(new Error('You need to be ' + (role === 'admin' ? 'an admin' : 'an officer') + ' to do that.')); }
        return null;
    }
    function cleanSlug(text){
        return String(text).toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);
    }
    data.slugify = cleanSlug;

    /* ---- wiki ---- */
    data.wiki.list = function(){
        if (auth.mode === 'live') {
            return fb.db.collection('wiki').get().then(function(snap){
                if (snap.empty) { return seed(); }
                return snap.docs.map(function(d){ var p = d.data(); p.slug = d.id; p.updatedAt = toMillis(p.updatedAt); return p; });
            });
        }
        var edits = store('hwsDemoWiki') || {};
        var pages = seed().filter(function(p){ return !edits[p.slug]; });
        Object.keys(edits).forEach(function(slug){ if (!edits[slug].deleted) { pages.push(edits[slug]); } });
        return Promise.resolve(pages);
    };
    data.wiki.get = function(slug){
        return data.wiki.list().then(function(pages){ return pages.filter(function(p){ return p.slug === slug; })[0] || null; });
    };
    data.wiki.save = function(page){
        var blocked = needRole('officer'); if (blocked) { return blocked; }
        var slug = page.slug || cleanSlug(page.title);
        var record = {
            title: String(page.title).slice(0,120),
            category: page.category,
            order: Number(page.order) || 50,
            body: String(page.body).slice(0,200000),
            updatedByName: auth.user.name,
            updatedBy: auth.user.uid
        };
        if (auth.mode === 'live') {
            var ref = fb.db.collection('wiki').doc(slug);
            record.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
            return ref.set(record).then(function(){
                return ref.collection('revisions').add({ title:record.title, body:record.body, savedBy:auth.user.uid, savedByName:auth.user.name, savedAt:record.updatedAt });
            }).then(function(){ return slug; });
        }
        record.slug = slug; record.updatedAt = Date.now();
        var edits = store('hwsDemoWiki') || {}; edits[slug] = record; store('hwsDemoWiki', edits);
        var revs = store('hwsDemoRevs') || {}; (revs[slug] = revs[slug] || []).unshift({ title:record.title, body:record.body, savedByName:record.updatedByName, savedAt:record.updatedAt }); store('hwsDemoRevs', revs);
        return Promise.resolve(slug);
    };
    data.wiki.remove = function(slug){
        var blocked = needRole('admin'); if (blocked) { return blocked; }
        if (auth.mode === 'live') { return fb.db.collection('wiki').doc(slug).delete(); }
        var edits = store('hwsDemoWiki') || {}; edits[slug] = { deleted:true }; store('hwsDemoWiki', edits);
        return Promise.resolve();
    };
    data.wiki.revisions = function(slug){
        if (auth.mode === 'live') {
            return fb.db.collection('wiki').doc(slug).collection('revisions').orderBy('savedAt','desc').limit(20).get()
                .then(function(snap){ return snap.docs.map(function(d){ var r = d.data(); r.savedAt = toMillis(r.savedAt); return r; }); });
        }
        return Promise.resolve((store('hwsDemoRevs') || {})[slug] || []);
    };
    data.wiki.importSeed = function(){
        var blocked = needRole('officer'); if (blocked) { return blocked; }
        return seed().reduce(function(chain, page){
            return chain.then(function(){ return data.wiki.save(page); });
        }, Promise.resolve());
    };

    /* ---- users + roles ---- */
    data.users.list = function(){
        var blocked = needRole('admin'); if (blocked) { return blocked; }
        if (auth.mode === 'live') {
            return fb.db.collection('users').orderBy('createdAt','desc').limit(500).get().then(function(snap){
                return snap.docs.map(function(d){ var u = d.data(); return { uid:d.id, name:u.displayName, role:u.role || 'member', provider:u.provider, photo:u.photoURL, createdAt:toMillis(u.createdAt) }; });
            });
        }
        return Promise.resolve(demoUsers());
    };
    data.users.email = function(uid){
        if (auth.mode !== 'live') { return Promise.resolve(''); }
        return fb.db.collection('users').doc(uid).collection('private').doc('contact').get().then(function(s){ return s.exists ? s.data().email : ''; });
    };
    data.users.setRole = function(uid, role){
        var blocked = needRole('admin'); if (blocked) { return blocked; }
        if (ROLES.indexOf(role) === -1) { return Promise.reject(new Error('Unknown role')); }
        if (auth.mode === 'live') { return fb.db.collection('users').doc(uid).update({ role:role }); }
        var users = demoUsers().map(function(u){ if (u.uid === uid) { u.role = role; } return u; });
        store('hwsDemoUsers', users);
        if (auth.user && auth.user.uid === uid) { auth.user.role = role; store('hwsDemoUser', auth.user); emit(); }
        return Promise.resolve();
    };
    data.users.rename = function(name){
        if (!auth.user) { return Promise.reject(new Error('Sign in first')); }
        name = String(name).trim().slice(0,40);
        if (!name) { return Promise.reject(new Error('Name cannot be empty')); }
        auth.user.name = name;
        if (auth.mode === 'live') { return fb.db.collection('users').doc(auth.user.uid).update({ displayName:name }).then(emit); }
        var users = demoUsers().map(function(u){ if (u.uid === auth.user.uid) { u.name = name; } return u; });
        store('hwsDemoUsers', users); store('hwsDemoUser', auth.user); emit();
        return Promise.resolve();
    };

    /* ---- arcade scores ---- */
    data.scores.top = function(gameId, limit){
        limit = limit || 10;
        if (auth.mode === 'live') {
            return fb.db.collection('arcade').doc(gameId).collection('scores').orderBy('score','desc').limit(limit).get()
                .then(function(snap){ return snap.docs.map(function(d){ var s = d.data(); s.createdAt = toMillis(s.createdAt); return s; }); });
        }
        var all = (store('hwsDemoScores') || {})[gameId] || [];
        return Promise.resolve(all.sort(function(a,b){ return b.score - a.score; }).slice(0, limit));
    };
    data.scores.submit = function(gameId, score){
        if (!auth.user) { return Promise.reject(new Error('Sign in to post your score')); }
        score = Math.floor(Number(score));
        if (!isFinite(score) || score < 0) { return Promise.reject(new Error('Invalid score')); }
        var entry = { uid:auth.user.uid, name:auth.user.name, score:score };
        if (auth.mode === 'live') {
            entry.createdAt = firebase.firestore.FieldValue.serverTimestamp();
            return fb.db.collection('arcade').doc(gameId).collection('scores').add(entry);
        }
        entry.createdAt = Date.now();
        var all = store('hwsDemoScores') || {}; (all[gameId] = all[gameId] || []).push(entry); store('hwsDemoScores', all);
        return Promise.resolve();
    };

    /* ---- news posts (admins only) ---- */
    data.news = {};
    function cleanPost(post){
        return {
            title: String(post.title || '').trim().slice(0,140),
            date: String(post.date || '').slice(0,10),
            link: String(post.link || '').trim().slice(0,300),
            body: String(post.body || '').slice(0,20000),
            updatedBy: auth.user.uid,
            updatedByName: auth.user.name
        };
    }
    data.news.list = function(){
        if (auth.mode === 'live') {
            return fb.db.collection('news').orderBy('date','desc').limit(50).get().then(function(snap){
                return snap.docs.map(function(d){ var p = d.data(); p.id = d.id; p.updatedAt = toMillis(p.updatedAt); return p; });
            });
        }
        var posts = store('hwsDemoNews') || [];
        return Promise.resolve(posts.slice().sort(function(a,b){ return a.date < b.date ? 1 : -1; }));
    };
    data.news.save = function(post){
        var blocked = needRole('admin'); if (blocked) { return blocked; }
        var record = cleanPost(post);
        if (!record.title || !/^\d{4}-\d{2}-\d{2}$/.test(record.date)) { return Promise.reject(new Error('A post needs a title and a date')); }
        if (auth.mode === 'live') {
            record.updatedAt = firebase.firestore.FieldValue.serverTimestamp();
            var col = fb.db.collection('news');
            return (post.id ? col.doc(post.id).set(record).then(function(){ return post.id; }) : col.add(record).then(function(ref){ return ref.id; }));
        }
        var posts = store('hwsDemoNews') || [];
        record.updatedAt = Date.now();
        record.id = post.id || 'demo-' + Date.now();
        posts = posts.filter(function(p){ return p.id !== record.id; }); posts.push(record);
        store('hwsDemoNews', posts);
        return Promise.resolve(record.id);
    };
    data.news.remove = function(id){
        var blocked = needRole('admin'); if (blocked) { return blocked; }
        if (auth.mode === 'live') { return fb.db.collection('news').doc(id).delete(); }
        store('hwsDemoNews', (store('hwsDemoNews') || []).filter(function(p){ return p.id !== id; }));
        return Promise.resolve();
    };

    /* =================
    Wire up
    ================= */
    $(function(){
        $(document).on('click', '#accountButton', function(){ renderAuthModal(); HWS.openModal('authModal'); });
        $(document).on('click', '#googleButton', function(){ auth.signInGoogle(); });
        $(document).on('click', '#steamButton', function(){ auth.signInSteam(); });
        $(document).on('click', '#signOutButton', function(){ auth.signOut(); });
        $(document).on('click', '[data-demo-role]', function(){ auth.demoSignIn($(this).data('demo-role')); });
        $(document).on('click', '[data-open-login]', function(e){ e.preventDefault(); renderAuthModal(); HWS.openModal('authModal'); });

        if (auth.mode === 'live') { startLive(); } else { startDemo(); }
    });
})();
