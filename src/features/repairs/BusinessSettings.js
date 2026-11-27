import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBuilding, faFloppyDisk } from '@fortawesome/free-solid-svg-icons'
import { useGetBusinessProfileQuery, useUpdateBusinessProfileMutation } from './repairsApiSlice'
import useTitle from '../../hooks/useTitle'

const initial = { businessName: 'Fire Phones', phone: '', email: '', location: '', serviceArea: '', hours: 'Monday–Saturday · 9:00 AM–5:00 PM', appointmentNote: 'Appointments are confirmed by our team.' }
const BusinessSettings = () => {
    useTitle('Business profile | Fire Phones')
    const { data, isLoading, isError } = useGetBusinessProfileQuery()
    const [updateProfile, { isLoading: saving }] = useUpdateBusinessProfileMutation()
    const [form, setForm] = useState(initial)
    const [message, setMessage] = useState('')
    useEffect(() => { if (data) setForm({ ...initial, ...data }) }, [data])
    const change = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))
    const submit = async event => { event.preventDefault(); try { await updateProfile(form).unwrap(); setMessage('Business profile saved. Public contact details are updated.') } catch (err) { setMessage(err?.data?.message || 'Could not save business profile.') } }
    return <section className="workspace-page"><div className="workspace-heading"><div><p className="eyebrow">PUBLIC BUSINESS DETAILS</p><h1>Business profile</h1><p>Set the details customers see on your website and appointment flow.</p></div></div>{isLoading && <p>Loading business profile…</p>}{isError && <p className="form-alert">Could not load the business profile.</p>}{message && <p className="inline-state" role="status">{message}</p>}
        <form className="panel management-form business-form" onSubmit={submit}><span className="metric-card__icon metric-card__icon--orange"><FontAwesomeIcon icon={faBuilding} /></span><h2>How customers find your shop</h2><div className="field-grid"><label>Business name<input name="businessName" value={form.businessName} onChange={change} required maxLength="100" /></label><label>Phone number<input name="phone" type="tel" value={form.phone} onChange={change} maxLength="30" placeholder="Include country code for SMS" /></label><label>Public email<input name="email" type="email" value={form.email} onChange={change} maxLength="160" /></label><label>Shop location<input name="location" value={form.location} onChange={change} maxLength="160" placeholder="Neighbourhood, city" /></label><label>Service area<input name="serviceArea" value={form.serviceArea} onChange={change} maxLength="200" placeholder="Areas you serve" /></label><label>Opening hours<input name="hours" value={form.hours} onChange={change} required maxLength="200" /></label><label className="field-grid__full">Appointment note<textarea name="appointmentNote" value={form.appointmentNote} onChange={change} rows="3" maxLength="240" /></label></div><div className="management-form__actions"><button className="button button--accent" disabled={saving}><FontAwesomeIcon icon={faFloppyDisk} /> {saving ? 'Saving…' : 'Save business profile'}</button></div><p className="form-note">Use details for this portfolio demo, or replace them with a client’s approved contact information before launch.</p></form>
    </section>
}
export default BusinessSettings
