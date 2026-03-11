import React, { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

interface RoleGuardProps {
    allowedRoles: Array<'admin' | 'resident'>;
    children: ReactNode;
    fallback?: ReactNode;
}

export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
    const { user } = useAuth();

    if (!user || !user.role || !allowedRoles.includes(user.role)) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}
