/* ==========================================================================
   data.js — PE-LAB (Personal Experiment - Lab) // Startorch Academy
   13 Characters (incl. Denia), 156 In-Character Praises, 58 Voices, 10 BGMs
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

// 10 Official Lahai-Roi BGM tracks (Somber Starflash is main #1; lazy-loaded on play)
window.STARTORCH_BGMS = [
  { id: 'somber', title: 'Somber Starflash', tag: 'Main Theme', path: 'BGM/Somber Starflash [dqlx9Z0w6VY].mp3' },
  { id: 'class', title: 'Class Dismissed', tag: 'Campus Radio', path: 'BGM/Class Dismissed [w500-jeh-ck].mp3' },
  { id: 'future', title: 'Future as You See It', tag: 'Campus Radio', path: 'BGM/Future as You See It [t1-tBIWZ22A].mp3' },
  { id: 'gaze', title: 'Gaze Again into the Faraway', tag: 'Campus Radio', path: 'BGM/Gaze Again into the Faraway [yIfSda93zwA].mp3' },
  { id: 'quiet', title: 'Hidden in the Quiet', tag: 'Campus Radio', path: 'BGM/Hidden in the Quiet [qhzp4th8n1c].mp3' },
  { id: 'horizon', title: 'Horizon of Space', tag: 'Campus Radio', path: 'BGM/Horizon of Space [xm9XSGfv5mo].mp3' },
  { id: 'hotnight', title: 'Hot Night Inspiration', tag: 'Campus Radio', path: 'BGM/Hot Night Inspiration [XI3UOYcQ-jc].mp3' },
  { id: 'newwind', title: 'Like the New Wind', tag: 'Campus Radio', path: 'BGM/Like the New Wind [WRo0tXDlf-4].mp3' },
  { id: 'lull', title: 'Lull Before the Exam Storm', tag: 'Campus Radio', path: 'BGM/Lull Before the Exam Storm [oWv0GqqEf1M].mp3' },
  { id: 'midday', title: 'The Sound of Midday Bells', tag: 'Campus Radio', path: 'BGM/The Sound of Midday Bells [o9_4YO2B434].mp3' }
];

// 10 Fixed Fleet Snowfluff Radio tracks (locked YouTube IDs — streamed via YT IFrame API, 0 KB repo weight)
window.FLEET_SNOWFLUFF_TRACKS = [
  { id: 'fL-izkjgm14', title: 'Unwavering Startorch', tag: 'Fleet Snowfluff' },
  { id: 'bPS8Ii6Ef14', title: 'A Small Miracle', tag: 'Full Ver.' },
  { id: '78masZti800', title: 'Brand New Sky', tag: 'Fleet Snowfluff' },
  { id: 'BA5-6cVIRQQ', title: 'Paper Plane', tag: 'Aemeath EP' },
  { id: 'SeNRcGbpR4M', title: 'Fallen Petals', tag: 'Fleet Snowfluff' },
  { id: 'Oy1S_lHGIZI', title: 'Indigo Universe', tag: 'Fleet Snowfluff' },
  { id: 'sv3YtuidrQA', title: "Fleet Snowfluff's Practice Time", tag: 'Practice' },
  { id: 'lPQ2AqeMsII', title: 'The Moored Boat', tag: 'Lahai-Roi' },
  { id: 'y9TOk-1TiLE', title: 'Deadline Disco', tag: 'Campus Groove' },
  { id: 'GdKJ5FZ0KXc', title: 'A Small Miracle (Fly Toward Spring)', tag: 'Special Ver.' }
];

// Shared Rover praise bank (used by both F-Rover & M-Rover)
const ROVER_PRAISES = {
  tired: [
    'Hei {name}, kamu sudah berjalan sejauh ini—wajar banget kalau napasmu mulai berat. Duduk dulu sebentar, ya. Aku tahu betul seberapa keras kamu bertahan hari ini, dan itu sudah luar biasa.',
    'Kalau dunia terasa terlalu berisik hari ini, nggak apa-apa menepi sebentar, {name}. Kamu sudah melakukan bagianmu dengan sangat baik. Aku bangga bisa melihatmu tetap berdiri sejauh ini.',
    'Aku pernah melewati hari-hari di mana satu langkah terasa seberat gunung, {name}. Jadi percaya deh: fakta bahwa kamu masih bertahan sampai detik ini sudah jauh lebih hebat dari yang kamu kira.',
    'Istirahat bukan berarti mundur, {name}. Justru itu tanda kamu cukup bijak menjaga dirimu untuk perjalanan besok. Terima kasih sudah berjuang keras hari ini—sekarang tarik napas pelan-pelan ya.'
  ],
  work: [
    'Kerja bagus, {name}! Aku sudah melewati banyak perjalanan panjang, dan aku bisa lihat langsung kalau ketekunanmu hari ini bukan hal yang main-main. Hasilnya pasti bakal kerasa!',
    'Satu langkah lagi berhasil kamu tuntaskan, {name}. Mungkin terasa kecil di matamu, tapi di perjalanan panjang seperti ini, konsistensimu itu yang paling berharga. Keren banget!',
    'Lihat deh apa yang baru saja kamu selesaikan, {name}. Kamu nggak cuma sekadar jalan, tapi benar-benar berusaha memberi yang terbaik. Itu kualitas yang selalu bikin aku kagum.',
    'Setiap tantangan yang kamu bereskan hari ini jadi bukti betapa jauhnya kamu sudah berkembang, {name}. Aku senang banget bisa menyaksikan progresmu secara langsung!'
  ],
  boost: [
    'Kadang kita lupa seberapa jauh kita sudah melangkah sampai ada yang mengingatkan. Jadi biar aku yang bilang sekarang: kamu hebat, {name}. Kehadiranmu itu beneran berarti.',
    'Di Startorch maupun di mana pun di Solaris-3, orang sekuat dan setulus kamu selalu jadi alasan kenapa perjalanan ini layak diteruskan, {name}. Tetap percaya sama dirimu sendiri, ya!',
    'Kamu punya sesuatu yang nggak bisa digantikan siapa pun, {name}: caramu tetap peduli dan tetap melangkah meski situasinya nggak selalu gampang. Aku respek banget sama kamu.',
    'Kalau suatu hari kamu merasa ragu sama langkahmu sendiri, ingat kata-kataku ya, {name}: aku sudah bertemu banyak Resonator hebat, dan kamu jelas pantas berdiri sejajar dengan mereka!'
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
    elementTag: 'Fusion · Idol',
    thumbnail: 'thumbnail/T_IconRoleHead256_Aemeth_UI.avif',
    accent: '#ff6ba9',
    accent2: '#38bdf8',
    bgId: 'square',
    spineDir: 'L2D/Aemeth',
    atlasFile: 'Portraits_Aimisi.atlas',
    skelFile: 'Portraits_Aimisi.skel',
    voices: {
      intro: 'Voice/Aemeth V/play_favor_word_aimisi_sys_introduction_ja.opus',
      lines: [
        'Voice/Aemeth V/play_favor_word_aimisi_sys_gacha_ja.opus',
        'Voice/Aemeth V/play_favor_word_aimisi_sys_jointeam_01_ja.opus',
        'Voice/Aemeth V/play_favor_word_aimisi_sys_jointeam_02_ja.opus',
        'Voice/Aemeth V/play_favor_word_aimisi_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.04, fullYOffset: 0.02 },
    overdriveLine: 'ENCORE UNTUK {name}!! ♪ Semua lampu panggung Startorch hari ini nyala khusus buat kamu! Kamu keren bangeeet!!',
    praises: {
      tired: [
        'Hei, hei, {name}! Tarik napas pelan-pelan dulu, ya~♪ Bahkan lagu paling megah pun butuh jeda istirahat biar melodinya makin indah. Kamu udah bertahan keren banget hari ini!',
        'Sini duduk dulu, {name}! Aku bikinin pesawat kertas buat nerbangin semua capekmu jauh-jauh~ Kamu nggak harus selalu tampil sempurna, udah sampai titik ini aja kamu udah luar biasa!',
        'Pundakmu keliatan berat banget tuh, {name}... Yuk istirahat dulu di bangku Startorch Square sambil dengerin lagu pelan~♪ Kamu udah kasih versi terbaikmu hari ini, aku bangga banget!',
        'Psst, {name}! Kalau hari ini terasa nadanya agak sumbang dan bikin lelah, nggak apa-apa banget kok! Istirahat dulu, besok kita mulai bait baru yang jauh lebih ceria bareng-bareng~♪'
      ],
      work: [
        'WAAAH! Tepuk tangan meriah buat {name}!! ♪ Usaha kerasmu hari ini bener-bener kayak harmoni yang pas banget di nada puncak—keren maksimal, bikin aku ikut semangat!',
        'Lihat deh progresmu, {name}! Setiap langkah kecil yang baru aja kamu beresin itu kayak not musik yang nyatu jadi lagu hebat. Kalau ada panggung apresiasi, kamu pasti dapat standing ovation!',
        'YEAY!! {name} baru aja ngelewatin satu babak lagi dengan gemilang! ♪ Serius deh, ngelihat kamu fokus dan tekun kayak tadi tuh rasanya pengen langsung aku buatin lagu tema khusus!',
        'Keren parah, {name}! Dari awal aku udah yakin banget kamu bisa beresin itu! Jangan lupa kasih hadiah kecil buat dirimu sendiri ya—juara panggung hari ini wajib dirayain~✨'
      ],
      boost: [
        'Psst, {name}! Tau nggak sih, cahaya yang kamu bawa hari ini tuh lebih terang dari lampu konser Fleet Snowfluff?! Jangan pernah raguin dirimu sendiri, oke? Kamu spesial banget~♪',
        'Kalau hari ini ada penghargaan "Bintang Paling Bikin Adem di Startorch", aku langsung lempar confetti buat {name}! Terus bersinar pakai caramu sendiri ya, aku selalu jadi fans nomer satumu!',
        'Hei {name}, dengerin baik-baik ya: dunia ini jauh lebih seru dan hangat gara-gara ada kamu di dalamnya! Kamu keren, kamu berharga, dan aku selalu dukung kamu 1000%~♪',
        'Setiap kali kamu tersenyum atau tetap melangkah maju, rasanya kayak dengerin chorus favorit yang nggak pernah bikin bosan, {name}! Kamu beneran keren banget, jangan lupa itu ya!'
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
    elementTag: 'Fusion · Astral',
    thumbnail: 'thumbnail/T_IconRoleHead256_Mornye_UI.avif',
    accent: '#f97316',
    accent2: '#fbbf24',
    bgId: 'spacetrek',
    spineDir: 'L2D/Mornye L2D',
    atlasFile: 'Portraits_Moning.atlas',
    skelFile: 'Portraits_Moning.skel',
    voices: {
      intro: 'Voice/Mornye V/play_favor_word_moning_sys_introduction_ja.opus',
      lines: [
        'Voice/Mornye V/play_favor_word_moning_sys_gacha_ja.opus',
        'Voice/Mornye V/play_favor_word_moning_sys_jointeam_01_ja.opus',
        'Voice/Mornye V/play_favor_word_moning_sys_jointeam_02_ja.opus',
        'Voice/Mornye V/play_favor_word_moning_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'E-eh?! {name}, aku baru saja memverifikasi spektrum resonansimu dan... hasilnya anomali positif 99,9%! M-maksudku... kamu luar biasa sekali!',
    praises: {
      tired: [
        'E-eh, {name}... maaf kalau aku agak canggung mengatakannya. Berdasarkan observasi singkatku, tingkat kelelahan kognitifmu sudah mendekati ambang batas... j-jadi tolong istirahat dulu, ya. Ketahananmu hari ini sudah melampaui ekspektasi empiris mana pun.',
        'U-um, {name}... bahkan instrumen pemetaan astral paling presisi pun butuh siklus kalibrasi ulang supaya tidak mengalami degradasi termal. Kamu sudah bekerja sangat keras... boleh kok berhenti sejenak. Aku... menghargai usahamu.',
        'M-maaf mengganggu, {name}... dari indikator gesturmu, cadangan energimu tampak berada di bawah garis ekuilibrium. Jangan paksakan output konstan terus-menerus, ya... istirahatmu hari ini 100% terjustifikasi secara ilmiah. Dan... aku mengkhawatirkanmu.',
        'A-anu, {name}... kalau sistem neural terus dibebani tanpa fase pemulihan, efisiensinya justru turun. Kamu sudah bertahan sangat lama hari ini... j-jadi tolong pejamkan mata sebentar. Kamu hebat sekali sudah sampai sejauh ini.'
      ],
      work: [
        '{name}, aku sempat meninjau progresmu dan... kurva efisiensi serta ketekunanmu barusan jauh melampaui standar deviasi rata-rata! E-eh, maksudku dalam bahasa biasa... kamu hebat sekali. Sungguh, aku kagum.',
        'Hipotesisku ternyata tepat, {name}. Dengan margin eror nyaris nol, dedikasi yang kamu tunjukkan hari ini membuktikan potensi luar biasa di dalam dirimu... m-maaf kalau terdengar terlalu teknis, aku cuma mau bilang: kerja bagus sekali!',
        'L-luar biasa, {name}... vektor momentum kerjamu tadi sangat konsisten dan terstruktur! Kalau ini dicatat dalam jurnal observasi Spacetrek Collective, hasilnya pasti diklasifikasikan sebagai terobosan impresif... e-eh, kamu beneran keren kok!',
        'Aku baru saja melakukan evaluasi kecil terhadap pencapaianmu hari ini, {name}... dan variabel ketekunanmu benar-benar mengagumkan. M-maksudku, aku ikut senang sekali melihat usahamu membuahkan hasil!'
      ],
      boost: [
        'A-anu, {name}... kalau aku memetakan semua bintang di atas Lahai-Roi, resonansi yang kamu pancarkan hari ini adalah titik referensi yang paling stabil sekaligus paling hangat. T-tolong jangan lupakan betapa berharganya dirimu, ya.',
        'Secara statistik, probabilitas menemukan seseorang sekuat dan segigih {name} itu sangat kecil... j-jadi menurut data—dan menurut perasaanku sendiri—kamu benar-benar istimewa. A-aku serius mengatakannya!',
        'E-eh, jangan meremehkan dirimu sendiri, {name}! Berdasarkan data longitudinal sejak aku mengenalmu, dampak positif kehadiranmu itu jauh lebih besar daripada yang bisa diukur kalkulasi apa pun... u-um, terima kasih sudah menjadi dirimu sendiri.',
        'Kalau suatu saat keraguanmu muncul seperti noise pada spektrum frekuensi, ingat saja kesimpulanku hari ini, {name}: kamu cerdas, kamu tangguh, dan kamu sangat layak dibanggakan. I-itu kesimpulan final, tidak bisa dibantah!'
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
    elementTag: 'Spectro · Skater',
    thumbnail: 'thumbnail/T_IconRoleHead256_Lynae_UI.avif',
    accent: '#eab308',
    accent2: '#38bdf8',
    bgId: 'teaching',
    spineDir: 'L2D/Lynae',
    atlasFile: 'Portraits_Linnai.atlas',
    skelFile: 'Portraits_Linnai.skel',
    voices: {
      intro: 'Voice/Lynae V/play_favor_word_linnai_sys_introduction_ja.opus',
      lines: [
        'Voice/Lynae V/play_favor_word_linnai_sys_gacha_ja.opus',
        'Voice/Lynae V/play_favor_word_linnai_sys_jointeam_01_ja.opus',
        'Voice/Lynae V/play_favor_word_linnai_sys_jointeam_02_ja.opus',
        'Voice/Lynae V/play_favor_word_linnai_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.15, fullScale: 1.04, fullYOffset: 0.02 },
    overdriveLine: 'YOOO {name}!! Baru meluncur lewat koridor langsung keliatan aura juara kamu! Gas terus, aku selalu di barisan depan buat nge-hype kamu!',
    praises: {
      tired: [
        'Hei {name}, rem dulu bentar dong! Bahkan roller-skate paling kenceng pun butuh ngerem biar nggak selip. Lo udah keren banget ngehadepin hari ini—sekarang tarik napas, santai dulu, sisanya bisa lanjut nanti!',
        'Wajah capek gitu tetep keliatan tangguh, tahu nggak, {name}? Serius deh, kamu udah ngelewatin banyak hal hari ini tanpa nyerah. Istirahat yang bener ya, besok kita gas lagi bareng!',
        'Woy {name}, stop dulu nge-push diri sendiri! Kamu udah cetak skor tinggi buat ketahanan hari ini. Ambil minuman dingin, nyender bentar—kamu berhak banget buat recharge!',
        'Capek itu bukti kalau kamu beneran berusaha, bukan cuma duduk manis, {name}. Aku tahu rasanya nahan beban sendirian, jadi kali ini biarin aku bilang: kamu udah hebat banget, yuk istirahat!'
      ],
      work: [
        'BOOM! Kelar juga kan, {name}?! Aku udah nebak dari awal kalau kamu pasti bisa ngeberesin itu dengan mulus! Fokus dan niatmu tadi bener-bener kelas atas, respect maksimal!',
        'Gila sih, {name}, kamu ngejalanin semuanya rapi banget kayak baru nge-grind rail tanpa goyah sedikit pun! Keren parah—kasih hadiah kecil buat diri sendiri hari ini, kamu pantas banget dapetinnya!',
        'NICE ONE, {name}! Lihat deh betapa cepat dan cekatannya kamu tadi! Kalau ada kelas "Cara Jadi Keren Tanpa Banyak Drama", kamu udah pasti lulus dengan nilai A+!',
        'Tuntas juga akhirnya, {name}! Aku suka banget lihat orang yang kalau udah niat langsung jalan terus kayak kamu. Kerja bagus banget hari ini—high five dulu dong! ✋'
      ],
      boost: [
        'Dengerin aku baik-baik ya, {name}: vibe kamu hari ini tuh 10/10! Nggak semua orang punya nyali dan ketulusan kayak kamu. Jadi angkat dagu dikit dong—Startorch beruntung banget ada kamu di sini!',
        'Kalau ada yang bikin kamu ragu sama kemampuanmu sendiri, bilang ke aku, {name}! Aku saksi hidup betapa kerennya kamu. Kamu jauh lebih kuat daripada yang kamu kira!',
        'Jujur ya, {name}, punya orang se-solid kamu di kampus ini bikin hari-hari terasa jauh lebih cerah. Kamu nggak perlu jadi orang lain—versi asli kamu udah keren banget!',
        'Hei {name}, pengingat singkat dari aku: kamu punya gaya, kamu punya tekad, dan kamu punya hati yang keren. Jangan sampai lupa seberapa hebat dirimu sendiri ya!'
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
    elementTag: 'Aero · Friendly',
    thumbnail: 'thumbnail/T_IconRoleHead256_Sigrika_UI.avif',
    accent: '#10b981',
    accent2: '#84cc16',
    bgId: 'culinary',
    spineDir: 'L2D/Sigrika',
    atlasFile: 'Portraits_Xigelika.atlas',
    skelFile: 'Portraits_Xigelika.skel',
    voices: {
      intro: 'Voice/Sigrika V/play_favor_word_xigelika_sys_introduction_ja.opus',
      lines: [
        'Voice/Sigrika V/play_favor_word_xigelika_sys_gacha_ja.opus',
        'Voice/Sigrika V/play_favor_word_xigelika_sys_jointeam_01_ja.opus',
        'Voice/Sigrika V/play_favor_word_xigelika_sys_jointeam_02_ja.opus',
        'Voice/Sigrika V/play_favor_word_xigelika_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Hehe, ketemu juga sama bintang kampus hari ini! {name}, kamu keren banget lho—ayo nanti kita rayain bareng di Culinary Station!',
    praises: {
      tired: [
        'Hei {name}, sini istirahat bareng aku dulu yuk! Kelihatan banget kamu udah berjuang habis-habisan hari ini. Nggak usah buru-buru, kamu udah melakukan yang terbaik dan aku bangga banget lihat usahamu!',
        'Capek ya, {name}? Wajar kok, soalnya kamu selalu kasih tenaga penuh buat hal-hal yang kamu peduliin! Yuk minum air dulu, lepasin pundaknya—hari ini kamu udah hebat banget!',
        'Duduk dulu di sini, {name}! Nanti aku temenin ngobrol santai atau diem-dieman nyaman juga boleh. Kamu udah melewati hari yang panjang dengan luar biasa, sekarang giliran kamu dimanjain istirahat!',
        'Jangan lupa sayangin dirimu sendiri ya, {name}! Kamu udah kuat banget dari pagi sampai sekarang. Tarik napas dalam-dalam, hembusin pelan—semuanya aman kok, kamu udah keren banget!'
      ],
      work: [
        'Wah, mantap banget, {name}! Eksekusimu tadi bener-bener rapi dan penuh semangat! Rasanya selalu menyenangkan lihat orang yang tekun kayak kamu berhasil ngelewatin targetnya!',
        'Keren, {name}! Satu lagi tantangan berhasil kamu taklukin dengan gaya kamu sendiri. Jujur aku senang banget lihat progresmu—keep it up, tapi jangan lupa senyum juga ya!',
        'Yey, berhasil lagi!! {name}, aku salut banget sama konsistensimu hari ini! Kamu ngerjainnya dengan sepenuh hati, dan itu kelihatan banget dari hasilnya. Ayo traktir diri sendiri camilan enak!',
        'Tuh kan, aku bilang juga apa—{name} pasti bisa! Langkah demi langkah yang kamu selesain hari ini bener-bener bikin aku ikut termotivasi. Keren banget sih kamu!'
      ],
      boost: [
        'Tau nggak, {name}? Tiap kali ngobrol atau lihat kamu beraksi, rasanya kayak dapet angin segar! Kamu itu suportif, tangguh, dan punya aura positif yang bikin orang sekitar ikut nyaman!',
        'Hey {name}, cuma mau mastiin kamu tahu: kamu itu jauh lebih keren dari yang kamu bayangin! Kalau butuh teman cerita atau partner semangat, aku selalu siap nemenin kapan aja!',
        'Aku senang banget lho bisa kenal sama orang sehangat dan segigih {name}! Cara kamu ngejalanin hari dengan tulus itu hal yang super berharga—tetap jadi dirimu yang luar biasa ya!',
        'Kalau hari ini kamu butuh pengingat kecil biar makin pede: kamu hebat, kamu mampu, dan kehadiranmu bikin suasana Startorch jadi jauh lebih ceria, {name}! Semangat teruuus!'
      ]
    }
  },
  {
    id: 'denia',
    name: 'Denia',
    shortName: 'Denia',
    badge: 'DN',
    role: 'Department of Voidmatters · Campus Slacker',
    shortRole: 'Voidmatters',
    elementTag: 'Fusion · Gentle',
    thumbnail: 'thumbnail/T_IconRoleHead256_Denia_UI.avif',
    accent: '#fb7185',
    accent2: '#f97316',
    bgId: 'dorm',
    spineDir: 'L2D/Denia',
    atlasFile: 'Portraits_Daniya.atlas',
    skelFile: 'Portraits_Daniya.skel',
    voices: {
      intro: 'Voice/Denia V/play_favor_word_daniya_sys_introduction_ja.opus',
      lines: [
        'Voice/Denia V/play_favor_word_daniya_sys_jointeam_01_ja.opus',
        'Voice/Denia V/play_favor_word_daniya_sys_jointeam_02_ja.opus',
        'Voice/Denia V/play_favor_word_daniya_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Hoaam~ eh, lagi rame banget ya? Kalau soal {name}, aku ikut bangun deh buat tepuk tangan! Kamu tuh tulus dan keren banget, seriusan~',
    praises: {
      tired: [
        'Hoaam... hei {name}, sini deh bolos capek bareng aku sebentar~ Aku tuh ahli banget soal istirahat di tengah kuliah, jadi percaya deh: kamu udah berjuang super keras hari ini, waktunya rebahan tanpa rasa bersalah!',
        'Senyum dikit yuk, {name}... tapi kalau lagi capek banget nggak usah dipaksa juga nggak apa-apa. Aku tahu gimana rasanya terus memakai topeng kuat. Di sini kamu boleh istirahat dengan jujur—kamu udah hebat banget.',
        'Kelihatannya bahumu kaku banget ya, {name}? Yuk duduk di sudut paling adem, nggak usah mikirin tugas dulu. Hari ini kamu udah bertahan keren banget, besok baru kita lanjut pelan-pelan.',
        'Tau nggak, {name}? Kadang hal paling berani yang bisa kita lakukan waktu capek itu cuma berhenti sebentar dan bilang "aku udah cukup berusaha hari ini". Dan buatmu, itu 100% benar.'
      ],
      work: [
        'Wah~ {name} rajin banget sih?! Beda banget sama aku yang sering ketiduran di kelas Voidmatters, haha. Serius deh, ngelihat kamu bisa ngeberesin semuanya serapi itu bikin aku beneran kagum!',
        'Keren lho, {name}! Kamu nggak pernah menyerah begitu aja meskipun jalannya ribet. Kurasa kalau orang setekun kamu terus melangkah, ceritanya suatu hari pasti punya akhir yang indah, kan?',
        'Yeay, selesai juga ya, {name}~ Aku udah siapin tepuk tangan paling hangat buat kamu! Usahamu hari ini mungkin kelihatan sederhana, tapi di mataku itu beneran bersinar.',
        'Hebat banget, {name}! Aku sampai ikutan melek nih gara-gara lihat progresmu! Nanti habis ini kita cari camilan enak di kampus ya—kamu pantas banget dapat hadiah!'
      ],
      boost: [
        'Hehe, {name}, kali ini senyumku 100% asli tanpa latihan di depan cermin lho—soalnya lihat orang sehangat dan segigih kamu tuh beneran bikin hati adem. Kamu hebat banget!',
        'Di akademi sebesar Startorch ini, gampang banget merasa kecil... tapi percayalah, {name}, kehadiranmu itu beneran nyata dan berharga buat orang-orang di sekitarmu. Termasuk buat aku.',
        'Kalau hari ini terasa agak mendung, ingat kata-kataku ya, {name}: selama kamu nggak menyerah pada dirimu sendiri, selalu ada hari baik yang menunggumu. Dan kamu udah melakukannya dengan luar biasa!',
        'Aku ikut banyak banget klub di kampus, tapi kalau ada "Klub Penggemar {name}", aku daftar paling depan deh~ Kamu keren, baik, dan jauh lebih kuat daripada yang kamu kira!'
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
    elementTag: 'Spectro · Doctor',
    thumbnail: 'thumbnail/T_IconRoleHead256_Luuk_UI.avif',
    accent: '#38bdf8',
    accent2: '#f59e0b',
    bgId: 'nursing',
    spineDir: 'L2D/Luuk',
    atlasFile: 'Portraits_Luhesi.atlas',
    skelFile: 'Portraits_Luhesi.skel',
    voices: {
      intro: 'Voice/Luuk V/play_favor_word_luhesi_sys_introduction_ja.opus',
      lines: [
        'Voice/Luuk V/play_favor_word_luhesi_sys_jointeam_01_ja.opus',
        'Voice/Luuk V/play_favor_word_luhesi_sys_jointeam_02_ja.opus',
        'Voice/Luuk V/play_favor_word_luhesi_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.16, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Tenang saja, {name}. Dari sudut pandang medis maupun pribadi, ketangguhanmu hari ini layak mendapat apresiasi tertinggi. Jangan lupa minum air hangat, ya.',
    praises: {
      tired: [
        'Boleh aku periksa sebentar, {name}? Bukan luka fisik—hanya rasa lelah yang kamu simpan diam-diam di balik senyummu. Kamu sudah bertahan sangat kuat hari ini. Sekarang, izinkan dirimu beristirahat dengan tenang.',
        'Tidak perlu memaksakan diri agar selalu terlihat baik-baik saja, {name}. Fakta bahwa kamu tetap melangkah meski lelah sudah cukup membuktikan betapa tangguhnya hatimu. Duduklah dulu, aku siapkan teh hangat.',
        'Denyut lelahmu terdengar jelas bagiku, {name}. Kamu sudah memikul banyak hal hari ini dengan sangat sabar. Sebagai dokter UKS, aku meresepkan istirahat tanpa rasa bersalah—kamu sudah bekerja lebih dari cukup.',
        'Melepaskan penat sejenak bukan kelemahan, {name}. Tubuh dan pikiranmu sudah bekerja keras menemanimu sejauh ini. Beri dirimu jeda, ya—aku tahu kamu sudah melakukan yang terbaik.'
      ],
      work: [
        'Kerja yang sangat rapi, {name}. Aku tahu berapa banyak energi dan kesabaran yang kamu curahkan untuk menyelesaikan ini. Kamu pantas merasa bangga—dan setelah ini, pastikan jam tidurmu terjaga ya.',
        'Setiap kemajuan yang kamu buat hari ini terekam jelas, {name}. Kedisiplinanmu dalam menghadapi tekanan tanpa kehilangan ketenangan adalah kualitas yang jarang dimiliki orang lain. Sangat mengagumkan.',
        'Hasil yang memuaskan, {name}. Tidak banyak orang yang mampu tetap fokus dan teliti di saat lelah mulai datang. Kamu melakukannya dengan luar biasa—sekarang jangan lupa minum air dan regangkan bahumu.',
        'Aku selalu terkesan melihat ketekunanmu, {name}. Kamu menyelesaikan tanggung jawabmu tanpa keluhan yang tak perlu, dan hasilnya berbicara sendiri. Pekerjaan yang sangat baik.'
      ],
      boost: [
        'Aku terbiasa membaca hal-hal yang tak terucap dari seseorang, {name}. Dan yang kulihat darimu adalah ketulusan serta keteguhan yang luar biasa. Percayalah, kehadiranmu membawa ketenangan bagi banyak orang.',
        'Jika suatu hari kamu merasa usahamu tidak terlihat, ingatlah bahwa aku memperhatikannya, {name}. Kamu adalah pribadi yang sangat berharga—jaga dirimu baik-baik, ya.',
        'Ketangguhan sejati tidak selalu berisik, {name}. Caramu tetap lembut namun teguh menghadapi hari demi hari adalah sesuatu yang sangat langka dan patut dihargai.',
        'Di ruang perawatan ini aku sering melihat orang yang ragu pada dirinya sendiri. Tapi tentangmu, {name}, aku yakin sepenuhnya: kamu jauh lebih kuat dan lebih berharga daripada yang kamu sadari.'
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
    elementTag: 'Glacio · Principal',
    thumbnail: 'thumbnail/T_IconRoleHead256_Lucilla_UI.avif',
    accent: '#60a5fa',
    accent2: '#a78bfa',
    bgId: 'rabelle',
    spineDir: 'L2D/Lucilla',
    atlasFile: 'Portraits_LuoSeLa.atlas',
    skelFile: 'Portraits_LuoSeLa.skel',
    voices: {
      intro: 'Voice/Lucilla V/play_favor_word_luosela_sys_introduction_ja.opus',
      lines: [
        'Voice/Lucilla V/play_favor_word_luosela_sys_gacha_ja.opus',
        'Voice/Lucilla V/play_favor_word_luosela_sys_jointeam_01_ja.opus',
        'Voice/Lucilla V/play_favor_word_luosela_sys_jointeam_02_ja.opus',
        'Voice/Lucilla V/play_favor_word_luosela_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.16, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Oh? Seluruh akademi sedang membicarakanmu rupanya, {name}. Sebagai Kepala Sekolah, aku dengan resmi menyatakan: kamu kebanggaan Startorch hari ini.',
    praises: {
      tired: [
        'Hmm, bahumu tampak sedikit berat hari ini, {name}. Sebagai Kepala Sekolah, aku memberimu izin resmi—tidak, perintah resmi—untuk beristirahat sejenak. Murid sebaik dirimu sudah berjuang lebih dari cukup hari ini.',
        'Jangan biarkan kelelahan memudarkan kilau matamu, {name}. Aku selalu mengamati langkahmu dari jauh, dan keteguhanmu menghadapi hari yang berat ini sungguh membuatku terkesan.',
        'Bahkan bintang paling terang di langit Lahai-Roi pun butuh malam yang tenang agar cahayanya terasa utuh, {name}. Beristirahatlah—ketangguhanmu hari ini sudah lebih dari layak mendapat penghormatan.',
        'Oh? Masih memaksakan diri padahal energimu hampir habis, {name}? Hehe, dedikasimu memang mengagumkan, tapi aku lebih suka melihat murid terbaikku tetap sehat. Istirahatlah dulu, ya.'
      ],
      work: [
        'Sungguh hasil yang memuaskan, {name}. Tidak banyak yang mampu menjaga kualitas sekaligus ketenangan seperti yang baru saja kamu tunjukkan. Startorch Academy jelas memilih orang yang tepat.',
        'Bagus sekali, {name}. Aku suka melihat seseorang yang tidak berhenti hanya pada "cukup baik", tapi terus menyalakan obor rasa ingin tahunya. Teruslah melangkah—masa depanmu tampak sangat menarik.',
        'Impresif, {name}. Cara kamu menuntaskan tantangan hari ini menunjukkan kecerdasan sekaligus kedewasaan yang jarang terlihat. Kalau ada papan kehormatan hari ini, namamu jelas berada di urutan teratas.',
        'Fufu, ternyata kamu berhasil melampaui ekspektasiku lagi, {name}. Kerja keras yang elegan dan tanpa celah—terimalah pujian resmi dari Kepala Sekolah Startorch Academy.'
      ],
      boost: [
        'Menarik sekali... semakin lama aku memperhatikanmu, semakin jelas betapa uniknya potensimu, {name}. Jangan pernah mengecilkan dirimu sendiri; dunia ini terlalu sempit untuk meremehkan seseorang sepertimu.',
        'Jika kamu butuh pengakuan resmi hari ini, terimalah ini langsung dariku, {name}: kamu unggul, kamu tangguh, dan kamu layak mendapatkan tepuk tangan terbaik dari seluruh Lahai-Roi.',
        'Banyak orang mengejar pengakuan dengan tergesa-gesa, tapi kamu cukup menjadi dirimu sendiri dan cahayamu sudah tak terbantahkan, {name}. Sungguh mempesona.',
        'Ingatlah satu hal, {name}: di Startorch Academy, kita menjaga api pengetahuan—dan semangat yang ada dalam dirimu adalah salah satu nyala terbaik yang pernah kusaksikan.'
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
    elementTag: 'Havoc · Enigmatic',
    thumbnail: 'thumbnail/T_IconRoleHead256_Chisa_UI.avif',
    accent: '#c026d3',
    accent2: '#fb7185',
    bgId: 'archive',
    spineDir: 'L2D/Chisa L2D',
    atlasFile: 'Portraits_Qianxiao.atlas',
    skelFile: 'Portraits_Qianxiao.skel',
    voices: {
      intro: 'Voice/Chisa V/play_favor_word_qianxiao_sys_introduction_ja.opus',
      lines: [
        'Voice/Chisa V/play_favor_word_qianxiao_sys_gacha_ja.opus',
        'Voice/Chisa V/play_favor_word_qianxiao_sys_jointeam_01_ja.opus',
        'Voice/Chisa V/play_favor_word_qianxiao_sys_jointeam_02_ja.opus',
        'Voice/Chisa V/play_favor_word_qianxiao_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Bahkan jika waktu berputar seribu kali lagi, {name}, keteguhanmu hari ini akan tetap menjadi hal yang paling patut dikenang.',
    praises: {
      tired: [
        'Waktu terkadang terasa terlalu kejam dan terburu-buru ya, {name}... tapi kamu tetap bertahan sampai detik ini. Pejamkan mata sebentar saja. Kamu sudah melewati bagian tersulitnya dengan sangat baik.',
        'Aku sudah menyaksikan banyak siklus berlalu, {name}, dan aku tahu betapa melelahkannya terus bertahan. Jadi izinkan aku mengatakannya dengan pelan: kamu hebat sekali karena masih tetap di sini.',
        'Saat semuanya terasa terlalu berat, kamu tidak harus selalu menjadi yang paling kuat, {name}. Istirahatlah di sini sebentar—suara dunia bisa menunggu, tapi ketenanganmu jauh lebih penting.',
        'Hari ini mungkin panjang dan sunyi, {name}, namun setiap helaan napasmu yang tak menyerah itu sangat berarti. Terima kasih sudah bertahan sejauh ini.'
      ],
      work: [
        'Setiap benang usaha yang kamu rajut hari ini akhirnya terhubung dengan indah, {name}. Mungkin tidak semua orang menyadari proses sunyimu, tapi aku melihatnya—dan itu luar biasa.',
        'Langkahmu hari ini tenang, namun pasti, {name}. Menyelesaikan apa yang telah dimulai di tengah segala kebisingan adalah bentuk kekuatan yang sangat indah. Terima kasih sudah berjuang.',
        'Apa yang baru saja kamu tuntaskan bukan sekadar tugas biasa, {name}; itu adalah bukti bahwa kamu tidak mudah digoyahkan oleh keraguan. Kerja yang sangat indah.',
        'Perlahan tapi pasti, kamu terus melangkah maju melampaui dirimu yang kemarin, {name}. Melihat ketekunanmu seperti ini selalu memberi rasa tenang yang aneh namun hangat.'
      ],
      boost: [
        'Aneh ya... setiap kali melihatmu, ada perasaan hangat yang terasa sangat familier, {name}. Kamu punya keteguhan yang lembut tapi tak mudah patah. Jangan pernah lupa betapa istimewanya itu.',
        'Di antara begitu banyak hal yang mudah berubah di dunia ini, ketulusanmu adalah sesuatu yang sangat langka, {name}. Tetaplah menjadi dirimu—itu sudah lebih dari cukup untuk membuat dunia lebih baik.',
        'Kalau kamu bertanya-tanya apakah keberadaanmu membawa perbedaan, jawabannya iya, {name}. Bahkan di siklus yang paling suram pun, seseorang sepertimu selalu menjadi titik cahaya.',
        'Kamu memiliki hati yang jauh lebih kuat daripada yang terlihat dari luar, {name}. Jangan pernah meragukan nilai dirimu—aku sungguh-sungguh mengaguminya.'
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
    elementTag: 'Glacio · Miko',
    thumbnail: 'thumbnail/T_IconRoleHead256_Hiyuki_UI.avif',
    accent: '#38bdf8',
    accent2: '#f472b6',
    bgId: 'polar',
    spineDir: 'L2D/Hiyuki',
    atlasFile: 'Portraits_Feixue.atlas',
    skelFile: 'Portraits_Feixue.skel',
    voices: {
      intro: 'Voice/Hiyuki V/play_favor_word_feixue_sys_introduction_ja.opus',
      lines: [
        'Voice/Hiyuki V/play_favor_word_feixue_sys_gacha_ja.opus',
        'Voice/Hiyuki V/play_favor_word_feixue_sys_jointeam_01_ja.opus',
        'Voice/Hiyuki V/play_favor_word_feixue_sys_jointeam_02_ja.opus',
        'Voice/Hiyuki V/play_favor_word_feixue_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.17, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'Di bawah gugurnya sakura dan dinginnya salju, aku menyaksikan keteguhanmu, {name}. Tekad sepertimu sungguh layak menerima penghormatan terdalam.',
    praises: {
      tired: [
        'Jalan yang panjang memang kerap menguras raga dan batin, {name}. Namun ketahuilah, bertahan di tengah badai dingin tanpa kehilangan arah adalah kemuliaan tersendiri. Beristirahatlah—kamu telah berjuang dengan terhormat.',
        'Bahkan kelopak sakura pun butuh musim tenang sebelum kembali mekar, {name}. Jangan menyalahkan dirimu karena merasa letih. Hari ini, ketabahanmu sudah melampaui apa yang pantas dipuji.',
        'Letakkan bebanmu barang sejenak, {name}. Tidak ada kehormatan dalam membiarkan dirimu hancur oleh kelelahan. Kamu sudah berdiri teguh sepanjang hari—sekarang izinkan heningnya salju menenangkanmu.',
        'Aku memahami betapa beratnya memikul tekad seorang diri, {name}. Oleh karena itu, terimalah kata-kata ini dengan tenang: kamu telah bertahan dengan luar biasa, dan kamu berhak atas ketenangan malam ini.'
      ],
      work: [
        'Disiplin dan ketekunan yang baru saja kamu tunjukkan sungguh patut dihormati, {name}. Tidak banyak jiwa yang mampu menuntaskan tugasnya dengan keteguhan seperti itu. Terimalah apresiasi tulus dariku.',
        'Setiap langkah teguh yang kamu ambil hari ini sedang menempa dirimu di masa depan, {name}. Jika dirimu di hari esok dapat menoleh ke belakang, ia pasti akan berterima kasih atas usahamu sekarang.',
        'Tajam, tenang, dan tak goyah—begitulah caramu menuntaskan tantanganmu hari ini, {name}. Sungguh suatu pencapaian yang pantas dikenang.',
        'Kesungguhan yang tidak mencari pujian justru merupakan kesungguhan yang paling mulia, {name}. Apa yang baru saja kamu selesaikan menunjukkan ketangguhan karakter yang sangat mengesankan.'
      ],
      boost: [
        'Aku jarang melontarkan pujian tanpa alasan, {name}. Namun melihat jernihnya tekad di dalam dirimu, aku harus jujur: kamu memiliki kekuatan batin yang amat mengagumkan.',
        'Jangan biarkan keraguan membekukan langkahmu, {name}. Di mataku, keberanianmu untuk terus melangkah setiap hari adalah nyala api yang tak kalah hangat dari sakura yang mekar di tengah salju.',
        'Jalur yang kamu tempuh mungkin tidak selalu mudah, {name}, namun integritas dan keteguhan hatimu membuat setiap langkahmu bersinar. Tetaplah tegak—kamu sungguh luar biasa.',
        'Bila dinginnya dunia membuatmu lupa pada kekuatanmu sendiri, ingatlah penghormatanku hari ini, {name}: jiwa seteguh dirimu tak akan pernah sia-sia.'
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
    elementTag: 'Arbiter · Senior',
    thumbnail: 'thumbnail/T_IconRoleHead256_FRover_UI.avif',
    accent: '#f59e0b',
    accent2: '#14b8a6',
    bgId: 'square',
    spineDir: 'L2D/Frover',
    atlasFile: 'Portraits_Female_Skin1.atlas',
    skelFile: 'Portraits_Female_Skin1.skel',
    voices: {
      intro: null,
      lines: [
        'Voice/Frover V/play_favor_word_nvzhu_join_team_01_ja.opus',
        'Voice/Frover V/play_favor_word_nvzhu_join_team_02_ja.opus',
        'Voice/Frover V/play_favor_word_nvzhu_join_team_03_ja.opus'
      ]
    },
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
    elementTag: 'Arbiter · Senior',
    thumbnail: 'thumbnail/T_IconRoleHead256_MRover_UI.avif',
    accent: '#0ea5e9',
    accent2: '#f59e0b',
    bgId: 'teaching',
    spineDir: 'L2D/Mrover',
    atlasFile: 'PortraitsMale_Skin1.atlas',
    skelFile: 'PortraitsMale_Skin1.skel',
    voices: {
      intro: null,
      lines: [
        'Voice/Mrover V/play_favor_word_nanzhu_join_team_01_ja.opus',
        'Voice/Mrover V/play_favor_word_nanzhu_join_team_02_ja.opus',
        'Voice/Mrover V/play_favor_word_nanzhu_join_team_03_ja.opus'
      ]
    },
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
    elementTag: 'Spectro · Netrunner',
    thumbnail: 'thumbnail/T_IconRoleHead256_Lucy_UI.avif',
    accent: '#a855f7',
    accent2: '#22d3ee',
    bgId: 'freight',
    spineDir: 'L2D/Lucy',
    atlasFile: 'Portraits_Lucy.atlas',
    skelFile: 'Portraits_Lucy.skel',
    voices: {
      intro: 'Voice/Lucy V/play_favor_word_luxi_sys_introduction_ja.opus',
      lines: [
        'Voice/Lucy V/play_favor_word_luxi_sys_jointeam_01_ja.opus',
        'Voice/Lucy V/play_favor_word_luxi_sys_jointeam_02_ja.opus',
        'Voice/Lucy V/play_favor_word_luxi_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.16, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: '...Hmph. Aku nggak biasa ikut keramaian begini, tapi khusus buat {name}, pengecualian deh. Kamu beneran solid. Jangan sampai kehilangan mimpimu.',
    praises: {
      tired: [
        'Hei, {name}... matikan dulu semua layar di kepalamu sebentar. Di Night City, orang yang terus memaksa tanpa jeda nggak bertahan lama. Kamu udah bertahan hebat hari ini—istirahat, ya.',
        'Nggak usah pura-pura kuat di depanku, {name}. Aku tahu rasa capek yang nggak bisa dijelasin pakai kata-kata. Tapi kamu masih di sini, nggak tumbang. Menurutku itu udah keren banget.',
        'Jack out dulu bentar, {name}. Dunia nggak akan runtuh cuma gara-gara kamu ambil waktu buat bernapas. Kamu udah ngelewatin cukup banyak hari ini—biarin dirimu tenang.',
        'Kadang aku heran lihat orang di sini yang kerja sekeras kamu, {name}. Tapi jujur... aku menghargainya. Sekarang duduk, lihat ke atas sebentar, dan istirahatlah.'
      ],
      work: [
        'Bersih. Rapi. Tanpa celah. Kalau ini misi netrunning, {name}, kamu baru aja nembus ICE paling tebal tanpa ketahuan. Serius, kerja bagus.',
        'Aku biasanya nggak gampang terkesan sama orang—apalagi orang Solaris-3 yang terlalu gampang percaya. Tapi lihat caramu ngeberesin semuanya hari ini, {name}... oke, aku akui kamu memang berkelas.',
        'Misi selesai, eksekusi mulus. Kamu nggak cuma ngomong, {name}, kamu beneran ngebuktiinnya. Kalau aku masih butuh kru yang bisa dipercaya, kamu pasti ada di daftar teratas.',
        'Nggak banyak orang yang bisa tetap dingin dan fokus kayak kamu tadi, {name}. Hasil yang bagus banget—jangan lupa rayain meski cuma sebentar.'
      ],
      boost: [
        'Tau nggak kenapa aku bisa nyaman ngobrol sama kamu, {name}? Karena kamu tulus dan nggak palsu. Di tempat asalku, orang kayak kamu lebih langka daripada tiket sekali jalan ke Bulan. Jaga diri baik-baik.',
        'Jangan biarkan siapa pun nentuin nilai dirimu, {name}. Kamu punya jalanmu sendiri, dan sejauh yang kulihat, kamu menjalaninya dengan sangat baik. Aku percaya sama kamu.',
        'Kalau aku memuji seseorang, itu artinya aku beneran serius—nggak ada basa-basi. Jadi dengerin baik-baik, {name}: kamu jauh lebih hebat dan lebih tangguh dari yang sering kamu pikirkan.',
        'Tetap jaga mimpimu, {name}. Orang sekuat kamu pantas sampai ke tempat paling terang yang kamu tuju—bahkan setinggi Bulan sekalipun.'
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
    elementTag: 'Electro · Gunner',
    thumbnail: 'thumbnail/T_IconRoleHead256_Rebecca_UI.avif',
    accent: '#ef4444',
    accent2: '#14b8a6',
    bgId: 'dorm',
    spineDir: 'L2D/Rebecca',
    atlasFile: 'Portraits_Rebecca.atlas',
    skelFile: 'Portraits_Rebecca.skel',
    voices: {
      intro: 'Voice/Rebecca V/play_favor_word_libeika_sys_introduction_ja.opus',
      lines: [
        'Voice/Rebecca V/play_favor_word_libeika_sys_gacha_ja.opus',
        'Voice/Rebecca V/play_favor_word_libeika_sys_jointeam_01_ja.opus',
        'Voice/Rebecca V/play_favor_word_libeika_sys_jointeam_02_ja.opus',
        'Voice/Rebecca V/play_favor_word_libeika_sys_jointeam_03_ja.opus'
      ]
    },
    framing: { portraitScale: 0.72, portraitYOffset: 0.14, fullScale: 1.05, fullYOffset: 0.02 },
    overdriveLine: 'WOOOII {name}!! DENGAR YA, LO ITU TOP TIER! KALO ADA YANG BERANI BIKIN LO DOWN, SINI KASIH TAU GUE BIAR GUE BERESIN!!',
    praises: {
      tired: [
        'HOI {name}!! Tampang capek lo keliatan sampe ujung koridor tau nggak?! Udah, rebahan dulu sana! Lo udah banting tulang seharian kayak jagoan—sekarang waktunya lo santai kayak bos!',
        'Denger ya, {name}, bahkan senjata paling garang pun bisa overheat kalo dipaksa terus! Lo udah keren banget hari ini, nggak ada yang boleh protes kalo lo mau istirahat. Titik!',
        'HEH {name}! Sini duduk! Lo pikir gue nggak liat lo udah bertahan mati-matian hari ini?! Lo hebat banget, choom! Sekarang matiin alarm, tarik selimut, recharge sampe penuh!',
        'Kalo hari ini bikin lo capek setengah mati, tenang aja—lo udah menang ronde ini karena lo nggak nyerah, {name}! Udah, sekarang giliran lo nyantai!'
      ],
      work: [
        'HAHAHA GILA SIH {name}!! Kelar juga akhirnya! Gue udah tahu lo bukan kaleng-kaleng! Sini tos dulu—lo barusan ngehajar kerjaan lo sampai rata tanah, MANTAP BANGET!',
        'BOOM! Tuntas! {name}, lo beneran nge-carry hari ini kayak legenda! Kalo di Night City, nama lo udah masuk menu minuman spesial tuh—keren parah!',
        'WHOA!! Liat tuh hasilnya!! {name}, lo beneran nggak main-main ya kalo udah serius! Gue acungin dua jempol sekaligus buat lo hari ini—TOP MARKOTOP!',
        'YESSS!! Satu lagi target kelar tanpa ampun! {name}, semangat dan nyali lo tadi bikin gue pengen teriak di tengah kampus! Lo beneran juara hari ini!'
      ],
      boost: [
        'EH {name}, sini liat gue! Lo tuh keren, tangguh, dan asyik banget orangnya! Heran deh, di akademi sopan begini ternyata ada juga orang se-solid lo. Jangan pernah ngerasa kecil, paham?!',
        'Kalo suatu hari lo lupa seberapa gokilnya diri lo sendiri, balik lagi ke sini biar gue teriakin ke muka lo langsung: {name}, LO ITU JUARA! Nggak ada debat!',
        'Serius nih, {name}, gue jarang banget nemu orang yang bikin gue langsung respect. Lo punya nyali, lo punya hati, dan lo beneran keren parah. Gas terus, choom!',
        'Siapa bilang lo nggak hebat?! Sini kenalin ke gue!! {name}, lo itu paket lengkap—keren, gigih, dan layak dapet semua hal baik hari ini. Jangan lupa senyum lebar, oke?!'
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
  'PE-LAB mendeteksi aura juara! 🧪✨',
  'Klik aku lagi kalau butuh boost! 💖'
];

window.STARTORCH_AWARDS = [
  '🏆 Gelar PE-LAB: Bintang Paling Bersinar di Startorch Academy',
  '🌟 Gelar PE-LAB: Resonator Terkuat Penggerak Obor Lahai-Roi',
  '🎵 Gelar PE-LAB: VIP Encore Favorit Fleet Snowfluff',
  '✨ Gelar PE-LAB: Anomali Positif 99,9% Versi Professor Mornye',
  '🎓 Gelar PE-LAB: Murid Teladan Paling Layak Dapat Istirahat & Jajan'
];
