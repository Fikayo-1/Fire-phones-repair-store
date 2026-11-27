import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faUserPlus } from '@fortawesome/free-solid-svg-icons'
import { useGetUsersQuery } from './usersApiSlice'
import User from './User'
import useTitle from '../../hooks/useTitle'
import PulseLoader from 'react-spinners/PulseLoader'

const UsersList = () => {
    useTitle('Team members | Fire Phones')
    const { data: users, isLoading, isSuccess, isError, error } = useGetUsersQuery('usersList', {
        pollingInterval: 60000,
        refetchOnFocus: true,
        refetchOnMountOrArgChange: true
    })

    if (isLoading) return <div className="empty-state"><PulseLoader color="#ef7046" size={9} /></div>
    if (isError) return <p className="errmsg">{error?.data?.message || 'Team members could not be loaded.'}</p>
    if (!isSuccess) return null

    const { ids } = users
    return (
        <section className="page-shell">
            <div className="page-heading">
                <div><p className="eyebrow">FIRE PHONES WORKSPACE</p><h1>Team members</h1><p>Manage who can access repair notes and workspace tools.</p></div>
                <Link className="button button--accent" to="/dash/users/new"><FontAwesomeIcon icon={faUserPlus} /> Add teammate</Link>
            </div>
            {ids.length ? (
                <div className="table-wrap">
                    <table className="table table--users">
                        <thead className="table__thead"><tr>
                            <th scope="col" className="table__th user__username">Username</th>
                            <th scope="col" className="table__th user__roles">Access role</th>
                            <th scope="col" className="table__th user__edit">Manage</th>
                        </tr></thead>
                        <tbody>{ids.map(userId => <User key={userId} userId={userId} />)}</tbody>
                    </table>
                </div>
            ) : (
                <div className="empty-state"><h2>No teammates added yet</h2><p>Create a team account when you’re ready to invite someone.</p><Link className="text-link" to="/dash/users/new">Add a teammate <FontAwesomeIcon icon={faArrowRight} /></Link></div>
            )}
        </section>
    )
}

export default UsersList
