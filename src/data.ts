// All site content lives here. Edit this file to change text or add a project.
export const email = 'paulsawon944@gmail.com'
export const github = 'https://github.com/Sawon-Paul'
export const linkedin = 'https://www.linkedin.com/in/sawon-paul-a7520116a'

export type Link = { label: string; href: string }
export const certificate = 'Graphic Design, Level 3 (Government ASSET Project)'
export const languages = 'Bangla (native), English (B2), French (beginner)'

export const areas = ['Web', 'AI and vision', 'Windows'] as const
export type Area = (typeof areas)[number]
export type Project = { name: string; area: Area; kind: string; text: string; points: string[]; tech: string; image: string; ratio: string; alt: string; links: Link[] }

// To feature a new project: put a screenshot in public/projects and add an entry.
export const featured: Project[] = [
  {
    name: 'ShopManager Pro', area: 'Web', kind: 'Point-of-sale web app',
    text: 'One till that adapts to 12 kinds of business, from pharmacies to restaurants.',
    points: ['Sales, stock, split payments, customer credit, online orders and profit reports', 'Money, stock and permission rules for four staff roles run in the database, backed by automated tests'],
    tech: 'Next.js, TypeScript, Tailwind CSS, Supabase', image: 'shop.webp', ratio: '1200 / 750',
    alt: 'ShopManager Pro home page with a grid of shop types and a restaurant demo',
    links: [{ label: 'Open the app', href: 'https://shop-manager-pro-two.vercel.app' }],
  },
  {
    name: 'GMIFY', area: 'Web', kind: 'Esports tournament platform',
    text: 'Tournaments from sign-up to final bracket. I was the only developer in a team of two.',
    points: ['Team registration, brackets, real-time chat, direct messages and an admin panel', 'Supabase database set up with access-control rules'],
    tech: 'React, Supabase', image: 'gmify.webp', ratio: '1200 / 750',
    alt: 'GMIFY home page reading Compete, Conquer, Dominate beside an upcoming tournament card',
    links: [{ label: 'Open the platform', href: 'https://gafy-esports.vercel.app' }],
  },
  {
    name: 'Convertly Desk', area: 'Windows', kind: 'Windows app on the Microsoft Store',
    text: 'Batch-converts about 90 image, audio, video, document and PDF formats without uploading a single file.',
    points: ['All processing happens on the user’s own PC', 'Drop in a mix of files and choose what each one becomes'],
    tech: 'Python, FFmpeg, PyMuPDF', image: 'convertly.webp', ratio: '1600 / 900',
    alt: 'Convertly Desk window where the user chooses an output format for each file',
    links: [{ label: 'Microsoft Store', href: 'https://apps.microsoft.com/detail/9PLDWS816KXV' }, { label: 'Source', href: `${github}/ConvertlyDesk` }],
  },
  {
    name: 'MemClean', area: 'Windows', kind: 'Windows app on the Microsoft Store',
    text: 'A small native memory monitor and cleaner for Windows 7 to 11, with no runtime to install.',
    points: ['Live memory graph, automatic cleaning, tray icon, global hotkey and game mode', 'Open source, with automated builds and a worker thread that keeps the window responsive'],
    tech: 'C++17, Win32 API', image: 'memclean.webp', ratio: '1920 / 1080',
    alt: 'MemClean window showing memory use and a live graph',
    links: [{ label: 'Microsoft Store', href: 'https://apps.microsoft.com/detail/9NPRXF9H4NSN' }, { label: 'Source', href: `${github}/MemoryClean` }],
  },
  {
    name: 'Resume Builder', area: 'Web', kind: 'Free browser tool',
    text: 'Upload a resume, find its mistakes, restyle it and download it. No account and no server.',
    points: ['Reads PDF, Word, text and photos of printed pages', 'Interface in English and Bangla, with automated import, export and accessibility tests'],
    tech: 'React, TypeScript, Vite', image: 'resume.webp', ratio: '1200 / 750',
    alt: 'Resume Builder home page with an upload box and resume templates',
    links: [{ label: 'Open the tool', href: 'https://sawon-paul.github.io/resume-builder/' }, { label: 'Source', href: `${github}/resume-builder` }],
  },
]

