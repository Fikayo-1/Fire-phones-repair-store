import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faBoxOpen, faCalendarDay, faCircleCheck, faClock, faFileInvoiceDollar, faScrewdriverWrench, faUsers } from '@fortawesome/free-solid-svg-icons'
import useAuth from '../../hooks/useAuth'
import useTitle from '../../hooks/useTitle'
import { useGetDashboardStatsQuery } from '../repairs/repairsApiSlice'

const money = amount => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount || 0)

const Welcome = () => {
    const { username, isManager, isAdmin } = useAuth()
    const { data, isLoading, isError } = useGetDashboardStatsQuery()
    useTitle(`Fire Phones | ${username}`)
    const canManage = isManager || isAdmin
    const cards = [
        { label: 'Active repairs', value: data?.active ?? '—', icon: faScrewdriverWrench, to: '/dash/repairs', tone: 'orange' },
        { label: 'Awaiting approval', value: data?.waitingApproval ?? '—', icon: faClock, to: '/dash/repairs?status=Awaiting%20approval', tone: 'purple' },
        { label: 'Ready for pickup', value: data?.ready ?? '—', icon: faCircleCheck, to: '/dash/repairs?status=Ready%20for%20pickup', tone: 'green' },
        { label: 'Appointments today', value: data?.todayAppointments ?? '—', icon: faCalendarDay, to: '/dash/repairs', tone: 'blue' }
    ]

    return (
        <section className="workspace-page">
            <div className="workspace-heading"><div><p className="eyebrow">FIRE PHONES · OPERATIONS</p><h1>Good to see you, {username}.</h1><p>Here’s what’s moving through the repair studio today.</p></div><Link className="button button--accent" to="/dash/repairs">View repair queue <FontAwesomeIcon icon={faArrowRight} /></Link></div>
            {isError && <p className="form-alert">We couldn’t load today’s overview. Check the API and refresh.</p>}
            <div className="metric-grid">{cards.map(card => <Link className="metric-card" to={card.to} key={card.label}><span className={`metric-card__icon metric-card__icon--${card.tone}`}><FontAwesomeIcon icon={card.icon} /></span><span className="metric-card__label">{card.label}</span><strong>{isLoading ? '…' : card.value}</strong></Link>)}</div>
            <div className="workspace-grid">
                <section className="panel recent-repairs"><div className="panel-heading"><div><p className="eyebrow">THE LATEST</p><h2>Recent repair activity</h2></div><Link className="text-link" to="/dash/repairs">All repairs <FontAwesomeIcon icon={faArrowRight} /></Link></div>
                    {data?.recent?.length ? <div className="compact-repair-list">{data.recent.map(repair => <Link className="compact-repair" to="/dash/repairs" key={repair._id}><span className="repair-device-icon"><FontAwesomeIcon icon={faScrewdriverWrench} /></span><span className="compact-repair__main"><strong>{repair.device.brand} {repair.device.model}</strong><small>{repair.ticketNumber} · {repair.customer.name}</small></span><span className="status-pill">{repair.status}</span><FontAwesomeIcon icon={faArrowRight} className="compact-repair__arrow" /></Link>)}</div> : <div className="empty-state"><span className="empty-state__icon"><FontAwesomeIcon icon={faScrewdriverWrench} /></span><h3>{isLoading ? 'Loading your repair queue…' : 'Your repair queue is ready.'}</h3><p>New customer requests will appear here as soon as they arrive.</p><Link className="button button--quiet" to="/dash/repairs">Open repair board</Link></div>}
                </section>
                <aside className="workspace-side-stack">
                    <section className="panel health-panel"><p className="eyebrow">WORKSHOP SNAPSHOT</p><div className="health-row"><span>All repair records</span><strong>{data?.total ?? '—'}</strong></div><div className="health-row"><span>Completed jobs</span><strong>{data?.completed ?? '—'}</strong></div>{canManage && <><div className="health-row"><span>Paid invoices</span><strong>{money(data?.revenue)}</strong></div><Link className="text-link" to="/dash/invoices">Open invoices <FontAwesomeIcon icon={faArrowRight} /></Link></>}</section>
                    {canManage && <section className={`panel stock-alert ${data?.lowStock ? 'stock-alert--warning' : ''}`}><span className="metric-card__icon metric-card__icon--blue"><FontAwesomeIcon icon={faBoxOpen} /></span><div><p className="eyebrow">PARTS & SUPPLIES</p><h2>{data?.lowStock ?? '—'} items need attention</h2><Link className="text-link" to="/dash/inventory">Review inventory <FontAwesomeIcon icon={faArrowRight} /></Link></div></section>}
                    {canManage && <Link className="panel team-shortcut" to="/dash/users"><span><FontAwesomeIcon icon={faUsers} /></span><div><strong>Manage your team</strong><small>Accounts and workspace access</small></div><FontAwesomeIcon icon={faArrowRight} /></Link>}
                    <section className="demo-note"><FontAwesomeIcon icon={faFileInvoiceDollar} /><div><strong>Portfolio demo</strong><p>Invoices record payment status for demonstration; this project does not process real payments.</p></div></section>
                </aside>
            </div>
        </section>
    )
}

export default Welcome
