import React from 'react';

export type HeroSlideImageFormData = {
    image_url: string;
    alt_text: string;
    image_file: File | null;
};

export type HeroSlideFormData = {
    badge: string;
    title: string;
    description: string;
    primary_label: string;
    primary_href: string;
    secondary_label: string;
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
        badge: '',
        title: '',
        description: '',
        primary_label: '',
        primary_href: '',
        secondary_label: '',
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
        badge: slide.badge ?? '',
        title: slide.title ?? '',
        description: slide.description ?? '',
        primary_label: slide.primary_label ?? '',
        primary_href: slide.primary_href ?? '',
        secondary_label: slide.secondary_label ?? '',
        secondary_href: slide.secondary_href ?? '',
        image_url: slide.image_url ?? '',
        images: (slide.images ?? []).map((image) => ({
            image_url: image.image_url ?? '',
            alt_text: image.alt_text ?? '',
            image_file: null,
        })),
        tone: slide.tone ?? 'ad',
        is_active: slide.is_active ?? true,
    }));
}

export default function WebsiteHeroSliderEditor({
    slides,
    setSlides,
    errors = {},
}: Props) {
    const updateSlide = (
        index: number,
        key: keyof HeroSlideFormData,
        value: string | boolean,
    ) => {
        setSlides(
            slides.map((slide, currentIndex) =>
                currentIndex === index
                    ? {
                          ...slide,
                          [key]: value,
                      }
                    : slide,
            ),
        );
    };

    const updateImage = (
        slideIndex: number,
        imageIndex: number,
        key: keyof HeroSlideImageFormData,
        value: string,
    ) => {
        setSlides(
            slides.map((slide, currentSlideIndex) =>
                currentSlideIndex === slideIndex
                    ? {
                          ...slide,
                          images: slide.images.map((image, currentImageIndex) =>
                              currentImageIndex === imageIndex
                                  ? { ...image, [key]: value }
                                  : image,
                          ),
                      }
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
                    ? {
                          ...slide,
                          images: [
                              ...slide.images,
                              {
                                  image_url: '',
                                  alt_text: '',
                                  image_file: null,
                              },
                          ].slice(0, 8),
                      }
                    : slide,
            ),
        );
    };

    const removeImage = (slideIndex: number, imageIndex: number) => {
        setSlides(
            slides.map((slide, currentIndex) =>
                currentIndex === slideIndex
                    ? {
                          ...slide,
                          images: slide.images.filter(
                              (_, currentImageIndex) =>
                                  currentImageIndex !== imageIndex,
                          ),
                      }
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

        setSlides(
            slides.map((currentSlide, currentIndex) =>
                currentIndex === slideIndex
                    ? { ...currentSlide, images: nextImages }
                    : currentSlide,
            ),
        );
    };

    return (
        <div className="border rounded p-3 bg-light">
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                    <h2 className="h5 mb-1">Homepage hero slider</h2>
                    <p className="text-muted mb-0">
                        Add ads, admission highlights, and important school
                        messages for the public homepage slider.
                    </p>
                </div>
                <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={addSlide}
                    disabled={slides.length >= 6}
                >
                    Add slide
                </button>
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
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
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
                                    <label className="form-label">Label</label>
                                    <input
                                        className="form-control"
                                        value={slide.badge}
                                        onChange={(event) =>
                                            updateSlide(
                                                index,
                                                'badge',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Admissions Open"
                                    />
                                    <FieldError
                                        message={errors[`hero_slides.${index}.badge`]}
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Type</label>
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
                                <div className="col-md-4">
                                    <label className="form-label d-block">
                                        Visibility
                                    </label>
                                    <div className="form-check mt-2">
                                        <input
                                            id={`hero-slide-active-${index}`}
                                            className="form-check-input"
                                            type="checkbox"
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
                                            htmlFor={`hero-slide-active-${index}`}
                                        >
                                            Show this slide
                                        </label>
                                    </div>
                                </div>
                                <div className="col-12">
                                    <label className="form-label">Title</label>
                                    <input
                                        className="form-control"
                                        value={slide.title}
                                        onChange={(event) =>
                                            updateSlide(
                                                index,
                                                'title',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Important message for families"
                                    />
                                    <FieldError
                                        message={errors[`hero_slides.${index}.title`]}
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label">
                                        Description
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        value={slide.description}
                                        onChange={(event) =>
                                            updateSlide(
                                                index,
                                                'description',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Share admission campaigns, alerts, events, or notices."
                                    />
                                    <div className="form-text">
                                        Put each point on a new line to show it
                                        as a bullet list on the homepage slider.
                                    </div>
                                    <FieldError
                                        message={errors[`hero_slides.${index}.description`]}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Primary button label
                                    </label>
                                    <input
                                        className="form-control"
                                        value={slide.primary_label}
                                        onChange={(event) =>
                                            updateSlide(
                                                index,
                                                'primary_label',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="View admissions"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Primary button link
                                    </label>
                                    <input
                                        className="form-control"
                                        value={slide.primary_href}
                                        onChange={(event) =>
                                            updateSlide(
                                                index,
                                                'primary_href',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="/admissions or https://..."
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Secondary button label
                                    </label>
                                    <input
                                        className="form-control"
                                        value={slide.secondary_label}
                                        onChange={(event) =>
                                            updateSlide(
                                                index,
                                                'secondary_label',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Contact school"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Secondary button link
                                    </label>
                                    <input
                                        className="form-control"
                                        value={slide.secondary_href}
                                        onChange={(event) =>
                                            updateSlide(
                                                index,
                                                'secondary_href',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="/contact or https://..."
                                    />
                                </div>
                                <div className="col-12">
                                    <div className="border rounded p-3 bg-white">
                                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                                            <div>
                                                <label className="form-label mb-1">
                                                    Slide images
                                                </label>
                                                <div className="form-text mt-0">
                                                    Add multiple images for this
                                                    slide. They rotate inside
                                                    the active slide.
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                className="btn btn-outline-primary btn-sm"
                                                onClick={() => addImage(index)}
                                                disabled={
                                                    slide.images.length >= 8
                                                }
                                            >
                                                Add image
                                            </button>
                                        </div>

                                        {slide.images.length === 0 && (
                                            <div className="alert alert-secondary mb-0">
                                                No images added yet for this
                                                slide.
                                            </div>
                                        )}

                                        <div className="d-grid gap-3">
                                            {slide.images.map(
                                                (image, imageIndex) => (
                                                    <div
                                                        key={`slide-${index}-image-${imageIndex}`}
                                                        className="border rounded p-3"
                                                    >
                                                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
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
                                                                        slide.images.length -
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
                                                            <div className="col-12">
                                                                <label className="form-label">
                                                                    Upload image
                                                                </label>
                                                                <input
                                                                    className="form-control"
                                                                    type="file"
                                                                    accept="image/*"
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        setSlides(
                                                                            slides.map(
                                                                                (
                                                                                    slideItem,
                                                                                    currentSlideIndex,
                                                                                ) =>
                                                                                    currentSlideIndex ===
                                                                                    index
                                                                                        ? {
                                                                                              ...slideItem,
                                                                                              images: slideItem.images.map(
                                                                                                  (
                                                                                                      imageItem,
                                                                                                      currentImageIndex,
                                                                                                  ) =>
                                                                                                      currentImageIndex ===
                                                                                                      imageIndex
                                                                                                          ? {
                                                                                                                ...imageItem,
                                                                                                                image_file:
                                                                                                                    event
                                                                                                                        .target
                                                                                                                        .files?.[0] ??
                                                                                                                    null,
                                                                                                            }
                                                                                                          : imageItem,
                                                                                              ),
                                                                                          }
                                                                                        : slideItem,
                                                                            ),
                                                                        )
                                                                    }
                                                                />
                                                                <FieldError
                                                                    message={
                                                                        errors[
                                                                            `hero_slides.${index}.images.${imageIndex}.image_file`
                                                                        ]
                                                                    }
                                                                />
                                                            </div>
                                                            <div className="col-12">
                                                                <label className="form-label">
                                                                    Image URL
                                                                </label>
                                                                <input
                                                                    className="form-control"
                                                                    value={
                                                                        image.image_url
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        updateImage(
                                                                            index,
                                                                            imageIndex,
                                                                            'image_url',
                                                                            event
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    placeholder="https://example.com/banner-1.jpg"
                                                                />
                                                                <div className="form-text">
                                                                    Upload a file or paste an
                                                                    image URL.
                                                                </div>
                                                                <FieldError
                                                                    message={
                                                                        errors[
                                                                            `hero_slides.${index}.images.${imageIndex}.image_url`
                                                                        ]
                                                                    }
                                                                />
                                                            </div>
                                                            <div className="col-12">
                                                                <label className="form-label">
                                                                    Alt text
                                                                </label>
                                                                <input
                                                                    className="form-control"
                                                                    value={
                                                                        image.alt_text
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        updateImage(
                                                                            index,
                                                                            imageIndex,
                                                                            'alt_text',
                                                                            event
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    placeholder="Students during science exhibition"
                                                                />
                                                            </div>
                                                            {(image.image_url ||
                                                                image.image_file) && (
                                                                <div className="col-12">
                                                                    <div className="text-muted small mb-2">
                                                                        Preview
                                                                    </div>
                                                                    <img
                                                                        src={
                                                                            image.image_file
                                                                                ? URL.createObjectURL(
                                                                                      image.image_file,
                                                                                  )
                                                                                : image.image_url
                                                                        }
                                                                        alt={
                                                                            image.alt_text ||
                                                                            'Slider preview'
                                                                        }
                                                                        className="img-fluid rounded border"
                                                                        style={{
                                                                            maxHeight: 220,
                                                                            objectFit: 'cover',
                                                                        }}
                                                                    />
                                                                </div>
                                                            )}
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

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <div className="text-danger small mt-1">{message}</div>;
}
