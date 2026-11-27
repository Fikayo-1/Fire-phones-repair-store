import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faCheck, faClock, faScrewdriverWrench } from '@fortawesome/free-solid-svg-icons'
import { useDecideRepairQuoteMutation, useGetTrackedRepairQuery, useSubmitReviewMutation } from './repairsApiSlice'
import useTitle from '../../hooks/useTitle'

const money = (amount, currency = 'NGN') => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount || 0)

const TrackRepair = () => {
    const { trackingCode = '' } = useParams()
    useTitle('Track your repair | Fire Phones')
    const { data: repair, error, isLoading, refetch } = useGetTrackedRepairQuery(trackingCode)
    const [decide, { isLoading: deciding }] = useDecideRepairQuoteMutation()
    const [submitReview, { isLoading: reviewing, data: reviewResult, error: reviewError }] = useSubmitReviewMutation()
    const [review, setReview] = useState({ rating: 5, message: '' })
    const [actionMessage, setActionMessage] = useState('')

    const chooseQuote = async decision => {
        try { const response = await decide({ code: trackingCode, decision }).unwrap(); setActionMessage(response.message); refetch() }
        catch (err) { setActionMessage(err?.data?.message || 'We could not save your choice.') }
    }

    const sendReview = async event => {
        event.preventDefault()
        try { await submitReview({ trackingCode, ...review }).unwrap() }
        catch (err) { /* RTK Query message is shown below. */ }
    }

    return (
        <main className="flow-page"><div className="flow-shell flow-shell--narrow"><Link className="flow-back" to="/"><FontAwesomeIcon icon={faArrowLeft} /> Back to Fire Phones</Link>
            {isLoading ? <div className="flow-card"><p>Loading repair progress…</p></div> : error ? <div className="flow-card flow-card--message"><p className="eyebrow">TRACKING CODE</p><h1>We couldn’t find that repair.</h1><p>{error?.data?.message || 'Check the tracking code and try again.'}</p><Link className="button button--accent" to="/">Return home</Link></div> : repair && <>
                <div className="flow-heading"><p className="eyebrow">REPAIR TRACKING · {repair.ticketNumber}</p><h1>{repair.device.brand} {repair.device.model}</h1><p>{repair.customerName} · {repair.issue}</p></div>
                <section className="flow-card tracking-summary"><span className="status-pill">{repair.status}</span><h2>{repair.status === 'Completed' ? 'Your repair is complete.' : 'Here’s where things stand.'}</h2><p>{repair.service?.name || 'Device diagnosis'}{repair.appointmentAt ? ` · Visit ${new Date(repair.appointmentAt).toLocaleString()}` : ''}</p>
                    {repair.quote?.decision === 'pending' && <div className="quote-panel"><div><p className="eyebrow">YOUR ESTIMATE</p><strong>{money(repair.quote.amount, repair.quote.currency)}</strong><p>{repair.quote.notes || 'Approve this estimate to let our team begin the repair.'}</p></div><div className="quote-actions"><button className="button button--accent" onClick={() => chooseQuote('approved')} disabled={deciding}>Approve quote</button><button className="button button--quiet" onClick={() => chooseQuote('declined')} disabled={deciding}>Decline</button></div></div>}
                    {actionMessage && <p className="inline-state" role="status">{actionMessage}</p>}
                </section>
                <section className="flow-card timeline-card"><p className="eyebrow">LIVE REPAIR TIMELINE</p><h2>Updates from the team</h2><ol className="repair-timeline">{repair.timeline.map((event, index) => <li key={`${event.createdAt}-${index}`}><span className="timeline-marker"><FontAwesomeIcon icon={event.status === repair.status ? faCheck : faClock} /></span><div><strong>{event.status}</strong><p>{event.message}</p><time>{new Date(event.createdAt).toLocaleString()}</time></div></li>)}</ol></section>
                {repair.reviewAllowed && <section className="flow-card"><p className="eyebrow">HOW DID WE DO?</p><h2>Leave a quick review</h2>{reviewResult ? <p className="inline-state" role="status">{reviewResult.message}</p> : <form className="review-form" onSubmit={sendReview}><label>Rating<select value={review.rating} onChange={event => setReview(current => ({ ...current, rating: Number(event.target.value) }))}>{[5,4,3,2,1].map(value => <option key={value} value={value}>{value} out of 5 stars</option>)}</select></label><label>Your feedback<textarea value={review.message} onChange={event => setReview(current => ({ ...current, message: event.target.value }))} required rows="3" maxLength="1000" /></label>{reviewError && <p className="form-alert">{reviewError?.data?.message || 'Could not send review.'}</p>}<button className="button button--accent" disabled={reviewing}>{reviewing ? 'Sending…' : 'Send review'}</button></form>}</section>}
                <div className="tracking-footnote"><FontAwesomeIcon icon={faScrewdriverWrench} /> This private page only shows information for the repair linked to your tracking code.</div>
            </>}
        </div></main>
    )
}

export default TrackRepair
