import React from 'react';

export type HeroSlideImageFormData = {
    image_url: string;
    alt_text_en: string;
    alt_text_hi: string;
    image_file: File | null;
};

export type HeroSlideFormData = {
    badge_en: string;
    badge_hi: string;
    title_en: string;
    title_hi: string;
    description_en: string;
    description_hi: string;
    primary_label_en: string;
    primary_label_hi: string;
    primary_href: string;
    secondary_label_en: string;
    secondary_label_hi: string;
    secondary_href: string;
    image_url: string;
    images: HeroSlideImageFormData[];
    tone: string;
    is_active: boolean;
};

type Props = {
    slides: HeroSlideFormData[];
    setSlides: (slides: HeroSlideFormData[]) => void;
    errors?: Record<string, string>;
};

const toneOptions = [
    { value: 'welcome', label: 'Welcome' },
    { value: 'ad', label: 'Advertisement' },
    { value: 'notice', label: 'Important message' },
    { value: 'event', label: 'Event' },
] as const;

export function createEmptyHeroSlide(): HeroSlideFormData {
    return {
        badge_en: '',
        badge_hi: '',
        title_en: '',
        title_hi: '',
        description_en: '',
        description_hi: '',
        primary_label_en: '',
        primary_label_hi: '',
        primary_href: '',
        secondary_label_en: '',
        secondary_label_hi: '',
        secondary_href: '',
        image_url: '',
        images: [],
        tone: 'ad',
        is_active: true,
    };
}

export function normalizeHeroSlides(
    slides: Array<Partial<HeroSlideFormData>>,
): HeroSlideFormData[] {
    return (slides ?? []).map((slide) => ({
        badge_en: slide.badge_en ?? '',
        badge_hi: slide.badge_hi ?? '',
        title_en: slide.title_en ?? '',
        title_hi: slide.title_hi ?? '',
        description_en: slide.description_en ?? '',
        description_hi: slide.description_hi ?? '',
        primary_label_en: slide.primary_label_en ?? '',
        primary_label_hi: slide.primary_label_hi ?? '',
        primary_href: slide.primary_href ?? '',
        secondary_label_en: slide.secondary_label_en ?? '',
        secondary_label_hi: slide.secondary_label_hi ?? '',
        secondary_href: slide.secondary_href ?? '',
        images: (slide.images ?? []).map((image) => ({
            image_url: image.image_url ?? '',
            alt_text_en: image.alt_text_en ?? '',
            alt_text_hi: image.alt_text_hi ?? '',
            image_file: null,
        })),
        image_url: slide.images?.[0]?.image_url ?? slide.image_url ?? '',
        tone: slide.tone ?? 'ad',
        is_active: slide.is_active ?? true,
    }));
}

