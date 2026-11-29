import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faCircleInfo, faClock, faMagnifyingGlass, faMapLocationDot, faMobileScreenButton, faPhone, faShieldHalved } from '@fortawesome/free-solid-svg-icons'
import { Link } from 'react-router-dom'

const money = amount => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount || 0)

const RepairHelp = ({ services = [], parts = [], business }) => {
    const location = business?.location || ''
    const hasLocation = Boolean(location && !/demo|update in business/i.test(location))
    const rawPhone = business?.phone || ''
    const phoneDigits = rawPhone.replace(/\D/g, '')
    const whatsappNumber = phoneDigits.startsWith('0') ? '234' + phoneDigits.slice(1) : phoneDigits
    const mapUrl = hasLocation ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(location) : ''
    const whatsappUrl = whatsappNumber ? 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent('Hello Fire Phones, I need help with a phone repair.') : ''

    return (
        <section className="repair-help" id="repair-help" aria-labelledby="repair-help-title">
            <div className="repair-help__heading">
                <div><p className="eyebrow">CUSTOMER SELF-SERVICE</p><h2 id="repair-help-title">Repair help, all in one place.</h2></div>
                <p>Check likely costs, plan a visit, and get clear answers before you book.</p>
            </div>

            <div className="repair-help__grid">
                <article className="repair-help__card repair-help__card--prices">
                    <span className="repair-help__icon"><FontAwesomeIcon icon={faCircleInfo} /></span>
                    <p className="eyebrow">TRANSPARENT ESTIMATES</p><h3>Repair price guide</h3>
                    <p className="repair-help__intro">Starting estimates only. We confirm the final quote after diagnosis and ask before starting work.</p>
                    {services.length ? <div className="repair-help__prices">{services.slice(0, 4).map(service => (
                        <div className="repair-help__price" key={service._id || service.name}>
                            <div><strong>{service.name}</strong><small><FontAwesomeIcon icon={faClock} /> About {service.turnaroundHours || 24} hours</small></div>
                            <span>{money(service.estimateMin)}–{money(service.estimateMax)}</span>
                            <Link to={'/request?service=' + encodeURIComponent(service._id || '')} aria-label={'Request ' + service.name}>Request <FontAwesomeIcon icon={faArrowRight} /></Link>
                        </div>
                    ))}</div> : <p className="repair-help__notice">Service estimates will appear here when the catalogue is available.</p>}
                </article>

                <article className="repair-help__card repair-help__card--parts">
                    <span className="repair-help__icon"><FontAwesomeIcon icon={faMobileScreenButton} /></span>
                    <p className="eyebrow">CUSTOMER-FACING PART ESTIMATES</p><h3>Common parts price guide</h3>
                    <p className="repair-help__intro">A guide price for common parts. The final cost depends on device condition and part availability.</p>
                    {parts.length ? <div className="repair-help__prices">{parts.slice(0, 4).map(part => (
                        <div className="repair-help__price" key={part._id || part.name}>
                            <div><strong>{part.name}</strong><small>For {part.device}{part.isDemo ? ' · sample estimate' : ''}</small></div>
                            <span>From {money(part.customerPrice)}</span>
                            <Link to="/request">Request <FontAwesomeIcon icon={faArrowRight} /></Link>
                        </div>
                    ))}</div> : <p className="repair-help__notice">No parts estimates have been published yet. A manager can add customer estimates in Inventory; internal stock cost stays private.</p>}
                </article>

                <article className="repair-help__card">
                    <span className="repair-help__icon"><FontAwesomeIcon icon={faMapLocationDot} /></span>
                    <p className="eyebrow">VISIT THE STUDIO</p><h3>Find us & plan ahead</h3>
                    <p>{hasLocation ? location : 'Studio address has not been added yet.'}</p>
                    <div className="repair-help__details"><span><strong>Service area</strong>{business?.serviceArea || 'Ask us about your area'}</span><span><strong>Opening hours</strong>{business?.hours || 'Contact us to arrange a visit'}</span></div>
                    {hasLocation ? <a className="button button--quiet" href={mapUrl} target="_blank" rel="noreferrer">Get directions <FontAwesomeIcon icon={faArrowRight} /></a> : <p className="repair-help__notice">Directions will activate when a real studio address is added in Business settings.</p>}
                    <Link className="text-link" to="/request">Request an appointment <FontAwesomeIcon icon={faArrowRight} /></Link>
                </article>

                <article className="repair-help__card">
                    <span className="repair-help__icon"><FontAwesomeIcon icon={faShieldHalved} /></span>
                    <p className="eyebrow">WARRANTY & AFTERCARE</p><h3>Know your options first</h3>
                    <ul className="repair-help__list">
                        <li>If your device may still be under its manufacturer warranty, check with the brand or seller before booking an independent repair.</li>
                        <li>Accidental, liquid, and previous-repair damage can affect coverage; the manufacturer decides eligibility.</li>
                        <li>Fire Phones cannot look up manufacturer warranty records. We can diagnose the fault and explain repair options.</li>
                    </ul>
                </article>

                <article className="repair-help__card">
                    <span className="repair-help__icon"><FontAwesomeIcon icon={faPhone} /></span>
                    <p className="eyebrow">REAL PEOPLE, CLEAR UPDATES</p><h3>Talk to the repair team</h3>
                    <p>Choose a contact method or send a request online. Your private tracking code keeps repair updates in one place.</p>
                    <div className="repair-help__actions">
                        {rawPhone ? <a className="button button--quiet" href={'tel:' + rawPhone}><FontAwesomeIcon icon={faPhone} /> Call {rawPhone}</a> : <span className="repair-help__notice">Phone contact will show when configured.</span>}
                        {whatsappUrl ? <a className="button button--quiet" href={whatsappUrl} target="_blank" rel="noreferrer">Message on WhatsApp <FontAwesomeIcon icon={faArrowRight} /></a> : <span className="repair-help__notice">WhatsApp contact will show when configured.</span>}
                        {business?.email ? <a className="text-link" href={'mailto:' + business.email}>Email the studio: {business.email}</a> : <span className="repair-help__notice">Email contact will show when configured.</span>}
                    </div>
                </article>

                <article className="repair-help__card">
                    <span className="repair-help__icon"><FontAwesomeIcon icon={faMagnifyingGlass} /></span>
                    <p className="eyebrow">ALREADY BOOKED?</p><h3>Track your repair</h3>
                    <p>Use the private code from your request confirmation to check progress and see customer-visible updates.</p>
                    <Link className="button button--quiet" to="/#repair-tracker">Open repair tracker <FontAwesomeIcon icon={faArrowRight} /></Link>
                    <p className="repair-help__notice">Keep your tracking code private. It opens your repair details.</p>
                </article>
            </div>

            <div className="repair-help__faq">
                <div><p className="eyebrow">GOOD TO KNOW</p><h3>Before you bring it in</h3><p>Helpful details, upfront.</p></div>
                <article><strong>When will I know the final price?</strong><p>After inspection. We send a quote and wait for your approval before repair work begins.</p></article>
                <article><strong>Can I choose an appointment time?</strong><p>Yes. Pick a preferred date and available time in the repair request form. The team will confirm it.</p></article>
                <article><strong>How do I follow progress?</strong><p>Keep the private tracking code from your confirmation and enter it in the tracker on this page.</p></article>
            </div>
        </section>
    )
}

export default RepairHelp
