import { useForm } from '@inertiajs/react';
import React from 'react';
import InputError from '@/components/input-error';

export default function TenantLogin() {
    const form = useForm({ email: '', password: '', remember: false });

    return (
        <div
            className="d-flex align-items-center justify-content-center"
            style={{ minHeight: '100vh', background: '#f8f9fa' }}
        >
            <div className="card shadow-sm" style={{ width: 420 }}>
                <div className="card-body p-5">
                    <h4 className="mb-3">School Portal Login</h4>
                    <p className="text-muted">
                        Students, staff, and school admins can log in here with
                        their tenant credentials.
                    </p>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post('/login');
                        }}
                    >
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input
                                className={`form-control ${form.errors.email ? 'is-invalid' : ''}`}
                                type="email"
                                name="email"
                                required
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                            />
                            <InputError
                                message={form.errors.email}
                                className="mt-2"
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Password</label>
                            <input
                                className={`form-control ${form.errors.password ? 'is-invalid' : ''}`}
                                type="password"
                                name="password"
                                required
                                value={form.data.password}
                                onChange={(event) =>
                                    form.setData('password', event.target.value)
                                }
                            />
                            <InputError
                                message={form.errors.password}
                                className="mt-2"
                            />
                        </div>
                        <div className="form-check mb-3">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="remember"
                                name="remember"
                                checked={form.data.remember}
                                onChange={(event) =>
                                    form.setData(
                                        'remember',
                                        event.target.checked,
                                    )
                                }
                            />
                            <label
                                className="form-check-label"
                                htmlFor="remember"
                            >
                                Remember me
                            </label>
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary w-100"
                            disabled={form.processing}
                        >
                            Login
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
