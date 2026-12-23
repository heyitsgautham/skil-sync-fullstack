import { Box, Button } from '@mui/material';
import Layout from './Layout';
import Notice from './ui/Notice';
import PageHeader from './ui/PageHeader';
import RowsSkeleton from './ui/RowsSkeleton';

/** What every profile page shares: the heading, Edit, Save and Cancel, and the message after saving. */
const ProfileFrame = ({
    title,
    description,
    loading,
    editing,
    saving,
    onEdit,
    onCancel,
    onSave,
    notice,
    onCloseNotice,
    children,
    after,
}) => (
    <Layout>
        <Box sx={{ maxWidth: 720 }}>
            <PageHeader
                title={title}
                actions={
                    !loading &&
                    (editing ? (
                        <>
                            <Button variant="outlined" onClick={onCancel} disabled={saving}>
                                Cancel
                            </Button>
                            <Button variant="contained" onClick={onSave} disabled={saving}>
                                {saving ? 'Saving' : 'Save'}
                            </Button>
                        </>
                    ) : (
                        <Button variant="contained" onClick={onEdit}>
                            Edit
                        </Button>
                    ))
                }
            >
                {description}
            </PageHeader>
            {loading ? (
                <RowsSkeleton rows={4} height={44} />
            ) : (
                <>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                        {children}
                    </Box>
                    {after}
                </>
            )}
        </Box>
        <Notice {...notice} onClose={onCloseNotice} />
    </Layout>
);

export default ProfileFrame;
