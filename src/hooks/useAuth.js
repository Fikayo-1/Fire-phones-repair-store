import { useSelector } from 'react-redux'
import { selectCurrentToken } from "../features/auth/authSlice"
import jwtDecode from 'jwt-decode'

const useAuth = () => {
    const token = useSelector(selectCurrentToken)
    let isManager = false
    let isAdmin = false
    let isDemo = false
    let status = "Employee"

    if (token) {
        const decoded = jwtDecode(token)
        const { username, roles } = decoded.UserInfo

        isManager = roles.includes('Manager')
        isAdmin = roles.includes('Admin')
        isDemo = roles.includes('Demo')

        if (isManager) status = "Manager"
        if (isAdmin) status = "Admin"

        if (isDemo) status = 'Demo viewer'
        return { username, roles, status, isManager, isAdmin, isDemo }
    }

    return { username: '', roles: [], isManager, isAdmin, isDemo, status }
}
export default useAuth
