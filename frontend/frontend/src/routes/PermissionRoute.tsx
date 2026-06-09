// import { Navigate } from "react-router-dom";
// import { useAppSelector } from "../app/hooks";
// import { selectIsLogged, selectPermissions } from "../features/auth/authSlice";

// interface PermissionRouteProps {
//     required: string;
//     children: JSX.Element;
// }

// export default function PermissionRoute({
//     required,
//     children,
// }: PermissionRouteProps) {
//     const logged = useAppSelector(selectIsLogged);
//     const permissions = useAppSelector(selectPermissions);

//     if (!logged) {
//         return <Navigate to="/login" replace />;
//     }

//     if (!permissions.includes(required)) {
//         return <Navigate to="/401" replace />;
//     }

//     return children;
// }