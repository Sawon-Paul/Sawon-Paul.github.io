import { useRef, useState, type ReactNode } from 'react'
import { MotionConfig, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { Stages } from './Stages'
import { Walker } from './Walker'
import { about, areas, certificate, education, email, facts, featured, github, languages, linkedin, more, pipeline, skills, type Area, type Project } from './data'

const ease = [0.2, 0.7, 0.2, 1] as const
const ext = { target: '_blank', rel: 'noreferrer' }

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.7, ease, delay }}>
      {children}
    </motion.div>
  )
}

const sections = [['about', 'About'], ['work', 'Work'], ['research', 'Research'], ['skills', 'Skills'], ['contact', 'Contact']] as const

// Stays in view, marks the section being read, and shows the name once the big one has scrolled away
function Header() {
  const { scrollY } = useScroll()
  const [past, setPast] = useState(false)
  const [current, setCurrent] = useState('')
  useMotionValueEvent(scrollY, 'change', (y) => {
    const line = innerHeight * 0.45
    setPast((document.querySelector('h1')?.getBoundingClientRect().bottom ?? 0) < 60)
    const atEnd = y + innerHeight >= document.documentElement.scrollHeight - 4
    setCurrent(atEnd ? 'contact' : sections.find(([id]) => {
      const box = document.getElementById(id)?.getBoundingClientRect()
      return box && box.top <= line && box.bottom > line
    })?.[0] ?? '')
  })
  return (
    <header className={past ? 'top past' : 'top'}>
      <div className="wrap">
        <a className="name" href="#main">Sawon Paul</a>
        <nav aria-label="Main">{sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={current === id ? 'location' : undefined}>{label}</a>)}</nav>
      </div>
    </header>
  )
}

const everything = [...featured.map((p) => ({ name: p.name, area: p.area, text: p.kind, tech: p.tech, href: p.links[0].href })), ...more]

function AllProjects() {
  const [area, setArea] = useState<Area | 'All'>('All')
  const shown = everything.filter((p) => area === 'All' || p.area === area)
  return (
    <div className="all">
      <Reveal><h2>All projects</h2></Reveal>
      <div className="filters" role="group" aria-label="Filter projects by type">
        {(['All', ...areas] as const).map((a) => <button key={a} type="button" aria-pressed={a === area} onClick={() => setArea(a)}>{a}</button>)}
        <p aria-live="polite">{shown.length} projects</p>
      </div>
      <ul className="more">
        {shown.map((m) => (
          <motion.li key={m.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}><a href={m.href} {...ext}><strong>{m.name}</strong><span>{m.text}</span><small>{m.tech}</small></a></motion.li>
        ))}
      </ul>
    </div>
  )
}

function Work({ p, index }: { p: Project; index: number }) {
  const ref = useRef<HTMLElement>(null)
  const calm = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], calm ? [0, 0] : [36, -36])
  return (
    <article ref={ref} className={index % 2 ? 'work flip' : 'work'}>
      <motion.a className="shot" style={{ y }} href={p.links[0].href} {...ext} tabIndex={-1} aria-hidden="true">
        <img src={`./projects/${p.image}`} alt={p.alt} loading="lazy" style={{ aspectRatio: p.ratio }} />
      </motion.a>
      <Reveal className="work-text">
        <h3>{p.name}</h3>
        <p className="kind">{p.kind}</p>
        <p className="lead">{p.text}</p>
        <ul>{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="tech">{p.tech}</p>
        <p className="links">{p.links.map((l) => <a key={l.href} href={l.href} {...ext} aria-label={`${l.label}: ${p.name}`}>{l.label}</a>)}</p>
      </Reveal>
    </article>
  )
}

