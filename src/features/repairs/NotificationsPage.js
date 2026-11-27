import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBell, faCheck } from '@fortawesome/free-solid-svg-icons'
import { useGetNotificationsQuery, useMarkNotificationReadMutation } from './repairsApiSlice'
import useTitle from '../../hooks/useTitle'
import useAuth from '../../hooks/useAuth'

const NotificationsPage = () => {
    useTitle('Notifications | Fire Phones')
    const { isDemo } = useAuth()
    const { data: notifications = [], isLoading, isError } = useGetNotificationsQuery()
    const [markRead, { isLoading: saving }] = useMarkNotificationReadMutation()
    return <section className="workspace-page"><div className="workspace-heading"><div><p className="eyebrow">WORKSPACE UPDATES</p><h1>Notifications</h1><p>Repair activity and tasks that need the team’s attention.</p></div></div>{isError && <p className="form-alert">Could not load notifications.</p>}{isLoading ? <div className="panel">Loading…</div> : notifications.length ? <div className="notification-list">{notifications.map(item => <article className={`panel notification-item ${item.readAt ? 'notification-item--read' : ''}`} key={item._id}><span className="notification-item__icon"><FontAwesomeIcon icon={faBell} /></span><div><p>{item.message}</p><time>{new Date(item.createdAt).toLocaleString()}</time></div>{!isDemo && !item.readAt && <button className="button button--quiet" disabled={saving} onClick={() => markRead(item._id)}><FontAwesomeIcon icon={faCheck} /> Mark read</button>}</article>)}</div> : <div className="panel empty-state"><FontAwesomeIcon icon={faBell} /><h2>You’re all caught up.</h2><p>New repair and review activity will show here.</p></div>}</section>
}
export default NotificationsPage
