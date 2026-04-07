import AdminLayout from '@/Layouts/AdminLayout';
import { getEcho } from '@/lib/echo';
import { router, useForm } from '@inertiajs/react';
import React from 'react';

type Conversation = {
    tenant_id: string;
    tenant_name: string;
    tenant_domain: string | null;
    last_message: string | null;
    last_message_at: string | null;
    unread_count: number;
};

type Message = {
    id: number;
    sender_type: string;
    sender_name: string;
    body: string;
    read_at: string | null;
    created_at: string | null;
};

type Props = {
    selectedTenant: {
        id: string;
        name: string;
        domain: string | null;
    } | null;
    conversations: Conversation[];
    messages: Message[];
};

export default function AdminChatIndex({
    selectedTenant,
    conversations,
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
        if (!selectedTenant) {
            return;
        }

        const echo = getEcho();

        if (!echo) {
            return;
        }

        const channelName = `school-chat.${selectedTenant.id}`;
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
    }, [selectedTenant?.id]);

    return (
        <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
            <section className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                    School Conversations
                </div>
                <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                    Support chat
                </h1>

                <div className="mt-5 space-y-3">
                    {conversations.map((conversation) => (
                        <button
                            key={conversation.tenant_id}
                            type="button"
                            onClick={() =>
                                router.get('/admin/chat', {
                                    tenant: conversation.tenant_id,
                                })
                            }
                            className={`w-full rounded-[18px] border px-4 py-4 text-left ${
                                selectedTenant?.id === conversation.tenant_id
                                    ? 'border-sky-400 bg-sky-50 text-sky-900'
                                    : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 text-[var(--dashboard-heading)]'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <div className="text-sm font-semibold">
                                        {conversation.tenant_name}
                                    </div>
                                    <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                        {conversation.tenant_domain ?? 'No domain'}
                                    </div>
                                </div>
                                {conversation.unread_count > 0 ? (
                                    <div className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                                        {conversation.unread_count}
                                    </div>
                                ) : null}
                            </div>
                            <div className="mt-3 text-xs text-[var(--dashboard-muted)]">
                                {conversation.last_message ?? 'No messages yet.'}
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            <section className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                {selectedTenant ? (
                    <>
                        <div className="border-b border-[var(--dashboard-line)] pb-4">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                Active school
                            </div>
                            <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                                {selectedTenant.name}
                            </h2>
                            <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                {selectedTenant.domain ?? 'No domain assigned'}
                            </div>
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
                                form.post(`/admin/chat/${selectedTenant.id}/messages`, {
                                    preserveScroll: true,
                                    onSuccess: () => form.reset(),
                                });
                            }}
                        >
                            <textarea
                                value={form.data.body}
                                onChange={(event) =>
                                    form.setData('body', event.target.value)
                                }
                                rows={4}
                                placeholder="Write a message to this school"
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
                    </>
                ) : (
                    <div className="flex min-h-[360px] items-center justify-center text-sm text-[var(--dashboard-muted)]">
                        No school is available for chat yet.
                    </div>
                )}
            </section>
        </div>
    );
}

function MessageBubble({ message }: { message: Message }) {
    const isSuperadmin = message.sender_type === 'superadmin';

    return (
        <div className={`flex ${isSuperadmin ? 'justify-end' : 'justify-start'}`}>
            <div
                className={`max-w-2xl rounded-[18px] px-4 py-3 ${
                    isSuperadmin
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

AdminChatIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="School Chat">{page}</AdminLayout>
);
