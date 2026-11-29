/* ==========================================================
   hazy-builder.js — Crown and Blood character builder
   Primary stats start at 8, max 18, 24 points to spend.
   Each secondary stat = (stat A × stat B) / 2, rounded down.
   ========================================================== */

$(function(){
    var PRIMARY = ['power','endurance','agility','ego','empathy','initiative'];
    var START = 8, MAX = 18, POINTS = 24;
    var SECONDARY = [
        ['Vitality','power','endurance'], ['Prowess','power','agility'], ['Accuracy','agility','endurance'],
        ['Focus','power','ego'], ['Willpower','ego','endurance'], ['Wit','ego','agility'],
        ['Resolve','empathy','power'], ['Faith','empathy','endurance'], ['Charisma','empathy','agility'],
        ['Id','empathy','ego'], ['Ferocity','power','initiative'], ['Conditioning','endurance','initiative'],
        ['Reflexes','agility','initiative'], ['Intelligence','ego','initiative'], ['Perception','empathy','initiative']
    ];
    var FIELDS = ['name','class','origin','background','trait','covenant'];
    var stats = {};

    function cap(word){ return word.charAt(0).toUpperCase() + word.slice(1); }
    function spent(){ return PRIMARY.reduce(function(sum, s){ return sum + stats[s] - START; }, 0); }

    function reset(){ PRIMARY.forEach(function(s){ stats[s] = START; }); }

    function render(){
        var left = POINTS - spent();
        $('#pointsBadge').text(left + (left === 1 ? ' point' : ' points') + ' left').toggleClass('badgeLive', left === 0);
        $('#primaryStats').html(PRIMARY.map(function(s){
            return `<div class="statRow"><span>${cap(s)}</span><div class="stepper">
                <button type="button" data-stat="${s}" data-step="-1" aria-label="Lower ${s}" ${stats[s] <= START ? 'disabled' : ''}>−</button>
                <output aria-live="polite">${stats[s]}</output>
                <button type="button" data-stat="${s}" data-step="1" aria-label="Raise ${s}" ${stats[s] >= MAX || left <= 0 ? 'disabled' : ''}>+</button>
            </div></div>`;
        }).join(''));
        $('#secondaryStats').html(SECONDARY.map(function(row){
            var value = Math.floor(stats[row[1]] * stats[row[2]] / 2);
            return `<div><dt>${row[0]}</dt><dd>${value}</dd><small>${cap(row[1]).slice(0,3)} × ${cap(row[2]).slice(0,3)}</small></div>`;
        }).join(''));
    }

    $('#primaryStats').on('click', 'button', function(){
        var s = $(this).data('stat'), step = Number($(this).data('step'));
        var next = stats[s] + step;
        if (next < START || next > MAX || (step > 0 && spent() >= POINTS)) { return; }
        stats[s] = next;
        render();
        $('#primaryStats button[data-stat="' + s + '"][data-step="' + step + '"]').trigger('focus');
    });

    $('#printSheet').on('click', function(){ window.print(); });
    $('#saveSheet').on('click', function(){
        var sheet = { stats:stats };
        FIELDS.forEach(function(f){ sheet[f] = $('#' + f).val(); });
        try { localStorage.setItem('hwsCharacter', JSON.stringify(sheet)); HWS.toast('Character saved in this browser'); }
        catch(e){ HWS.toast('Could not save in this browser'); }
    });
    $('#resetSheet').on('click', function(){ reset(); render(); $('#name').val(''); });
    $('#characterForm').on('submit', function(e){ e.preventDefault(); });

    /* load a saved character if there is one */
    reset();
    try {
        var saved = JSON.parse(localStorage.getItem('hwsCharacter'));
        if (saved) {
            PRIMARY.forEach(function(s){ if (saved.stats && saved.stats[s] >= START && saved.stats[s] <= MAX) { stats[s] = saved.stats[s]; } });
            if (spent() > POINTS) { reset(); }
            FIELDS.forEach(function(f){ if (saved[f]) { $('#' + f).val(saved[f]); } });
        }
    } catch(e){}
    render();
});
