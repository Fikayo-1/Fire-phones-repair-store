import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
    faArrowRight,
    faBatteryFull,
    faMagnifyingGlass,
    faMobileScreenButton,
    faScrewdriverWrench,
    faShieldHalved
} from '@fortawesome/free-solid-svg-icons'

const services = [
    {
        icon: faMobileScreenButton,
        title: 'Screen & display',
        description: 'A clearer view starts with careful diagnosis and a precise screen repair.'
    },
    {
        icon: faBatteryFull,
        title: 'Battery & charging',
        description: 'Get to the bottom of short battery life, loose ports, and charging issues.'
    },
    {
        icon: faMagnifyingGlass,
        title: 'Device diagnostics',
        description: 'Understand what is happening before deciding what your phone needs.'
    }
]

const Public = () => (
    <div className="marketing-page">
        <header className="site-header">
            <Link className="brand" to="/" aria-label="Fire Phones home">
                <span className="brand__mark"><FontAwesomeIcon icon={faScrewdriverWrench} /></span>
                <span className="brand__wordmark"><strong>FIRE</strong> PHONES<small>DEVICE REPAIR STUDIO</small></span>
            </Link>
            <nav className="site-nav" aria-label="Main navigation">
                <a href="#services">Services</a>
                <a href="#approach">Our approach</a>
            </nav>
            <Link className="button button--dark site-header__action" to="/login">
                Team portal <FontAwesomeIcon icon={faArrowRight} />
            </Link>
        </header>

        <main>
            <section className="home-hero">
                <div className="home-hero__copy">
                    <p className="eyebrow"><span className="eyebrow__dot" /> PHONE REPAIR, WITH A LITTLE MORE CARE</p>
                    <h1>Good as new.<br />Ready for <em>what’s next.</em></h1>
                    <p className="home-hero__summary">
                        Thoughtful phone repairs, clear answers, and a better experience from the first check to pickup.
                    </p>
                    <div className="home-hero__actions">
                        <a className="button button--accent" href="#services">
                            Explore services <FontAwesomeIcon icon={faArrowRight} />
                        </a>
                        <a className="text-link" href="#approach">How we work <span aria-hidden="true">↗</span></a>
                    </div>
                    <div className="home-hero__promise">
                        <span className="promise-icon"><FontAwesomeIcon icon={faShieldHalved} /></span>
                        <span><strong>Care for your everyday essential</strong><small>Clear updates. Considered repairs.</small></span>
                    </div>
                </div>

                <div className="hero-art" aria-label="Illustration of a phone being repaired">
                    <div className="hero-art__glow" />
                    <div className="hero-art__orbit hero-art__orbit--one" />
                    <div className="hero-art__orbit hero-art__orbit--two" />
                    <div className="phone-illustration">
                        <div className="phone-illustration__camera" />
                        <div className="phone-illustration__screen">
                            <span className="phone-illustration__label">FIRE PHONES</span>
                            <span className="phone-illustration__spark">✳</span>
                            <span className="phone-illustration__status">A fresh start<br />for your phone.</span>
                            <span className="phone-illustration__line" />
                            <span className="phone-illustration__caption">REPAIR • RESTORE • REPEAT</span>
                        </div>
                    </div>
                    <div className="repair-stamp"><FontAwesomeIcon icon={faScrewdriverWrench} /><span>Handled<br />with care</span></div>
                    <div className="hero-art__caption">A better kind of phone repair.</div>
                </div>
            </section>

            <section className="service-section" id="services">
                <div className="section-heading">
                    <div><p className="eyebrow">WHAT WE CAN HELP WITH</p><h2>Small fixes. Big relief.</h2></div>
                    <p>Start with a clear diagnosis, then choose the repair that makes sense for you.</p>
                </div>
                <div className="service-grid">
                    {services.map((service, index) => (
                        <article className="service-card" key={service.title}>
                            <span className="service-card__number">0{index + 1}</span>
                            <span className="service-card__icon"><FontAwesomeIcon icon={service.icon} /></span>
                            <h3>{service.title}</h3>
                            <p>{service.description}</p>
                            <a href="#approach" aria-label={`Learn about ${service.title}`}><FontAwesomeIcon icon={faArrowRight} /></a>
                        </article>
                    ))}
                </div>
            </section>

            <section className="approach-section" id="approach">
                <div className="approach-section__intro">
                    <p className="eyebrow">A REPAIR EXPERIENCE THAT MAKES SENSE</p>
                    <h2>Know what’s happening at every step.</h2>
                    <p>We keep the process simple: listen first, explain the options, and keep the details organised.</p>
                </div>
                <div className="approach-steps">
                    <article><span>01</span><div><h3>Tell us what’s up</h3><p>Share the symptoms and what you have already tried.</p></div></article>
                    <article><span>02</span><div><h3>Get a clear diagnosis</h3><p>Understand the issue and the repair options before work begins.</p></div></article>
                    <article><span>03</span><div><h3>Stay in the loop</h3><p>Our team keeps repair notes and progress together in one place.</p></div></article>
                </div>
            </section>

            <section className="home-cta">
                <div><p className="eyebrow">FIRE PHONES TEAM</p><h2>Good work starts with a good process.</h2></div>
                <Link className="button button--light" to="/login">Open team portal <FontAwesomeIcon icon={faArrowRight} /></Link>
            </section>
        </main>

        <footer className="site-footer">
            <Link className="brand brand--footer" to="/">
                <span className="brand__mark"><FontAwesomeIcon icon={faScrewdriverWrench} /></span>
                <span className="brand__wordmark"><strong>FIRE</strong> PHONES<small>DEVICE REPAIR STUDIO</small></span>
            </Link>
            <p>Repair thoughtfully. Get back to what matters.</p>
            <span>© {new Date().getFullYear()} Fire Phones</span>
        </footer>
    </div>
)

export default Public
