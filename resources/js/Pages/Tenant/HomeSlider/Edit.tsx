import { useForm } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import WebsiteHeroSliderEditor, {
    type HeroSlideFormData,
    normalizeHeroSlides,
} from '@/Components/WebsiteHeroSliderEditor';
import React from 'react';

type Props = {
    slides: HeroSlideFormData[];
};

export default function TenantHomeSliderEdit({ slides }: Props) {
    const form = useForm({
        hero_slides: normalizeHeroSlides(slides),
    });

    return (
        <div className="row">
            <div className="col-lg-10">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <div className="mb-4">
                            <h1 className="h3 mb-1">Homepage slider</h1>
                            <p className="mb-0 text-muted">
                                Create separate homepage slides for ads,
                                admission campaigns, and important school
                                messages.
                            </p>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.patch('/home-slider', {
                                    forceFormData: true,
                                });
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
                    </div>
                </div>
            </div>
        </div>
    );
}

TenantHomeSliderEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Home Slider">{page}</TenantLayout>
);
