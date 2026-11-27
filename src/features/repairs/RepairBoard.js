import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faCalendarDay, faMagnifyingGlass, faPlus, faScrewdriverWrench } from '@fortawesome/free-solid-svg-icons'
import { useGetRepairsQuery, useUpdateRepairMutation } from './repairsApiSlice'
import { useGetUsersQuery } from '../users/usersApiSlice'
import useAuth from '../../hooks/useAuth'
import useTitle from '../../hooks/useTitle'

const statuses = ['Requested', 'Diagnosing', 'Awaiting approval', 'In repair', 'Waiting for parts', 'Ready for pickup', 'Completed', 'Cancelled']
const money = amount => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount || 0)

const RepairBoard = () => {
    useTitle('Repair board | Fire Phones')
    const [searchParams, setSearchParams] = useSearchParams()
    const [search, setSearch] = useState(searchParams.get('q') || '')
    const [editing, setEditing] = useState('')
    const [quote, setQuote] = useState({ amount: '', notes: '' })
    const [toast, setToast] = useState('')
    const { isManager, isAdmin, isDemo } = useAuth()
    const manager = isManager || isAdmin
    const filters = useMemo(() => ({ status: searchParams.get('status') || '', date: searchParams.get('date') || '', q: searchParams.get('q') || '' }), [searchParams])
    const { data: repairs = [], isLoading, isError } = useGetRepairsQuery(filters)
    const { data: users = [] } = useGetUsersQuery(undefined, { skip: !manager })
    const [updateRepair, { isLoading: saving }] = useUpdateRepairMutation()
    const team = (Array.isArray(users) ? users : Object.values(users?.entities || {})).filter(user => user.active)

    const changeFilter = (key, value) => {
        const next = new URLSearchParams(searchParams)
        value ? next.set(key, value) : next.delete(key)
        setSearchParams(next)
    }
    const find = event => { event.preventDefault(); changeFilter('q', search.trim()) }
    const updateStatus = async (repair, status) => {
        try { await updateRepair({ id: repair._id, status, message: `Repair moved to ${status}.` }).unwrap(); setToast(`${repair.ticketNumber} updated.`) }
        catch (err) { setToast(err?.data?.message || 'Could not update repair.') }
    }
    const assign = async (repair, assignedTo) => {
        try { await updateRepair({ id: repair._id, assignedTo }).unwrap(); setToast('Technician assignment saved.') }
        catch (err) { setToast(err?.data?.message || 'Could not assign technician.') }
    }
    const sendQuote = async event => {
        event.preventDefault()
        const repair = repairs.find(item => item._id === editing)
        if (!repair) return
        try { await updateRepair({ id: repair._id, quoteAmount: quote.amount, quoteNotes: quote.notes }).unwrap(); setEditing(''); setToast(`Quote sent for ${repair.ticketNumber}.`) }
        catch (err) { setToast(err?.data?.message || 'Could not send quote.') }
    }

    return (
        <section className="workspace-page">
            <div className="workspace-heading"><div><p className="eyebrow">WORKSHOP OPERATIONS</p><h1>Repair board</h1><p>{isDemo ? 'Read-only sample jobs from the Fire Phones portfolio workspace.' : 'Keep every job moving, from first request to pickup.'}</p></div>{!isDemo && <a className="button button--accent" href="/request" target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faPlus} /> Customer request form</a>}</div>
            <div className="board-toolbar"><form className="board-search" onSubmit={find}><FontAwesomeIcon icon={faMagnifyingGlass} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search ticket, customer, device…" aria-label="Search repairs" /><button type="submit">Search</button></form><label className="filter-select">Status<select value={filters.status} onChange={event => changeFilter('status', event.target.value)}><option value="">All statuses</option>{statuses.map(status => <option key={status}>{status}</option>)}</select></label><label className="filter-select"><FontAwesomeIcon icon={faCalendarDay} /> Appointment date<input type="date" value={filters.date} onChange={event => changeFilter('date', event.target.value)} /></label></div>
            {toast && <p className="inline-state" role="status">{toast}</p>}
            {isError && <p className="form-alert">The repair list could not be loaded. Your session may have expired.</p>}
            <div className="repair-board">
                {isLoading ? <div className="panel empty-state">Loading repair queue…</div> : repairs.length ? repairs.map(repair => (
                    <article className="repair-card" key={repair._id}>
                        <div className="repair-card__top"><span className="repair-device-icon"><FontAwesomeIcon icon={faScrewdriverWrench} /></span><div><p className="eyebrow">{repair.ticketNumber}</p><h2>{repair.device.brand} {repair.device.model}</h2><p>{repair.customer.name} · <a href={`tel:${repair.customer.phone}`}>{repair.customer.phone}</a></p></div><span className="status-pill">{repair.status}</span></div>
                        <div className="repair-card__details"><p><strong>Issue</strong>{repair.issue}</p><p><strong>Service</strong>{repair.service?.name || 'Diagnosis requested'}</p><p><strong>Appointment</strong>{repair.appointmentAt ? new Date(repair.appointmentAt).toLocaleString() : 'Not scheduled'}</p><p><strong>Estimate</strong>{repair.quote?.amount != null ? money(repair.quote.amount) : 'Pending diagnosis'}{repair.quote?.decision === 'pending' && <small> · Customer decision pending</small>}</p></div>
                        <div className="repair-card__actions">{!isDemo && <label>Update status<select value={repair.status} onChange={event => updateStatus(repair, event.target.value)} disabled={saving}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label>}
                            {manager && <label>Assigned technician<select value={repair.assignedTo?._id || ''} onChange={event => assign(repair, event.target.value)} disabled={saving}><option value="">Unassigned</option>{team.map(user => <option key={user._id} value={user._id}>{user.username}</option>)}</select></label>}
                            {manager && repair.status !== 'Completed' && repair.status !== 'Cancelled' && <button className="button button--quiet" type="button" onClick={() => { setEditing(repair._id); setQuote({ amount: repair.quote?.amount ?? '', notes: repair.quote?.notes || '' }) }}>Prepare quote <FontAwesomeIcon icon={faArrowRight} /></button>}
                        </div>
                        {editing === repair._id && <form className="quote-editor" onSubmit={sendQuote}><label>Customer estimate ({repair.quote?.currency || 'NGN'})<input type="number" min="0" step="100" required value={quote.amount} onChange={event => setQuote(current => ({ ...current, amount: event.target.value }))} /></label><label>What does it include?<textarea rows="2" value={quote.notes} onChange={event => setQuote(current => ({ ...current, notes: event.target.value }))} maxLength="1000" /></label><div><button className="button button--accent" disabled={saving}>{saving ? 'Sending…' : 'Send for approval'}</button><button type="button" className="button button--quiet" onClick={() => setEditing('')}>Cancel</button></div></form>}
                    </article>
                )) : <div className="panel empty-state"><span className="empty-state__icon"><FontAwesomeIcon icon={faScrewdriverWrench} /></span><h2>No repairs match those filters.</h2><p>Clear the filters or open the customer request form to add a job.</p><button className="button button--quiet" onClick={() => { setSearch(''); setSearchParams({}) }}>Clear filters</button></div>}
            </div>
        </section>
    )
}

export default RepairBoard
