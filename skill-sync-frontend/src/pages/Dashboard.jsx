import { Alert } from '@mui/material';
import Layout from '../components/Layout';
import Notice from '../components/ui/Notice';
import authService from '../services/authService';
import AdminDialogs from './dashboard/AdminDialogs';
import AdminOverview from './dashboard/AdminOverview';
import CompanyOverview from './dashboard/CompanyOverview';
import StudentOverview from './dashboard/StudentOverview';
import useAdminTools from './dashboard/useAdminTools';

const Dashboard = () => {
    const role = authService.getCurrentUser()?.role?.toLowerCase();
    const adminTools = useAdminTools(role);

    return (
        <Layout>
            {role === 'student' && <StudentOverview />}
            {role === 'company' && <CompanyOverview />}
            {role === 'admin' && (
                <>
                    <AdminOverview {...adminTools} />
                    <AdminDialogs {...adminTools} />
                </>
            )}
            {!['student', 'company', 'admin'].includes(role) && (
                <Alert severity="error">
                    This account has no role, so there is nothing to show. Ask an admin to fix it.
                </Alert>
            )}
            <Notice
                {...adminTools.snackbar}
                onClose={() => adminTools.setSnackbar({ ...adminTools.snackbar, open: false })}
            />
        </Layout>
    );
};

export default Dashboard;
