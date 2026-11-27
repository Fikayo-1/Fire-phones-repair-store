import { store } from '../../app/store'
import { notesApiSlice } from '../notes/notesApiSlice'
import { usersApiSlice } from '../users/usersApiSlice';
import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import useAuth from '../../hooks/useAuth'

const Prefetch = () => {
    const { isManager, isAdmin } = useAuth()

    useEffect(() => {
        store.dispatch(notesApiSlice.util.prefetch('getNotes', 'notesList', { force: true }))
        if (isManager || isAdmin) store.dispatch(usersApiSlice.util.prefetch('getUsers', 'usersList', { force: true }))
    }, [isManager, isAdmin])

    return <Outlet />
}
export default Prefetch
