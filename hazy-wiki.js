/* ==========================================================
   hazy-wiki.js — the wiki on wiki.html
   Anyone can read. Officers can create + edit, admins can delete.
   (The real protection is in firebase/firestore.rules.)
   Pages are Markdown, turned into HTML by marked and cleaned
   by DOMPurify so nobody can sneak scripts into a page.
   ========================================================== */

$(function(){
    var wiki = { pages:[], cat:'crown-and-blood', slug:null, editingSlug:null, dirty:false };
    var CAT_LABEL = { 'crown-and-blood':'Crown and Blood', 'meridian':'The Meridian' };

    function render(md){
        return DOMPurify.sanitize(marked.parse(md || '', { gfm:true }));
    }
    function byOrder(a, b){ return (a.order || 50) - (b.order || 50) || a.title.localeCompare(b.title); }
    function findPage(slug){ return wiki.pages.filter(function(p){ return p.slug === slug; })[0]; }
    function formatDate(ms){ return ms ? new Date(ms).toLocaleDateString(undefined, { year:'numeric', month:'short', day:'numeric' }) : ''; }

    /* =================
    Loading + navigation
    ================= */
    function loadPages(){
        return HWS.data.wiki.list().then(function(pages){
            wiki.pages = pages.sort(byOrder);
        }).catch(function(err){
            console.error(err);
            wiki.pages = (window.HWS_WIKI_SEED || []).slice();
            HWS.toast('Could not reach the wiki database. Showing starter pages.');
        });
    }

    function renderNav(){
        var term = $('#wikiSearch').val().toLowerCase().trim();
        var list = wiki.pages.filter(function(p){
            if (term) { return (p.title + ' ' + p.body).toLowerCase().indexOf(term) !== -1; }
            return p.category === wiki.cat;
        });
        $('#wikiTabs button').each(function(){
            var active = $(this).data('cat') === wiki.cat && !term;
            $(this).toggleClass('isActive', active).attr('aria-selected', active);
        });
        $('#wikiNav').html(list.length ? list.map(function(p){
            var label = term ? HWS.escape(p.title) + ' <small class="dim">· ' + CAT_LABEL[p.category] + '</small>' : HWS.escape(p.title);
            return `<li><a href="wiki.html?p=${encodeURIComponent(p.slug)}" data-slug="${HWS.escape(p.slug)}" class="${p.slug === wiki.slug ? 'isActive' : ''}">${label}</a></li>`;
        }).join('') : '<li class="dim" style="padding:.6rem 0">No pages found.</li>');
    }

    function renderToolbar(){
        var page = findPage(wiki.slug);
        var officer = HWS.auth.canEditWiki();
        $('#newPageButton').prop('hidden', !officer);
        $('#editButton').prop('hidden', !officer || !page);
        $('#historyButton').prop('hidden', !!(!officer || !page || page.isSeed));
        $('#deleteButton').prop('hidden', !!(!HWS.auth.canManageRoles() || !page || page.isSeed));

        var seeded = !!(HWS.auth.mode === 'live' && wiki.pages.length && wiki.pages[0].isSeed);
        if (seeded && officer) {
            $('#seedNotice').prop('hidden', false).html('These are the starter pages, not saved in the database yet. <button class="btn btnSmall" type="button" id="importSeed" style="margin-top:.6rem">Import starter pages</button>');
        } else if (HWS.auth.mode === 'demo' && officer) {
            $('#seedNotice').prop('hidden', false).text('Demo mode: your edits are saved in this browser only.');
        } else {
            $('#seedNotice').prop('hidden', true);
        }

        if (page) {
            $('#wikiMeta').text(CAT_LABEL[page.category] + (page.updatedAt ? ' · Edited ' + formatDate(page.updatedAt) + ' by ' + page.updatedByName : ' · Starter page'));
        } else {
            $('#wikiMeta').text('');
        }
    }

    function showPage(slug, push){
        var page = findPage(slug);
        if (!page) {
            var first = wiki.pages.filter(function(p){ return p.category === wiki.cat; })[0];
            if (slug && !page) {
                $('#wikiArticle').html('<h1>Page not found</h1><p class="dim">This page doesn\'t exist yet.' + (HWS.auth.canEditWiki() ? ' Use <strong>+ New page</strong> to create it.' : '') + '</p>');
                wiki.slug = null; renderNav(); renderToolbar(); return;
            }
            if (!first) { $('#wikiArticle').html('<p class="dim">The library is empty.</p>'); return; }
            page = first;
        }
        wiki.slug = page.slug;
        wiki.cat = page.category;
        closeEditor(true);
        $('#wikiHistory').prop('hidden', true);
        $('#wikiArticle').prop('hidden', false).html(render(page.body));
        document.title = page.title + ' · Wiki · Hazy Wizard Studios';
        if (push) { history.pushState({ slug:page.slug }, '', 'wiki.html?p=' + encodeURIComponent(page.slug)); }
        renderNav();
        renderToolbar();
    }

    /* =================
    Editor
    ================= */
    function openEditor(page){
        wiki.editingSlug = page ? page.slug : null;
        $('#editTitle').val(page ? page.title : '');
        $('#editCategory').val(page ? page.category : wiki.cat);
        $('#editOrder').val(page ? page.order || 50 : 50);
        $('#editBody').val(page ? page.body : '# New page\n\nWrite something wonderful.');
        $('#editPreview').html(render($('#editBody').val()));
        $('#wikiArticle, #wikiHistory').prop('hidden', true);
        $('#wikiEditor').prop('hidden', false);
        $('#editButton, #historyButton, #deleteButton').prop('hidden', true);
        wiki.dirty = false;
        $('#editTitle').trigger('focus');
    }
    function closeEditor(silent){
        if (!silent && wiki.dirty && !confirm('Discard your changes?')) { return false; }
        $('#wikiEditor').prop('hidden', true);
        $('#wikiArticle').prop('hidden', false);
        wiki.dirty = false;
        return true;
    }

    var previewTimer;
    $('#editBody').on('input', function(){
        wiki.dirty = true;
        clearTimeout(previewTimer);
        previewTimer = setTimeout(function(){ $('#editPreview').html(render($('#editBody').val())); }, 200);
    });
    $('#editTitle, #editCategory, #editOrder').on('input change', function(){ wiki.dirty = true; });

    $('#wikiEditor').on('submit', function(e){
        e.preventDefault();
        var $save = $(this).find('[type=submit]').prop('disabled', true).text('Saving…');
        var record = {
            slug: wiki.editingSlug || HWS.data.slugify($('#editTitle').val()),
            title: $('#editTitle').val().trim(),
            category: $('#editCategory').val(),
            order: $('#editOrder').val(),
            body: $('#editBody').val()
        };
        if (!wiki.editingSlug && findPage(record.slug)) {
            HWS.toast('A page with that name already exists');
            $save.prop('disabled', false).text('Save page');
            return;
        }
        HWS.data.wiki.save(record).then(function(slug){
            wiki.dirty = false;
            HWS.toast('Page saved ✦');
            return loadPages().then(function(){ showPage(slug, true); });
        }).catch(function(err){
            HWS.toast(err.message);
        }).then(function(){
            $save.prop('disabled', false).text('Save page');
        });
    });
    $('#cancelEdit').on('click', function(){ if (closeEditor()) { renderToolbar(); } });

    /* =================
    History + delete
    ================= */
    $('#historyButton').on('click', function(){
        HWS.data.wiki.revisions(wiki.slug).then(function(revs){
            wiki.revs = revs;
            $('#historyRows').html(revs.length ? revs.map(function(r, i){
                return `<tr><td class="mono">${new Date(r.savedAt).toLocaleString()}</td><td>${HWS.escape(r.savedByName)}</td><td>${HWS.escape(r.title)}</td><td><button class="btn btnSmall" type="button" data-restore="${i}">Restore</button></td></tr>`;
            }).join('') : '<tr><td colspan="4" class="dim">No saved revisions yet.</td></tr>');
            $('#wikiArticle').prop('hidden', true);
            $('#wikiHistory').prop('hidden', false);
        }).catch(function(err){ HWS.toast(err.message); });
    });
    $('#closeHistory').on('click', function(){ $('#wikiHistory').prop('hidden', true); $('#wikiArticle').prop('hidden', false); });
    $(document).on('click', '[data-restore]', function(){
        var rev = wiki.revs[$(this).data('restore')];
        var page = $.extend({}, findPage(wiki.slug), { title:rev.title, body:rev.body });
        openEditor(page);
        wiki.dirty = true;
        HWS.toast('Old version loaded. Save to restore it.');
    });

    $('#deleteButton').on('click', function(){
        var page = findPage(wiki.slug);
        if (!page || !confirm('Delete "' + page.title + '"? This cannot be undone.')) { return; }
        HWS.data.wiki.remove(page.slug).then(function(){
            HWS.toast('Page deleted');
            return loadPages().then(function(){ showPage(null, true); });
        }).catch(function(err){ HWS.toast(err.message); });
    });

    $(document).on('click', '#importSeed', function(){
        var $b = $(this).prop('disabled', true).text('Importing…');
        HWS.data.wiki.importSeed().then(function(){
            HWS.toast('Starter pages imported');
            return loadPages().then(function(){ showPage(wiki.slug); });
        }).catch(function(err){ HWS.toast(err.message); $b.prop('disabled', false).text('Import starter pages'); });
    });

    /* =================
    Events
    ================= */
    $('#wikiTabs').on('click', 'button', function(){
        $('#wikiSearch').val('');
        wiki.cat = $(this).data('cat');
        var first = wiki.pages.filter(function(p){ return p.category === wiki.cat; }).sort(byOrder)[0];
        if (first) { showPage(first.slug, true); } else { renderNav(); }
    });
    $('#wikiSearch').on('input', renderNav);
    $('#newPageButton').on('click', function(){ openEditor(null); });
    $('#editButton').on('click', function(){ openEditor(findPage(wiki.slug)); });

    /* internal wiki links open without a page reload */
    $(document).on('click', 'a[href^="wiki.html?p="]', function(e){
        if (e.metaKey || e.ctrlKey || e.shiftKey) { return; }
        if (!$('#wikiEditor').prop('hidden') && !closeEditor()) { e.preventDefault(); return; }
        e.preventDefault();
        var slug = decodeURIComponent(this.getAttribute('href').split('?p=')[1]);
        showPage(slug, true);
        if (window.innerWidth < 960 && $(this).closest('#wikiNav').length) { $('#wikiPagesBox').prop('open', false); }
        if (window.innerWidth < 960) { $('html, body').animate({ scrollTop: $('.wikiToolbar').offset().top - 80 }, 250); }
        else { window.scrollTo(0, 0); }
    });
    window.addEventListener('popstate', function(){
        showPage(new URLSearchParams(location.search).get('p'));
    });
    window.addEventListener('beforeunload', function(e){
        if (wiki.dirty) { e.preventDefault(); e.returnValue = ''; }
    });

    /* =================
    Start once we know who is signed in
    ================= */
    /* on phones the page list starts folded so the article comes first */
    if (window.innerWidth < 960) { $('#wikiPagesBox').prop('open', false); }

    var started = false;
    HWS.auth.onChange(function(){
        if (!started) {
            started = true;
            loadPages().then(function(){ showPage(new URLSearchParams(location.search).get('p')); });
        } else {
            renderToolbar();
        }
    });
});
