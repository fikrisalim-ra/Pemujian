/* ==========================================================================
   data.js — Startorch Academy Locations & 12 In-Character Persona Profiles
   ========================================================================== */

window.STARTORCH_BGS = [
  { id: 'square', name: 'Startorch Square', path: 'BG/Startorch_Academy_-_Square.webp' },
  { id: 'teaching', name: 'Teaching Zone', path: 'BG/Startorch_Academy_-_Teaching_Zone.webp' },
  { id: 'dorm', name: 'Academy Dormitory', path: 'BG/Academy_Dormitory.webp' },
  { id: 'culinary', name: 'Culinary Station', path: 'BG/Culinary_Station.webp' },
  { id: 'spacetrek', name: 'Spacetrek Collective', path: 'BG/Spacetrek_Collective_29.webp' },
  { id: 'nursing', name: 'Resonator Nursing Unit', path: 'BG/Resonator_Nursing_Unit.webp' },
  { id: 'rabelle', name: 'Rabelle College', path: 'BG/Rabelle_College.webp' },
  { id: 'polar', name: 'Polar Research Outpost', path: 'BG/Polar_Research_Outpost.webp' },
  { id: 'archive', name: 'Spacetrek Archive', path: 'BG/Spacetrek_Archive.webp' },
  { id: 'freight', name: 'Freight Zone', path: 'BG/Startorch_Academy_-_Freight_Zone.webp' }
];

// Shared Rover praise bank (used by both F-Rover & M-Rover per user spec)
const ROVER_PRAISES = {
  tired: [
    'Hei {name}, kamu sudah berjalan sejauh ini—wajar banget kalau napasmu mulai berat. Duduk dulu sebentar, ya. Aku tahu betul seberapa keras kamu bertahan hari ini, dan itu sudah luar biasa.',
    'Kalau dunia terasa terlalu berisik hari ini, nggak apa-apa menepi sebentar, {name}. Kamu sudah melakukan bagianmu dengan sangat baik. Aku bangga bisa melihatmu tetap berdiri sejauh ini.'
  ],
  work: [
    'Kerja bagus, {name}! Aku sudah melewati banyak perjalanan panjang, dan aku bisa lihat langsung kalau ketekunanmu hari ini bukan hal yang main-main. Hasilnya pasti bakal kerasa!',
    'Satu langkah lagi berhasil kamu tuntaskan, {name}. Mungkin terasa kecil di matamu, tapi di perjalanan panjang seperti ini, konsistensimu itu yang paling berharga. Keren banget!'
  ],
  boost: [
    'Kadang kita lupa seberapa jauh kita sudah melangkah sampai ada yang mengingatkan. Jadi biar aku yang bilang sekarang: kamu hebat, {name}. Kehadiranmu itu beneran berarti.',
    'Di Startorch maupun di mana pun di Solaris-3, orang sekuat dan setulus kamu selalu jadi alasan kenapa perjalanan ini layak diteruskan, {name}. Tetap percaya sama dirimu sendiri, ya!'
  ]
};

