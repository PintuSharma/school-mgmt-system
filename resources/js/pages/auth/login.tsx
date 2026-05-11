import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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

    return (
        <>
            <Head title="Log in" />

            <div className="min-h-screen bg-[#f3f1ee]">
                <div className="grid min-h-screen w-full overflow-hidden bg-white lg:grid-cols-[minmax(0,0.95fr)_minmax(420px,1.05fr)]">
                    <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-16 lg:py-16">
                        <div className="w-full max-w-md">
                            <Link
                                href="/"
                                className="mb-8 inline-flex items-center rounded-full border border-black/10 px-4 py-1.5 text-sm font-medium text-[#171717] transition hover:border-black/20 hover:bg-black/[0.03]"
                            >
                                {name}
                            </Link>

                            <div className="space-y-2 text-center">
                                <h1 className="text-3xl font-semibold tracking-tight text-[#111111]">
                                    Welcome back to {name}!
                                </h1>
                                <p className="text-sm text-[#666666]">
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
                                                errors.email || errors.password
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
                                                    message={errors.password}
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

                    <aside className="relative hidden lg:block">
                        <div className="relative h-full overflow-hidden bg-[#050505] text-white">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_58%_32%,rgba(255,182,193,0.92),rgba(255,182,193,0.02)_12%),radial-gradient(circle_at_54%_36%,rgba(246,84,164,0.85),rgba(246,84,164,0.02)_18%),radial-gradient(circle_at_52%_36%,rgba(20,7,18,0.98),rgba(20,7,18,0.95)_20%,rgba(20,7,18,0.0)_21%),repeating-radial-gradient(circle_at_55%_34%,rgba(221,72,151,0.95)_0_8px,rgba(57,18,93,0.85)_8px_18px,rgba(11,6,26,0.95)_18px_34px,rgba(186,76,150,0.8)_34px_44px,rgba(9,6,22,0.98)_44px_60px)] opacity-90" />
                            <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(12,7,20,0.12),rgba(0,0,0,0.65))]" />
                            <div className="absolute -left-20 top-16 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl" />
                            <div className="absolute bottom-8 right-0 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

                            <div className="relative flex h-full flex-col justify-end p-8 xl:p-10">
                                <div className="mb-5 flex gap-2">
                                    {Array.from({ length: 5 }).map((_, index) => (
                                        <span
                                            key={index}
                                            className={`h-2.5 w-2.5 rounded-full ${
                                                index === 0
                                                    ? 'bg-white'
                                                    : 'bg-white/35'
                                            }`}
                                        />
                                    ))}
                                </div>

                                <blockquote className="max-w-md text-[1.65rem] font-medium leading-tight text-white">
                                    Working with this team was a game-changer.
                                    The design felt incredibly intuitive, and
                                    everything was tailored perfectly to our
                                    needs.
                                </blockquote>
                                <p className="mt-4 max-w-md text-base leading-7 text-white/80">
                                    We&apos;ve already seen a noticeable
                                    improvement in user engagement.
                                </p>

                                <div className="mt-10 flex items-end justify-between gap-6">
                                    <div>
                                        <p className="text-lg font-medium">
                                            Aathif Thajudeen
                                        </p>
                                        <p className="mt-1 text-sm text-white/65">
                                            Product Designer at Meta
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                                            aria-label="Previous testimonial"
                                        >
                                            <ArrowLeft className="size-4" />
                                        </button>
                                        <button
                                            type="button"
                                            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
                                            aria-label="Next testimonial"
                                        >
                                            <ArrowRight className="size-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>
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
