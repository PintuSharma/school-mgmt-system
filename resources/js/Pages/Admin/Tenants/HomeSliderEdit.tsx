import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import FormCard from '@/Components/FormCard';
import WebsiteHeroSliderEditor, {
    type HeroSlideFormData,
    normalizeHeroSlides,
} from '@/Components/WebsiteHeroSliderEditor';
import admin from '@/routes/admin';
import React from 'react';

type Props = {
    tenant: {
        id: string;
        name: string;
        domain: string | null;
        slides: HeroSlideFormData[];
    };
};

export default function TenantHomeSliderEdit({ tenant }: Props) {
    const form = useForm({
        hero_slides: normalizeHeroSlides(tenant.slides),
    });

    return (
        <div className="row">
            <div className="col-lg-10">
                <FormCard
                    title={`Homepage slider: ${tenant.name}`}
                    description={tenant.domain ?? `Tenant ID: ${tenant.id}`}
                >
                    <div className="d-flex mb-4 gap-2">
                        <Link
                            href={admin.tenants.edit({ tenant: tenant.id }).url}
                            className="btn btn-outline-secondary"
                        >
                            Back to tenant
                        </Link>
                    </div>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch(
                                `/admin/tenants/${tenant.id}/home-slider`,
                                {
                                    forceFormData: true,
                                },
                            );
                        }}
                    >
                        <WebsiteHeroSliderEditor
                            slides={form.data.hero_slides}
                            setSlides={(nextSlides) =>
                                form.setData('hero_slides', nextSlides)
                            }
                            errors={form.errors}
                        />

                        <div className="mt-4">
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={form.processing}
                            >
                                Save slider
                            </button>
                        </div>
                    </form>
                </FormCard>
            </div>
        </div>
    );
}

TenantHomeSliderEdit.layout = (page: React.ReactNode) => (
    <AdminLayout title="Tenant Home Slider">{page}</AdminLayout>
);
