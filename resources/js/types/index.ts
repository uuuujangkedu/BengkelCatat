export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: 'owner' | 'staff';
    workshopName?: string;
}

export interface SharedProps {
    name: string;
    status?: string | null;
    auth?: {
        user: AuthUser | null;
    };
    [key: string]: unknown;
}