export default function WebsiteHeroSliderEditor({
    slides,
    setSlides,
    errors = {},
}: Props) {
    const syncSlideImageUrl = React.useCallback(
        (slide: HeroSlideFormData): HeroSlideFormData => ({
            ...slide,
            image_url: slide.images[0]?.image_url ?? '',
        }),
        [],
    );

    const updateSlide = (
        index: number,
        key: keyof HeroSlideFormData,
        value: string | boolean | HeroSlideImageFormData[],
    ) => {
        setSlides(
            slides.map((slide, currentIndex) =>
                currentIndex === index
                    ? syncSlideImageUrl({
                          ...slide,
                          [key]: value,
                      } as HeroSlideFormData)
                    : slide,
            ),
        );
    };

    const updateImage = (
        slideIndex: number,
        imageIndex: number,
        key: keyof HeroSlideImageFormData,
        value: string | File | null,
    ) => {
        setSlides(
            slides.map((slide, currentSlideIndex) =>
                currentSlideIndex === slideIndex
                    ? syncSlideImageUrl({
                          ...slide,
                          images: slide.images.map(
                              (image, currentImageIndex) =>
                                  currentImageIndex === imageIndex
                                      ? { ...image, [key]: value }
                                      : image,
                          ),
                      })
                    : slide,
            ),
        );
    };

    const moveSlide = (index: number, direction: -1 | 1) => {
        const nextIndex = index + direction;

        if (nextIndex < 0 || nextIndex >= slides.length) {
            return;
        }

        const nextSlides = [...slides];
        const [slide] = nextSlides.splice(index, 1);
        nextSlides.splice(nextIndex, 0, slide);
        setSlides(nextSlides);
    };

    const addSlide = () => {
        if (slides.length >= 6) {
            return;
        }

        setSlides([...slides, createEmptyHeroSlide()]);
    };

    const removeSlide = (index: number) => {
        setSlides(slides.filter((_, currentIndex) => currentIndex !== index));
    };

    const addImage = (slideIndex: number) => {
        setSlides(
            slides.map((slide, currentIndex) =>
                currentIndex === slideIndex
                    ? syncSlideImageUrl({
                          ...slide,
                          images: [
                              ...slide.images,
                              {
                                  image_url: '',
                                  alt_text_en: '',
                                  alt_text_hi: '',
                                  image_file: null,
                              },
                          ].slice(0, 8),
                      })
                    : slide,
            ),
        );
    };

    const removeImage = (slideIndex: number, imageIndex: number) => {
        setSlides(
            slides.map((slide, currentIndex) =>
                currentIndex === slideIndex
                    ? syncSlideImageUrl({
                          ...slide,
                          images: slide.images.filter(
                              (_, currentImageIndex) =>
                                  currentImageIndex !== imageIndex,
                          ),
                      })
                    : slide,
            ),
        );
    };

    const moveImage = (
        slideIndex: number,
        imageIndex: number,
        direction: -1 | 1,
    ) => {
        const slide = slides[slideIndex];
        const nextImageIndex = imageIndex + direction;

        if (
            !slide ||
            nextImageIndex < 0 ||
            nextImageIndex >= slide.images.length
        ) {
            return;
        }

        const nextImages = [...slide.images];
        const [image] = nextImages.splice(imageIndex, 1);
        nextImages.splice(nextImageIndex, 0, image);

        updateSlide(slideIndex, 'images', nextImages);
    };

    return (
        <div className="dashboard-3d-card overflow-hidden rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-3 sm:p-4">
            <div
                className="-mx-3 -mt-3 mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--dashboard-topbar-line)] px-4 py-3.5 sm:-mx-4 sm:-mt-4 sm:px-5"
                style={{ background: 'var(--dashboard-topbar)' }}
            >
                <div>
                    <h2 className="dashboard-display h5 mb-1 font-semibold text-[var(--dashboard-topbar-foreground)]">
                        Homepage hero slider
                    </h2>
                    <p className="mb-0 text-sm text-[var(--dashboard-topbar-muted)]">
                        Add English and Hindi slide content for admissions,
                        announcements, and homepage campaigns.
                    </p>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <button
                        type="button"
                        className="inline-flex items-center rounded-lg border border-[var(--dashboard-topbar-line)] bg-[var(--dashboard-topbar-chip)] px-3 py-1.5 text-xs font-semibold text-[var(--dashboard-topbar-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={addSlide}
                        disabled={slides.length >= 6}
                    >
                        Add slide
                    </button>
                </div>
            </div>

            {slides.length === 0 && (
                <div className="alert alert-secondary mb-0">
                    No custom slides yet. Add a slide to show homepage ads or
                    important messages.
                </div>
            )}

            <div className="d-grid gap-3">
                {slides.map((slide, index) => (
                    <div key={`slide-${index}`} className="card shadow-sm">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                                <div className="fw-semibold">
                                    Slide {index + 1}
                                </div>
                                <div className="d-flex gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary btn-sm"
                                        onClick={() => moveSlide(index, -1)}
                                        disabled={index === 0}
                                    >
                                        Up
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary btn-sm"
                                        onClick={() => moveSlide(index, 1)}
                                        disabled={index === slides.length - 1}
                                    >
                                        Down
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={() => removeSlide(index)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>

                            <div className="row g-3">
                                <div className="col-md-4">
                                    <label className="form-label">
                                        Slide Type
                                    </label>
                                    <select
                                        className="form-select"
                                        value={slide.tone}
                                        onChange={(event) =>
                                            updateSlide(
                                                index,
                                                'tone',
                                                event.target.value,
                                            )
                                        }
                                    >
                                        {toneOptions.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-8 d-flex align-items-end">
                                    <div className="form-check form-switch">
                                        <input
                                            id={`slide-active-${index}`}
                                            type="checkbox"
                                            className="form-check-input"
                                            checked={slide.is_active}
                                            onChange={(event) =>
                                                updateSlide(
                                                    index,
                                                    'is_active',
                                                    event.target.checked,
                                                )
                                            }
                                        />
                                        <label
                                            className="form-check-label"
                                            htmlFor={`slide-active-${index}`}
                                        >
                                            Show this slide on the website
                                        </label>
                                    </div>
                                </div>

                                <div className="col-md-4">
                                    <TextField
                                        label="Badge (English)"
                                        value={slide.badge_en}
                                        error={
                                            errors[
                                                `hero_slides.${index}.badge_en`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'badge_en',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-4">
                                    <TextField
                                        label="Badge (Hindi)"
                                        value={slide.badge_hi}
                                        error={
                                            errors[
                                                `hero_slides.${index}.badge_hi`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'badge_hi',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <TextField
                                        label="Title (English)"
                                        value={slide.title_en}
                                        error={
                                            errors[
                                                `hero_slides.${index}.title_en`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'title_en',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-md-6">
                                    <TextField
                                        label="Title (Hindi)"
                                        value={slide.title_hi}
                                        error={
                                            errors[
                                                `hero_slides.${index}.title_hi`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'title_hi',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-12">
                                    <TextareaField
                                        label="Description (English)"
                                        value={slide.description_en}
                                        error={
                                            errors[
                                                `hero_slides.${index}.description_en`
                                            ]
                                        }
                                        rows={4}
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'description_en',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-12">
                                    <TextareaField
                                        label="Description (Hindi)"
                                        value={slide.description_hi}
                                        error={
                                            errors[
                                                `hero_slides.${index}.description_hi`
                                            ]
                                        }
                                        rows={4}
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'description_hi',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-md-6">
                                    <TextField
                                        label="Primary Button (English)"
                                        value={slide.primary_label_en}
                                        error={
                                            errors[
                                                `hero_slides.${index}.primary_label_en`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'primary_label_en',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-md-6">
                                    <TextField
                                        label="Primary Button (Hindi)"
                                        value={slide.primary_label_hi}
                                        error={
                                            errors[
                                                `hero_slides.${index}.primary_label_hi`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'primary_label_hi',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-md-6">
                                    <TextField
                                        label="Primary Link"
                                        value={slide.primary_href}
                                        error={
                                            errors[
                                                `hero_slides.${index}.primary_href`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'primary_href',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-md-6">
                                    <TextField
                                        label="Secondary Button (English)"
                                        value={slide.secondary_label_en}
                                        error={
                                            errors[
                                                `hero_slides.${index}.secondary_label_en`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'secondary_label_en',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-md-6">
                                    <TextField
                                        label="Secondary Button (Hindi)"
                                        value={slide.secondary_label_hi}
                                        error={
                                            errors[
                                                `hero_slides.${index}.secondary_label_hi`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'secondary_label_hi',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-md-6">
                                    <TextField
                                        label="Secondary Link"
                                        value={slide.secondary_href}
                                        error={
                                            errors[
                                                `hero_slides.${index}.secondary_href`
                                            ]
                                        }
                                        onChange={(value) =>
                                            updateSlide(
                                                index,
                                                'secondary_href',
                                                value,
                                            )
                                        }
                                    />
                                </div>

                                <div className="col-12">
                                    <div className="rounded border p-3">
                                        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                                            <div>
                                                <h3 className="h6 mb-1">
                                                    Slide images
                                                </h3>
                                                <p className="small mb-0 text-muted">
                                                    Add one or more images. The
                                                    first image becomes the
                                                    slide cover. Max upload
                                                    size: 5 MB per image.
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary btn-sm"
                                                onClick={() => addImage(index)}
                                                disabled={
                                                    slide.images.length >= 8
                                                }
                                            >
                                                Add image
                                            </button>
                                        </div>

                                        {slide.images.length === 0 && (
                                            <div className="small text-muted">
                                                No images added yet.
                                            </div>
                                        )}

                                        <div className="d-grid gap-3">
                                            {slide.images.map(
                                                (image, imageIndex) => (
                                                    <div
                                                        key={`slide-${index}-image-${imageIndex}`}
                                                        className="rounded border p-3"
                                                    >
                                                        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                                                            <div className="fw-semibold">
                                                                Image{' '}
                                                                {imageIndex + 1}
                                                            </div>
                                                            <div className="d-flex gap-2">
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-outline-secondary btn-sm"
                                                                    onClick={() =>
                                                                        moveImage(
                                                                            index,
                                                                            imageIndex,
                                                                            -1,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        imageIndex ===
                                                                        0
                                                                    }
                                                                >
                                                                    Up
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-outline-secondary btn-sm"
                                                                    onClick={() =>
                                                                        moveImage(
                                                                            index,
                                                                            imageIndex,
                                                                            1,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        imageIndex ===
                                                                        slide
                                                                            .images
                                                                            .length -
                                                                            1
                                                                    }
                                                                >
                                                                    Down
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-outline-danger btn-sm"
                                                                    onClick={() =>
                                                                        removeImage(
                                                                            index,
                                                                            imageIndex,
                                                                        )
                                                                    }
                                                                >
                                                                    Remove
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="row g-3">
                                                            <div className="col-md-6">
                                                                <TextField
                                                                    label="Image URL"
                                                                    value={
                                                                        image.image_url
                                                                    }
                                                                    error={
                                                                        errors[
                                                                            `hero_slides.${index}.images.${imageIndex}.image_url`
                                                                        ]
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        updateImage(
                                                                            index,
                                                                            imageIndex,
                                                                            'image_url',
                                                                            value,
                                                                        )
                                                                    }
                                                                />
                                                            </div>

                                                            <div className="col-md-6">
                                                                <label className="form-label">
                                                                    Upload image
                                                                </label>
                                                                <input
                                                                    type="file"
                                                                    className="form-control"
                                                                    accept="image/*"
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        updateImage(
                                                                            index,
                                                                            imageIndex,
                                                                            'image_file',
                                                                            event
                                                                                .target
                                                                                .files?.[0] ??
                                                                                null,
                                                                        )
                                                                    }
                                                                />
                                                                <div className="form-text">
                                                                    JPG, PNG,
                                                                    WEBP. Max 5
                                                                    MB.
                                                                </div>
                                                                <ValidationText
                                                                    message={
                                                                        errors[
                                                                            `hero_slides.${index}.images.${imageIndex}.image_file`
                                                                        ]
                                                                    }
                                                                />
                                                            </div>

                                                            <div className="col-12">
                                                                <ImagePreview
                                                                    image={
                                                                        image
                                                                    }
                                                                />
                                                            </div>

                                                            <div className="col-md-6">
                                                                <TextField
                                                                    label="Alt Text (English)"
                                                                    value={
                                                                        image.alt_text_en
                                                                    }
                                                                    error={
                                                                        errors[
                                                                            `hero_slides.${index}.images.${imageIndex}.alt_text_en`
                                                                        ]
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        updateImage(
                                                                            index,
                                                                            imageIndex,
                                                                            'alt_text_en',
                                                                            value,
                                                                        )
                                                                    }
                                                                />
                                                            </div>

                                                            <div className="col-md-6">
                                                                <TextField
                                                                    label="Alt Text (Hindi)"
                                                                    value={
                                                                        image.alt_text_hi
                                                                    }
                                                                    error={
                                                                        errors[
                                                                            `hero_slides.${index}.images.${imageIndex}.alt_text_hi`
                                                                        ]
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        updateImage(
                                                                            index,
                                                                            imageIndex,
                                                                            'alt_text_hi',
                                                                            value,
                                                                        )
                                                                    }
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function TextField({
    label,
    value,
    onChange,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <>
            <label className="form-label">{label}</label>
            <input
                type="text"
                className="form-control"
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <ValidationText message={error} />
        </>
    );
}

function TextareaField({
    label,
    value,
    onChange,
    error,
    rows,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    rows: number;
}) {
    return (
        <>
            <label className="form-label">{label}</label>
            <textarea
                className="form-control"
                rows={rows}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <ValidationText message={error} />
        </>
    );
}

function ValidationText({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <div className="text-danger small mt-1">{message}</div>;
}

function ImagePreview({ image }: { image: HeroSlideImageFormData }) {
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (image.image_file instanceof File) {
            const objectUrl = URL.createObjectURL(image.image_file);
            setPreviewUrl(objectUrl);

            return () => URL.revokeObjectURL(objectUrl);
        }

        setPreviewUrl(image.image_url.trim() !== '' ? image.image_url : null);

        return undefined;
    }, [image.image_file, image.image_url]);

    if (!previewUrl) {
        return (
            <div className="bg-light small rounded border px-3 py-4 text-center text-muted">
                No image preview yet.
            </div>
        );
    }

    return (
        <div className="rounded border p-2">
            <div className="small fw-semibold mb-2">Preview</div>
            <img
                src={previewUrl}
                alt={image.alt_text_en || 'Slide preview'}
                className="img-fluid rounded"
                style={{ maxHeight: '220px', objectFit: 'cover' }}
            />
        </div>
    );
}
