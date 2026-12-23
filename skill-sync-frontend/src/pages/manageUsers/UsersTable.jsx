import DeleteIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/EditOutlined';
import {
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from '@mui/material';
import { color } from '../../theme';

/** Columns a phone has no room for. Name, role and the actions stay. */
const wide = { display: { xs: 'none', md: 'table-cell' } };

const joined = (value) =>
    new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** What this account's status means in practice, which depends on its role. */
const statusOf = (user) => {
    if (user.role.toLowerCase() === 'company') {
        return user.anonymization_enabled ? 'Sees resumes without names' : 'Sees full resumes';
    }
    if (user.is_active === 1) return 'Active';
    return user.role.toLowerCase() === 'student' ? 'Hidden from companies' : 'Inactive';
};

/** One row per account, with its role, what it can do, and edit and delete. */
const UsersTable = ({ filteredUsers, handleEditClick, handleDeleteClick, canDeleteUser }) => (
    <TableContainer>
        <Table
            size="small"
            sx={{
                '& td:first-of-type, & th:first-of-type': { pl: 0 },
                '& td:last-of-type, & th:last-of-type': { pr: 0 },
            }}
        >
            <TableHead>
                <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell sx={wide}>Status</TableCell>
                    <TableCell sx={wide}>Joined</TableCell>
                    <TableCell align="right">Actions</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {filteredUsers.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} sx={{ py: 4, color: color.muted }}>
                            No one matches that search
                        </TableCell>
                    </TableRow>
                )}
                {filteredUsers.map((user) => {
                    const { allowed, reason } = canDeleteUser(user);
                    return (
                        <TableRow key={user.id} hover>
                            <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {user.full_name}
                                </Typography>
                                <Typography
                                    sx={{ fontSize: '0.8125rem', color: color.muted, overflowWrap: 'anywhere' }}
                                >
                                    {user.email}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ textTransform: 'capitalize' }}>{user.role.toLowerCase()}</TableCell>
                            <TableCell sx={{ ...wide, color: statusOf(user) === 'Active' ? undefined : color.muted }}>
                                {statusOf(user)}
                            </TableCell>
                            <TableCell sx={{ ...wide, color: color.muted, whiteSpace: 'nowrap' }}>
                                {joined(user.created_at)}
                            </TableCell>
                            <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                <Tooltip title="Edit">
                                    <IconButton
                                        size="small"
                                        aria-label={`Edit ${user.full_name}`}
                                        onClick={() => handleEditClick(user)}
                                    >
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title={allowed ? 'Delete' : reason}>
                                    <span>
                                        <IconButton
                                            size="small"
                                            aria-label={`Delete ${user.full_name}`}
                                            onClick={() => handleDeleteClick(user)}
                                            disabled={!allowed}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </span>
                                </Tooltip>
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    </TableContainer>
);

export default UsersTable;
