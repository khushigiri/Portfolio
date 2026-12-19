import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

let initial;
const API = import.meta.env.VITE_API_BASE ?? '';
const sections = [['about', 'About'], ['experience', 'Experience'], ['skills', 'Skills'], ['projects', 'Projects'], ['journal', 'Journal'], ['contact', 'Contact']];
const techSymbols = {
    'Java': 'J',
    'JavaScript': 'JS',
    'React': '⚛',
    'Angular': 'A',
    'Python': 'Py',
    'Spring Boot': 'SB',
    'PostgreSQL': 'Pg',
    'Docker': 'D',
    'Kubernetes': 'K',
    'Node.js': 'N',
    'Express.js': 'Ex',
    'MySQL': 'SQL',
    'MongoDB': 'M',
    'REST APIs': 'API',
    'HTML & CSS': '<>',
    'Tailwind CSS': 'TW',
    'Bootstrap': 'B',
    'Git & GitHub': 'Git',
    'Postman': 'P',
    'Supervised Learning': 'SL',
    'Logistic Regression': 'LR',
    'Random Forest': 'RF',
    'K-Means Clustering': 'KM',
    'PCA': 'PCA',
    'Model Evaluation': 'ME',
    'Scikit-learn': 'SK',
    'Pandas': 'Pd',
    'NumPy': 'NP',
    'Streamlit': 'St',
    'Plotly': 'Pl',
    'Joblib': 'JL',
    'Data Preprocessing': 'DP',
    'Feature Engineering': 'FE',
    'Exploratory Data Analysis': 'EDA'
};
const isHttp = url => /^https?:\/\//i.test(url || '');
function link(url) {
    return isHttp(url) ? url : undefined
}
function App() {

    const [data, setData] = useState(initial);

    const [connected, setConnected] = useState(false);

    const [theme, setTheme] = useState(() => localStorage.getItem('khushi-theme') || 'light');

    const [active, setActive] = useState('home');

    const [filter, setFilter] = useState('All');

    const [showAll, setShowAll] = useState(false);

    const [selected, setSelected] = useState(null);

    const [menu, setMenu] = useState(false);

    const [message, setMessage] = useState('');

    const [sending, setSending] = useState(false);

    const [form, setForm] = useState({ name: '', email: '', message: '' });

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('khushi-theme', theme)
    }, [theme]);

    useEffect(() => {
        fetch(API + '/api/portfolio', { headers: { Accept: 'application/json' } }).then(r => {
            if (!r.ok) throw Error();
            return r.json()
        }).then(d => {
            if (!d.profile || !d.projects) throw Error();
            setData(d);
            setConnected(true)
        }).catch(() => { });
    }, []);

    useEffect(() => {
        const obs = new IntersectionObserver(entries => {
            for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
        }, { rootMargin: '-25% 0px -55% 0px' });
        document.querySelectorAll('section[id]').forEach(e => obs.observe(e));
        return () => obs.disconnect()
    }, []);

    useEffect(() => {
        if (!selected) return;
        const onKey = e => {
            if (e.key === 'Escape') setSelected(null)
        };
        window.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = ''
        }
    }, [selected]);

    const p = data.profile;

    const categories = ['All', ...new Set(data.projects.map(x => x.category))];

    const filtered = data.projects.filter(x => (filter === 'All' || x.category === filter) && (filter !== 'All' || showAll || x.featured));

    async function submit(e) {
        e.preventDefault();
        if (!connected) return;
        setSending(true);
        setMessage('');
        try {
            const r = await fetch(API + '/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
            if (!r.ok) throw Error();
            setForm({ name: '', email: '', message: '' });
            setMessage('Thank you. Your message has been received.')
        } catch {
            setMessage('Your message could not be sent. Please try again.')
        } finally {
            setSending(false)
        }
    }

    return <>

        <header className="site-header">
            <div className="nav-wrap">
                <a href="#home" className="brand" onClick={() => setMenu(false)}>
                    <span className="brand-mark">K<span>.</span></span>
                    <strong>khushi<span className="accent">.dev</span></strong>
                </a>
                <nav className={menu ? 'navigation open' : 'navigation'} aria-label="Main navigation">
                    {sections.map(([id, label]) => <a key={id} className={active === id ? 'current' : ''} href={'#' + id} onClick={() => setMenu(false)}>
                        {label}
                    </a>)}
                </nav>
                <div className="nav-actions">
                    <button className="theme-btn" aria-label={'Switch to ' + (theme === 'light' ? 'dark' : 'light') + ' mode'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                        {theme === 'light' ? '☾' : '☀'}
                    </button>
                    <button className="menu-btn" aria-label="Toggle menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>☰</button>
                    <a className="small-btn" href="#contact">Let's connect</a>
                </div>
            </div>
        </header>

        <main>

            <section id="home" className="hero container">

                <div className="hero-copy">
                    <div className="eyebrow"><span className="status-dot"></span> SOFTWARE ENGINEER · BENGALURU</div>
                    <h1>Hi, I'm <span className="accent">{p.name}.</span><br /><span className="hero-heading">I build software<br className="desktop-break" /> with purpose.</span></h1>
                    <p className="hero-desc">{p.headline} I'm currently an {p.role} at <strong>{p.company}.</strong></p>
                    <div className="hero-actions">
                        <a href="#projects" className="button primary">Explore my work</a>
                        {link(p.resume) ? <a className="button secondary" href={link(p.resume)} target="_blank" rel="noreferrer">View résumé</a> : <a className="button secondary" href="#experience">My experience</a>}
                    </div>
                    <div className="hero-social">
                        <span>
                            {p.location}
                        </span>
                        {link(p.github) && <a href={link(p.github)} target="_blank" rel="noreferrer">GitHub</a>}
                        {link(p.linkedin) && <a href={link(p.linkedin)} target="_blank" rel="noreferrer">LinkedIn</a>}
                    </div>
                </div>

                <div className="hero-art" aria-label="Portfolio engineering architecture">
                    <div className="art-top">
                        <div className="window-dots">
                            <i></i>
                            <i></i>
                            <i></i>
                        </div>
                        <span>portfolio / architecture</span>
                        <span>v.01</span>
                    </div>
                    <div className="art-content">
                        <div className="art-orbit"></div>
                        <div className="code-meta">ENGINEERING STACK</div>
                        <div className="architecture">
                            <div className="architecture-pair">
                                <div className="arch-node">
                                    <b className="node-icon react">⚛</b>
                                    <div>
                                        <strong>React</strong>
                                        <small>Public interface</small>
                                    </div>
                                </div>
                                <div className="arch-node">
                                    <b className="node-icon angular">A</b>
                                    <div>
                                        <strong>Angular</strong>
                                        <small>Admin portal</small>
                                    </div>
                                </div>
                            </div>
                            <div className="arch-line"></div>
                            <div className="arch-node middle">
                                <b className="node-icon spring">J</b>
                                <div>
                                    <strong>Spring Boot</strong>
                                    <small>Java 17 · REST API</small>
                                </div>
                            </div>
                            <div className="arch-line single"></div>
                            <div className="arch-node middle">
                                <b className="node-icon postgres">Pg</b>
                                <div>
                                    <strong>PostgreSQL</strong>
                                    <small>Data persistence</small>
                                </div>
                            </div>
                        </div>
                        <div className="infra">
                            <span><i></i> Docker</span>
                            <span><i></i> Kubernetes</span>
                        </div>
                    </div>
                    <div className="art-footer">
                        <span><span className="tiny-dot"></span> Application architecture</span>
                        <span>Full stack + DevOps</span>
                    </div>
                </div>

            </section>

            <div className="stack-band">
                <div className="container stack-inner">
                    <span className="stack-label">TECHNOLOGIES I'M WORKING WITH</span>
                    {['Java', 'Spring Boot', 'React', 'Angular', 'PostgreSQL', 'Docker', 'Kubernetes'].map(t => <span className="stack-tech" key={t}>
                        <b>
                            {techSymbols[t]}
                        </b>
                        {t}
                    </span>)}
                </div>
            </div>

            <section id="about" className="container section about-section">
                <div>
                    <p className="eyebrow">ABOUT ME</p>
                    <h2>Curious by nature.<br /> <span className="accent">Engineer by choice.</span></h2>
                </div>
                <div className="about-copy">
                    <p>
                        {p.summary}
                    </p>
                    <p>
                        {p.about}
                    </p>
                    <div className="mini-info">
                        <div>
                            <span>Education</span>
                            <strong>
                                {data.education[0]?.degree}
                            </strong>
                            <small>{data.education[0]?.institution} · {data.education[0]?.period}</small>
                        </div>
                        <div>
                            <span>Current focus</span>
                            <strong>Full-stack engineering</strong>
                            <small>Java, modern web & cloud-native tools</small>
                        </div>
                    </div>
                    {data.education.length > 1 && (
                        <details className="achievements">
                            <summary>Additional Education</summary>

                            <ul>
                                {data.education.slice(1).map(e => (
                                    <li key={e.degree}>
                                        <strong>{e.degree}</strong>
                                        <p>{e.institution}</p>
                                        <small>{e.period}</small>
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}
                    {data.achievements?.length > 0 && <details className="achievements">
                        <summary>Career milestones</summary>
                        <ul>
                            {data.achievements.map(x => <li key={x}>
                                {x}
                            </li>)}
                        </ul>
                    </details>}
                    {data.certifications?.length > 0 && <details className="achievements">
                        <summary>Certifications</summary>
                        <ul>
                            {data.certifications.map((x, i) => <li key={i}>
                                {typeof x === 'string' ? x : x.title}
                            </li>)}
                        </ul>
                    </details>}
                </div>
            </section>

            <section id="experience" className="section shaded">
                <div className="container">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">EXPERIENCE</p>
                            <h2>My engineering journey.</h2>
                        </div>
                        <p>Learning through real projects, teams and continuous practice.</p>
                    </div>
                    <div className="timeline">
                        {data.experience.map((e, i) => <article key={e.company} className="experience-row">
                            <div className="company-icon">
                                {e.initials}
                            </div>
                            <div className="experience-body">
                                <span className="date mobile-date">
                                    {e.period}
                                </span>
                                <h3>
                                    {e.role}
                                </h3>
                                <strong>
                                    {e.company}
                                </strong>
                                <p>
                                    {e.description}
                                </p>
                                <div className="tags">
                                    {e.tags.map(t => <span key={t}>
                                        {t}
                                    </span>)}
                                </div>
                            </div>
                            <div className="date desktop-date">
                                {e.period}
                            </div>
                        </article>)}
                    </div>
                </div>
            </section>

            <section id="skills" className="section container">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">TECHNICAL SKILLS</p>
                        <h2>The tools of my trade.</h2>
                    </div>
                    <p>Technologies I work with and the areas I'm developing.</p>
                </div>
                <div className="legend">
                    <span><i className="skill-dot core"></i> Core</span>
                    <span><i className="skill-dot familiar"></i> Familiar</span>
                    <span><i className="skill-dot learning"></i> Learning</span>
                </div>
                <div className="skill-grid">
                    {data.skills.map(g => <article className="skill-card" key={g.name}>
                        <h3>
                            {g.name}
                        </h3>
                        <div>
                            {g.items.map(s => <div className="skill-row" key={s.name}>
                                <span className="skill-symbol">
                                    {techSymbols[s.name] || '·'}
                                </span>
                                <span>
                                    {s.name}
                                </span>
                                <i title={s.state} aria-label={s.state} className={'skill-dot ' + s.state.toLowerCase()}></i>
                            </div>)}
                        </div>
                    </article>)}
                </div>
            </section>

            <section id="projects" className="section shaded">
                <div className="container">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">SELECTED WORK</p>
                            <h2>Projects & experiments.</h2>
                        </div>
                        <p>Practical applications that connect engineering concepts to real problems.</p>
                    </div>
                    <div className="filters" aria-label="Filter projects">
                        {categories.map(c => <button key={c} aria-pressed={filter === c} className={filter === c ? 'chosen' : ''} onClick={() => setFilter(c)}>
                            {c}
                        </button>)}
                    </div>
                    <div className="project-grid">
                        {filtered.map(x => <article key={x.id} className="project-card">
                            <div className={'project-visual ' + x.accent}>
                                <div className="project-window">
                                    <div className="project-window-head">
                                        <i></i>
                                        <i></i>
                                        <i></i>
                                        <span>
                                            {x.category.toLowerCase().replace(' ', '-')}
                                        </span>
                                    </div>
                                    <div className="project-graphic">
                                        <div className="graphic-icon">
                                            {x.id === 'portfolio' ? '</>' : x.id === 'book-api' ? 'API' : x.id === 'task-management' ? '✓' : x.id === 'retail-segmentation' ? '◫' : '✦'}
                                        </div>
                                        <div className="graphic-lines">
                                            <i></i>
                                            <i></i>
                                            <i></i>
                                        </div>
                                    </div>
                                    <div className="graphic-bottom">
                                        <i></i>
                                        <i></i>
                                        <i></i>
                                    </div>
                                </div>
                            </div>
                            <div className="project-content">
                                <div className="project-meta">
                                    <span>
                                        {x.category}
                                    </span>
                                    <span>
                                        {x.status}
                                    </span>
                                </div>
                                <h3>
                                    {x.title}
                                </h3>
                                <p>
                                    {x.description}
                                </p>
                                <div className="tags">
                                    {x.tags.map(t => <span key={t}>
                                        {t}
                                    </span>)}
                                </div>
                                <button className="project-link" onClick={() => setSelected(x)}>View project</button>
                            </div>
                        </article>)}
                    </div>
                    {filter === 'All' && data.projects.some(x => !x.featured) && <button className="button secondary more" onClick={() => setShowAll(!showAll)}>
                        {showAll ? 'Show featured projects' : 'View all projects'}
                    </button>}
                </div>
            </section>

            <section id="journal" className="container section">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">TECHNICAL JOURNAL</p>
                        <h2>Notes from the learning curve.</h2>
                    </div>
                    <p>Topics I'm exploring and planning to write about.</p>
                </div>
                <div className="journal-list">
                    {data.articles.map(a => <article key={a.title}>
                        <div>
                            <span className="journal-topic">
                                {a.topic}
                            </span>
                            <h3>
                                {a.title}
                            </h3>
                            {a.content && <p>
                                {a.content}
                            </p>}
                        </div>
                        <span className="journal-status">
                            {a.status}
                        </span>
                    </article>)}
                </div>
            </section>

            <section id="contact" className="section contact-section">
                <div className="container contact-layout">
                    <div>
                        <p className="eyebrow">CONTACT</p>

                        <h2>Let's connect and<br /> create something meaningful.</h2>

                        <p>
                            I'm always open to meaningful professional connections,
                            exciting opportunities, technical discussions, and
                            collaborations. Feel free to reach out!
                        </p>
                        {p.email && <a className="contact-email" href={'mailto:' + p.email}>
                            {p.email}
                        </a>}
                        <div className="contact-links">

                            {link(p.github) && (
                                <a href={link(p.github)}
                                    target="_blank"
                                    rel="noopener noreferrer">
                                    GitHub
                                </a>
                            )}

                            {link(p.linkedin) && (
                                <a href={link(p.linkedin)}
                                    target="_blank"
                                    rel="noopener noreferrer">
                                    LinkedIn
                                </a>
                            )}

                            {link(p.leetcode) && (
                                <a href={link(p.leetcode)}
                                    target="_blank"
                                    rel="noopener noreferrer">
                                    LeetCode
                                </a>
                            )}

                            {link(p.resume) && (
                                <a href={link(p.resume)}
                                    target="_blank"
                                    rel="noopener noreferrer">
                                    Résumé
                                </a>
                            )}

                        </div>
                    </div>
                    <form onSubmit={submit} className="contact-form">
                        <label>Your name<input required maxLength={120} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Name" /></label>
                        <label>Email address<input required type="email" maxLength={254} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
                        <label>Message<textarea required maxLength={3000} rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Let's talk opportunities, projects, or ideas..." /></label>
                        <button type="submit" disabled={!connected || sending} className="button primary">
                            {sending ? 'Sending…' : 'Send message'}
                        </button>
                        <div role="status">
                            {message}
                        </div>
                    </form>
                </div>
            </section>

        </main>
        <footer>
            <div className="container footer-inner">
                <a className="brand" href="#home">
                    <span className="brand-mark">K<span>.</span></span>
                    <strong>khushi<span className="accent">.dev</span></strong>
                </a>
                <span>© {new Date().getFullYear()} Khushi · Software Engineer</span>
                <a href="#home">Back to top</a>
            </div>
        </footer>

        {selected && <div className="dialog-backdrop" onClick={() => setSelected(null)}>
            <section role="dialog" aria-modal="true" aria-label={selected.title} className="dialog" onClick={e => e.stopPropagation()}>
                <button className="close" aria-label="Close project" autoFocus onClick={() => setSelected(null)}>×</button>
                <p className="eyebrow">{selected.category} · {selected.status}</p>
                <h2>
                    {selected.title}
                </h2>
                <p>
                    {selected.description}
                </p>
                <h3>Project overview</h3>
                <p>
                    {selected.detail}
                </p>
                <h3>Technology & focus</h3>
                <div className="tags">
                    {selected.tags.map(t => <span key={t}>
                        {t}
                    </span>)}
                </div>
                <div className="hero-actions">
                    {link(selected.repo) && <a className="button secondary" href={link(selected.repo)} target="_blank" rel="noreferrer">Repository</a>}
                    {link(selected.demo) && <a className="button primary" href={link(selected.demo)} target="_blank" rel="noreferrer">Live demo</a>}
                </div>
            </section>
        </div>}

    </>;

}
fetch('/portfolio.json').then(r => r.json()).then(data => {
    initial = data;
    createRoot(document.getElementById('root')).render(<App />);
}).catch(() => {
    document.getElementById('root').textContent = 'Portfolio content could not be loaded. Please refresh.';
});
