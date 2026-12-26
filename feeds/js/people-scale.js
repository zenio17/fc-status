// Match head scale through crop and placement; original images are not modified.
const clubPortraitFrames = {
  "62a5e669507bbf3c59b125cd.webp": [103,-2,-9,"#ddd"],
  "6a3c0ad73fce1685b4661df8.webp": [103,-2,-9,"#ddd"],
  "668d19c7fbfbe247668b792c.webp": [134,-18,-11,"#777"],
  "6b13c7761bf82def8103a17f.webp": [100,0,0,"#ddd"],
  "62581e4a1b88043ec50042aa.webp": [146,-24,-19,"#777"],
  "692b4357d8588b40db378ac7.webp": [124,-12,-6,"#777"],
  "vardanyan.png": [
    188.5,
    -43.23,
    1.97,
    "#bcbcc1"
  ],
  "pilshchikov.png": [
    188.5,
    -43.25,
    2.98,
    "#bcbcc1"
  ],
  "coach-khromin-v2.svg": [
    139.59,
    -19.39,
    10.35,
    "#bcbcc1"
  ],
  "admin-portrait.png": [
    220.61,
    -61.52,
    4.21,
    "#c2ada7"
  ],
  "6679797df19bb4adeec8437c.png": [
    84.88,
    3.17,
    9.44,
    "#e1dfde"
  ],
  "6ac51b453091c35fc14468b7.png": [
    80.0,
    10.75,
    9.79,
    "#bcbcc1"
  ],
  "63b29f9babc77d48d53c3294.png": [
    117.55,
    -21.02,
    9.69,
    "#bcbcc1"
  ],
  "64db7aa82caca369371cdb7f.png": [
    72.34,
    19.36,
    10.32,
    "#bcbcc1"
  ],
  "6b0ab4a3d0361e0621e61889.png": [
    106.67,
    -15.71,
    9.48,
    "#bcbcc1"
  ],
  "653668469d1edbb89ca43622.png": [
    83.9,
    7.07,
    10.22,
    "#bcbcc1"
  ],
  "625bcb6e852785107a865f9c.png": [
    101.18,
    0.59,
    9.12,
    "#bcbcc1"
  ],
  "nikitin.png": [
    103.64,
    -1.82,
    10.27,
    "#bcbcc1",
    65.45,
    56.82,
    7.09
  ],
  "653a35b7086de968e8a8d784.png": [
    96.17,
    4.89,
    9.64,
    "#bcbcc1"
  ],
  "6895f38b1bb41d33dadcffe8.png": [
    111.82,
    -20.0,
    9.55,
    "#bcbcc1"
  ],
  "69184760acd22ab4b7061bd4.png": [
    113.17,
    -6.59,
    10.22,
    "#bcbcc1"
  ],
  "6824b718f46fef757d231d6b.png": [
    84.0,
    7.0,
    9.4,
    "#bcbcc1"
  ],
  "64aeaf58d359cb36388a9418.png": [
    97.6,
    4.4,
    9.72,
    "#bcbcc1"
  ],
  "63516fecaa6d637b5367de58.jpeg": [
    121.78,
    -8.67,
    4.6,
    "#c9c9c9"
  ],
  "inline-shamonin.webp": [
    108.57,
    -0.48,
    10.24,
    "#bcbcc1"
  ],
  "6469ee7c0321f34519681c9f.png": [
    80.95,
    6.19,
    10.24,
    "#bcbcc1"
  ],
  "62a5e669507bbf3c59b125cd.png": [
    98.18,
    -0.18,
    10.42,
    "#bcbcc1"
  ],
  "6a55fbd28787d479dcefbfef.png": [
    76.23,
    13.02,
    10.4,
    "#bcbcc1"
  ],
  "6a3c0ad73fce1685b4661df8.png": [
    92.44,
    2.0,
    9.58,
    "#bcbcc1"
  ],
  "68b6a0f5da17b0598c28e864.png": [
    82.14,
    5.0,
    10.43,
    "#bcbcc1"
  ],
  "6b0c2cce9b34335b8afaa6eb.jpeg": [
    120.0,
    -7.89,
    0.05,
    "#c9c9c9"
  ],
  "6377d9388100814ebda7402f.png": [
    77.6,
    11.6,
    10.36,
    "#bcbcc1"
  ],
  "655b4657bef54a7d7d031a07.png": [
    74.39,
    12.81,
    10.44,
    "#bcbcc1"
  ],
  "65f5830c5a0fc910c3741a17.png": [
    77.39,
    11.74,
    9.61,
    "#bcbcc1"
  ],
  "6a55f77dfc12e782ac83343a.jpeg": [
    99.13,
    1.3,
    4.74,
    "#c9c9c9"
  ],
  "69136878acd22ab4b7f974bf.png": [
    72.41,
    16.43,
    9.95,
    "#bcbcc1"
  ],
  "6a5773778787d479dcf207ba.png": [
    74.6,
    12.04,
    10.48,
    "#bcbcc1"
  ],
  "6a55f9e1fc12e782ac833960.png": [
    77.29,
    9.32,
    10.46,
    "#bcbcc1"
  ],
  "6a55f6238787d479dcefb51d.png": [
    74.72,
    17.55,
    10.4,
    "#bcbcc1"
  ],
  "6acfa3da1167f3507af15a34.png": [
    80.71,
    10.71,
    10.43,
    "#bcbcc1"
  ]
};
function applyClubPortraitFrame(frame) {
  const img = frame.querySelector('img');
  if (!img) return;
  const src = img.getAttribute('src');
  const key = src.startsWith('data:') ? 'inline-shamonin' : src.split('/').pop();
  const values = clubPortraitFrames[key];
  if (!values) return;
  const [width,x,y,bg,badgeX,badgeY,badgeH]=values;
  frame.classList.add('scaled-portrait');
  for(const [name,value] of [['width',width+'%'],['x',x+'%'],['y',y+'%'],['bg',bg]])
    frame.style.setProperty('--club-photo-'+name,value);
  if (badgeX!==undefined)
    for(const [name,value] of [['badge-x',badgeX],['badge-y',badgeY],['badge-h',badgeH]])
      frame.style.setProperty('--club-photo-'+name,value+'%');
}
document.querySelectorAll('#people .club-leader-portrait').forEach(applyClubPortraitFrame);
