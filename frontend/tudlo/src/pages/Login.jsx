import { LoginView } from "@/features/auth/LoginAuthentication.jsx";

// Route wrapper for the Login page; forwards all props to LoginView
export function LoginPage(props) {
  return <LoginView {...props} />;
}
