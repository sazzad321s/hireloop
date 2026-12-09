import { getUsers } from '@/lib/api/users';
import React from 'react';

const AdminUserPage = async () => {
    const users = await getUsers();
    return (
        <div>
            <h2>Admin User Page</h2>
        </div>
    );
};

export default AdminUserPage;