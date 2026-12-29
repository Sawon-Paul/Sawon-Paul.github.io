import { useRef, useState, type ReactNode } from 'react'
import { MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { Walker } from './Walker'
import { education, email, featured, github, linkedin, more, pipeline, skills, type Project } from './data'

const ease = [0.2, 0.7, 0.2, 1] as const
const ext = { target: '_blank', rel: 'noreferrer' }

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.7, ease, delay }}>
      {children}
    </motion.div>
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
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] })
  const grow = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })
  return (
    <section id="research" className="research">
      <div className="wrap research-grid">
        <Reveal>
          <h2>Teaching a car to guess what a pedestrian does next</h2>
          <p className="lead">For my undergraduate thesis at BRAC University I led a five-member team studying pedestrian behaviour and trajectory prediction.</p>
          <p>The figure at the top of this page is a playful version of it: 17 keypoints, a tracked box, and a spread of paths the person might take.</p>
          <p className="links"><a href={`${github}/Thesis_Pedestrian-Behaviour-Analysis-For-Driving`} {...ext}>Dataset pipeline on GitHub</a></p>
        </Reveal>
        <ol ref={ref} className="steps">
          <motion.span className="rail" style={{ scaleY: grow }} aria-hidden="true" />
          {pipeline.map((s) => <li key={s.title}><Reveal><h3>{s.title}</h3><p>{s.text}</p></Reveal></li>)}
        </ol>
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
        <p className="links"><button type="button" onClick={copy}>Copy address</button><a href={linkedin} {...ext}>LinkedIn</a><a href={github} {...ext}>GitHub</a></p>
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
      <header className="top wrap">
        <nav aria-label="Main"><a href="#work">Work</a><a href="#skills">Skills</a><a href="#research">Research</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
      </header>
      <main id="main">
        <section className="hero">
          <Walker />
          <div className="wrap">
            <motion.h1 {...up(0)}>Sawon <br />Paul</motion.h1>
            <motion.p className="tagline" {...up(0.08)}>I ship apps, and train models that watch the road.</motion.p>
            <motion.p className="lead" {...up(0.12)}>I’m a full-stack developer in Dhaka with a background in machine learning and computer vision.</motion.p>
            <motion.p className="cta" {...up(0.24)}><a className="button" href="#work">See my work</a><a href={github} {...ext}>GitHub</a></motion.p>
          </div>
        </section>

        <section id="work" className="wrap">
          <Reveal><h2>Live now, ready to try</h2></Reveal>
          {featured.map((p, i) => <Work key={p.name} p={p} index={i} />)}
        </section>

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

        <Research />

        <section className="wrap">
          <Reveal><h2>More projects</h2></Reveal>
          <ul className="more">
            {more.map((m) => (
              <li key={m.name}><a href={m.href} {...ext}><strong>{m.name}</strong><span>{m.text}</span><small>{m.tech}</small></a></li>
            ))}
          </ul>
        </section>

        <section id="about" className="wrap about">
          <Reveal>
            <h2>Education</h2>
            <ul className="edu">{education.map((e) => <li key={e.year}><span>{e.year}</span><div><strong>{e.title}</strong><p>{e.place}</p><p>{e.note}</p></div></li>)}</ul>
          </Reveal>
          <Reveal delay={0.1}>
            <h2>Certificate and languages</h2>
            <dl className="facts"><div><dt>Certificate</dt><dd>Graphic Design, Level 3 (Government ASSET Project)</dd></div><div><dt>Languages</dt><dd>Bangla (native), English (B2), French (beginner)</dd></div></dl>
          </Reveal>
        </section>

        <Contact />
      </main>
      <footer className="wrap"><p>© {new Date().getFullYear()} Sawon Paul</p><a href="#main">Back to top</a></footer>
    </MotionConfig>
  )
}
