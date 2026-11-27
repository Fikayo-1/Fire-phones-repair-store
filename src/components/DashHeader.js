import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBell, faBoxOpen, faBuilding, faFileInvoiceDollar, faFileLines, faPeopleGroup, faRightFromBracket, faScrewdriverWrench, faStar, faTags } from '@fortawesome/free-solid-svg-icons'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useSendLogoutMutation } from '../features/auth/authApiSlice'
import { useGetNotificationsQuery } from '../features/repairs/repairsApiSlice'
import useAuth from '../hooks/useAuth'
import usePersist from '../hooks/usePersist'
import { logOut } from '../features/auth/authSlice'
import { apiSlice } from '../app/api/apiSlice'
import PulseLoader from 'react-spinners/PulseLoader'

const DashHeader = () => {
    const { username, isManager, isAdmin, isDemo } = useAuth()
    const canManage = isManager || isAdmin
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [, setPersist] = usePersist()
    const { data: notifications = [] } = useGetNotificationsQuery()
    const unread = notifications.filter(item => !item.readAt).length
    const [sendLogout, { isLoading }] = useSendLogoutMutation()
    const handleLogout = async () => {
        const clearServerCookie = sendLogout().unwrap().catch(() => null)
        dispatch(logOut())
        localStorage.setItem('persist', 'false')
        setPersist(false)
        navigate('/login', { replace: true })
        await clearServerCookie
        dispatch(apiSlice.util.resetApiState())
    }
    const navClass = ({ isActive }) => `workspace-nav__link${isActive ? ' workspace-nav__link--active' : ''}`

    return <>
        <header className="dash-header">
            <div className="dash-header__container">
                <Link className="brand brand--inverse" to="/dash" aria-label="Fire Phones workspace home"><span className="brand__mark"><FontAwesomeIcon icon={faScrewdriverWrench} /></span><span className="brand__wordmark"><strong>FIRE</strong> PHONES<small>TEAM WORKSPACE</small></span></Link>
                <nav className="workspace-nav" aria-label="Workspace navigation">
                    <NavLink className={navClass} to="/dash/repairs"><FontAwesomeIcon icon={faScrewdriverWrench} /> Repairs</NavLink>
                    {!isDemo && <NavLink className={navClass} to="/dash/notes"><FontAwesomeIcon icon={faFileLines} /> Notes</NavLink>}
                    <NavLink className={navClass} to="/dash/notifications"><span className="nav-bell"><FontAwesomeIcon icon={faBell} />{unread > 0 && <i>{unread > 9 ? '9+' : unread}</i>}</span> Updates</NavLink>
                    {(canManage || isDemo) && <>
                        <NavLink className={navClass} to="/dash/services"><FontAwesomeIcon icon={faTags} /> Services</NavLink>
                        <NavLink className={navClass} to="/dash/inventory"><FontAwesomeIcon icon={faBoxOpen} /> Inventory</NavLink>
                        <NavLink className={navClass} to="/dash/reviews"><FontAwesomeIcon icon={faStar} /> Reviews</NavLink>
                        <NavLink className={navClass} to="/dash/invoices"><FontAwesomeIcon icon={faFileInvoiceDollar} /> Invoices</NavLink>
                        {canManage && <><NavLink className={navClass} to="/dash/business"><FontAwesomeIcon icon={faBuilding} /> Business</NavLink>
                        <NavLink className={navClass} to="/dash/users"><FontAwesomeIcon icon={faPeopleGroup} /> Team</NavLink></>}
                    </>}
                </nav>
                <div className="dash-header__account"><span>{username}</span><button className="nav-action nav-action--logout" onClick={handleLogout} disabled={isLoading} title="Sign out">{isLoading ? <PulseLoader color="#ffae91" size={6} /> : <><FontAwesomeIcon icon={faRightFromBracket} /><span>Sign out</span></>}</button></div>
            </div>
        </header>
    </>
}

export default DashHeader
