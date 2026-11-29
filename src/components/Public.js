import { useState } from 'react'
import RepairHelp from '../features/repairs/RepairHelp'
import { Link, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faBatteryFull, faCalendarCheck, faMagnifyingGlass, faMobileScreenButton, faShieldHalved, faScrewdriverWrench } from '@fortawesome/free-solid-svg-icons'
import { useGetPublicBusinessQuery, useGetPublicPartsQuery, useGetPublicReviewsQuery, useGetPublicServicesQuery } from '../features/repairs/repairsApiSlice'

const money = amount => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount || 0)

const Public = () => {
    const navigate = useNavigate()
    const [trackingCode, setTrackingCode] = useState('')
    const { data: services = [], isLoading: servicesLoading } = useGetPublicServicesQuery()
    const { data: parts = [] } = useGetPublicPartsQuery()
    const { data: reviews = [] } = useGetPublicReviewsQuery()
    const { data: business } = useGetPublicBusinessQuery()
    const visibleServices = services.slice(0, 6)

    const openTracking = event => {
        event.preventDefault()
        if (trackingCode.trim()) navigate(`/track/${encodeURIComponent(trackingCode.trim())}`)
    }

    return (
        <div className="marketing-page">
            <header className="site-header">
                <Link className="brand" to="/" aria-label="Fire Phones home">
                    <span className="brand__mark"><FontAwesomeIcon icon={faScrewdriverWrench} /></span>
                    <span className="brand__wordmark"><strong>FIRE</strong> PHONES<small>DEVICE REPAIR STUDIO</small></span>
                </Link>
                <nav className="site-nav" aria-label="Main navigation">
                    <a href="#services">Services</a><a href="#process">How it works</a><a href="#repair-help">Repair help</a><a href="#reviews">Reviews</a><a href="#contact">Contact</a>
                </nav>
                <div className="site-header__actions">
                    <Link className="button button--dark site-header__action" to="/login">Team portal <FontAwesomeIcon icon={faArrowRight} /></Link>
                    <Link className="button button--accent" to="/request">Book a repair</Link>
                </div>
            </header>

            <main>
                <section className="home-hero">
                    <div className="home-hero__copy">
                        <p className="eyebrow"><span className="eyebrow__dot" /> PHONE REPAIR, WITH A LITTLE MORE CARE</p>
                        <h1>Good as new.<br />Ready for <em>what’s next.</em></h1>
                        <p className="home-hero__summary">Thoughtful phone repairs, clear estimates, and helpful updates from the first check to pickup.</p>
                        <div className="home-hero__actions">
                            <Link className="button button--accent" to="/request">Request a repair <FontAwesomeIcon icon={faArrowRight} /></Link>
                            <a className="text-link" href="#process">See how it works <span aria-hidden="true">↗</span></a>
                        </div>
                        <div className="home-hero__promise">
                            <span className="promise-icon"><FontAwesomeIcon icon={faShieldHalved} /></span>
                            <span><strong>Clear updates at every step</strong><small>Track your repair online, any time.</small></span>
                        </div>
                    </div>
                    <div className="hero-art" aria-label="Illustration of a phone being repaired">
                        <div className="hero-art__glow" /><div className="hero-art__orbit hero-art__orbit--one" /><div className="hero-art__orbit hero-art__orbit--two" />
                        <div className="phone-illustration"><div className="phone-illustration__camera" /><div className="phone-illustration__screen"><span className="phone-illustration__label">FIRE PHONES</span><span className="phone-illustration__status">A fresh start<br />for your phone.</span><span className="phone-illustration__line" /><span className="phone-illustration__caption">REPAIR · RESTORE · REPEAT</span></div></div>
                        <div className="repair-stamp"><FontAwesomeIcon icon={faScrewdriverWrench} /><span>Handled<br />with care</span></div><div className="hero-art__caption">A better kind of phone repair.</div>
                    </div>
                </section>

                <section className="service-section" id="services">
                    <div className="section-heading"><div><p className="eyebrow">WHAT WE CAN HELP WITH</p><h2>Small fixes. Big relief.</h2>{visibleServices.some(service => service.isDemo) && <span className="demo-label">DEMO CATALOGUE · SAMPLE DATA</span>}</div><p>Start with a clear diagnosis, then choose the repair that makes sense for you.</p></div>
                    {servicesLoading ? <p className="inline-state">Loading repair services…</p> : (
                        visibleServices.length ? <div className="service-grid">
                            {visibleServices.map((service, index) => (
                                <article className="service-card" key={service._id || service.name}>
                                    <span className="service-card__number">0{index + 1}</span>
                                    <span className="service-card__icon"><FontAwesomeIcon icon={index % 2 ? faBatteryFull : faMobileScreenButton} /></span>
                                    <p className="eyebrow">{service.category}</p><h3>{service.name}</h3><p>{service.description}</p>
                                    {service.estimateMin != null && <small className="service-estimate">From {money(service.estimateMin)} · up to {money(service.estimateMax)}</small>}
                                    <Link to="/request" aria-label={`Request ${service.name}`}><FontAwesomeIcon icon={faArrowRight} /></Link>
                                </article>
                            ))}
                        </div> : <div className="review-empty">There are no service listings yet. Please contact the studio or check back soon.</div>
                    )}
                </section>

                <section className="approach-section" id="process">
                    <div className="approach-section__intro"><p className="eyebrow">A REPAIR EXPERIENCE THAT MAKES SENSE</p><h2>Know what’s happening at every step.</h2><p>We keep the process simple: listen first, explain the options, and keep the details organised.</p><Link className="text-link" to="/request">Start a repair request <FontAwesomeIcon icon={faArrowRight} /></Link></div>
                    <div className="approach-steps"><article><span>01</span><div><h3>Tell us what’s up</h3><p>Share your device, symptoms, and a time that works for you.</p></div></article><article><span>02</span><div><h3>Review your estimate</h3><p>We diagnose the issue and ask for approval before repair work begins.</p></div></article><article><span>03</span><div><h3>Follow every update</h3><p>Use your private tracking code to see progress and pickup details.</p></div></article></div>
                </section>

                <section className="track-panel" id="repair-tracker" aria-labelledby="track-title">
                    <div><span className="track-panel__icon"><FontAwesomeIcon icon={faMagnifyingGlass} /></span><p className="eyebrow">ALREADY BOOKED?</p><h2 id="track-title">Your repair, in the loop.</h2><p>Enter the private tracking code from your request confirmation.</p></div>
                    <form className="track-form" onSubmit={openTracking}><label htmlFor="home-tracking-code">Repair tracking code</label><div><input id="home-tracking-code" value={trackingCode} onChange={event => setTrackingCode(event.target.value)} placeholder="Paste your tracking code" required /><button className="button button--accent" type="submit">Track repair <FontAwesomeIcon icon={faArrowRight} /></button></div></form>
                </section>

                <RepairHelp services={services} parts={parts} business={business} />

                <section className="reviews-section" id="reviews">
                    <div className="section-heading"><div><p className="eyebrow">KIND WORDS, CAREFULLY EARNED</p><h2>Good work travels.</h2></div><p>Customer feedback helps us keep raising the standard.</p></div>
                    {reviews.length ? <div className="review-grid">{reviews.slice(0, 3).map(review => <article className="review-card" key={review._id}>{review.isDemo && <span className="demo-label">SAMPLE REVIEW</span>}<div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}<span>{'★'.repeat(5 - review.rating)}</span></div><p>“{review.message}”</p><strong>{review.customerName}</strong></article>)}</div> : <div className="review-empty">Reviews from completed repairs will appear here.</div>}
                </section>

                <section className="contact-section" id="contact"><div><p className="eyebrow">VISIT OR GET IN TOUCH</p><h2>{business?.businessName || 'Fire Phones'}</h2>{business?.isDemo && <span className="demo-label">SAMPLE BUSINESS PROFILE</span>}<p>Thoughtful device repair, with clear communication from the first visit.</p></div><div className="contact-details">{business?.location && <div><small>STUDIO</small><strong>{business.location}</strong></div>}{business?.serviceArea && <div><small>SERVICE AREA</small><strong>{business.serviceArea}</strong></div>}<div><small>HOURS</small><strong>{business?.hours || 'Contact us to arrange a visit'}</strong></div>{business?.phone && <a href={`tel:${business.phone}`}><small>CALL THE STUDIO</small><strong>{business.phone}</strong></a>}{business?.email && <a href={`mailto:${business.email}`}><small>EMAIL</small><strong>{business.email}</strong></a>}</div><Link className="button button--accent" to="/request">Book a visit <FontAwesomeIcon icon={faArrowRight} /></Link></section>

                <section className="home-cta"><div><p className="eyebrow">A LITTLE HELP FOR YOUR EVERYDAY ESSENTIAL</p><h2>Let’s get your phone back to work.</h2></div><Link className="button button--light" to="/request"><FontAwesomeIcon icon={faCalendarCheck} /> Request a repair <FontAwesomeIcon icon={faArrowRight} /></Link></section>
            </main>

            <footer className="site-footer"><Link className="brand brand--footer" to="/"><span className="brand__mark"><FontAwesomeIcon icon={faScrewdriverWrench} /></span><span className="brand__wordmark"><strong>FIRE</strong> PHONES<small>DEVICE REPAIR STUDIO</small></span></Link><p>Repair thoughtfully. Get back to what matters.</p><div className="site-footer__links"><Link to="/request">Book repair</Link><Link to="/login">Team portal</Link><a href="#contact">Contact</a></div><span>© {new Date().getFullYear()} {business?.businessName || 'Fire Phones'}</span></footer>
        </div>
    )
}

export default Public
