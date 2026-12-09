/* ==========================================================
   Site settings — the only file you need to edit for links,
   login and the database. See _site-analysis/06-setup-guide.md
   ========================================================== */
window.HWS_CONFIG = {
    contactEmail: 'hazywizardstudios@gmail.com',

    discordInvite: 'https://discord.gg/JgwjzeVDH6',
    discordServerId: '926975608066560010',
    youtube: 'https://www.youtube.com/@hazywizardstudios',
    instagram: 'https://www.instagram.com/hazywizardstudios/',
    itch: {
        studio: 'https://hazy-wizard-studios.itch.io',
        spooky: 'https://hazy-wizard-studios.itch.io/spooky-investigation',
        onlyGuns: 'https://hazy-wizard-studios.itch.io/only-guns',
        /* No Angels: fill these in once the itch pages are public.
           Empty = the button shows as "coming soon". */
        noAngels: '',            /* e.g. https://hazy-wizard-studios.itch.io/no-angels-criminal-trespass */
        noAngelsSoundtrack: ''   /* the soundtrack download page on itch */
    },
    kofi: '',                    /* Ko-fi page, e.g. https://ko-fi.com/... */

    /* Firebase (login + wiki + leaderboards).
       Leave apiKey empty to run the site in DEMO MODE:
       logins and edits are then stored only in your own browser. */
    firebase: {
        apiKey: 'AIzaSyCEHAkm1_FT_wIR_cyMyGwiYSITe3GI_hE',
        authDomain: 'hazy-wizard-studios.firebaseapp.com',
        projectId: 'hazy-wizard-studios',
        appId: '1:594752523499:web:9092fdc7e74e4a7d9dc2ae'
    },

    /* Steam login needs a small server function (firebase/functions).
       Paste its URL here once deployed, e.g.
       'https://us-central1-YOUR-PROJECT.cloudfunctions.net/steamLogin' */
    steamLoginUrl: '',

    /* These Google accounts are always admins (must match firestore.rules) */
    ownerEmails: ['hazywizardstudios@gmail.com']
};
