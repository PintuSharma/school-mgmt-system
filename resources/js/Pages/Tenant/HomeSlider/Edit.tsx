import { useForm } from '@inertiajs/react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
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
        <div className="mx-auto w-full max-w-6xl space-y-6 overflow-x-hidden">
            <DashboardSection
                title="Homepage Slider"
                subtitle="Create separate homepage slides for ads, admission campaigns, and important school messages with a layout that stays usable on mobile."
            >
                <form
                    className="space-y-5"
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

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60 sm:w-auto"
                            disabled={form.processing}
                        >
                            Save slider
                        </button>
                    </div>
                </form>
            </DashboardSection>
        </div>
    );
}

TenantHomeSliderEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Home Slider">{page}</TenantLayout>
);
