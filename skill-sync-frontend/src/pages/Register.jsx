import { useState } from 'react';
import { Alert, Button, FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AuthFrame from '../components/AuthFrame';
import authService from '../services/authService';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        full_name: '',
        role: 'student',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        // Clear messages when user starts typing
        if (error) setError('');
        if (success) setSuccess('');
    };

    const validateForm = () => {
        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long');
            return false;
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return false;
        }
        if (formData.full_name.length < 2) {
            setError('Full name must be at least 2 characters long');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            // Don't send confirmPassword to backend
            const { confirmPassword, ...registrationData } = formData;
            const response = await authService.register(registrationData);

            const successMessage = response.message || 'Registration successful! Redirecting to login...';
            setSuccess(successMessage);

            // Redirect to login after 2 seconds
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const field = (name, label, extra = {}) => (
        <TextField
            margin="dense"
            required
            fullWidth
            id={name}
            name={name}
            label={label}
            value={formData[name]}
            onChange={handleChange}
            disabled={loading}
            {...extra}
        />
    );
    const isStudent = formData.role === 'student';

    return (
        <AuthFrame title="Create an account" prompt="Already have one?" link="Log in" to="/login">
            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">{success}</Alert>}
            <form onSubmit={handleSubmit}>
                <FormControl fullWidth margin="dense" required>
                    <InputLabel id="role-label">I am a</InputLabel>
                    <Select
                        labelId="role-label"
                        id="role"
                        name="role"
                        label="I am a"
                        value={formData.role}
                        onChange={handleChange}
                        disabled={loading}
                    >
                        <MenuItem value="student">Student</MenuItem>
                        <MenuItem value="company">Company</MenuItem>
                    </Select>
                </FormControl>
                {field('full_name', isStudent ? 'Full name' : 'Company name', {
                    autoComplete: isStudent ? 'name' : 'organization',
                    helperText: isStudent ? 'Exactly as it appears on your resume' : undefined,
                })}
                {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
                {field('password', 'Password', {
                    type: 'password',
                    autoComplete: 'new-password',
                    helperText: 'At least 8 characters',
                })}
                {field('confirmPassword', 'Repeat password', { type: 'password', autoComplete: 'new-password' })}
                <Button type="submit" fullWidth size="large" variant="contained" disabled={loading} sx={{ mt: 2 }}>
                    {loading ? 'Creating account' : 'Create account'}
                </Button>
            </form>
        </AuthFrame>
    );
};

export default Register;
