import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const RegisterPage: React.FC = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: { [key: string]: string } = {};

        // First name validation
        if (!formData.firstName.trim()) {
            newErrors.firstName = 'First name is required';
        }

        // Last name validation
        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required';
        }

        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters long';
        }

        // Confirm password validation
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            await register(formData.email, formData.password, formData.firstName, formData.lastName);
            navigate('/dashboard');
        } catch (error) {
            // Error is handled in the auth context
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className= "min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8" >
        <motion.div
                initial={ { opacity: 0, y: 20 } }
    animate = {{ opacity: 1, y: 0 }
}
transition = {{ duration: 0.5 }}
className = "max-w-md w-full space-y-8"
    >
    <div>
    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900" >
        Create your account
            </h2>
            < p className = "mt-2 text-center text-sm text-gray-600" >
                Or{ ' ' }
<Link
                            to="/login"
className = "font-medium text-primary-600 hover:text-primary-500"
    >
    sign in to your existing account
        </Link>
        </p>
        </div>

        < form className = "mt-8 space-y-6" onSubmit = { handleSubmit } >
            <div className="space-y-4" >
                {/* First Name */ }
                < div >
                <label htmlFor="firstName" className = "block text-sm font-medium text-gray-700" >
                    First Name
                        </label>
                        < div className = "mt-1 relative" >
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" >
                                <User className="h-5 w-5 text-gray-400" />
                                    </div>
                                    < input
id = "firstName"
name = "firstName"
type = "text"
autoComplete = "given-name"
required
value = { formData.firstName }
onChange = { handleInputChange }
className = {`appearance-none block w-full pl-10 pr-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${errors.firstName ? 'border-red-300' : 'border-gray-300'
    }`}
placeholder = "Enter your first name"
    />
    </div>
{
    errors.firstName && (
        <p className="mt-1 text-sm text-red-600" > { errors.firstName } </p>
                            )
}
</div>

{/* Last Name */ }
<div>
    <label htmlFor="lastName" className = "block text-sm font-medium text-gray-700" >
        Last Name
            </label>
            < div className = "mt-1 relative" >
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" >
                    <User className="h-5 w-5 text-gray-400" />
                        </div>
                        < input
id = "lastName"
name = "lastName"
type = "text"
autoComplete = "family-name"
required
value = { formData.lastName }
onChange = { handleInputChange }
className = {`appearance-none block w-full pl-10 pr-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${errors.lastName ? 'border-red-300' : 'border-gray-300'
    }`}
placeholder = "Enter your last name"
    />
    </div>
{
    errors.lastName && (
        <p className="mt-1 text-sm text-red-600" > { errors.lastName } </p>
                            )
}
</div>

{/* Email */ }
<div>
    <label htmlFor="email" className = "block text-sm font-medium text-gray-700" >
        Email address
            </label>
            < div className = "mt-1 relative" >
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" >
                    <Mail className="h-5 w-5 text-gray-400" />
                        </div>
                        < input
id = "email"
name = "email"
type = "email"
autoComplete = "email"
required
value = { formData.email }
onChange = { handleInputChange }
className = {`appearance-none block w-full pl-10 pr-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${errors.email ? 'border-red-300' : 'border-gray-300'
    }`}
placeholder = "Enter your email"
    />
    </div>
{
    errors.email && (
        <p className="mt-1 text-sm text-red-600" > { errors.email } </p>
                            )
}
</div>

{/* Password */ }
<div>
    <label htmlFor="password" className = "block text-sm font-medium text-gray-700" >
        Password
        </label>
        < div className = "mt-1 relative" >
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" >
                <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    < input
id = "password"
name = "password"
type = { showPassword? 'text': 'password' }
autoComplete = "new-password"
required
value = { formData.password }
onChange = { handleInputChange }
className = {`appearance-none block w-full pl-10 pr-10 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${errors.password ? 'border-red-300' : 'border-gray-300'
    }`}
placeholder = "Enter your password"
    />
    <button
                                    type="button"
className = "absolute inset-y-0 right-0 pr-3 flex items-center"
onClick = {() => setShowPassword(!showPassword)}
                                >
    {
        showPassword?(
                                        <EyeOff className = "h-5 w-5 text-gray-400" />
                                    ): (
                <Eye className = "h-5 w-5 text-gray-400" />
                                    )}
</button>
    </div>
{
    errors.password && (
        <p className="mt-1 text-sm text-red-600" > { errors.password } </p>
                            )
}
</div>

{/* Confirm Password */ }
<div>
    <label htmlFor="confirmPassword" className = "block text-sm font-medium text-gray-700" >
        Confirm Password
            </label>
            < div className = "mt-1 relative" >
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" >
                    <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                        < input
id = "confirmPassword"
name = "confirmPassword"
type = { showConfirmPassword? 'text': 'password' }
autoComplete = "new-password"
required
value = { formData.confirmPassword }
onChange = { handleInputChange }
className = {`appearance-none block w-full pl-10 pr-10 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
    }`}
placeholder = "Confirm your password"
    />
    <button
                                    type="button"
className = "absolute inset-y-0 right-0 pr-3 flex items-center"
onClick = {() => setShowConfirmPassword(!showConfirmPassword)}
                                >
    {
        showConfirmPassword?(
                                        <EyeOff className = "h-5 w-5 text-gray-400" />
                                    ): (
                <Eye className = "h-5 w-5 text-gray-400" />
                                    )}
</button>
    </div>
{
    errors.confirmPassword && (
        <p className="mt-1 text-sm text-red-600" > { errors.confirmPassword } </p>
                            )
}
</div>
    </div>

    < div >
    <button
                            type="submit"
disabled = { loading }
className = "group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
    >
    { loading? 'Creating account...': 'Create account' }
    </button>
    </div>
    </form>
    </motion.div>
    </div>
    );
};

export default RegisterPage;