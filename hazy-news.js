/* ==========================================================
   hazy-news.js — news posts written from the website.

   • news.html: admins see a "Write a post" editor. Posts are
     saved to the database and appear at the top of the page.
   • index.html: the 3 newest posts are shown in "Latest news".
   Posts typed straight into news.html still work too; both
   kinds are mixed together by date.
   (The real lock is in firebase/firestore.rules: only admins
   can create, edit or delete posts.)
   ========================================================== */

(function(){
    var news = HWS.news = { posts:[] };

    function render(md){ return DOMPurify.sanitize(marked.parse(md || '', { gfm:true })); }
    function safeLink(link){
        link = String(link || '').trim();
        return /^(https:\/\/|[a-z0-9_\-\/]+\.html(\?[^"'<>\s]*)?(#[\w\-]*)?$)/i.test(link) ? link : '';
    }
    function prettyDate(iso){
        var d = new Date(iso + 'T12:00:00');
        return isNaN(d) ? iso : d.toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
    }
    function today(){
        var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().slice(0,10);
    }

    /* one post → the same <article class="newsItem"> markup as the hand-written ones */
    news.html = function(post, withTools){
        var link = safeLink(post.link);
        var title = HWS.escape(post.title);
        return `<article class="newsItem" data-id="${HWS.escape(post.id)}">
            <time datetime="${HWS.escape(post.date)}">${prettyDate(post.date)}</time>
            <h3>${link ? `<a href="${HWS.escape(link)}">${title}</a>` : title}</h3>
            <div class="newsBody">${render(post.body)}</div>
            ${withTools ? `<div class="row newsTools">
                <button class="btn btnSmall" type="button" data-edit-post="${HWS.escape(post.id)}">Edit</button>
                <button class="btn btnSmall btnDanger" type="button" data-delete-post="${HWS.escape(post.id)}">Delete</button>
            </div>` : ''}
        </article>`;
    };

    /* mix database posts into a list that already holds hand-written posts, newest first */
    news.mergeInto = function($list, posts, withTools, limit){
        $list.find('.newsItem[data-id]').remove();
        posts.forEach(function(p){ $list.append(news.html(p, withTools)); });
        var items = $list.children('.newsItem').get().sort(function(a, b){
            var da = $(a).find('time').attr('datetime') || '', db = $(b).find('time').attr('datetime') || '';
            if (da !== db) { return da < db ? 1 : -1; }
            return ($(b).is('[data-id]') ? 1 : 0) - ($(a).is('[data-id]') ? 1 : 0);   // same day: posts from the website first
        });
        $list.append(items);
        if (limit) { $list.children('.newsItem').slice(limit).remove(); }
    };

    /* wait until we know whether Firebase is connected before reading */
    var authReady = new Promise(function(resolve){ HWS.auth.onChange(function(){ resolve(); }); });

    news.load = function(){
        return authReady.then(function(){ return HWS.data.news.list(); }).then(function(posts){ news.posts = posts; return posts; }).catch(function(err){
            console.warn('News posts unavailable:', err.message); news.posts = []; return [];
        });
    };

    /* =================
    Home page: latest 3 (hand-written + database posts)
    ================= */
    news.showLatest = function($target, count){
        var handWritten = $.get('news.html').then(function(html){
            return $('<div>').append($.parseHTML(html)).find('#newsList .newsItem:not([data-id])');   // parseHTML drops <script> tags
        }, function(){ return $(); });
        $.when(handWritten, news.load()).done(function($items, posts){
            var $list = $('<div>').append($items);
            news.mergeInto($list, posts, false, count);
            $target.empty().append($list.children());
            if (!$target.children().length) { $target.html('<p class="dim">See the <a href="news.html">news page</a>.</p>'); }
        });
    };

    /* =================
    News page: list + admin editor
    ================= */
    news.initPage = function(){
        var $list = $('#newsList'), editingId = null;

        function refresh(){
            return news.load().then(function(posts){ news.mergeInto($list, posts, HWS.auth.canManageRoles()); });
        }
        function openEditor(post){
            editingId = post ? post.id : null;
            $('#postTitle').val(post ? post.title : '');
            $('#postDate').val(post ? post.date : today());
            $('#postLink').val(post ? post.link : '');
            $('#postBody').val(post ? post.body : '');
            $('#postPreview').html(render($('#postBody').val()));
            $('#postEditorTitle').text(post ? 'Edit post' : 'Write a post');
            $('#postSubmit').text(post ? 'Save changes' : 'Publish post');
            $('#newsEditor').prop('hidden', false);
            $('#newPostButton').prop('hidden', true);
            $('#postTitle').trigger('focus');
        }
        function closeEditor(){
            editingId = null;
            $('#newsEditor').prop('hidden', true);
            $('#newPostButton').prop('hidden', !HWS.auth.canManageRoles());
        }

        $('#newPostButton').on('click', function(){ openEditor(null); });
        $('#postCancel').on('click', closeEditor);
        $('#postBody').on('input', function(){ $('#postPreview').html(render($(this).val())); });

        $('#newsEditor').on('submit', function(e){
            e.preventDefault();
            var $btn = $('#postSubmit').prop('disabled', true);
            HWS.data.news.save({ id:editingId, title:$('#postTitle').val(), date:$('#postDate').val(), link:$('#postLink').val(), body:$('#postBody').val() })
                .then(function(){ HWS.toast(editingId ? 'Post updated' : 'Post published ✦'); closeEditor(); return refresh(); })
                .catch(function(err){ HWS.toast(err.message); })
                .then(function(){ $btn.prop('disabled', false); });
        });

        $list.on('click', '[data-edit-post]', function(){
            var id = String($(this).data('edit-post'));
            openEditor(news.posts.filter(function(p){ return p.id === id; })[0]);
            $('html, body').animate({ scrollTop: $('#newsEditor').offset().top - 100 }, 250);
        });
        $list.on('click', '[data-delete-post]', function(){
            var id = String($(this).data('delete-post'));
            var post = news.posts.filter(function(p){ return p.id === id; })[0];
            if (!post || !confirm('Delete "' + post.title + '"? This cannot be undone.')) { return; }
            HWS.data.news.remove(id).then(function(){ HWS.toast('Post deleted'); return refresh(); }).catch(function(err){ HWS.toast(err.message); });
        });

        HWS.auth.onChange(function(){
            $('#newsAdmin').prop('hidden', !HWS.auth.canManageRoles());
            if (!HWS.auth.canManageRoles()) { $('#newsEditor').prop('hidden', true); }
            $('#newPostButton').prop('hidden', !HWS.auth.canManageRoles() || !$('#newsEditor').prop('hidden'));
            $('#newsDemoNote').prop('hidden', HWS.auth.mode !== 'demo');
            refresh();
        });
    };

    $(function(){
        if ($('#newsList').length) { news.initPage(); }
        if ($('#latestNews').length) { news.showLatest($('#latestNews'), 3); }
    });
})();
