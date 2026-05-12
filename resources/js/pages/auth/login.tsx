import { Form, Head, Link, usePage } from '@inertiajs/react';
import LoginShowcase from '@/components/auth/login-showcase';
import type { LoginShowcaseSlide } from '@/components/auth/login-showcase';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/admin/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    const { name } = usePage().props as { name: string };
    const slides: LoginShowcaseSlide[] = [
        {
            id: 'product-design',
            quote: 'Working with this team was a game-changer. The design felt incredibly intuitive, and everything was tailored perfectly to our needs.',
            description:
                "We've already seen a noticeable improvement in user engagement.",
            author: 'Aathif Thajudeen',
            role: 'Product Designer at Meta',
            accentClassName: 'bg-fuchsia-500/20',
        },
        {
            id: 'operations',
            quote: 'The platform made day-to-day school operations easier to manage, especially when multiple teams needed one place to coordinate.',
            description:
                'Admissions, communication, and reporting now feel connected instead of scattered.',
            author: 'Riya Sharma',
            role: 'Operations Lead',
            accentClassName: 'bg-rose-400/20',
        },
        {
            id: 'leadership',
            quote: 'We wanted a cleaner digital experience for staff and families, and this helped us get there much faster than expected.',
            description:
                'The login journey now feels polished, confident, and easier to trust.',
            author: 'Daniel Thomas',
            role: 'School Technology Advisor',
            accentClassName: 'bg-violet-500/20',
        },
    ];

    return (
        <>
            <Head title="Log in" />

            <div className="h-screen overflow-hidden bg-[radial-gradient(circle_at_top,#f8f4ef_0%,#efe9e1_52%,#e6ddd2_100%)] sm:p-4 xl:p-6">
                <div className="relative mx-auto h-full max-w-[1680px] overflow-hidden bg-white/88 sm:rounded-[30px] sm:border sm:border-white/70 sm:shadow-[0_30px_90px_rgba(17,17,17,0.14)] sm:ring-1 sm:ring-black/5 sm:backdrop-blur-xl">
                    <div className="pointer-events-none absolute inset-x-[8%] top-0 hidden h-24 rounded-b-full bg-white/55 blur-3xl sm:block" />
                    <div className="pointer-events-none absolute -left-16 top-20 hidden h-44 w-44 rounded-full bg-[#f1c7dc]/40 blur-3xl animate-pulse sm:block" />
                    <div className="pointer-events-none absolute bottom-16 right-10 hidden h-56 w-56 rounded-full bg-[#d6d0ff]/35 blur-3xl animate-pulse sm:block" />

                    <div className="grid h-full w-full overflow-hidden xl:grid-cols-[minmax(0,0.95fr)_minmax(420px,1.05fr)]">
                        <section className="relative flex h-full items-center justify-center bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(250,247,243,0.92)_100%)] px-3 py-4 sm:px-6 md:px-10 md:py-8 xl:border-r xl:border-black/6 xl:px-16 xl:py-10">
                            <div className="w-full max-w-md rounded-[28px] border border-black/6 bg-white/72 p-4 shadow-[0_18px_50px_rgba(17,17,17,0.05)] backdrop-blur sm:max-w-lg sm:p-6 md:max-w-xl md:p-8 xl:max-w-md">
                                <Link
                                    href="/"
                                    className="mb-8 inline-flex items-center rounded-full border border-black/10 px-4 py-1.5 text-sm font-medium text-[#171717] transition hover:border-black/20 hover:bg-black/[0.03]"
                                >
                                    {name}
                                </Link>

                                <div className="space-y-2 text-center">
                                    <h1 className="text-3xl font-semibold tracking-tight text-[#111111] md:text-[2.4rem]">
                                        Welcome back to {name}!
                                    </h1>
                                    <p className="text-sm leading-6 text-[#666666] md:text-base">
                                        Please enter your details to sign in to
                                        your account
                                    </p>
                                </div>

                                <div className="mt-8 space-y-3">
                                    <button
                                        type="button"
                                        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#e7e3dd] bg-white text-sm font-medium text-[#161616] shadow-sm transition hover:bg-[#faf8f6]"
                                    >
                                        <GoogleIcon />
                                        Continue with Google
                                    </button>
                                    <button
                                        type="button"
                                        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#e7e3dd] bg-white text-sm font-medium text-[#161616] shadow-sm transition hover:bg-[#faf8f6]"
                                    >
                                        <AppleIcon />
                                        Continue with Apple
                                    </button>
                                </div>

                                <div className="my-6 flex items-center gap-4">
                                    <div className="h-px flex-1 bg-[#ece7e0]" />
                                    <span className="text-sm text-[#8a8178]">
                                        Or sign in with
                                    </span>
                                    <div className="h-px flex-1 bg-[#ece7e0]" />
                                </div>

                                {status && (
                                    <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                                        {status}
                                    </div>
                                )}

                                <Form
                                    {...store.form()}
                                    resetOnSuccess={['password']}
                                    className="space-y-5"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <InputError
                                                message={
                                                    errors.email ||
                                                    errors.password
                                                }
                                                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                                            />

                                            <div className="grid gap-5">
                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor="email"
                                                        className="text-sm font-medium text-[#171717]"
                                                    >
                                                        Email
                                                    </Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        name="email"
                                                        required
                                                        autoFocus
                                                        tabIndex={1}
                                                        autoComplete="email"
                                                        placeholder="johndoe@gmail.com"
                                                        className="h-12 rounded-xl border-[#e7e3dd] bg-[#fcfbf9] px-4 text-sm shadow-none placeholder:text-[#b0a79e] focus-visible:ring-black/20"
                                                    />
                                                    <InputError
                                                        message={errors.email}
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor="password"
                                                        className="text-sm font-medium text-[#171717]"
                                                    >
                                                        Password
                                                    </Label>
                                                    <PasswordInput
                                                        id="password"
                                                        name="password"
                                                        required
                                                        tabIndex={2}
                                                        autoComplete="current-password"
                                                        placeholder="minimum 8 character"
                                                        className="h-12 rounded-xl border-[#e7e3dd] bg-[#fcfbf9] px-4 text-sm shadow-none placeholder:text-[#b0a79e] focus-visible:ring-black/20"
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.password
                                                        }
                                                    />
                                                </div>

                                                <div className="flex items-center justify-between gap-4">
                                                    <div className="flex items-center space-x-3">
                                                        <Checkbox
                                                            id="remember"
                                                            name="remember"
                                                            tabIndex={3}
                                                        />
                                                        <Label
                                                            htmlFor="remember"
                                                            className="text-sm text-[#5f5a54]"
                                                        >
                                                            Remember me
                                                        </Label>
                                                    </div>

                                                    {canResetPassword && (
                                                        <TextLink
                                                            href={request()}
                                                            className="text-sm font-medium text-[#171717] underline-offset-4 hover:underline"
                                                            tabIndex={5}
                                                        >
                                                            Forgot password?
                                                        </TextLink>
                                                    )}
                                                </div>

                                                <Button
                                                    type="submit"
                                                    className="mt-2 h-12 w-full rounded-xl bg-black text-sm font-medium text-white hover:bg-black/90"
                                                    tabIndex={4}
                                                    disabled={processing}
                                                    data-test="login-button"
                                                >
                                                    {processing && <Spinner />}
                                                    Sign In
                                                </Button>
                                            </div>

                                            {canRegister && (
                                                <div className="text-center text-sm text-[#6f675f]">
                                                    Don&apos;t have an account?{' '}
                                                    <TextLink
                                                        href={register()}
                                                        tabIndex={6}
                                                        className="font-medium text-[#171717]"
                                                    >
                                                        Sign up
                                                    </TextLink>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </Form>
                            </div>
                        </section>

                        <LoginShowcase
                            slides={slides}
                            className="border-l border-white/10"
                        />
                    </div>
                </div>
            </div>
        </>
    );
}

function GoogleIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
        >
            <path
                d="M21.805 12.23c0-.68-.06-1.333-.172-1.96H12v3.708h5.498a4.7 4.7 0 0 1-2.036 3.083v2.56h3.296c1.93-1.776 3.047-4.396 3.047-7.392Z"
                fill="#4285F4"
            />
            <path
                d="M12 22c2.76 0 5.076-.914 6.768-2.478l-3.296-2.56c-.915.614-2.085.977-3.472.977-2.665 0-4.923-1.8-5.73-4.22H2.862v2.64A10.217 10.217 0 0 0 12 22Z"
                fill="#34A853"
            />
            <path
                d="M6.27 13.719A6.146 6.146 0 0 1 5.95 12c0-.597.108-1.176.3-1.719V7.64H2.862A10.215 10.215 0 0 0 1.778 12c0 1.63.39 3.174 1.084 4.36l3.408-2.64Z"
                fill="#FBBC05"
            />
            <path
                d="M12 6.061c1.5 0 2.846.516 3.906 1.528l2.93-2.93C17.07 3.01 14.754 2 12 2A10.217 10.217 0 0 0 2.862 7.64l3.408 2.64C7.077 7.86 9.335 6.06 12 6.06Z"
                fill="#EA4335"
            />
        </svg>
    );
}

function AppleIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5 fill-current"
        >
            <path d="M16.365 12.346c.018 1.94 1.704 2.587 1.723 2.596-.014.046-.269.918-.887 1.818-.534.779-1.089 1.555-1.961 1.571-.857.016-1.133-.508-2.114-.508-.98 0-1.286.492-2.098.524-.84.032-1.48-.84-2.018-1.617-1.1-1.593-1.94-4.5-.811-6.454.56-.971 1.561-1.586 2.647-1.602.825-.016 1.603.556 2.114.556.51 0 1.466-.687 2.472-.587.42.018 1.6.17 2.356 1.277-.06.038-1.407.82-1.423 2.426Zm-1.663-4.182c.448-.543.75-1.3.667-2.057-.646.026-1.428.43-1.892.973-.415.477-.778 1.244-.679 1.975.72.056 1.456-.366 1.904-.89Z" />
        </svg>
    );
}
