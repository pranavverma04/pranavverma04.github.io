// All site content. Edit text here and reload.
window.ME = {
  name: 'Pranav Verma',
  email: 'pranavverma4851@gmail.com',
  github: 'https://github.com/pranavverma04',
  linkedin: 'https://www.linkedin.com/in/pranav-verma-2b1330433/',
  resume: 'media/Pranav-Verma-Resume.pdf',
  chat: 'https://pranav-chat.pranavverma4851.workers.dev',   // worker/, empty = set answers only
};

window.CAPS = [
  ['Research', 'Before I build, I read the datasheets and see how others solved it. After, I test on real things: Weblyy on 8 real Delhi businesses, the drone with a restart counter in flash.'],
  ['Embedded C / C++', 'ESP32 and Arduino UNO R4. Next: STM32 bare-metal with my own register drivers.'],
  ['RTOS & Control', 'FreeRTOS tasks, a 250 Hz angle → rate PID loop, failsafes.'],
  ['Sensors & Buses', 'MPU6050, DFPlayer, SH1106 OLED over I²C, UART and PWM.'],
  ['PCB Design', 'A 30.5 mm flight controller in KiCad: STM32F411, ICM-42688, USB-C.'],
  ['Android & Web Apps', 'RC Pilot and Drone Pilot: my own Kotlin + Compose apps that drive the car and fly the drone. JavaScript and Node for the web.'],
  ['UI / UX Design', 'I design the screens of my own apps and sites, from the RC Pilot controls to this portfolio, then test them on a real phone.'],
  ['Video Editing', 'I cut reels for the AWS Student Builder Group at MAIT.'],
  ['AI-assisted workflows', 'I use AI coding tools to move faster, then check every change myself on the real board, with a multimeter and serial logs.'],
];

// Right column of the about block: what I am working towards
window.VISION = [
  ['Finish my own flight controller', 'PCB drawn in KiCad, then made, soldered and flying.'],
  ['Go bare-metal on STM32', 'My own register drivers, no Arduino layer in between.'],
  ['Train a small AI from zero', 'micrograd is done, makemore is next.'],
  ['One day: Ultron', 'The friendly version.'],
];

