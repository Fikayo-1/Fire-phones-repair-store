import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Public from './components/Public'
import Login from './features/auth/Login';
import DashLayout from './components/DashLayout'
import Welcome from './features/auth/Welcome'
import NotesList from './features/notes/NotesList'
import UsersList from './features/users/UsersList'
import EditUser from './features/users/EditUser'
import NewUserForm from './features/users/NewUserForm'
import EditNote from './features/notes/EditNote'
import NewNote from './features/notes/NewNote'
import RequestRepair from './features/repairs/RequestRepair'
import TrackRepair from './features/repairs/TrackRepair'
import RepairBoard from './features/repairs/RepairBoard'
import ServicesPage from './features/repairs/ServicesPage'
import InventoryPage from './features/repairs/InventoryPage'
import ReviewsPage from './features/repairs/ReviewsPage'
import InvoicesPage from './features/repairs/InvoicesPage'
import NotificationsPage from './features/repairs/NotificationsPage'
import BusinessSettings from './features/repairs/BusinessSettings'
import Prefetch from './features/auth/Prefetch'
import PersistLogin from './features/auth/PersistLogin'
import RequireAuth from './features/auth/RequireAuth'
import { ROLES } from './config/roles'
import useTitle from './hooks/useTitle';

function App() {
  useTitle('Fire Phones | Device Repair Studio')

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* public routes */}
        <Route index element={<Public />} />
        <Route path="login" element={<Login />} />
        <Route path="request" element={<RequestRepair />} />
        <Route path="track/:trackingCode" element={<TrackRepair />} />

        {/* Protected Routes */}
        <Route element={<PersistLogin />}>
          <Route element={<RequireAuth allowedRoles={[...Object.values(ROLES)]} />}>
            <Route element={<Prefetch />}>
              <Route path="dash" element={<DashLayout />}>

                <Route index element={<Welcome />} />
                <Route path="repairs" element={<RepairBoard />} />
                <Route path="notifications" element={<NotificationsPage />} />

                <Route element={<RequireAuth allowedRoles={[ROLES.Manager, ROLES.Admin, ROLES.Demo]} />}>
                  <Route path="services" element={<ServicesPage />} />
                  <Route path="inventory" element={<InventoryPage />} />
                  <Route path="reviews" element={<ReviewsPage />} />
                  <Route path="invoices" element={<InvoicesPage />} />
                </Route>

                <Route element={<RequireAuth allowedRoles={[ROLES.Manager, ROLES.Admin]} />}>
                  <Route path="business" element={<BusinessSettings />} />
                  <Route path="users">
                    <Route index element={<UsersList />} />
                    <Route path=":id" element={<EditUser />} />
                    <Route path="new" element={<NewUserForm />} />
                  </Route>
                </Route>

                <Route element={<RequireAuth allowedRoles={[ROLES.Employee, ROLES.Manager, ROLES.Admin]} />}>
                  <Route path="notes">
                    <Route index element={<NotesList />} />
                    <Route path=":id" element={<EditNote />} />
                    <Route path="new" element={<NewNote />} />
                  </Route>
                </Route>

              </Route>{/* End Dash */}
            </Route>
          </Route>
        </Route>{/* End Protected Routes */}

      </Route>
    </Routes >
  );
}

export default App;
