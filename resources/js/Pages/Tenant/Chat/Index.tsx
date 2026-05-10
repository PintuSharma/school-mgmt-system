import { useForm } from '@inertiajs/react';
import React from 'react';
import StudentLayout from '@/Layouts/StudentLayout';
import TenantLayout from '@/Layouts/TenantLayout';
import { getEcho } from '@/lib/echo';

type Message = {
    id: number;
    sender_type: string;
    sender_name: string;
    body: string;
    read_at: string | null;
    created_at: string | null;
};

type Props = {
    mode: 'manage' | 'student';
    tenantChat: {
        tenant_id: string;
        tenant_name: string;
    };
    messages: Message[];
};

export default function TenantChatIndex({
    tenantChat,
    messages: initialMessages,
}: Props) {
    const [messages, setMessages] = React.useState(initialMessages);
    const form = useForm({
        body: '',
    });

    React.useEffect(() => {
        setMessages(initialMessages);
    }, [initialMessages]);

    React.useEffect(() => {
        const echo = getEcho();

        if (!echo) {
            return;
        }

        const channelName = `school-chat.${tenantChat.tenant_id}`;
        const channel = echo.private(channelName);

        channel.listen('.school.chat.message.sent', (event: { message: Message }) => {
            setMessages((current) => {
                if (current.some((message) => message.id === event.message.id)) {
                    return current;
                }

                return [...current, event.message];
            });
        });

        return () => {
            echo.leaveChannel(`private-${channelName}`);
        };
    }, [tenantChat.tenant_id]);

    return (
        <div className="space-y-5">
            <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#1e293b_0%,#2563eb_50%,#14b8a6_100%)] px-6 py-7 text-white shadow-[0_28px_60px_rgba(37,99,235,0.2)]">
                <div className="text-[11px] font-bold tracking-[0.24em] text-white/70 uppercase">
                    School Support Chat
                </div>
                <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                    Talk directly with superadmin
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80">
                    Use this chat for payment questions, refunds, or platform support.
                </p>
            </section>

            <section className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                <div className="border-b border-[var(--dashboard-line)] pb-4">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Conversation
                    </div>
                    <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                        {tenantChat.tenant_name}
                    </h2>
                </div>

                <div className="mt-5 space-y-3">
                    {messages.map((message) => (
                        <MessageBubble key={message.id} message={message} />
                    ))}
                </div>

                <form
                    className="mt-5 space-y-3 border-t border-[var(--dashboard-line)] pt-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/chat/messages', {
                            preserveScroll: true,
                            onSuccess: () => form.reset(),
                        });
                    }}
                >
                    <textarea
                        value={form.data.body}
                        onChange={(event) => form.setData('body', event.target.value)}
                        rows={4}
                        placeholder="Write your message to superadmin"
                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                    />
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="inline-flex rounded-[14px] bg-sky-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                    >
                        {form.processing ? 'Sending...' : 'Send message'}
                    </button>
                </form>
            </section>
        </div>
    );
}

function MessageBubble({ message }: { message: Message }) {
    const isMine = message.sender_type === 'tenant';

    return (
        <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
            <div
                className={`max-w-2xl rounded-[18px] px-4 py-3 ${
                    isMine
                        ? 'bg-sky-600 text-white'
                        : 'border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 text-[var(--dashboard-heading)]'
                }`}
            >
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] opacity-75">
                    {message.sender_name}
                </div>
                <div className="mt-2 whitespace-pre-wrap text-sm leading-6">
                    {message.body}
                </div>
                <div className="mt-2 text-[11px] opacity-75">
                    {message.created_at ?? 'Now'}
                </div>
            </div>
        </div>
    );
}

TenantChatIndex.layout = (page: React.ReactElement<{ mode?: 'manage' | 'student' }>) =>
    page.props.mode === 'student' ? (
        <StudentLayout title="Support Chat">{page}</StudentLayout>
    ) : (
        <TenantLayout title="Support Chat">{page}</TenantLayout>
    );
