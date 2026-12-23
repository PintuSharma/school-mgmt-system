import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, GraduationCap, Lock, ShieldCheck } from 'lucide-react';
import '../../../css/custom/superadmin-frontend.css';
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

export default function Login({ status, canResetPassword }: Props) {
    const { name } = usePage().props as { name: string };
    const slides: LoginShowcaseSlide[] = [
        {
            id: 'product-design',
            quote: 'Managing multiple school websites, custom domains, and onboarding approvals from one clean console saved our team hours every week.',
            description:
                'Every school gets its own public identity while central operations stay unified.',
            author: 'Aathif Thajudeen',
            role: 'Education Trust Director',
            accentClassName: 'bg-[#6e00b3]/30',
        },
        {
            id: 'operations',
            quote: 'The platform made day-to-day school operations easier to coordinate across principals, accountants, and admissions staff.',
            description:
                'Admissions, digital notices, and isolated databases work together seamlessly.',
            author: 'Riya Sharma',
            role: 'Operations Lead',
            accentClassName: 'bg-[#9a2cf5]/25',
        },
        {
            id: 'leadership',
            quote: 'We wanted a modern digital presence for our campuses, and SchoolMS delivered it in days instead of months.',
            description:
                'Clean, fast, and dependable for both school leadership and parents.',
            author: 'Daniel Thomas',
            role: 'School Technology Advisor',
            accentClassName: 'bg-[#05a357]/20',
        },
    ];

    return (
        <div className="ub-shell min-h-screen bg-[#f7f5fb] sm:p-4 xl:p-6">
            <Head title="Admin Login" />

            <div className="relative mx-auto flex min-h-[calc(100vh-2rem)] max-w-[1520px] flex-col overflow-hidden bg-white sm:rounded-[28px] sm:border sm:border-[#e6e2ee] sm:shadow-[0_30px_80px_-30px_rgba(10,10,13,0.18)] xl:min-h-[calc(100vh-3rem)]">
                <div className="grid flex-1 xl:grid-cols-[minmax(0,0.95fr)_minmax(440px,1.05fr)]">
                    {/* Left Form Column */}
                    <section className="ub-hero-canvas relative flex flex-col justify-between px-5 py-6 sm:px-10 sm:py-8 xl:px-14 xl:py-10">
                        {/* Top Bar */}
                        <div className="flex items-center justify-between gap-4">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2.5 text-[#0a0a0d] no-underline"
                            >
                                <span className="inline-flex size-9 items-center justify-center rounded-full bg-[#0a0a0d] text-white shadow-sm">
                                    <GraduationCap className="size-4.5 stroke-[2.2]" />
                                </span>
                                <span className="flex flex-col">
                                    <span className="font-[DM_Sans] text-[10px] font-bold tracking-[0.2em] text-[#6e00b3] uppercase">
                                        School MS
                                    </span>
                                    <span className="font-[DM_Sans] text-[15px] font-bold tracking-[-0.02em] text-[#0a0a0d]">
                                        {name || 'School Platform'}
                                    </span>
                                </span>
                            </Link>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e2ee] bg-[#faf9fc] px-3 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-[#52525b] uppercase">
                                <Lock className="size-3 text-[#6e00b3]" />
                                Secure Portal
                            </span>
                        </div>

                        {/* Main Form Card */}
                        <div className="mx-auto my-8 w-full max-w-md">
                            <div className="ub-fade-enter ub-kicker mb-3">
                                Central Admin Access
                            </div>
                            <h1 className="ub-section-title !text-[2rem] sm:!text-[2.4rem]">
                                Welcome back.
                            </h1>
                            <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#52525b]">
                                Sign in to manage school websites, plans,
                                domains, and onboarding approvals.
                            </p>

                            {status ? (
                                <div className="mt-5 rounded-2xl border border-[#05a357]/25 bg-[#e6f5ed] px-4 py-3 text-sm font-medium text-[#055a30]">
                                    {status}
                                </div>
                            ) : null}

                            <Form
                                {...store.form()}
                                resetOnSuccess={['password']}
                                className="mt-7 space-y-5"
                            >
                                {({ processing, errors }) => (
                                    <div className="rounded-[22px] border border-[#e6e2ee] bg-white p-5 shadow-[0_20px_48px_-28px_rgba(110,0,179,0.16)] sm:p-6">
                                        <div className="grid gap-4">
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor="email"
                                                    className="text-[13.5px] font-semibold text-[#0a0a0d]"
                                                >
                                                    Email address
                                                </Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    required
                                                    autoFocus
                                                    tabIndex={1}
                                                    autoComplete="email"
                                                    placeholder="admin@schoolplatform.in"
                                                    className="h-11 rounded-xl border-[#e2dced] bg-[#faf9fc] px-3.5 text-sm shadow-none transition placeholder:text-[#9b96aa] focus-visible:border-[#6e00b3] focus-visible:bg-white focus-visible:ring-[#6e00b3]/15"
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
                                                    className="text-[13.5px] font-semibold text-[#0a0a0d]"
                                                >
                                                    Password
                                                </Label>
                                                <PasswordInput
                                                    id="password"
                                                    name="password"
                                                    required
                                                    tabIndex={2}
                                                    autoComplete="current-password"
                                                    placeholder="Enter your password"
                                                    className="h-11 rounded-xl border-[#e2dced] bg-[#faf9fc] px-3.5 text-sm shadow-none transition placeholder:text-[#9b96aa] focus-visible:border-[#6e00b3] focus-visible:bg-white focus-visible:ring-[#6e00b3]/15"
                                                />
                                                <InputError
                                                    message={errors.password}
                                                    as="span"
                                                    className="block pl-1 text-[0.82rem]"
                                                />
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                                <div className="flex items-center space-x-2.5">
                                                    <Checkbox
                                                        id="remember"
                                                        name="remember"
                                                        tabIndex={3}
                                                    />
                                                    <Label
                                                        htmlFor="remember"
                                                        className="text-sm text-[#52525b]"
                                                    >
                                                        Remember me
                                                    </Label>
                                                </div>

                                                {canResetPassword ? (
                                                    <TextLink
                                                        href={request()}
                                                        className="text-sm font-semibold text-[#6e00b3] underline-offset-4 hover:underline"
                                                        tabIndex={5}
                                                    >
                                                        Forgot password?
                                                    </TextLink>
                                                ) : null}
                                            </div>

                                            <Button
                                                type="submit"
                                                className="ub-btn ub-btn-brand mt-2 h-11 w-full !rounded-full text-sm font-semibold"
                                                tabIndex={4}
                                                disabled={processing}
                                                data-test="login-button"
                                            >
                                                {processing ? (
                                                    <Spinner />
                                                ) : null}
                                                <span>Sign In</span>
                                                {!processing ? (
                                                    <ArrowRight className="size-4" />
                                                ) : null}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </Form>

                            <div className="mt-6 flex flex-wrap items-center gap-2">
                                {[
                                    'Role-based access',
                                    'Session protected',
                                    'Multi-school console',
                                ].map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e2ee] bg-[#faf9fc] px-3 py-1 text-[11.5px] font-medium text-[#52525b]"
                                    >
                                        <ShieldCheck className="size-3 text-[#6e00b3]" />
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Bottom Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ece9f4] pt-5 text-[12.5px] text-[#6c6778]">
                            <span>Need a website for your school?</span>
                            <Link
                                href="/school-website-request"
                                className="ub-underline-link text-[13px]"
                            >
                                Request Website
                            </Link>
                        </div>
                    </section>

                    {/* Right Animated Dark Showcase */}
                    <LoginShowcase slides={slides} />
                </div>
            </div>
        </div>
    );
}
