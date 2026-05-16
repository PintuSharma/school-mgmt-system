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
import { store } from '@/routes/admin/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({
    status,
    canResetPassword,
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

                    <div className="grid h-full w-full xl:grid-cols-[minmax(0,0.95fr)_minmax(420px,1.05fr)]">
                        <section className="relative flex h-full items-center justify-center bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(250,247,243,0.92)_100%)] px-3 py-4 sm:px-6 md:px-10 md:py-8 xl:border-r xl:border-black/6 xl:px-16 xl:py-10">
                            <div className="w-full max-w-md rounded-[32px] border border-black/6 bg-[linear-gradient(180deg,rgba(255,255,255,0.94)_0%,rgba(248,243,237,0.9)_100%)] p-4 shadow-[0_28px_80px_rgba(17,17,17,0.08)] backdrop-blur sm:max-w-lg sm:p-6 md:max-w-xl md:p-8 xl:max-w-md">
                                <div className="mb-6 flex items-center justify-between gap-3">
                                    <span className="inline-flex items-center rounded-full border border-[#e8ddd2] bg-white/80 px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-[#7f6d5f]">
                                        Central Portal
                                    </span>
                                    <span className="rounded-full bg-[#f3ebe3] px-3 py-1 text-xs font-medium text-[#7b6759]">
                                        Secure access
                                    </span>
                                </div>

                                <Link
                                    href="/"
                                    className="mb-7 inline-flex items-center rounded-full border border-black/10 bg-white/80 px-4 py-1.5 text-sm font-medium text-[#171717] shadow-sm transition hover:border-black/20 hover:bg-black/[0.03]"
                                >
                                    {name}
                                </Link>

                                <div className="space-y-3 text-left">
                                    <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#a08b7b]">
                                        Welcome Back
                                    </p>
                                    <h1 className="text-3xl font-semibold tracking-tight text-[#111111] md:text-[2.5rem]">
                                        Welcome back to {name}!
                                    </h1>
                                    <p className="max-w-md text-sm leading-6 text-[#666666] md:text-base">
                                        Please enter your details to sign in to
                                        your account
                                    </p>
                                </div>

                                {status && (
                                    <div className="mt-6 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-3 text-sm font-medium text-emerald-700">
                                        {status}
                                    </div>
                                )}

                                <Form
                                    {...store.form()}
                                    resetOnSuccess={['password']}
                                    className="mt-6 space-y-5"
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <div className="grid gap-4 rounded-[26px] border border-[#ebe1d8] bg-white/75 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] sm:p-5">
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
                                                        className="h-12 rounded-2xl border-[#e7ddd2] bg-[#fcfaf7] px-4 text-sm shadow-none placeholder:text-[#b0a79e] focus-visible:ring-black/20"
                                                    />
                                                    <InputError
                                                        message={errors.email}
                                                        as="span"
                                                        className="block pl-1 text-[0.82rem]"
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
                                                        className="h-12 rounded-2xl border-[#e7ddd2] bg-[#fcfaf7] px-4 text-sm shadow-none placeholder:text-[#b0a79e] focus-visible:ring-black/20"
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.password
                                                        }
                                                        as="span"
                                                        className="block pl-1 text-[0.82rem]"
                                                    />
                                                </div>

                                                <div className="flex items-center justify-between gap-4 pt-1">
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
                                                    className="mt-2 h-12 w-full rounded-2xl bg-[linear-gradient(135deg,#171717_0%,#353535_100%)] text-sm font-medium text-white shadow-[0_14px_30px_rgba(23,23,23,0.18)] hover:opacity-95"
                                                    tabIndex={4}
                                                    disabled={processing}
                                                    data-test="login-button"
                                                >
                                                    {processing && <Spinner />}
                                                    Sign In
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </Form>

                                <div className="mt-5 flex flex-wrap gap-2 text-xs text-[#7d6b5f]">
                                    <span className="rounded-full border border-[#eadfd4] bg-white/80 px-3 py-1.5">
                                        Admin dashboard
                                    </span>
                                    <span className="rounded-full border border-[#eadfd4] bg-white/80 px-3 py-1.5">
                                        Permission-aware access
                                    </span>
                                    <span className="rounded-full border border-[#eadfd4] bg-white/80 px-3 py-1.5">
                                        Session protected
                                    </span>
                                </div>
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
