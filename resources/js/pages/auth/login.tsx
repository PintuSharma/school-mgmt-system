import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, GraduationCap, Lock } from 'lucide-react';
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

    return (
        <div className="flex min-h-screen flex-col bg-white text-black antialiased">
            <Head title="Admin Login" />

            {/* Uber-style Solid Black Top Header */}
            <header className="w-full bg-black text-white">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2.5 text-white no-underline transition-opacity hover:opacity-90"
                    >
                        <span className="inline-flex size-8 items-center justify-center rounded-md bg-white text-black">
                            <GraduationCap className="size-4.5 stroke-[2.2]" />
                        </span>
                        <span className="text-[19px] font-semibold tracking-tight">
                            {name || 'SchoolMS'}
                        </span>
                    </Link>

                    <Link
                        href="/"
                        className="text-sm font-medium text-white/80 transition hover:text-white"
                    >
                        Back to site
                    </Link>
                </div>
            </header>

            {/* Centered Uber-style Sign-In Column */}
            <main className="flex flex-1 items-center justify-center px-6 py-12">
                <div className="w-full max-w-[360px]">
                    <h1 className="text-[24px] leading-snug font-medium tracking-tight text-black">
                        Sign in to your admin account
                    </h1>

                    {status ? (
                        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800">
                            {status}
                        </div>
                    ) : null}

                    <Form
                        {...store.form()}
                        resetOnSuccess={['password']}
                        className="mt-6"
                    >
                        {({ processing, errors }) => (
                            <div className="space-y-3.5">
                                <div className="space-y-1.5">
                                    <Label
                                        htmlFor="email"
                                        className="text-[13px] font-medium text-[#333333]"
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
                                        placeholder="name@schoolplatform.in"
                                        className="h-12 rounded-lg border-transparent bg-[#eeeeee] px-4 text-[15px] text-black shadow-none transition placeholder:text-[#6b6b6b] focus-visible:border-black focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-black"
                                    />
                                    <InputError
                                        message={errors.email}
                                        as="span"
                                        className="block text-[13px]"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label
                                            htmlFor="password"
                                            className="text-[13px] font-medium text-[#333333]"
                                        >
                                            Password
                                        </Label>
                                        {canResetPassword ? (
                                            <TextLink
                                                href={request()}
                                                className="text-[13px] font-medium text-[#545454] underline-offset-4 hover:text-black hover:underline"
                                                tabIndex={5}
                                            >
                                                Forgot password?
                                            </TextLink>
                                        ) : null}
                                    </div>
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        placeholder="Enter your password"
                                        className="h-12 rounded-lg border-transparent bg-[#eeeeee] px-4 text-[15px] text-black shadow-none transition placeholder:text-[#6b6b6b] focus-visible:border-black focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-black"
                                    />
                                    <InputError
                                        message={errors.password}
                                        as="span"
                                        className="block text-[13px]"
                                    />
                                </div>

                                <div className="flex items-center space-x-2.5 pt-1">
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        tabIndex={3}
                                        className="border-[#bdbdbd] data-[state=checked]:border-black data-[state=checked]:bg-black data-[state=checked]:text-white"
                                    />
                                    <Label
                                        htmlFor="remember"
                                        className="cursor-pointer text-[14px] font-normal text-[#333333]"
                                    >
                                        Keep me signed in
                                    </Label>
                                </div>

                                <Button
                                    type="submit"
                                    className="mt-2 h-12 w-full rounded-lg bg-black text-[15px] font-medium text-white shadow-none transition hover:bg-[#272727] disabled:opacity-60"
                                    tabIndex={4}
                                    disabled={processing}
                                    data-test="login-button"
                                >
                                    {processing ? <Spinner /> : null}
                                    <span>Continue</span>
                                    {!processing ? (
                                        <ArrowRight className="ml-1 size-4" />
                                    ) : null}
                                </Button>
                            </div>
                        )}
                    </Form>

                    {/* Uber-style "or" Divider */}
                    <div className="my-5 flex items-center gap-3">
                        <span className="h-px flex-1 bg-[#e5e5e5]" />
                        <span className="text-[13px] font-normal text-[#6b6b6b]">
                            or
                        </span>
                        <span className="h-px flex-1 bg-[#e5e5e5]" />
                    </div>

                    {/* Secondary Uber-style #eeeeee Action Button */}
                    <Link
                        href="/school-website-request"
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#eeeeee] text-[15px] font-medium text-black no-underline transition hover:bg-[#e2e2e2]"
                    >
                        <span>Request a school website</span>
                    </Link>

                    <div className="mt-6 flex items-start gap-2 text-[12px] leading-relaxed text-[#6b6b6b]">
                        <Lock className="mt-0.5 size-3.5 shrink-0 text-[#545454]" />
                        <p>
                            Protected by central role-based access control.
                            Authorised administrators only.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
