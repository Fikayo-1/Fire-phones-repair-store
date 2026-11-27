import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faClipboardCheck, faFileCirclePlus, faFileLines, faPeopleGroup, faUserPlus } from '@fortawesome/free-solid-svg-icons'
import useAuth from '../../hooks/useAuth'
import useTitle from '../../hooks/useTitle'

const Welcome = () => {
    const { username, isManager, isAdmin } = useAuth()
    useTitle(`Fire Phones | ${username}`)

    const today = new Intl.DateTimeFormat('en', { dateStyle: 'full' }).format(new Date())
    const canManageTeam = isManager || isAdmin

    return (
        <section className="welcome">
            <div className="welcome__hero">
                <p className="welcome__date">{today}</p>
                <p className="eyebrow">FIRE PHONES · TEAM WORKSPACE</p>
                <h1>Good to see you, {username}.</h1>
                <p>Keep today’s repair work organised, leave a clear handoff, and help every device get the attention it needs.</p>
            </div>

            <div className="welcome__cards">
                <Link className="welcome-card" to="/dash/notes">
                    <span className="welcome-card__icon"><FontAwesomeIcon icon={faFileLines} /></span>
                    <strong>Repair notes</strong>
                    <small>Review the team’s work <FontAwesomeIcon icon={faArrowRight} /></small>
                </Link>
                <Link className="welcome-card" to="/dash/notes/new">
                    <span className="welcome-card__icon"><FontAwesomeIcon icon={faFileCirclePlus} /></span>
                    <strong>Start a repair note</strong>
                    <small>Record a new device issue <FontAwesomeIcon icon={faArrowRight} /></small>
                </Link>
                {canManageTeam && (
                    <>
                        <Link className="welcome-card" to="/dash/users">
                            <span className="welcome-card__icon"><FontAwesomeIcon icon={faPeopleGroup} /></span>
                            <strong>Team members</strong>
                            <small>Manage workspace access <FontAwesomeIcon icon={faArrowRight} /></small>
                        </Link>
                        <Link className="welcome-card" to="/dash/users/new">
                            <span className="welcome-card__icon"><FontAwesomeIcon icon={faUserPlus} /></span>
                            <strong>Add a teammate</strong>
                            <small>Create a team account <FontAwesomeIcon icon={faArrowRight} /></small>
                        </Link>
                    </>
                )}
            </div>

            <aside className="welcome__side">
                <div className="workspace-note">
                    <span className="workspace-note__icon"><FontAwesomeIcon icon={faClipboardCheck} /></span>
                    <h2>A good handoff goes a long way.</h2>
                    <p>Add the symptoms, checks, and next steps to a repair note so the whole team knows where things stand.</p>
                </div>
            </aside>
        </section>
    )
}

export default Welcome