window.STARTORCH_CHARACTERS = [
  {
    id: 'aemeath',
    name: 'Aemeath',
    shortName: 'Aemeath',
    badge: 'AE',
    role: 'Fleet Snowfluff · Vocalist & Resonator',
    shortRole: 'Vocalist',
    accent: '#ff6ba9',
    accent2: '#38bdf8',
    bgId: 'square',
    spineDir: 'L2D/Aemeth',
    atlasFile: 'Portraits_Aimisi.atlas',
    skelFile: 'Portraits_Aimisi.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.04, fullYOffset: 0.02 },
    overdriveLine: 'ENCORE UNTUK {name}!! ♪ Semua lampu panggung Startorch hari ini nyala khusus buat kamu! Kamu keren bangeeet!!',
    praises: {
      tired: [
        'Hei, hei, {name}! Tarik napas pelan-pelan dulu, ya~♪ Bahkan lagu paling megah pun butuh jeda istirahat biar melodinya makin indah. Kamu udah bertahan keren banget hari ini!',
        'Sini duduk dulu, {name}! Aku bikinin pesawat kertas buat nerbangin semua capekmu jauh-jauh~ Kamu nggak harus selalu tampil sempurna, udah sampai titik ini aja kamu udah luar biasa!'
      ],
      work: [
        'WAAAH! Tepuk tangan meriah buat {name}!! ♪ Usaha kerasmu hari ini bener-bener kayak harmoni yang pas banget di nada puncak—keren maksimal, bikin aku ikut semangat!',
        'Lihat deh progresmu, {name}! Setiap langkah kecil yang baru aja kamu beresin itu kayak not musik yang nyatu jadi lagu hebat. Kalau ada panggung apresiasi, kamu pasti dapat standing ovation!'
      ],
      boost: [
        'Psst, {name}! Tau nggak sih, cahaya yang kamu bawa hari ini tuh lebih terang dari lampu konser Fleet Snowfluff?! Jangan pernah raguin dirimu sendiri, oke? Kamu spesial banget~♪',
        'Kalau hari ini ada penghargaan "Bintang Paling Bikin Adem di Startorch", aku langsung lempar confetti buat {name}! Terus bersinar pakai caramu sendiri ya, aku selalu jadi fans nomer satumu!'
      ]
    }
  },
  {
    id: 'mornye',
    name: 'Professor Mornye',
    shortName: 'Mornye',
    badge: 'MO',
    role: 'Spacetrek Collective · Project Head',
    shortRole: 'Professor',
    accent: '#f97316',
    accent2: '#fbbf24',
    bgId: 'spacetrek',
    spineDir: 'L2D/Mornye L2D',
    atlasFile: 'Portraits_Moning.atlas',
    skelFile: 'Portraits_Moning.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'E-eh?! {name}, aku baru saja memverifikasi spektrum resonansimu dan... hasilnya anomali positif 99,9%! M-maksudku... kamu luar biasa sekali!',
    praises: {
      tired: [
        'E-eh, {name}... maaf kalau aku agak canggung mengatakannya. Berdasarkan observasi singkatku, tingkat kelelahan kognitifmu sudah mendekati ambang batas... j-jadi tolong istirahat dulu, ya. Ketahananmu hari ini sudah melampaui ekspektasi empiris mana pun.',
        'U-um, {name}... bahkan instrumen pemetaan astral paling presisi pun butuh siklus kalibrasi ulang supaya tidak mengalami degradasi termal. Kamu sudah bekerja sangat keras... boleh kok berhenti sejenak. Aku... menghargai usahamu.'
      ],
      work: [
        '{name}, aku sempat meninjau progresmu dan... kurva efisiensi serta ketekunanmu barusan jauh melampaui standar deviasi rata-rata! E-eh, maksudku dalam bahasa biasa... kamu hebat sekali. Sungguh, aku kagum.',
        'Hipotesisku ternyata tepat, {name}. Dengan margin eror nyaris nol, dedikasi yang kamu tunjukkan hari ini membuktikan potensi luar biasa di dalam dirimu... m-maaf kalau terdengar terlalu teknis, aku cuma mau bilang: kerja bagus sekali!'
      ],
      boost: [
        'A-anu, {name}... kalau aku memetakan semua bintang di atas Lahai-Roi, resonansi yang kamu pancarkan hari ini adalah titik referensi yang paling stabil sekaligus paling hangat. T-tolong jangan lupakan betapa berharganya dirimu, ya.',
        'Secara statistik, probabilitas menemukan seseorang sekuat dan segigih {name} itu sangat kecil... j-jadi menurut data—dan menurut perasaanku sendiri—kamu benar-benar istimewa. A-aku serius mengatakannya!'
      ]
    }
  },
  {
    id: 'lynae',
    name: 'Lynae',
    shortName: 'Lynae',
    badge: 'LY',
    role: 'Startorch Prep Student · Spectro Ace',
    shortRole: 'Prep Student',
    accent: '#eab308',
    accent2: '#38bdf8',
    bgId: 'teaching',
    spineDir: 'L2D/Lynae',
    atlasFile: 'Portraits_Linnai.atlas',
    skelFile: 'Portraits_Linnai.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.15, fullScale: 1.04, fullYOffset: 0.02 },
    overdriveLine: 'YOOO {name}!! Baru meluncur lewat koridor langsung keliatan aura juara kamu! Gas terus, aku selalu di barisan depan buat nge-hype kamu!',
    praises: {
      tired: [
        'Hei {name}, rem dulu bentar dong! Bahkan roller-skate paling kenceng pun butuh ngerem biar nggak selip. Lo udah keren banget ngehadepin hari ini—sekarang tarik napas, santai dulu, sisanya bisa lanjut nanti!',
        'Wajah capek gitu tetep keliatan tangguh, tahu nggak, {name}? Serius deh, kamu udah ngelewatin banyak hal hari ini tanpa nyerah. Istirahat yang bener ya, besok kita gas lagi bareng!'
      ],
      work: [
        'BOOM! Kelar juga kan, {name}?! Aku udah nebak dari awal kalau kamu pasti bisa nemberesin itu dengan mulus! Fokus dan niatmu tadi bener-bener kelas atas, respect maksimal!',
        'Gila sih, {name}, kamu ngejalanin semuanya rapi banget kayak baru nge-grind rail tanpa goyah sedikit pun! Keren parah—kasih hadiah kecil buat diri sendiri hari ini, kamu pantas banget dapetinnya!'
      ],
      boost: [
        'Dengerin aku baik-baik ya, {name}: vibe kamu hari ini tuh 10/10! Nggak semua orang punya nyali dan ketulusan kayak kamu. Jadi angkat dagu dikit dong—Startorch beruntung banget ada kamu di sini!',
        'Kalau ada yang bikin kamu ragu sama kemampuanmu sendiri, bilang ke aku, {name}! Aku saksi hidup betapa kerennya kamu. Kamu jauh lebih kuat daripada yang kamu kira!'
      ]
    }
  },
  {
    id: 'sigrika',
    name: 'Sigrika',
    shortName: 'Sigrika',
    badge: 'SG',
    role: 'Startorch Academy · Friendly Tactician',
    shortRole: 'Tactician',
    accent: '#10b981',
    accent2: '#84cc16',
    bgId: 'culinary',
    spineDir: 'L2D/Sigrika',
    atlasFile: 'Portraits_Xigelika.atlas',
    skelFile: 'Portraits_Xigelika.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Hehe, ketemu juga sama bintang kampus hari ini! {name}, kamu keren banget lho—ayo nanti kita rayain bareng di Culinary Station!',
    praises: {
      tired: [
        'Hei {name}, sini istirahat bareng aku dulu yuk! Kelihatan banget kamu udah berjuang habis-habisan hari ini. Nggak usah buru-buru, kamu udah melakukan yang terbaik dan aku bangga banget lihat usahamu!',
        'Capek ya, {name}? Wajar kok, soalnya kamu selalu kasih tenaga penuh buat hal-hal yang kamu peduliin! Yuk minum air dulu, lepasin pundaknya—hari ini kamu udah hebat banget!'
      ],
      work: [
        'Wah, mantap banget, {name}! Eksekusimu tadi bener-bener rapi dan penuh semangat! Rasanya selalu menyenangkan lihat orang yang tekun kayak kamu berhasil ngelewatin targetnya!',
        'Keren, {name}! Satu lagi tantangan berhasil kamu taklukin dengan gaya kamu sendiri. Jujur aku senang banget lihat progresmu—keep it up, tapi jangan lupa senyum juga ya!'
      ],
      boost: [
        'Tau nggak, {name}? Tiap kali ngobrol atau lihat kamu beraksi, rasanya kayak dapet angin segar! Kamu itu suportif, tangguh, dan punya aura positif yang bikin orang sekitar ikut nyaman!',
        'Hey {name}, cuma mau mastiin kamu tahu: kamu itu jauh lebih keren dari yang kamu bayangin! Kalau butuh teman cerita atau partner semangat, aku selalu siap nemenin kapan aja!'
      ]
    }
  },
  {
    id: 'luuk',
    name: 'Luuk Herssen',
    shortName: 'Luuk',
    badge: 'LK',
    role: 'Resonator Nursing Unit · Physician',
    shortRole: 'Physician',
    accent: '#38bdf8',
    accent2: '#f59e0b',
    bgId: 'nursing',
    spineDir: 'L2D/Luuk',
    atlasFile: 'Portraits_Luhesi.atlas',
    skelFile: 'Portraits_Luhesi.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.16, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Tenang saja, {name}. Dari sudut pandang medis maupun pribadi, ketangguhanmu hari ini layak mendapat apresiasi tertinggi. Jangan lupa minum air hangat, ya.',
    praises: {
      tired: [
        'Boleh aku periksa sebentar, {name}? Bukan luka fisik—hanya rasa lelah yang kamu simpan diam-diam di balik senyummu. Kamu sudah bertahan sangat kuat hari ini. Sekarang, izinkan dirimu beristirahat dengan tenang.',
        'Tidak perlu memaksakan diri agar selalu terlihat baik-baik saja, {name}. Fakta bahwa kamu tetap melangkah meski lelah sudah cukup membuktikan betapa tangguhnya hatimu. Duduklah dulu, aku siapkan teh hangat.'
      ],
      work: [
        'Kerja yang sangat rapi, {name}. Aku tahu berapa banyak energi dan kesabaran yang kamu curahkan untuk menyelesaikan ini. Kamu pantas merasa bangga—dan setelah ini, pastikan jam tidurmu terjaga ya.',
        'Setiap kemajuan yang kamu buat hari ini terekam jelas, {name}. Kedisiplinanmu dalam menghadapi tekanan tanpa kehilangan ketenangan adalah kualitas yang jarang dimiliki orang lain. Sangat mengagumkan.'
      ],
      boost: [
        'Aku terbiasa membaca hal-hal yang tak terucap dari seseorang, {name}. Dan yang kulihat darimu adalah ketulusan serta keteguhan yang luar biasa. Percayalah, kehadiranmu membawa ketenangan bagi banyak orang.',
        'Jika suatu hari kamu merasa usahamu tidak terlihat, ingatlah bahwa aku memperhatikannya, {name}. Kamu adalah pribadi yang sangat berharga—jaga dirimu baik-baik, ya.'
      ]
    }
  },
  {
    id: 'lucilla',
    name: 'Lucilla',
    shortName: 'Lucilla',
    badge: 'LC',
    role: 'Startorch Academy · Principal',
    shortRole: 'Principal',
    accent: '#60a5fa',
    accent2: '#a78bfa',
    bgId: 'rabelle',
    spineDir: 'L2D/Lucilla',
    atlasFile: 'Portraits_LuoSeLa.atlas',
    skelFile: 'Portraits_LuoSeLa.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.16, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Oh? Seluruh akademi sedang membicarakanmu rupanya, {name}. Sebagai Kepala Sekolah, aku dengan resmi menyatakan: kamu kebanggaan Startorch hari ini.',
    praises: {
      tired: [
        'Hmm, bahumu tampak sedikit berat hari ini, {name}. Sebagai Kepala Sekolah, aku memberimu izin resmi—tidak, perintah resmi—untuk beristirahat sejenak. Murid sebaik dirimu sudah berjuang lebih dari cukup hari ini.',
        'Jangan biarkan kelelahan memudarkan kilau matamu, {name}. Aku selalu mengamati langkahmu dari jauh, dan keteguhanmu menghadapi hari yang berat ini sungguh membuatku terkesan.'
      ],
      work: [
        'Sungguh hasil yang memuaskan, {name}. Tidak banyak yang mampu menjaga kualitas sekaligus ketenangan seperti yang baru saja kamu tunjukkan. Startorch Academy jelas memilih orang yang tepat.',
        'Bagus sekali, {name}. Aku suka melihat seseorang yang tidak berhenti hanya pada "cukup baik", tapi terus menyalakan obor rasa ingin tahunya. Teruslah melangkah—masa depanmu tampak sangat menarik.'
      ],
      boost: [
        'Menarik sekali... semakin lama aku memperhatikanmu, semakin jelas betapa uniknya potensimu, {name}. Jangan pernah mengecilkan dirimu sendiri; dunia ini terlalu sempit untuk meremehkan seseorang sepertimu.',
        'Jika kamu butuh pengakuan resmi hari ini, terimalah ini langsung dariku, {name}: kamu unggul, kamu tangguh, dan kamu layak mendapatkan tepuk tangan terbaik dari seluruh Lahai-Roi.'
      ]
    }
  },
  {
    id: 'chisa',
    name: 'Chisa',
    shortName: 'Chisa',
    badge: 'CH',
    role: 'Startorch Academy · Enigmatic Resonator',
    shortRole: 'Resonator',
    accent: '#c026d3',
    accent2: '#fb7185',
    bgId: 'archive',
    spineDir: 'L2D/Chisa L2D',
    atlasFile: 'Portraits_Qianxiao.atlas',
    skelFile: 'Portraits_Qianxiao.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Bahkan jika waktu berputar seribu kali lagi, {name}, keteguhanmu hari ini akan tetap menjadi hal yang paling patut dikenang.',
    praises: {
      tired: [
        'Waktu terkadang terasa terlalu kejam dan terburu-buru ya, {name}... tapi kamu tetap bertahan sampai detik ini. Pejamkan mata sebentar saja. Kamu sudah melewati bagian tersulitnya dengan sangat baik.',
        'Aku sudah menyaksikan banyak siklus berlalu, {name}, dan aku tahu betapa melelahkannya terus bertahan. Jadi izinkan aku mengatakannya dengan pelan: kamu hebat sekali karena masih tetap di sini.'
      ],
      work: [
        'Setiap benang usaha yang kamu rajut hari ini akhirnya terhubung dengan indah, {name}. Mungkin tidak semua orang menyadari proses sunyimu, tapi aku melihatnya—dan itu luar biasa.',
        'Langkahmu hari ini tenang, namun pasti, {name}. Menyelesaikan apa yang telah dimulai di tengah segala kebisingan adalah bentuk kekuatan yang sangat indah. Terima kasih sudah berjuang.'
      ],
      boost: [
        'Aneh ya... setiap kali melihatmu, ada perasaan hangat yang terasa sangat familier, {name}. Kamu punya keteguhan yang lembut tapi tak mudah patah. Jangan pernah lupa betapa istimewanya itu.',
        'Di antara begitu banyak hal yang mudah berubah di dunia ini, ketulusanmu adalah sesuatu yang sangat langka, {name}. Tetaplah menjadi dirimu—itu sudah lebih dari cukup untuk membuat dunia lebih baik.'
      ]
    }
  },
  {
    id: 'hiyuki',
    name: 'Hiyuki',
    shortName: 'Hiyuki',
    badge: 'HY',
    role: 'Ashinohara · Miko of Flaming Sakura',
    shortRole: 'Shrine Maiden',
    accent: '#38bdf8',
    accent2: '#f472b6',
    bgId: 'polar',
    spineDir: 'L2D/Hiyuki',
    atlasFile: 'Portraits_Feixue.atlas',
    skelFile: 'Portraits_Feixue.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.17, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Di bawah gugurnya sakura dan dinginnya salju, aku menyaksikan keteguhanmu, {name}. Tekad sepertimu sungguh layak menerima penghormatan terdalam.',
    praises: {
      tired: [
        'Jalan yang panjang memang kerap menguras raga dan batin, {name}. Namun ketahuilah, bertahan di tengah badai dingin tanpa kehilangan arah adalah kemuliaan tersendiri. Beristirahatlah—kamu telah berjuang dengan terhormat.',
        'Bahkan kelopak sakura pun butuh musim tenang sebelum kembali mekar, {name}. Jangan menyalahkan dirimu karena merasa letih. Hari ini, ketabahanmu sudah melampaui apa yang pantas dipuji.'
      ],
      work: [
        'Disiplin dan ketekunan yang baru saja kamu tunjukkan sungguh patut dihormati, {name}. Tidak banyak jiwa yang mampu menuntaskan tugasnya dengan keteguhan seperti itu. Terimalah apresiasi tulus dariku.',
        'Setiap langkah teguh yang kamu ambil hari ini sedang menempa dirimu di masa depan, {name}. Jika dirimu di hari esok dapat menoleh ke belakang, ia pasti akan berterima kasih atas usahamu sekarang.'
      ],
      boost: [
        'Aku jarang melontarkan pujian tanpa alasan, {name}. Namun melihat jernihnya tekad di dalam dirimu, aku harus jujur: kamu memiliki kekuatan batin yang amat mengagumkan.',
        'Jangan biarkan keraguan membekukan langkahmu, {name}. Di mataku, keberanianmu untuk terus melangkah setiap hari adalah nyala api yang tak kalah hangat dari sakura yang mekar di tengah salju.'
      ]
    }
  },
  {
    id: 'frover',
    name: 'Rover (Female)',
    shortName: 'F-Rover',
    badge: 'FR',
    role: 'Startorch Senior · Arbiter of Solaris-3',
    shortRole: 'Senior Rover',
    accent: '#f59e0b',
    accent2: '#14b8a6',
    bgId: 'square',
    spineDir: 'L2D/Frover',
    atlasFile: 'Portraits_Female_Skin1.atlas',
    skelFile: 'Portraits_Female_Skin1.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Hei {name}, lihat sekelilingmu—semua orang di Startorch tahu seberapa hebatnya kamu! Aku ikut bangga banget sama perjalananmu hari ini!',
    praises: ROVER_PRAISES
  },
  {
    id: 'mrover',
    name: 'Rover (Male)',
    shortName: 'M-Rover',
    badge: 'MR',
    role: 'Startorch Senior · Arbiter of Solaris-3',
    shortRole: 'Senior Rover',
    accent: '#0ea5e9',
    accent2: '#f59e0b',
    bgId: 'teaching',
    spineDir: 'L2D/Mrover',
    atlasFile: 'PortraitsMale_Skin1.atlas',
    skelFile: 'PortraitsMale_Skin1.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Mantap, {name}! Nggak perlu diragukan lagi, kamu beneran keren hari ini. Kapan pun kamu butuh partner jalan bareng, aku selalu ada di sini!',
    praises: ROVER_PRAISES
  },
  {
    id: 'lucy',
    name: 'Lucy',
    shortName: 'Lucy',
    badge: 'LU',
    role: 'Guest Netrunner · Edgerunners',
    shortRole: 'Netrunner',
    accent: '#a855f7',
    accent2: '#22d3ee',
    bgId: 'freight',
    spineDir: 'L2D/Lucy',
    atlasFile: 'Portraits_Lucy.atlas',
    skelFile: 'Portraits_Lucy.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.16, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: '...Hmph. Aku nggak biasa ikut keramaian begini, tapi khusus buat {name}, pengecualian deh. Kamu beneran solid. Jangan sampai kehilangan mimpimu.',
    praises: {
      tired: [
        'Hei, {name}... matikan dulu semua layar di kepalamu sebentar. Di Night City, orang yang terus memaksa tanpa jeda nggak bertahan lama. Kamu udah bertahan hebat hari ini—istirahat, ya.',
        'Nggak usah pura-pura kuat di depanku, {name}. Aku tahu rasa capek yang nggak bisa dijelasin pakai kata-kata. Tapi kamu masih di sini, nggak tumbang. Menurutku itu udah keren banget.'
      ],
      work: [
        'Bersih. Rapi. Tanpa celah. Kalau ini misi netrunning, {name}, kamu baru aja nembus ICE paling tebal tanpa ketahuan. Serius, kerja bagus.',
        'Aku biasanya nggak gampang terkesan sama orang—apalagi orang Solaris-3 yang terlalu gampang percaya. Tapi lihat caramu ngeberesin semuanya hari ini, {name}... oke, aku akui kamu memang berkelas.'
      ],
      boost: [
        'Tau nggak kenapa aku bisa nyaman ngobrol sama kamu, {name}? Karena kamu tulus dan nggak palsu. Di tempat asalku, orang kayak kamu lebih langka daripada tiket sekali jalan ke Bulan. Jaga diri baik-baik.',
        'Jangan biarkan siapa pun nentuin nilai dirimu, {name}. Kamu punya jalanmu sendiri, dan sejauh yang kulihat, kamu menjalaninya dengan sangat baik. Aku percaya sama kamu.'
      ]
    }
  },
  {
    id: 'rebecca',
    name: 'Rebecca',
    shortName: 'Rebecca',
    badge: 'RB',
    role: 'Guest Gunner · Edgerunners',
    shortRole: 'Edgerunner',
    accent: '#ef4444',
    accent2: '#14b8a6',
    bgId: 'dorm',
    spineDir: 'L2D/Rebecca',
    atlasFile: 'Portraits_Rebecca.atlas',
    skelFile: 'Portraits_Rebecca.skel',
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'WOOOII {name}!! DENGAR YA, LO ITU TOP TIER! KALO ADA YANG BERANI BIKIN LO DOWN, SINI KASIH TAU GUE BIAR GUE BERESIN!!',
    praises: {
      tired: [
        'HOI {name}!! Tampang capek lo keliatan sampe ujung koridor tau nggak?! Udah, rebahan dulu sana! Lo udah banting tulang seharian kayak jagoan—sekarang waktunya lo santai kayak bos!',
        'Denger ya, {name}, bahkan senjata paling garang pun bisa overheat kalo dipaksa terus! Lo udah keren banget hari ini, nggak ada yang boleh protes kalo lo mau istirahat. Titik!'
      ],
      work: [
        'HAHAHA GILA SIH {name}!! Kelar juga akhirnya! Gue udah tahu lo bukan kaleng-kaleng! Sini tos dulu—lo barusan ngehajar kerjaan lo sampai rata tanah, MANTAP BANGET!',
        'BOOM! Tuntas! {name}, lo beneran nge-carry hari ini kayak legenda! Kalo di Night City, nama lo udah masuk menu minuman spesial tuh—keren parah!'
      ],
      boost: [
        'EH {name}, sini liat gue! Lo tuh keren, tangguh, dan asyik banget orangnya! Heran deh, di akademi sopan begini ternyata ada juga orang se-solid lo. Jangan pernah ngerasa kecil, paham?!',
        'Kalo suatu hari lo lupa seberapa gokilnya diri lo sendiri, balik lagi ke sini biar gue teriakin ke muka lo langsung: {name}, LO ITU JUARA! Nggak ada debat!'
      ]
    }
  }
];

window.STARTORCH_MASCOT_LINES = [
  'Semangat teruuus!! ♪',
  'Kamu keren hari ini! ✨',
  'Jangan lupa minum air ya~ 💧',
  'Startorch bangga sama kamu! 🎓',
  'Encore buat {name}!! 🌟',
  'Klik aku lagi kalau butuh boost! 💖'
];

window.STARTORCH_AWARDS = [
  '🏆 Gelar: Bintang Paling Bersinar di Startorch Academy',
  '🌟 Gelar: Resonator Terkuat Penggerak Obor Lahai-Roi',
  '🎵 Gelar: VIP Encore Favorit Fleet Snowfluff',
  '✨ Gelar: Anomali Positif 99,9% Versi Professor Mornye',
  '🎓 Gelar: Murid Teladan Paling Layak Dapat Istirahat & Jajan'
];
