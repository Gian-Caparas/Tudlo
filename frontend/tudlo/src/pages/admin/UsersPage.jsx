import { AllUsers } from '@/features/users/AllUsers.jsx'

// Route wrapper for User Management; forwards all props to AllUsers
export default function UsersPage(props) {
  return <AllUsers {...props} />
}
