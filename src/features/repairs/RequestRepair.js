import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faCalendarCheck, faCopy, faShieldHalved } from '@fortawesome/free-solid-svg-icons'
import { useGetAvailabilityQuery, useGetPublicBusinessQuery, useGetPublicServicesQuery, useSubmitRepairRequestMutation } from './repairsApiSlice'
import useTitle from '../../hooks/useTitle'

const RequestRepair = () => {
    useTitle('Request a repair | Fire Phones')
    const [searchParams] = useSearchParams()
    const [form, setForm] = useState({ name: '', email: '', phone: '', brand: '', model: '', serviceId: searchParams.get('service') || '', issue: '', appointmentDate: '', appointmentTime: '' })
    const [result, setResult] = useState(null)
    const { data: services = [] } = useGetPublicServicesQuery()
    const { data: business } = useGetPublicBusinessQuery()
    const { data: slots = [], isFetching: slotsLoading } = useGetAvailabilityQuery(form.appointmentDate, { skip: !form.appointmentDate })
    const [submitRequest, { isLoading, error }] = useSubmitRepairRequestMutation()
    const minDate = useMemo(() => { const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); return new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }, [])
    const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))

    const submit = async event => {
        event.preventDefault()
        try {
            const appointment = form.appointmentDate && form.appointmentTime ? new Date(`${form.appointmentDate}T${form.appointmentTime}:00`).toISOString() : ''
            const created = await submitRequest({
                name: form.name, email: form.email, phone: form.phone, brand: form.brand, model: form.model,
                serviceId: form.serviceId || undefined, issue: form.issue, requestedAppointmentAt: appointment || undefined
            }).unwrap()
            setResult(created)
        } catch (err) { /* RTK Query renders the useful message below. */ }
    }

    if (result) return (
        <main className="flow-page"><div className="flow-card flow-card--success"><span className="flow-success-icon"><FontAwesomeIcon icon={faCalendarCheck} /></span><p className="eyebrow">REQUEST RECEIVED</p><h1>We’ll take it from here.</h1><p>Your repair request <strong>{result.ticketNumber}</strong> is in the queue. Save this private tracking code to check progress and approve your quote.</p><div className="tracking-code-box"><code>{result.trackingCode}</code><button className="button button--quiet" type="button" onClick={() => navigator.clipboard?.writeText(result.trackingCode)}><FontAwesomeIcon icon={faCopy} /> Copy code</button></div><Link className="button button--accent button--wide" to={`/track/${result.trackingCode}`}>View repair progress</Link><p className="form-note">Keep your tracking code private; it gives access to this repair’s updates.</p></div></main>
    )

    return (
        <main className="flow-page">
            <div className="flow-shell"><Link className="flow-back" to="/"><FontAwesomeIcon icon={faArrowLeft} /> Back to Fire Phones</Link>
                <div className="flow-heading"><p className="eyebrow">LET’S GET YOUR PHONE BACK TO WORK</p><h1>Request a repair</h1><p>Tell us a little about your device. We’ll review it and send a clear next step.</p></div>
                <form className="flow-card request-form" onSubmit={submit}>
                    <div className="form-section"><div><p className="eyebrow">01 · YOUR DETAILS</p><h2>How can we reach you?</h2></div><div className="field-grid"><label>Full name<input name="name" value={form.name} onChange={update} autoComplete="name" required maxLength="100" /></label><label>Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required maxLength="160" /></label><label>Phone number<input name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel" required maxLength="30" /></label></div></div>
                    <div className="form-section"><div><p className="eyebrow">02 · DEVICE & ISSUE</p><h2>What needs attention?</h2></div><div className="field-grid"><label>Brand<input name="brand" value={form.brand} onChange={update} placeholder="Apple, Samsung, Google…" required maxLength="60" /></label><label>Model<input name="model" value={form.model} onChange={update} placeholder="e.g. iPhone 13 Pro" required maxLength="80" /></label><label className="field-grid__full">Service type<select name="serviceId" value={form.serviceId} onChange={update}><option value="">Help me choose after diagnosis</option>{services.map(service => <option key={service._id} value={service._id}>{service.name} · {service.category}</option>)}</select></label><label className="field-grid__full">Describe the issue<textarea name="issue" value={form.issue} onChange={update} rows="4" placeholder="What happened, and what are you noticing?" required maxLength="2000" /></label></div></div>
                    <div className="form-section"><div><p className="eyebrow">03 · PREFERRED VISIT</p><h2>Choose a time that suits you</h2><p className="form-note">{business?.appointmentNote || 'This is a requested appointment. The team will confirm it with you.'}</p><p className="form-note">Studio hours: {business?.hours || 'Monday–Saturday · 9:00 AM–5:00 PM'}</p></div><div className="field-grid"><label>Preferred date<input name="appointmentDate" type="date" min={minDate} value={form.appointmentDate} onChange={event => setForm(current => ({ ...current, appointmentDate: event.target.value, appointmentTime: '' }))} /></label><label>Available time<select name="appointmentTime" value={form.appointmentTime} onChange={update} disabled={!form.appointmentDate || slotsLoading} required={Boolean(form.appointmentDate)}><option value="">{!form.appointmentDate ? 'Choose a date first' : slotsLoading ? 'Checking times…' : slots.length ? 'Select a time' : 'No times available'}</option>{slots.map(time => <option key={time} value={time}>{time}</option>)}</select></label></div></div>
                    {error && <p className="form-alert" role="alert">{error?.data?.message || 'We could not submit your request. Please try again.'}</p>}
                    <div className="form-submit"><span><FontAwesomeIcon icon={faShieldHalved} /> Your contact details stay with the repair team.</span><button className="button button--accent" type="submit" disabled={isLoading}>{isLoading ? 'Sending request…' : 'Send repair request'}</button></div>
                </form>
            </div>
        </main>
    )
}

export default RequestRepair
