/* ==========================================================
   No Angels: Criminal Trespass — radio tracklist
   Used by no-angels-radio.html.

   To add a song:
     1. Copy the mp3 (128–192 kbps) into music/no-angels/<folder>/
        named like 01_se-fue-con-mi-troca.mp3
     2. Put that file name in the song's `file` below.
   Songs with an empty `file` are hidden on the page.
   mp3s are normal git files here (no Git LFS: Pages can't serve it).
   Keep the whole music/no-angels folder under about 500 MB.

   Every station, DJ, song and artist is fictional.
   ========================================================== */
window.NO_ANGELS_RADIO = {
    musicRoot: 'music/no-angels/',
    stations: [
        {
            station: 'Radio Querida', dial: '96.1 FM', folder: 'radio-querida',
            genre: 'Tejano · norteño · cumbia', dj: 'Doña Chelo Barrientos',
            tagline: 'Puro sentimiento, pura Westside.', color: '#E0784A',
            songs: [
                { title: 'Se Fue Con Mi Troca', artist: 'Los Primos Galván', file: '' },
                { title: 'Cuarenta Mil Dólares', artist: 'Cumbia Callejera de San Recuerdo', file: '' },
                { title: 'Tamales a Medianoche', artist: 'Conjunto La Hielera', file: '' },
                { title: 'Mi Ex Vive en Steveton', artist: 'Los Desvelados del Westside', file: '' },
                { title: 'Cantina de las Penas', artist: 'Marisol Ybarra', file: '' },
                { title: 'Quinceañera en el Estacionamiento', artist: 'Grupo Granizo', file: '' },
                { title: 'Mi Abuela Maneja Mejor', artist: 'Los Compadres del Río Seco', file: '' },
                { title: 'Carta Desde la Prisión de Pecos', artist: 'Chuy Elizondo y Su Conjunto', file: '' }
            ]
        },
        {
            station: 'El Corrido Sin Fin', dial: '107.9 FM', folder: 'el-corrido-sin-fin',
            genre: 'Corridos', dj: '“El Anónimo”',
            tagline: 'Las historias que nadie te cuenta.', color: '#B9A27A',
            songs: [
                { title: 'El Contador', artist: 'Los Señores Respetables', file: '' },
                { title: 'Camión de las Tres de la Mañana', artist: 'Junior Calavera', file: '' },
                { title: 'El Cuervo No Perdona', artist: 'Los Halcones de la Sierra Seca', file: '' },
                { title: 'Balada del Narco Vegano', artist: 'Grupo Sin Apellido', file: '' },
                { title: 'Corrido del Sheriff Honesto', artist: 'Mariachi Sin Fin', file: '' },
                { title: 'La Troca Blindada', artist: 'Los Del Camino Real', file: '' },
                { title: 'Nadie Vio Nada', artist: 'El Compa Sin Nombre', file: '' },
                { title: 'Mi Patrón Toma Té', artist: 'Junior Calavera y Los Halcones de la Sierra Seca', file: '' }
            ]
        },
        {
            station: 'KLSR The Lone Star', dial: '98.3 FM', folder: 'klsr',
            genre: 'Pop country', dj: 'Cooter Dale Whitlock',
            tagline: 'Pecos Pride, All Day, All Night.', color: '#5B8FD9',
            songs: [
                { title: 'Tailgate Heaven', artist: 'Colt Wyler', file: '' },
                { title: 'Brahma Built', artist: 'Dusty Ray Haskins', file: '' },
                { title: 'Pray for Rain, Pray for Trucks', artist: 'Wade Lee Corbin', file: '' },
                { title: 'Rodeo Eyes', artist: 'Kaylee Jo Pruitt', file: '' },
                { title: 'Dilly’s Dance', artist: 'The Bubba’s Plaza Pickers', file: '' },
                { title: 'Koozie Full of Love', artist: 'Colt Wyler & Kaylee Jo Pruitt', file: '' },
                { title: 'Small Town, Big Truck, Bigger Loan', artist: 'Dusty Ray Haskins', file: '' },
                { title: 'Bless Your Heart (Means Go to Hell)', artist: 'Kaylee Jo Pruitt', file: '' }
            ]
        },
        {
            station: 'The Lonesome Outlaw', dial: '105.7 FM', folder: 'lonesome-outlaw',
            genre: 'Outlaw country', dj: 'Lonesome Jerry Pickett',
            tagline: 'Real country. No suits.', color: '#C99A52',
            songs: [
                { title: 'Whiskey Don’t Pay Child Support', artist: 'Boone Caldwell', file: '' },
                { title: 'Last Honest Man in Caliche County', artist: 'Eli Tatum Ward', file: '' },
                { title: 'Sold My Soul to the Oil Company', artist: 'Hollis Creed & the Dry Wells', file: '' },
                { title: 'A Hurricane Called Hank', artist: 'Ruby Faye Gaskins', file: '' },
                { title: 'Burn It Down, Boys', artist: 'The Caliche County Line', file: '' },
                { title: 'Twelve Steps and a Two-Step', artist: 'Boone Caldwell', file: '' },
                { title: 'Pawnshop Guitar', artist: 'Eli Tatum Ward', file: '' },
                { title: 'Music Mile Can Kiss My Boots', artist: 'Hollis Creed & the Dry Wells', file: '' }
            ]
        },
        {
            station: 'Slab FM', dial: '91.7 FM', folder: 'slab-fm',
            genre: 'Chopped and screwed', dj: 'DJ Slo-Mo Lo',
            tagline: 'Slow down, Saturn City.', color: '#A77BE0',
            songs: [
                { title: 'Swangin’ on the Ship Canal', artist: 'Lil Molasses', file: '' },
                { title: 'Candy Paint Cathedral', artist: 'Saint Slab', file: '' },
                { title: 'Elbows Out', artist: 'Bottoms Boy Tre', file: '' },
                { title: 'Trunk Full of Trouble', artist: 'Lil Molasses ft. Bottoms Boy Tre', file: '' },
                { title: 'Flood Season', artist: 'Mama Bayou', file: '' },
                { title: 'North Ward Night Ride', artist: 'Saint Slab', file: '' },
                { title: 'Swangas & Saturn Rings', artist: 'Lil Molasses', file: '' },
                { title: 'Slow Motion Sunday (Slo-Mo Mix)', artist: 'Mama Bayou', file: '' }
            ]
        },
        {
            station: 'Rapture Radio', dial: '88.3 FM', folder: 'rapture-radio',
            genre: 'Christian rock · gospel', dj: 'Brother Dale Pennywhistle',
            tagline: 'God wants you rich.', color: '#F1DCA4',
            songs: [
                { title: 'Plant a Seed (of Five Hundred Dollars)', artist: 'The Glorydome Worship Collective', file: '' },
                { title: 'Jesus Is My Co-Pilot (and My Financial Advisor)', artist: 'Chase & Brandi Kincaid', file: '' },
                { title: 'Lord, Make My Truck Bigger', artist: 'Rev. Tanner Boyd & the Blessed Overflow', file: '' },
                { title: '40,000 Voices', artist: 'The Glorydome Worship Collective', file: '' },
                { title: 'Hymn for the Heat Index', artist: 'Sister Odessa Graves & the Prosper Mass Choir', file: '' },
                { title: 'My Cup Runneth Over (Into a Second Cup)', artist: 'Chase & Brandi Kincaid', file: '' },
                { title: 'Blessed and Highly Leveraged', artist: 'Rev. Tanner Boyd & the Blessed Overflow', file: '' },
                { title: 'Drive-Thru Baptism', artist: 'The Overflow Youth Band', file: '' }
            ]
        },
        {
            station: 'KEEP 94.5 “The Unique”', dial: '94.5 FM', folder: 'keep-945',
            genre: 'Steveton indie', dj: 'Aspen Moonbeam',
            tagline: 'Keep it Steveton.', color: '#6FB89A',
            songs: [
                { title: 'Mason Jar Heart', artist: 'Fernwood & Fawn', file: '' },
                { title: 'I Liked It Before It Got Popular', artist: 'The Obscurists', file: '' },
                { title: 'Ukulele for the End of the World', artist: 'Juniper Says', file: '' },
                { title: 'Sad Boy in a Self-Driving Car', artist: 'Velvet Compost', file: '' },
                { title: 'Keep It Weird (Now $24.99)', artist: 'The Obscurists', file: '' },
                { title: 'Oat Milk Heartbreak', artist: 'Juniper Says', file: '' },
                { title: 'Gentrify My Love', artist: 'Velvet Compost', file: '' },
                { title: 'Thrift Store Cardigan Blues', artist: 'Fernwood & Fawn', file: '' }
            ]
        },
        {
            station: 'Chrome FM', dial: '103.3 FM', folder: 'chrome-fm',
            genre: '80s synth · new wave', dj: 'Vance Sterling',
            tagline: 'After dark, everything’s chrome.', color: '#E56FB0',
            songs: [
                { title: 'Chrome Heart', artist: 'Vector Nights', file: '' },
                { title: 'Neon Underpass', artist: 'The Halogen Kids', file: '' },
                { title: 'Gullwing', artist: 'Midnight Telemetry', file: '' },
                { title: 'Dial Tone Romance', artist: 'Cassie Starr & the Pastels', file: '' },
                { title: 'Pink Sunset Pursuit', artist: 'Vector Nights', file: '' },
                { title: 'Rearview Valentine', artist: 'The Halogen Kids', file: '' },
                { title: 'Saturn City After Hours', artist: 'Midnight Telemetry', file: '' },
                { title: 'Pay Phone at the End of the World', artist: 'Cassie Starr & the Pastels', file: '' }
            ]
        }
    ]
};
