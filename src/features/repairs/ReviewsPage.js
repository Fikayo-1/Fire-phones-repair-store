import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar } from '@fortawesome/free-solid-svg-icons'
import { useGetReviewsQuery, useModerateReviewMutation } from './repairsApiSlice'
import useTitle from '../../hooks/useTitle'
import useAuth from '../../hooks/useAuth'

const ReviewsPage = () => {
    useTitle('Customer reviews | Fire Phones')
    const { isDemo } = useAuth()
    const { data: reviews = [], isLoading, isError } = useGetReviewsQuery()
    const [moderate, { isLoading: saving }] = useModerateReviewMutation()
    const update = async (id, approved) => { try { await moderate({ id, approved }).unwrap() } catch { /* Query state shows current data; reviewer can retry. */ } }
    return <section className="workspace-page"><div className="workspace-heading"><div><p className="eyebrow">CUSTOMER FEEDBACK</p><h1>Reviews</h1><p>Approve feedback from completed repairs before it appears on the public site.</p></div></div>{isError && <p className="form-alert">Could not load reviews.</p>}
        {isLoading ? <div className="panel">Loading reviews…</div> : reviews.length ? <div className="review-admin-list">{reviews.map(review => <article className="panel review-admin-card" key={review._id}><div className="review-admin-card__top"><div><span className="review-stars">{'★'.repeat(review.rating)}<span>{'★'.repeat(5 - review.rating)}</span></span><p className="eyebrow">{review.repair?.ticketNumber || 'Completed repair'}</p></div><span className={`status-pill ${review.approved ? 'status-pill--success' : ''}`}>{review.approved ? 'Published' : 'Needs review'}</span></div><blockquote>“{review.message}”</blockquote><p><strong>{review.customerName}</strong> · {new Date(review.createdAt).toLocaleDateString()}</p>{!isDemo && <div className="management-row__actions">{review.approved ? <button className="button button--quiet" onClick={() => update(review._id, false)} disabled={saving}>Unpublish</button> : <button className="button button--accent" onClick={() => update(review._id, true)} disabled={saving}><FontAwesomeIcon icon={faStar} /> Approve & publish</button>}</div>}</article>)}</div> : <div className="panel empty-state"><FontAwesomeIcon icon={faStar} /><h2>No reviews to review yet.</h2><p>Customers can submit feedback after a repair is marked completed.</p></div>}
    </section>
}
export default ReviewsPage
