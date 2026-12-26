import { router, useForm } from '@inertiajs/react';
import {
    Building2,
    Check,
    CheckCheck,
    Globe2,
    MessageSquare,
    Search,
    SendHorizontal,
    Sparkles,
} from 'lucide-react';
import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { getEcho } from '@/lib/echo';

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

function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function formatTime(value: string | null) {
    if (!value) {
        return '';
    }

    const parsed = new Date(value.replace(' ', 'T'));

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function AdminChatIndex({
    selectedTenant,
    conversations,
    messages: initialMessages,
}: Props) {
    const [liveMessages, setLiveMessages] = React.useState<{
        tenantId: string | null;
        items: Message[];
    }>({ tenantId: null, items: [] });
    const [search, setSearch] = React.useState('');
    const [onlyUnread, setOnlyUnread] = React.useState(false);
    const messagesEndRef = React.useRef<HTMLDivElement | null>(null);
    const form = useForm({
        body: '',
    });

    const messages = React.useMemo(() => {
        const extra =
            liveMessages.tenantId === (selectedTenant?.id ?? null)
                ? liveMessages.items
                : [];

        if (extra.length === 0) {
            return initialMessages;
        }

        const seen = new Set(initialMessages.map((m) => m.id));

        return [...initialMessages, ...extra.filter((m) => !seen.has(m.id))];
    }, [initialMessages, liveMessages, selectedTenant?.id]);

    React.useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, selectedTenant?.id]);

    React.useEffect(() => {
        if (!selectedTenant) {
            return;
        }

        const echo = getEcho();

        if (!echo) {
            return;
        }

        const tenantId = selectedTenant.id;
        const channelName = `school-chat.${tenantId}`;
        const channel = echo.private(channelName);

        channel.listen(
            '.school.chat.message.sent',
            (event: { message: Message }) => {
                setLiveMessages((current) => {
                    const base =
                        current.tenantId === tenantId ? current.items : [];

                    if (base.some((m) => m.id === event.message.id)) {
                        return current;
                    }

                    return {
                        tenantId,
                        items: [...base, event.message],
                    };
                });
            },
        );

        return () => {
            echo.leaveChannel(`private-${channelName}`);
        };
    }, [selectedTenant]);

    const totalUnread = React.useMemo(
        () =>
            conversations.reduce(
                (sum, item) => sum + (item.unread_count || 0),
                0,
            ),
        [conversations],
    );

    const filteredConversations = React.useMemo(() => {
        const query = search.trim().toLowerCase();

        return conversations.filter((conversation) => {
            if (onlyUnread && conversation.unread_count === 0) {
                return false;
            }

            if (!query) {
                return true;
            }

            return (
                conversation.tenant_name.toLowerCase().includes(query) ||
                (conversation.tenant_domain ?? '')
                    .toLowerCase()
                    .includes(query) ||
                (conversation.last_message ?? '').toLowerCase().includes(query)
            );
        });
    }, [conversations, search, onlyUnread]);

    const sendMessage = () => {
        if (!selectedTenant || !form.data.body.trim() || form.processing) {
            return;
        }

        form.post(`/admin/chat/${selectedTenant.id}/messages`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <div className="dashboard-3d-card overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-white/90 shadow-[0_24px_60px_rgba(15,23,42,0.08)] dark:bg-slate-950/80">
            <div className="grid xl:h-[calc(100vh-12.5rem)] xl:min-h-[600px] xl:grid-cols-[360px_minmax(0,1fr)]">
                {/* Left Pane: School Conversations */}
                <aside className="flex flex-col border-b border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/30 xl:border-r xl:border-b-0">
                    <div className="border-b border-[var(--dashboard-line)] p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] text-violet-600 uppercase dark:text-violet-400">
                                    <Sparkles className="size-3.5" />
                                    School Support
                                </div>
                                <h1 className="mt-1 text-xl font-bold tracking-tight text-[var(--dashboard-heading)]">
                                    Conversations
                                </h1>
                            </div>
                            <span className="rounded-full border border-[var(--dashboard-line)] bg-white px-3 py-1 text-xs font-semibold text-[var(--dashboard-heading)] dark:bg-white/5">
                                {totalUnread > 0
                                    ? `${totalUnread} unread`
                                    : `${conversations.length} schools`}
                            </span>
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--dashboard-muted)]" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search school or domain..."
                                    className="w-full rounded-xl border border-[var(--dashboard-line)] bg-white py-2 pr-3 pl-9 text-xs text-[var(--dashboard-heading)] transition outline-none focus:border-violet-500 dark:bg-white/5"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => setOnlyUnread((prev) => !prev)}
                                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                                    onlyUnread
                                        ? 'border-violet-500 bg-violet-600 text-white shadow-sm'
                                        : 'border-[var(--dashboard-line)] bg-white text-[var(--dashboard-muted)] hover:text-[var(--dashboard-heading)] dark:bg-white/5'
                                }`}
                            >
                                Unread
                            </button>
                        </div>
                    </div>

                    <div className="max-h-[380px] flex-1 space-y-1.5 overflow-y-auto p-3 xl:max-h-none">
                        {filteredConversations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--dashboard-line)] px-4 py-12 text-center">
                                <MessageSquare className="size-7 text-[var(--dashboard-muted)] opacity-60" />
                                <div className="mt-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    No conversations found
                                </div>
                                <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                    Try clearing your search or unread filter.
                                </div>
                            </div>
                        ) : (
                            filteredConversations.map((conversation) => {
                                const isSelected =
                                    selectedTenant?.id ===
                                    conversation.tenant_id;

                                return (
                                    <button
                                        key={conversation.tenant_id}
                                        type="button"
                                        onClick={() =>
                                            router.get(
                                                '/admin/chat',
                                                {
                                                    tenant: conversation.tenant_id,
                                                },
                                                { preserveScroll: true },
                                            )
                                        }
                                        className={`group w-full rounded-2xl border p-3.5 text-left transition ${
                                            isSelected
                                                ? 'border-violet-500/40 bg-[linear-gradient(135deg,rgba(109,40,217,0.12),rgba(79,70,229,0.08))] shadow-sm'
                                                : 'border-transparent bg-transparent hover:border-[var(--dashboard-line)] hover:bg-white/80 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div
                                                className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                                                    isSelected
                                                        ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm'
                                                        : 'border border-[var(--dashboard-line)] bg-white text-[var(--dashboard-heading)] dark:bg-white/10'
                                                }`}
                                            >
                                                {initials(
                                                    conversation.tenant_name,
                                                ) || 'SC'}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                                        {
                                                            conversation.tenant_name
                                                        }
                                                    </div>
                                                    {conversation.unread_count >
                                                    0 ? (
                                                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                                            {
                                                                conversation.unread_count
                                                            }
                                                        </span>
                                                    ) : conversation.last_message_at ? (
                                                        <span className="shrink-0 text-[10px] text-[var(--dashboard-muted)]">
                                                            {formatTime(
                                                                conversation.last_message_at,
                                                            )}
                                                        </span>
                                                    ) : null}
                                                </div>
                                                <div className="mt-0.5 truncate text-[11px] font-medium text-violet-600 dark:text-violet-400">
                                                    {conversation.tenant_domain ??
                                                        'No domain'}
                                                </div>
                                                <div className="mt-1.5 truncate text-xs text-[var(--dashboard-muted)]">
                                                    {conversation.last_message ??
                                                        'No messages yet.'}
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </aside>

                {/* Right Pane: Active Thread */}
                <section className="flex min-h-[500px] flex-col bg-white/60 dark:bg-transparent">
                    {selectedTenant ? (
                        <>
                            {/* Thread Header */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dashboard-line)] bg-white/90 px-6 py-4 backdrop-blur dark:bg-slate-950/60">
                                <div className="flex items-center gap-3.5">
                                    <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-500 text-sm font-bold text-white shadow-sm">
                                        {initials(selectedTenant.name) || 'SC'}
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-[var(--dashboard-heading)]">
                                            {selectedTenant.name}
                                        </h2>
                                        <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--dashboard-muted)]">
                                            <Globe2 className="size-3.5 text-violet-500" />
                                            <span>
                                                {selectedTenant.domain ??
                                                    'No domain assigned'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                                        <span className="size-1.5 rounded-full bg-emerald-500" />
                                        Live Sync
                                    </span>
                                    <span className="rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-1 text-[11px] font-semibold text-[var(--dashboard-muted)]">
                                        {messages.length} message
                                        {messages.length === 1 ? '' : 's'}
                                    </span>
                                </div>
                            </div>

                            {/* Messages Thread */}
                            <div className="flex-1 space-y-4 overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.04),transparent_60%)] p-6">
                                {messages.length === 0 ? (
                                    <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                                        <div className="flex size-14 items-center justify-center rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-violet-600 dark:text-violet-400">
                                            <Building2 className="size-6" />
                                        </div>
                                        <div className="mt-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                                            Start a conversation with{' '}
                                            {selectedTenant.name}
                                        </div>
                                        <div className="mt-1 max-w-sm text-xs text-[var(--dashboard-muted)]">
                                            Messages sent here appear in the
                                            school&apos;s tenant admin support
                                            chat in real time.
                                        </div>
                                    </div>
                                ) : (
                                    messages.map((message) => (
                                        <MessageBubble
                                            key={message.id}
                                            message={message}
                                        />
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Composer */}
                            <form
                                className="border-t border-[var(--dashboard-line)] bg-white/95 p-4 backdrop-blur dark:bg-slate-950/70"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    sendMessage();
                                }}
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                    <div className="flex-1">
                                        <textarea
                                            value={form.data.body}
                                            onChange={(event) =>
                                                form.setData(
                                                    'body',
                                                    event.target.value,
                                                )
                                            }
                                            onKeyDown={(event) => {
                                                if (
                                                    event.key === 'Enter' &&
                                                    !event.shiftKey
                                                ) {
                                                    event.preventDefault();
                                                    sendMessage();
                                                }
                                            }}
                                            rows={2}
                                            placeholder={`Reply to ${selectedTenant.name}... (Press Enter to send, Shift+Enter for new line)`}
                                            className="block w-full resize-none rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-3 text-sm text-[var(--dashboard-heading)] transition outline-none placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:bg-white dark:bg-white/5"
                                        />
                                        {form.errors.body ? (
                                            <div className="mt-1 text-xs text-rose-600">
                                                {form.errors.body}
                                            </div>
                                        ) : null}
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={
                                            form.processing ||
                                            !form.data.body.trim()
                                        }
                                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <SendHorizontal className="size-4" />
                                        {form.processing
                                            ? 'Sending...'
                                            : 'Send'}
                                    </button>
                                </div>
                            </form>
                        </>
                    ) : (
                        <div className="flex min-h-[420px] flex-1 flex-col items-center justify-center p-8 text-center">
                            <div className="flex size-16 items-center justify-center rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-violet-600 dark:text-violet-400">
                                <MessageSquare className="size-7" />
                            </div>
                            <div className="mt-4 text-base font-semibold text-[var(--dashboard-heading)]">
                                No school selected
                            </div>
                            <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                Choose a school from the left sidebar to view
                                and reply to messages.
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

function MessageBubble({ message }: { message: Message }) {
    const isSuperadmin = message.sender_type === 'superadmin';

    return (
        <div
            className={`flex ${isSuperadmin ? 'justify-end' : 'justify-start'}`}
        >
            <div
                className={`max-w-xl rounded-2xl px-4 py-3 shadow-sm ${
                    isSuperadmin
                        ? 'rounded-br-md bg-gradient-to-br from-violet-600 to-indigo-600 text-white'
                        : 'rounded-bl-md border border-[var(--dashboard-line)] bg-white text-[var(--dashboard-heading)] dark:bg-white/10'
                }`}
            >
                <div className="flex items-center justify-between gap-4 text-[11px] font-semibold tracking-wide opacity-80">
                    <span>{message.sender_name}</span>
                    <span>{formatTime(message.created_at) || 'Now'}</span>
                </div>
                <div className="mt-1.5 text-sm leading-6 whitespace-pre-wrap">
                    {message.body}
                </div>
                {isSuperadmin ? (
                    <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] opacity-80">
                        {message.read_at ? (
                            <>
                                <CheckCheck className="size-3.5" />
                                <span>Read</span>
                            </>
                        ) : (
                            <>
                                <Check className="size-3.5" />
                                <span>Sent</span>
                            </>
                        )}
                    </div>
                ) : null}
            </div>
        </div>
    );
}

AdminChatIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="School Chat">{page}</AdminLayout>
);
