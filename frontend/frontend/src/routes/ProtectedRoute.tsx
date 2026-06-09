import { Navigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import { selectIsLogged } from "../features/auth/authSlice";

interface ProtectedRouteProps {
    children: JSX.Element;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const logged = useAppSelector(selectIsLogged);

    if (!logged) {
        return <Navigate to="/login" replace />;
    }

    return children;
}