// Showcase folders. type: 'v' = video, 'i' = image
window.WORK = [
  {
    id: 'rc-car', title: 'RC Car', media: 'media/rc-car.mp4', poster: 'media/rc-car.jpg', type: 'v', tall: true,
    status: 'Hardware · drives',
    line: 'ESP32 car I drive from my phone over Wi-Fi.',
    stack: ['ESP32', 'C++', 'TB6612FNG', 'Kotlin', 'UDP'],
    link: 'https://github.com/pranavverma04/rc-car',
    points: [
      'ESP32 DevKit + TB6612 motor driver; the car hosts its own Wi-Fi network.',
      'RC Pilot: my own Android app with sticks and a tilt mode.',
      'Failsafe in the firmware: no command for 400 ms and the motors stop.',
      'Boot-loop bug: weak AA cells browned out the ESP32. Fixed with a power bank supply.',
    ],
  },
  {
    id: 'drone', title: 'ESP32 Drone', media: 'media/drone.mp4', poster: 'media/drone.jpg', type: 'v', tall: true,
    status: 'Hardware · team build with Palash Kuchroo',
    line: 'Brushed quadcopter with flight code written from scratch.',
    stack: ['ESP32', 'MPU6050', 'FreeRTOS', 'PID', 'Kotlin'],
    points: [
      'Angle → rate PID in a 250 Hz FreeRTOS task, X mixer, crash cut at 60°.',
      'Motors cut at ~36% throttle on battery: a restart counter in flash showed 11 brownouts. Fixed with bulk caps.',
      'Moved the control loop to vTaskDelayUntil so it stopped starving the web server.',
      'Drone Pilot Android app talks to the drone over HTTP.',
    ],
  },
  {
    id: 'handheld', title: 'OLED Handheld', media: 'media/mp3.mp4', poster: 'media/mp3.jpg', type: 'v', tall: true,
    status: 'Hardware · breadboard prototype',
    line: 'One OLED + joystick board: a pocket MP3 player and a cricket game.',
    stack: ['ESP32', 'UNO R4', 'DFPlayer Mini', 'SH1106 OLED', 'C++'],
    points: [
      'DFPlayer Mini reads the SD card and drives a 4 Ω speaker; joystick menu on a 128×64 OLED.',
      'Pocket Cricket: a two-view cricket game at ~30 fps on the same screen.',
      '1 kΩ in series with the DFPlayer RX line removed the speaker hiss.',
      'Ported from ESP32 to Arduino UNO R4 (Renesas RA4M1).',
    ],
  },
  {
    id: 'weblyy', title: 'Weblyy', media: 'media/weblyy.jpg', type: 'i',
    status: 'Live · MAITRON 2026',
    line: 'Paste a business URL: get a new website and a chat agent for it.',
    stack: ['Next.js', 'Redis', 'Playwright', 'Vercel'],
    link: 'https://weblyy.vercel.app',
    points: [
      'A headless browser crawls the site, scores it, then builds a themed site and a chat agent.',
      'Tested on 8 real Delhi businesses: clinics, salons, coaching centres.',
      'Failover chain on free models, with a rule engine as the last step.',
    ],
  },
  {
    id: 'firewatch', title: 'FireWatch', media: 'media/firewatch.jpg', type: 'i',
    status: 'Kritical Hacks 2026 · team',
    line: 'Finds factories that keep burning, from satellite fire data.',
    stack: ['NASA FIRMS', 'OpenStreetMap', 'JavaScript', 'Python'],
    link: 'https://github.com/pranavverma04/firewatch',
    points: [
      'Matches NASA heat points with mapped industrial sites.',
      'Three written rules, no trained model: within 3 km, seen on 3+ days, 85% confidence.',
      'Reads several satellites side by side to get a newer look.',
    ],
  },
  {
    id: 'delhi-metro', title: 'Delhi Metro', media: 'media/metro.jpg', type: 'i',
    status: 'Android app · works offline',
    line: 'Say where you want to go. It shows the train, the gate and the ticket price.',
    stack: ['JavaScript', 'Java', 'Android', 'OpenStreetMap'],
    points: [
      '275 stations and about 33,000 places, all inside the app.',
      'Fastest route or fewest changes, with fare, exit gate and parking.',
      'No login, no ads, and it does not ask for internet permission.',
    ],
  },
  {
    id: 'ipo-radar', title: 'IPO Radar', media: 'media/ipo-radar.jpg', type: 'i',
    status: 'Live · updates 5× a day',
    line: 'Every Indian IPO at a glance: GMP, subscription, allotment chance.',
    stack: ['JavaScript', 'Node', 'GitHub Actions', 'Vercel'],
    link: 'https://ipo-radar-india.vercel.app',
    points: [
      'Mainboard + SME issues: open, upcoming and 110+ past listings.',
      'Allotment chance from live subscription, plus a profit-per-lot calculator.',
      'A scheduled job keeps inside a 10-call/day free API limit.',
    ],
  },
  {
    id: 'provo', title: 'Provo', media: 'media/provo.jpg', type: 'i',
    status: 'Finalist · Prompt-ae-thon 2026',
    line: 'Use any AI. Provo records how you steered it.',
    stack: ['Next.js', 'React', 'Ed25519', 'LLM'],
    points: [
      'Turns a real job post into three short missions you build with an AI copilot.',
      'Some AI suggestions are wrong on purpose. Did you catch them?',
      'Ends in a signed work record with five interview questions. No score.',
    ],
  },
  {
    id: 'somewhere', title: 'Somewhere', media: 'media/somewhere.jpg', type: 'i',
    status: 'Devlympics · GDG NSUT · live',
    line: 'Co-op escape game: one player draws, one hums, one speaks.',
    stack: ['React', 'Matter.js', 'WebRTC', 'Web Audio'],
    link: 'https://somewhere-game.vercel.app',
    points: [
      'Theme “Bridge the Gap”: three players, three ways to talk.',
      'Melody locks are matched in code (DTW), no AI.',
      'Built in 24 h at a national event with ~500 teams. Website + APK.',
    ],
  },
  {
    id: 'northstar', title: 'Northstar', media: 'media/northstar.jpg', type: 'i',
    status: 'Open source',
    line: 'Your resume against the job you want, and the path to close the gap.',
    stack: ['Python', 'FastAPI', 'Embeddings', 'SQLite'],
    link: 'https://github.com/pranavverma04/resume-matcher',
    points: [
      'Matches a resume to a job description with sentence embeddings, on a laptop CPU.',
      'Skill gap for 18 roles with a week-by-week plan.',
      'Accounts, application tracker and an admin view for colleges.',
    ],
  },
  {
    id: 'mark', title: 'MARK', media: 'media/mark.jpg', type: 'i',
    status: 'SIH 2026',
    line: 'Review desk that catches “ghost faculty” in AICTE applications.',
    stack: ['Next.js', 'Three.js', 'Canvas'],
    link: 'https://github.com/pranavverma04/MARK',
    points: [
      'Problem SIH26261: faculty who exist on paper only.',
      'Graph of faculty shared across colleges, forensic view for edited documents.',
    ],
  },
  {
    id: 'repoverse', title: 'Repoverse', media: 'media/repoverse.jpg', type: 'i',
    status: 'Open source',
    line: 'Chat with any GitHub repo. Ask how it works, get the file.',
    stack: ['JavaScript', 'Node'],
    link: 'https://github.com/pranavverma04/Repoex',
    points: [
      'Reads a repo, maps files and explains the code in plain words.',
      'Plain HTML/CSS/JS front, one small JS server.',
    ],
  },
];

// The two Showcase folders. Each project card uses media/pile/<id>-1..3.jpg (back, left, front)
WORK.forEach((w) => { w.group = w.status.startsWith('Hardware') ? 'hardware' : 'software'; });
window.GROUPS = [
  { id: 'hardware', title: 'Hardware', line: 'Things that move, light up or fly.' },
  { id: 'software', title: 'Software', line: 'Web and Android apps.' },
];
