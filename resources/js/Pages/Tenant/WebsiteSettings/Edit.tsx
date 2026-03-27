import { useForm } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import React from 'react';

type ThemePalette = {
    primary: string;
    secondary: string;
    accent: string;
    surface: string;
    ink: string;
};

type Props = {
    settings: {
        name: string;
        slogan: string;
        board: string;
        location: string;
        principal: string;
        phone: string;
        email: string;
        established: string;
        overview: string;
        hero_title: string;
        hero_description: string;
        admission_note: string;
        theme_key: string;
    };
    themes: Record<string, string>;
    themePalettes: Record<string, ThemePalette>;
};

export default function WebsiteSettingsEdit({
    settings,
    themes,
    themePalettes,
}: Props) {
    const form = useForm(settings);

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="mb-4">
                            <h1 className="h3 mb-1">Website settings</h1>
                            <p className="mb-0 text-muted">
                                Update your school website content and change
                                the public theme for your domain.
                            </p>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.patch('/website-settings');
                            }}
                        >
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">
                                        School name
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Theme</label>
                                    <select
                                        className="form-select"
                                        value={form.data.theme_key}
                                        onChange={(event) =>
                                            form.setData(
                                                'theme_key',
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {Object.entries(themes).map(
                                            ([value, label]) => (
                                                <option
                                                    key={value}
                                                    value={value}
                                                >
                                                    {label}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Slogan</label>
                                    <input
                                        className="form-control"
                                        value={form.data.slogan}
                                        onChange={(event) =>
                                            form.setData(
                                                'slogan',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Board</label>
                                    <input
                                        className="form-control"
                                        value={form.data.board}
                                        onChange={(event) =>
                                            form.setData(
                                                'board',
                                                event.target.value,
                                            )
                                        }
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
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Principal
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.principal}
                                        onChange={(event) =>
                                            form.setData(
                                                'principal',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Established
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.established}
                                        onChange={(event) =>
                                            form.setData(
                                                'established',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Phone</label>
                                    <input
                                        className="form-control"
                                        value={form.data.phone}
                                        onChange={(event) =>
                                            form.setData(
                                                'phone',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Email</label>
                                    <input
                                        className="form-control"
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Hero title
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.hero_title}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_title',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Hero description
                                    </label>
                                    <input
                                        className="form-control"
                                        value={form.data.hero_description}
                                        onChange={(event) =>
                                            form.setData(
                                                'hero_description',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Overview
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={4}
                                        value={form.data.overview}
                                        onChange={(event) =>
                                            form.setData(
                                                'overview',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Admission note
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        value={form.data.admission_note}
                                        onChange={(event) =>
                                            form.setData(
                                                'admission_note',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={form.processing}
                                >
                                    Save website settings
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <div className="col-lg-4">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Theme preview</h2>
                        <div className="d-grid gap-3">
                            {Object.entries(themes).map(([value, label]) => {
                                const palette = themePalettes[value];
                                const active = form.data.theme_key === value;

                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        className={`btn border text-start ${active ? 'border-2 border-primary' : ''}`}
                                        onClick={() =>
                                            form.setData('theme_key', value)
                                        }
                                        style={{
                                            backgroundColor: palette.surface,
                                            color: palette.ink,
                                        }}
                                    >
                                        <div className="fw-semibold mb-2">
                                            {label}
                                        </div>
                                        <div className="d-flex gap-2">
                                            {[
                                                palette.primary,
                                                palette.secondary,
                                                palette.accent,
                                                palette.surface,
                                            ].map((color) => (
                                                <span
                                                    key={color}
                                                    className="rounded-circle border"
                                                    style={{
                                                        width: 22,
                                                        height: 22,
                                                        backgroundColor: color,
                                                        display: 'inline-block',
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

WebsiteSettingsEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Website Settings">{page}</TenantLayout>
);
