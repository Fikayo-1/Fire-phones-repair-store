import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faScrewdriverWrench } from '@fortawesome/free-solid-svg-icons'
import { useArchiveServiceMutation, useGetServicesQuery, useSaveServiceMutation } from './repairsApiSlice'
import useTitle from '../../hooks/useTitle'
import useAuth from '../../hooks/useAuth'

const emptyForm = { name: '', category: '', description: '', estimateMin: '', estimateMax: '', turnaroundHours: 24, active: true }
const money = amount => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount || 0)

const ServicesPage = () => {
    useTitle('Services & pricing | Fire Phones')
    const { isDemo } = useAuth()
    const { data: services = [], isLoading, isError } = useGetServicesQuery()
    const [saveService, { isLoading: saving }] = useSaveServiceMutation()
    const [archiveService] = useArchiveServiceMutation()
    const [form, setForm] = useState(emptyForm)
    const [message, setMessage] = useState('')
    const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))
    const submit = async event => {
        event.preventDefault()
        try { await saveService(form).unwrap(); setForm(emptyForm); setMessage('Service saved and public pricing updated.') }
        catch (err) { setMessage(err?.data?.message || 'Could not save this service.') }
    }
    const edit = service => setForm({ ...service, estimateMin: service.estimateMin, estimateMax: service.estimateMax })
    const hide = async id => { try { await archiveService(id).unwrap(); setMessage('Service hidden from the public catalogue.') } catch { setMessage('Could not update the service.') } }

    return <section className="workspace-page"><div className="workspace-heading"><div><p className="eyebrow">CUSTOMER-FACING CATALOGUE</p><h1>Services & pricing</h1><p>Keep service descriptions, estimates, and turnaround expectations current.</p></div></div>
        {message && <p className="inline-state" role="status">{message}</p>}{isError && <p className="form-alert">Could not load services.</p>}
        <div className="management-grid"><section className="panel"><div className="panel-heading"><div><p className="eyebrow">PUBLIC MENU</p><h2>Available repairs</h2></div></div>{isLoading ? <p>Loading…</p> : <div className="management-list">{services.map(service => <article className="management-row" key={service._id}><div><strong>{service.name}</strong><p>{service.category} · {money(service.estimateMin)}–{money(service.estimateMax)} · {service.turnaroundHours}h typical</p><small>{service.description}</small>{!service.active && <span className="status-pill">Hidden</span>}</div>{!isDemo && <div className="management-row__actions"><button className="button button--quiet" onClick={() => edit(service)}>Edit</button>{service.active && <button className="button button--quiet" onClick={() => hide(service._id)}>Hide</button>}</div>}</article>)}{!services.length && <p>No services yet. Add your first catalogue item.</p>}</div>}</section>
            {!isDemo && <form className="panel management-form" onSubmit={submit}><p className="eyebrow">{form._id ? 'EDIT SERVICE' : 'ADD TO CATALOGUE'}</p><h2>{form._id ? form.name : 'New service'}</h2><label>Service name<input name="name" value={form.name} onChange={update} required maxLength="100" /></label><label>Category<input name="category" value={form.category} onChange={update} required maxLength="60" placeholder="Screen & display" /></label><label>Description<textarea name="description" value={form.description} onChange={update} required rows="3" maxLength="500" /></label><div className="field-grid"><label>Estimate from (NGN)<input name="estimateMin" type="number" min="0" value={form.estimateMin} onChange={update} required /></label><label>Estimate up to<input name="estimateMax" type="number" min="0" value={form.estimateMax} onChange={update} required /></label></div><label>Typical turnaround (hours)<input name="turnaroundHours" type="number" min="1" value={form.turnaroundHours} onChange={update} required /></label><div className="management-form__actions"><button className="button button--accent" disabled={saving}><FontAwesomeIcon icon={faPlus} /> {saving ? 'Saving…' : form._id ? 'Save changes' : 'Add service'}</button>{form._id && <button type="button" className="button button--quiet" onClick={() => setForm(emptyForm)}>Cancel edit</button>}</div><div className="form-note"><FontAwesomeIcon icon={faScrewdriverWrench} /> Estimates are displayed as guidance; final quotes are confirmed after diagnosis.</div></form>}
        </div>
    </section>
}

export default ServicesPage