export const more: { name: string; area: Area; text: string; tech: string; href: string }[] = [
  { name: 'VERMA', area: 'AI and vision', text: 'Checks road-damage detections against dashcam video, motion sensors and GPS using a two-phase language-model verifier, comparing 3B and 7B models.', tech: 'Python, YOLO, Qwen2.5-VL, Transformers', href: `${github}/Perception-LLM-Analysis` },
  { name: 'ConnectHub', area: 'Web', text: 'Social feed and messenger with peer-to-peer audio and video calls.', tech: 'Next.js, Supabase, WebRTC', href: `${github}/social-messenger` },
  { name: 'JogaJog', area: 'Web', text: 'Real-time chat with email verification, friend requests, online status and unread counts.', tech: 'Next.js, TypeScript, Supabase', href: 'https://joga-jog.vercel.app' },
  { name: 'Pothole detector', area: 'AI and vision', text: 'A custom-trained model that finds potholes in live webcam or recorded road video.', tech: 'Python, YOLO, OpenCV', href: `${github}/Potholes` },
  { name: 'Virtual Canvas', area: 'AI and vision', text: 'Draw in the air: a webcam follows your hand and paints.', tech: 'Python, MediaPipe, OpenCV', href: `${github}/VirtualCanvas` },
  { name: 'Potato disease classifier', area: 'AI and vision', text: 'Sorts leaf photos into early blight, late blight or healthy, served through an API.', tech: 'Python, TensorFlow, FastAPI', href: `${github}/Potato-Disease-Classification-using-Deep-learning` },
]

export const about = [
  'I build complete products: the screens people use, the database behind them, and the rules that keep their data safe. My work runs from a point-of-sale system for shops to small Windows tools that never send your files anywhere.',
  'I studied Computer Science and Engineering at BRAC University, where my thesis team worked on predicting how pedestrians move. That is why computer vision keeps turning up in my projects.',
]

// Keep these checkable: each one matches something shown on this page.
export const facts = [
  { value: '11', label: 'projects you can open below' },
  { value: '2', label: 'apps on the Microsoft Store' },
  { value: '5', label: 'people in the thesis team I led' },
  { value: '3.67', label: 'CGPA out of 4.00, BRAC University' },
]

export const pipeline = [
  { title: 'Detect', text: 'YOLOv8 finds people, faces, objects and 17 body keypoints in road video.' },
  { title: 'Track', text: 'BoT-SORT keeps the same identity on each person from frame to frame.' },
  { title: 'Describe', text: 'A GPU-accelerated pipeline extracts more than 75 features per frame.' },
  { title: 'Predict', text: 'APEX, our hybrid model, reads the body pose as a graph and samples several likely futures. It forecasts the path, the action and whether the person will cross.' },
]

export const skills = [
  { area: 'Web and databases', items: 'React, Next.js, Django, FastAPI, REST APIs, WebRTC, Tailwind CSS, Vite, PostgreSQL, Supabase' },
  { area: 'Machine learning', items: 'PyTorch, TensorFlow, Keras, scikit-learn, NumPy, Pandas, CNNs, GCN, CVAE, Optuna' },
  { area: 'Computer vision', items: 'OpenCV, YOLO, MediaPipe, Object detection, Object tracking, Pose estimation' },
  { area: 'Generative AI', items: 'Vision-language models, Qwen2.5-VL, Hugging Face Transformers, 4-bit quantisation' },
  { area: 'Languages', items: 'Python, TypeScript, JavaScript, C++, C, Java, SQL' },
  { area: 'Desktop and systems', items: 'Win32 API, Multithreading, FFmpeg, PyMuPDF' },
  { area: 'Tools and testing', items: 'Git, GitHub Actions, Playwright, CMake, Jupyter' },
  { area: 'SEO', items: 'Keyword research, On-page SEO, Structured data, Core Web Vitals, Search Console, GA4' },
  { area: 'Networking and design', items: 'Cisco Packet Tracer, OSPF, BGP, VLANs, Photoshop, Illustrator, Premiere Pro' },
]

export const education = [
  { year: '2026', title: 'B.Sc. in Computer Science and Engineering', place: 'BRAC University', note: 'CGPA 3.67 / 4.00' },
  { year: '2020', title: 'Higher Secondary Certificate', place: 'Chandpur Government College', note: 'GPA 5.00 / 5.00' },
  { year: '2018', title: 'Secondary School Certificate', place: 'Chandpur Hasan Ali Government High School', note: 'GPA 4.89 / 5.00' },
]
