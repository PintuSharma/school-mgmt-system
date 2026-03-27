import { Head, Link, useForm, usePage } from '@inertiajs/react';
import React from 'react';

type FlashProps = {
    flash?: {
        success?: string;
        error?: string;
    };
};

export default function SchoolWebsiteRequestCreate() {
    const { flash } = usePage<FlashProps>().props;
    const form = useForm({
        requester_name: '',
        requester_email: '',
        requester_phone: '',
        school_name: '',
        school_email: '',
        school_phone: '',
        board: '',
        location: '',
        desired_domain: '',
        message: '',
    });

    return (
        <div className="container py-5" style={{ maxWidth: 920 }}>
            <Head title="Request School Website" />

            <div className="mb-4">
                <Link href="/" className="btn btn-outline-secondary btn-sm">
                    Back to portal
                </Link>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="card-body p-lg-5 p-4">
                    <div className="row g-4">
                        <div className="col-lg-5">
                            <div className="sticky-top" style={{ top: 24 }}>
                                <span className="badge text-bg-primary mb-3">
                                    Central portal
                                </span>
                                <h1 className="h2 mb-3">
                                    Request a school website
                                </h1>
                                <p className="mb-3 text-muted">
                                    Send your school details here. The super
                                    admin will review the request, approve it,
                                    assign a domain, and create a separate
                                    database for your school.
                                </p>
                                <div className="bg-light small rounded border p-3">
                                    <div className="fw-semibold mb-2">
                                        What happens next
                                    </div>
                                    <ol className="mb-0 ps-3">
                                        <li>
                                            Your request appears in the admin
                                            dashboard.
                                        </li>
                                        <li>
                                            Admin approves it and enters final
                                            domain and setup details.
                                        </li>
                                        <li>
                                            A dedicated tenant database and
                                            school website are provisioned.
                                        </li>
                                    </ol>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-7">
                            {flash?.success && (
                                <div className="alert alert-success">
                                    {flash.success}
                                </div>
                            )}
                            {flash?.error && (
                                <div className="alert alert-danger">
                                    {flash.error}
                                </div>
                            )}

                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post('/school-website-request');
                                }}
                            >
                                <h2 className="h5 mb-3">Requester details</h2>
                                <div className="mb-3">
                                    <label className="form-label">
                                        Your name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.requester_name}
                                        onChange={(event) =>
                                            form.setData(
                                                'requester_name',
                                                event.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Your email
                                        </label>
                                        <input
                                            className="form-control"
                                            type="email"
                                            value={form.data.requester_email}
                                            onChange={(event) =>
                                                form.setData(
                                                    'requester_email',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Your phone
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.requester_phone}
                                            onChange={(event) =>
                                                form.setData(
                                                    'requester_phone',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>

                                <hr className="my-4" />

                                <h2 className="h5 mb-3">School details</h2>
                                <div className="mb-3">
                                    <label className="form-label">
                                        School name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.school_name}
                                        onChange={(event) =>
                                            form.setData(
                                                'school_name',
                                                event.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            School email
                                        </label>
                                        <input
                                            className="form-control"
                                            type="email"
                                            value={form.data.school_email}
                                            onChange={(event) =>
                                                form.setData(
                                                    'school_email',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            School phone
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.school_phone}
                                            onChange={(event) =>
                                                form.setData(
                                                    'school_phone',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="row g-3 mt-0">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Board
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.board}
                                            onChange={(event) =>
                                                form.setData(
                                                    'board',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="CBSE / State Board"
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Location
                                        </label>
                                        <input
                                            className="form-control"
                                            value={form.data.location}
                                            onChange={(event) =>
                                                form.setData(
                                                    'location',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="mt-3 mb-3">
                                    <label className="form-label">
                                        Preferred domain
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.desired_domain}
                                        onChange={(event) =>
                                            form.setData(
                                                'desired_domain',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="myschool.test or school.example.com"
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label">
                                        Message
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={5}
                                        value={form.data.message}
                                        onChange={(event) =>
                                            form.setData(
                                                'message',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Tell us about the school, needed pages, theme preference, or any special setup."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={form.processing}
                                >
                                    Submit request
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
