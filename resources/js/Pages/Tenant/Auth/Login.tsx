import { Head, Link, useForm, usePage } from '@inertiajs/react';
import LoginShowcase from '@/components/auth/login-showcase';
import type { LoginShowcaseSlide } from '@/components/auth/login-showcase';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

export default function TenantLogin() {
    const form = useForm({ email: '', password: '', remember: false });
    const { name } = usePage().props as { name?: string };
    const schoolName = name || 'School Portal';
    const slides: LoginShowcaseSlide[] = [
        {
            id: 'student-journey',
            quote: 'A smoother school portal helps every student and staff member get where they need to go faster.',
            description:
                'Attendance, exams, fees, and academics stay connected in one consistent experience.',
            author: 'School MS Team',
            role: 'Unified tenant experience',
            accentClassName: 'bg-fuchsia-500/20',
        },
        {
            id: 'family-access',
            quote: 'Parents and students need a login experience that feels simple on mobile and clear enough to use without training.',
            description:
                'This portal keeps the essentials within reach, even on smaller screens.',
            author: 'Parent Support Desk',
            role: 'School community services',
            accentClassName: 'bg-rose-400/20',
        },
        {
            id: 'staff-workflow',
            quote: 'When the sign-in flow is polished, teachers and office staff spend less time getting in and more time doing real work.',
            description:
                'The result is a cleaner daily routine across academics and administration.',
            author: 'Academic Operations',
            role: 'Staff enablement',
            accentClassName: 'bg-violet-500/20',
        },
    ];

    return (
        <>
            <Head title="School Portal Login" />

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
                                        School Portal
                                    </span>
                                    <span className="rounded-full bg-[#f3ebe3] px-3 py-1 text-xs font-medium text-[#7b6759]">
                                        Students and staff
                                    </span>
                                </div>

                                <Link
                                    href="/"
                                    className="mb-7 inline-flex items-center rounded-full border border-black/10 bg-white/80 px-4 py-1.5 text-sm font-medium text-[#171717] shadow-sm transition hover:border-black/20 hover:bg-black/[0.03]"
                                >
                                    {schoolName}
                                </Link>

                                <div className="space-y-3 text-left">
                                    <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#a08b7b]">
                                        School Login
                                    </p>
                                    <h1 className="text-3xl font-semibold tracking-tight text-[#111111] sm:text-[2rem] md:text-[2.4rem]">
                                        Welcome back to {schoolName}!
                                    </h1>
                                    <p className="max-w-md text-sm leading-6 text-[#666666] md:text-base">
                                        Students, staff, and school admins can sign
                                        in with their tenant credentials here.
                                    </p>
                                </div>

                                <form
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        form.post('/login');
                                    }}
                                    className="mt-6 space-y-5"
                                >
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
                                                autoComplete="email"
                                                value={form.data.email}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'email',
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="johndoe@gmail.com"
                                                className="h-12 rounded-2xl border-[#e7ddd2] bg-[#fcfaf7] px-4 text-sm shadow-none placeholder:text-[#b0a79e] focus-visible:ring-black/20"
                                            />
                                            <InputError
                                                message={form.errors.email}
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
                                                autoComplete="current-password"
                                                value={form.data.password}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'password',
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="minimum 8 character"
                                                className="h-12 rounded-2xl border-[#e7ddd2] bg-[#fcfaf7] px-4 text-sm shadow-none placeholder:text-[#b0a79e] focus-visible:ring-black/20"
                                            />
                                            <InputError
                                                message={form.errors.password}
                                                as="span"
                                                className="block pl-1 text-[0.82rem]"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between gap-4 pt-1">
                                            <div className="flex items-center space-x-3">
                                                <Checkbox
                                                    id="remember"
                                                    name="remember"
                                                    checked={form.data.remember}
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        form.setData(
                                                            'remember',
                                                            checked === true,
                                                        )
                                                    }
                                                />
                                                <Label
                                                    htmlFor="remember"
                                                    className="text-sm text-[#5f5a54]"
                                                >
                                                    Remember me
                                                </Label>
                                            </div>

                                            <Link
                                                href="/"
                                                className="text-sm font-medium text-[#171717] underline-offset-4 hover:underline"
                                            >
                                                Back to site
                                            </Link>
                                        </div>

                                        <Button
                                            type="submit"
                                            className="mt-2 h-12 w-full rounded-2xl bg-[linear-gradient(135deg,#171717_0%,#353535_100%)] text-sm font-medium text-white shadow-[0_14px_30px_rgba(23,23,23,0.18)] hover:opacity-95"
                                            disabled={form.processing}
                                        >
                                            {form.processing && <Spinner />}
                                            Sign In
                                        </Button>
                                    </div>
                                </form>

                                <div className="mt-5 flex flex-wrap gap-2 text-xs text-[#7d6b5f]">
                                    <span className="rounded-full border border-[#eadfd4] bg-white/80 px-3 py-1.5">
                                        Student access
                                    </span>
                                    <span className="rounded-full border border-[#eadfd4] bg-white/80 px-3 py-1.5">
                                        Staff workspace
                                    </span>
                                    <span className="rounded-full border border-[#eadfd4] bg-white/80 px-3 py-1.5">
                                        Secure school login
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
