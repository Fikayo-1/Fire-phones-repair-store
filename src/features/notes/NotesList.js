import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faFileCirclePlus } from '@fortawesome/free-solid-svg-icons'
import { useGetNotesQuery } from './notesApiSlice'
import Note from './Note'
import useAuth from '../../hooks/useAuth'
import useTitle from '../../hooks/useTitle'
import PulseLoader from 'react-spinners/PulseLoader'

const NotesList = () => {
    useTitle('Repair notes | Fire Phones')
    const { username, isManager, isAdmin } = useAuth()
    const { data: notes, isLoading, isSuccess, isError, error } = useGetNotesQuery('notesList', {
        pollingInterval: 15000,
        refetchOnFocus: true,
        refetchOnMountOrArgChange: true
    })

    if (isLoading) return <div className="empty-state"><PulseLoader color="#ef7046" size={9} /></div>
    if (isError) return <p className="errmsg">{error?.data?.message || 'Repair notes could not be loaded.'}</p>
    if (!isSuccess) return null

    const { ids, entities } = notes
    const filteredIds = (isManager || isAdmin)
        ? ids
        : ids.filter(noteId => entities[noteId].username === username)

    return (
        <section className="page-shell">
            <div className="page-heading">
                <div><p className="eyebrow">FIRE PHONES WORKSPACE</p><h1>Repair notes</h1><p>Keep each device issue and team handoff in one place.</p></div>
                <Link className="button button--accent" to="/dash/notes/new"><FontAwesomeIcon icon={faFileCirclePlus} /> New repair note</Link>
            </div>
            {filteredIds.length ? (
                <div className="table-wrap">
                    <table className="table table--notes">
                        <thead className="table__thead"><tr>
                            <th scope="col" className="table__th note__status">Status</th>
                            <th scope="col" className="table__th note__created">Created</th>
                            <th scope="col" className="table__th note__updated">Updated</th>
                            <th scope="col" className="table__th note__title">Repair</th>
                            <th scope="col" className="table__th note__username">Assigned to</th>
                            <th scope="col" className="table__th note__edit">Open</th>
                        </tr></thead>
                        <tbody>{filteredIds.map(noteId => <Note key={noteId} noteId={noteId} />)}</tbody>
                    </table>
                </div>
            ) : (
                <div className="empty-state">
                    <h2>No repair notes yet</h2>
                    <p>Start a note to capture the device, reported issue, and next step.</p>
                    <Link className="text-link" to="/dash/notes/new">Create the first note <FontAwesomeIcon icon={faArrowRight} /></Link>
                </div>
            )}
        </section>
    )
}

export default NotesList
