/* ==========================================================
   Steam login for Hazy Wizard Studios (optional)

   Steam uses OpenID 2.0, which must be checked by a server, so
   this tiny Cloud Function does it and hands the website a
   Firebase sign-in token.

   Flow: website → steamLogin → Steam login page → steamLogin
         (verifies with Steam) → back to the website with
         #steamToken=... → hazy-auth.js signs the user in.

   Needs: Firebase "Blaze" (pay-as-you-go) plan — it stays free
   at this size — and a Steam Web API key:
   https://steamcommunity.com/dev/apikey
     firebase functions:secrets:set STEAM_API_KEY
     firebase deploy --only functions
   ========================================================== */
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');

admin.initializeApp();
const STEAM_API_KEY = defineSecret('STEAM_API_KEY');

// Only send people back to these sites
const ALLOWED_RETURN = ['https://hazywizardstudios.github.io', 'http://localhost:5501', 'http://127.0.0.1:5501'];
const OPENID = 'https://steamcommunity.com/openid/login';

exports.steamLogin = onRequest({ secrets: [STEAM_API_KEY], cors: false }, async (req, res) => {
    const selfUrl = `https://${req.get('host')}${req.baseUrl || ''}${req.path === '/' ? '' : req.path}`.replace(/\/$/, '');

    // Step 1: no OpenID answer yet → send the user to Steam
    if (!req.query['openid.mode']) {
        const back = String(req.query.return || '');
        if (!ALLOWED_RETURN.some((origin) => back.startsWith(origin))) {
            return res.status(400).send('Return address not allowed');
        }
        const params = new URLSearchParams({
            'openid.ns': 'http://specs.openid.net/auth/2.0',
            'openid.mode': 'checkid_setup',
            'openid.return_to': `${selfUrl}?return=${encodeURIComponent(back)}`,
            'openid.realm': selfUrl.split('/').slice(0, 3).join('/'),
            'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
            'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select'
        });
        return res.redirect(`${OPENID}?${params}`);
    }

    // Step 2: Steam sent the user back → ask Steam to confirm it really was them
    const back = String(req.query.return || '');
    if (!ALLOWED_RETURN.some((origin) => back.startsWith(origin))) {
        return res.status(400).send('Return address not allowed');
    }
    const check = new URLSearchParams();
    Object.keys(req.query).forEach((key) => { if (key.startsWith('openid.')) check.set(key, req.query[key]); });
    check.set('openid.mode', 'check_authentication');

    const verify = await fetch(OPENID, { method: 'POST', body: check, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    const text = await verify.text();
    const claimed = String(req.query['openid.claimed_id'] || '');
    const match = claimed.match(/^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/);
    if (!/is_valid\s*:\s*true/.test(text) || !match) {
        return res.status(401).send('Steam could not confirm this login');
    }
    const steamId = match[1];

    // Step 3: fetch the public Steam name + avatar (optional but friendly)
    let displayName = 'Steam Traveller';
    let photoURL = '';
    try {
        const r = await fetch(`https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${STEAM_API_KEY.value()}&steamids=${steamId}`);
        const p = (await r.json()).response.players[0];
        if (p) { displayName = p.personaname; photoURL = p.avatarfull; }
    } catch (e) { /* keep defaults */ }

    const uid = `steam:${steamId}`;
    try { await admin.auth().updateUser(uid, { displayName, photoURL: photoURL || null }); }
    catch (e) { await admin.auth().createUser({ uid, displayName, photoURL: photoURL || undefined }); }

    const token = await admin.auth().createCustomToken(uid, { provider: 'steam' });
    return res.redirect(`${back}#steamToken=${encodeURIComponent(token)}`);
});
