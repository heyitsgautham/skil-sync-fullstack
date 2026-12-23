import { FormControlLabel, Switch, TextField } from '@mui/material';

/** The company profile fields, read-only until the company clicks Edit. */
const CompanyProfileFields = ({ editing, formData, setFormData }) => {
    const field = (name, label, extra = {}) => (
        <TextField
            fullWidth
            label={label}
            value={formData[name]}
            onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
            disabled={!editing}
            {...extra}
        />
    );
    return (
        <>
            {field('company_name', 'Company name', { autoComplete: 'organization' })}
            {field('hr_contact_name', 'Contact person')}
            {field('email', 'Email', { type: 'email', helperText: 'You log in with this' })}
            {field('mailing_email', 'Email for reports', {
                type: 'email',
                helperText: 'Candidate reports go here',
            })}
            {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
            <FormControlLabel
                control={
                    <Switch
                        checked={formData.phone_visible}
                        onChange={(e) => setFormData({ ...formData, phone_visible: e.target.checked })}
                        disabled={!editing}
                    />
                }
                label="Show phone to students"
            />
        </>
    );
};

export default CompanyProfileFields;
