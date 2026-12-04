/* ============================================================
   CONTENT · edit this file to update your website
   ------------------------------------------------------------
   • Change any text between the quotes '...'
   • To add a project, copy one { ... } block in "projects",
     paste it below, and change the title, role and YouTube id
     (the part after youtu.be/ in your link).
   • Save (Commit changes on GitHub). The site updates in ~1 min.
   ============================================================ */

window.CONTENT = {

  profile: {
    firstName: 'CHANDRA',
    lastName: 'SHEKAR',
    fullName: 'Chandra Shekar S N',
    title: 'Video Editor & Motion Graphics',
    city: 'Bengaluru',
    avatar: '' // put 'avatar.png' here once your 3D avatar is uploaded
  },

  about: {
    statement: 'I turn raw footage into stories people actually watch.',
    paragraphs: [
      'My creative journey began in 2017, designing movie posters during college. That pulled me into video editing, which I taught myself before refining my skills at Arena Animation in 2019.',
      "In 2022, while I was still building my portfolio, Surge Productions called with an offer. They'd seen my YouTube channel and hired me as an Associate Video Editor without a single test round. Over three years I grew into their post-production lead, and today I edit at AIM."
    ],
    years: 5
  },

  brands: ['HCCB', 'KUKU FM', 'SWIGGY', 'VALTECH', 'RAPIDO', 'HERITAGE', 'TATA', 'SUTHERLAND'],

  tools: [
    ['Premiere Pro', 'Editing and sound'],
    ['After Effects', 'Motion and titles'],
    ['DaVinci Resolve', 'Editing'],
    ['Photoshop', 'Thumbnails'],
    ['Blender', '3D renders'],
    ['ChatGPT', 'Scripts, ideas'],
    ['Claude', 'Planning, writing'],
    ['Higgsfield', 'AI video']
  ],

  experience: [
    { company: 'AIM', role: 'Creative video editor', dates: 'Jun 2025 to now', now: true,
      points: ['Opening videos and motion graphics for events, after movies, podcast teasers, green-screen reels and explainers',
               'Live editing at events and live switching in the PCR (production control room)'] },
    { company: 'Black and Beige', role: 'Senior video editor', dates: 'Mar to Jun 2025',
      points: ['Social media reels for Sattva and Charm N Cherish'] },
    { company: 'Surge Productions', role: 'Post-production lead and video editor', dates: 'May 2024 to Mar 2025', levelUp: true,
      points: ['Led a team of 4 to 5 editors while editing projects myself',
               'Met clients to understand their post-production needs',
               "Worked with pre-production and production so every cut matched the client's vision",
               'Planned weekly timelines and team reviews in Frame.io and Notion'] },
    { company: 'Surge Productions', role: 'Associate video editor', dates: 'Mar 2022 to May 2024',
      points: ['Video editing, motion graphics and sound design (SFX)'] }
  ],

  contact: {
    email: 'shekarsetty1998@gmail.com',
    whatsapp: '918722201580',
    phoneDisplay: '+91 87222 01580',
    youtube: 'https://youtube.com/@shekarsetty349',
    youtubeHandle: '@shekarsetty349',
    cv: 'cv.pdf'
  },

  /* filter: Ads · Corporate · Podcasts · After movies · Personal
     mode:   'edit' shows the timeline · 'lead' and 'render' play video only
     data:   name of the real-cut file in /data (leave out for a sample timeline) */
  projects: [
    { title: 'Swiggy ad', filter: 'Ads', tag: 'Ads', role: 'Post-production lead · edit, SFX and recce', mode: 'edit', cover: 'swiggy',
      videos: [{ yt: '0zoxWSbidpM', data: 'swiggy' }] },
    { title: 'Kuku FM ad', filter: 'Ads', tag: 'Ads', role: 'Recce · edit and SFX', mode: 'edit', cover: 'kuku',
      videos: [{ yt: 'v2y3ADOYydQ', data: 'kuku' }] },
    { title: 'Passing Thoughts', filter: 'Ads', tag: 'Surge Stories', role: 'Edit and sound design', mode: 'edit', cover: 'passing',
      story: "Filmed across several locations between 2022 and 2024, with long breaks between each schedule. I took on the post-production in 2025, with no script and no set flow, so I had to find the story in the edit itself. The sound design is the part I'm proudest of.",
      videos: [{ yt: 'Bnh8U0OoAGA', data: 'passing' }] },
    { title: 'Valtech', filter: 'Corporate', tag: 'Corporate', role: 'Post-production lead', mode: 'lead',
      videos: [{ yt: '8lN54Zon96M' }] },
    { title: 'Tata', filter: 'Corporate', tag: 'Corporate', role: 'Post-production lead', mode: 'lead',
      videos: [{ yt: 'qMOhijZi9_s' }] },
    { title: 'HCCB safety induction', filter: 'Corporate', tag: 'Corporate', role: 'Edit and SFX', mode: 'edit', cover: 'hccb',
      videos: [{ yt: '9eUbpdj9Uew', data: 'hccb' }] },
    { title: 'Podcast teasers', filter: 'Podcasts', tag: 'Podcasts · AIM', role: 'Teaser edits', mode: 'edit', label: 'Teaser',
      videos: [{ yt: 'nI85vjv8oJ4' }, { yt: '_HdA9OfE3W0' }, { yt: 'Xvric9_OBzM' }] },
    { title: 'After movies', filter: 'After movies', tag: 'After movies · AIM', role: 'Event after-movie edits', mode: 'edit', cover: 'after2', label: 'After movie',
      videos: [{ yt: 'W3MnXAbD5h0', data: 'after1' }, { yt: 'SnY18WaOUQc', data: 'after2' }, { yt: '4YvORry-vew' }] },
    { title: 'Teasers', filter: 'Personal', tag: 'Personal', role: 'My own trailer cuts', mode: 'edit', cover: 'teaser1', label: 'Teaser',
      story: "I love cutting my own teasers and trailers. Sometimes a film or a new trailer sparks an idea, and I can't help imagining how I'd cut it with my own twist. These are those versions.",
      videos: [{ yt: 'Mn8qizaK3YY', data: 'teaser1' }, { yt: 'IuCuVUbC93Y', data: 'teaser2' }, { yt: '0xa12lTOIEg' }] },
    { title: 'Match Cuts', filter: 'Personal', tag: 'Personal', role: 'Action-film match-cut edits', mode: 'edit', cover: 'match1', label: 'Part',
      story: 'Fan edits that weave match cuts from different action films into one continuous piece, finished with custom sound effects. Half the fun was hunting for moments that lined up.',
      videos: [{ yt: 'g5VYzEA9YZs', data: 'match1' }, { yt: 'A2nEB_3idFI', data: 'match2' }] },
    { title: 'Blender render', filter: 'Personal', tag: 'Personal · 3D', role: '3D concept and sound design', mode: 'render', cover: 'blender',
      story: 'A small 3D concept built in Blender. Using open-source assets, I created two to three scenes imagined as "leaked location shots" from an upcoming film, then added my own sound design to sell the idea.',
      videos: [{ yt: '8mA4N0Q45YY' }] }
  ]
};
