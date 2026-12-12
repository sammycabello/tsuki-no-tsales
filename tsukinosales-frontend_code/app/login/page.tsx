'use client';

import { useRouter } from "next/navigation";
import { useState } from "react";
import './login.css'
import { authService } from "@/services/authService";
import { API_CONFIG } from "@/services/apiUrl";
import TntMark from "@/components/TntMark";
import Link from "next/link";

export default function LoginPage() {

    const router = useRouter();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
    };

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await authService.login({
                email: formData.email,
                password: formData.password,
            });

            authService.saveAuthData(result.token, result.user.role);

            window.dispatchEvent(new Event('storage'));

            window.dispatchEvent(new CustomEvent('authChange', {
                detail: { isAuthenticated: true, role: result.user.role }
            }));

            if (result.user.role === 'ADMIN') {
                router.push('/admin/dashboard');
            } else if (result.user.role === 'DELIVERY') {
                router.push('/delivery');
            } else {
                router.push('/products');
            }
        } catch (err: any) {
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        window.location.href = `${API_CONFIG.API_URL}/auth/google`;
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h1>Log in</h1>
                    <p>
                        Sign in to your <TntMark /> account.
                    </p>
                </div>

                {error && (
                    <div className="error-alert">
                        <p>{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="you@example.com"
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            placeholder="Your password"
                            disabled={loading}
                        />
                    </div>

                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Logging in...' : 'Log in'}
                    </button>
                </form>

                <div className="auth-footer">

                    <button onClick={handleGoogleLogin} className="google-btn">
                        Continue with Google
                    </button>

                    <p>
                        No account yet? <Link href="/register">Sign up</Link>
                    </p>
                    <p>
                        Forgot your password? <Link href="/forgot-password">Reset it</Link>
                    </p>
                </div>

            </div>
        </div>
    );
}