function Research() {
  const ref = useRef<HTMLOListElement>(null)
  const [stage, setStage] = useState(0)
  const { scrollY } = useScroll()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 65%', 'end 65%'] })
  const grow = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })
  useMotionValueEvent(scrollY, 'change', () => {
    const reached = [...ref.current!.querySelectorAll('li')].filter((li) => li.getBoundingClientRect().top < innerHeight * 0.65).length
    setStage(Math.max(0, reached - 1))
  })
  return (
    <section id="research" className="research">
      <div className="wrap">
        <div className="research-intro">
          <Reveal><h2>Teaching a car to guess what a pedestrian does next</h2></Reveal>
          <Reveal delay={0.1}>
            <p className="lead">For my undergraduate thesis at BRAC University I led a five-member team studying pedestrian behaviour and trajectory prediction.</p>
            <p>Scroll through the four stages. The drawing shows what each one adds.</p>
            <p className="links"><a href={`${github}/Thesis_Pedestrian-Behaviour-Analysis-For-Driving`} {...ext}>Dataset pipeline on GitHub</a></p>
          </Reveal>
        </div>
        <div className="research-grid">
          <div className="stage-frame"><Stages stage={stage} /></div>
          <ol ref={ref} className="steps">
            <motion.span className="rail" style={{ scaleY: grow }} aria-hidden="true" />
            {pipeline.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}
          </ol>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [note, setNote] = useState('')
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); setNote('Email address copied') } catch { setNote('Copying was blocked. Select the address above instead.') }
  }
  return (
    <section id="contact" className="contact wrap">
      <Reveal>
        <h2>Have something to build?</h2>
        <a className="mail" href={`mailto:${email}`}>{email}</a>
        <p className="links"><button type="button" onClick={copy}>Copy address</button><a href="./Sawon_Paul_CV.pdf" download>Download CV</a><a href={linkedin} {...ext}>LinkedIn</a><a href={github} {...ext}>GitHub</a></p>
        <p className="note" role="status">{note}</p>
      </Reveal>
    </section>
  )
}

export function App() {
  const { scrollYProgress } = useScroll()
  const up = (delay: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease, delay } })
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <Header />
      <main id="main">
        <section className="hero">
          <Walker />
          <div className="wrap">
            <motion.h1 {...up(0)}>Sawon <br />Paul</motion.h1>
            <motion.p className="tagline" {...up(0.08)}>I ship apps, and train models that watch the road.</motion.p>
            <motion.p className="lead" {...up(0.12)}>I’m a software and AI/ML engineer in Dhaka. I build full-stack apps and computer vision systems.</motion.p>
            <motion.p className="cta" {...up(0.24)}><a className="button" href="#work">See my work</a><a className="button plain" href="./Sawon_Paul_CV.pdf" download>Download CV</a><a href={github} {...ext}>GitHub</a><a href={linkedin} {...ext}>LinkedIn</a><a href={`mailto:${email}`}>Email</a></motion.p>
          </div>
        </section>

        <section id="about" className="wrap about">
          <Reveal><h2>About me</h2>{about.map((t) => <p key={t}>{t}</p>)}</Reveal>
          <Reveal delay={0.1}><dl className="numbers">{facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl></Reveal>
        </section>

        <section id="work" className="wrap">
          <Reveal><h2>Live now, ready to try</h2></Reveal>
          {featured.map((p, i) => <Work key={p.name} p={p} index={i} />)}
          <AllProjects />
        </section>

        <Research />

        <section id="skills" className="skills">
          <div className="wrap">
            <Reveal><h2>Skills</h2></Reveal>
            <ul className="skill-grid">
              {skills.map((s, i) => (
                <li key={s.area}><Reveal className="tracked" delay={(i % 3) * 0.08}><h3>{s.area}</h3><ul>{s.items.split(', ').map((item) => <li key={item}>{item}</li>)}</ul></Reveal></li>
              ))}
            </ul>
          </div>
        </section>

        <section id="education" className="wrap education">
          <Reveal>
            <h2>Education</h2>
            <ul className="edu">{education.map((e) => <li key={e.year}><span>{e.year}</span><div><strong>{e.title}</strong><p>{e.place}</p><p>{e.note}</p></div></li>)}</ul>
          </Reveal>
          <Reveal delay={0.1}>
            <h2>Certificate and languages</h2>
            <dl className="facts"><div><dt>Certificate</dt><dd>{certificate}</dd></div><div><dt>Languages</dt><dd>{languages}</dd></div></dl>
          </Reveal>
        </section>

        <Contact />
      </main>
      <footer className="wrap"><p>© {new Date().getFullYear()} Sawon Paul</p><a href="#main">Back to top</a></footer>
    </MotionConfig>
  )
}
