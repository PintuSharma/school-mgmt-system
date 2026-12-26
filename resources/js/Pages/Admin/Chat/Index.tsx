import {
    Building2,
    Check,
    CheckCheck,
    Globe2,
    Loader2,
    Mail,
    MessageSquare,
    SendHorizontal,
    Sparkles,
} from 'lucide-react';
import React from 'react';
import { DashboardSection, MetricCard } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import type { DataTableColumn } from '@/Components/DataTable';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import AdminLayout from '@/Layouts/AdminLayout';
import { getEcho } from '@/lib/echo';

type SchoolChatRow = {
    id: string;
    tenant_id: string;
    tenant_name: string;
    tenant_domain: string | null;
    plan: string | null;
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

type ActiveTenant = {
    id: string;
    name: string;
    domain: string | null;
};

type Props = {
    stats: {
        total_schools: number;
        open_threads: number;
        unread_messages: number;
    };
    initialTenant: ActiveTenant | null;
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

function getCsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }

    const meta = document.querySelector<HTMLMetaElement>(
        'meta[name="csrf-token"]',
    );

    if (meta?.content) {
        return meta.content;
    }

    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : '';
}

export default function AdminChatIndex({ stats, initialTenant }: Props) {
    const [chatOpen, setChatOpen] = React.useState(Boolean(initialTenant));
    const [activeTenant, setActiveTenant] = React.useState<ActiveTenant | null>(
        initialTenant,
    );
    const [messages, setMessages] = React.useState<Message[]>([]);
    const [loadingMessages, setLoadingMessages] = React.useState(false);
    const [body, setBody] = React.useState('');
    const [sending, setSending] = React.useState(false);
    const [sendError, setSendError] = React.useState<string | null>(null);
    const [reloadKey, setReloadKey] = React.useState(0);
    const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

    const openChatForTenant = React.useCallback(
        async (tenant: ActiveTenant) => {
            setActiveTenant(tenant);
            setChatOpen(true);
            setLoadingMessages(true);
            setSendError(null);
            setMessages([]);

            try {
                const response = await fetch(
                    `/admin/chat/${tenant.id}/messages`,
                    {
                        headers: {
                            Accept: 'application/json',
                            'X-Requested-With': 'XMLHttpRequest',
                        },
                    },
                );

                if (response.ok) {
                    const payload = (await response.json()) as {
                        tenant?: ActiveTenant;
                        messages?: Message[];
                    };

                    if (payload.tenant) {
                        setActiveTenant(payload.tenant);
                    }

                    setMessages(payload.messages ?? []);
                    setReloadKey((k) => k + 1);
                }
            } finally {
                setLoadingMessages(false);
            }
        },
        [],
    );

    React.useEffect(() => {
        if (!initialTenant) {
            return;
        }

        let cancelled = false;
        void fetch(`/admin/chat/${initialTenant.id}/messages`, {
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((payload: { messages?: Message[] } | null) => {
                if (!cancelled && payload?.messages) {
                    setMessages(payload.messages);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [initialTenant]);

    React.useEffect(() => {
        if (chatOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, chatOpen]);

    React.useEffect(() => {
        if (!chatOpen || !activeTenant) {
            return;
        }

        const echo = getEcho();

        if (!echo) {
            return;
        }

        const tenantId = activeTenant.id;
        const channelName = `school-chat.${tenantId}`;
        const channel = echo.private(channelName);

        channel.listen(
            '.school.chat.message.sent',
            (event: { message: Message }) => {
                setMessages((current) => {
                    if (current.some((m) => m.id === event.message.id)) {
                        return current;
                    }

                    return [...current, event.message];
                });
                setReloadKey((k) => k + 1);
            },
        );

        return () => {
            echo.leaveChannel(`private-${channelName}`);
        };
    }, [chatOpen, activeTenant]);

    const sendMessage = async () => {
        if (!activeTenant || !body.trim() || sending) {
            return;
        }

        setSending(true);
        setSendError(null);

        try {
            const response = await fetch(
                `/admin/chat/${activeTenant.id}/messages`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': getCsrfToken(),
                        'X-XSRF-TOKEN': getCsrfToken(),
                    },
                    body: JSON.stringify({ body: body.trim() }),
                },
            );

            if (!response.ok) {
                const err = (await response.json().catch(() => ({}))) as {
                    message?: string;
                };
                setSendError(err.message ?? 'Unable to send message.');

                return;
            }

            const payload = (await response.json()) as { message?: Message };

            if (payload.message) {
                const created = payload.message;
                setMessages((current) =>
                    current.some((m) => m.id === created.id)
                        ? current
                        : [...current, created],
                );
            }

            setBody('');
            setReloadKey((k) => k + 1);
        } finally {
            setSending(false);
        }
    };

    const columns: DataTableColumn<SchoolChatRow>[] = [
        {
            label: 'School',
            key: 'name',
            render: (row) => (
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white shadow-sm">
                        {initials(row.tenant_name) || 'SC'}
                    </div>
                    <div className="min-w-0">
                        <div className="truncate font-semibold text-[var(--dashboard-heading)]">
                            {row.tenant_name}
                        </div>
                        {row.plan ? (
                            <span className="mt-0.5 inline-flex rounded-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-2 py-0.5 text-[10px] font-semibold text-[var(--dashboard-muted)]">
                                {row.plan}
                            </span>
                        ) : null}
                    </div>
                </div>
            ),
        },
        {
            label: 'Domain',
            key: 'tenant_domain',
            render: (row) => (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 dark:text-violet-400">
                    <Globe2 className="size-3.5 shrink-0" />
                    {row.tenant_domain ?? 'No domain'}
                </span>
            ),
        },
        {
            label: 'Last Message',
            key: 'last_message',
            orderable: false,
            searchable: false,
            render: (row) => (
                <div className="max-w-xs">
                    <div className="truncate text-xs text-[var(--dashboard-heading)]">
                        {row.last_message ?? 'No messages yet.'}
                    </div>
                    {row.last_message_at ? (
                        <div className="mt-0.5 text-[11px] text-[var(--dashboard-muted)]">
                            {formatTime(row.last_message_at)}
                        </div>
                    ) : null}
                </div>
            ),
        },
        {
            label: 'Unread',
            key: 'unread_count',
            orderable: false,
            searchable: false,
            render: (row) =>
                row.unread_count > 0 ? (
                    <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                        {row.unread_count}
                    </span>
                ) : (
                    <span className="text-xs text-[var(--dashboard-muted)]">
                        0
                    </span>
                ),
        },
        {
            label: 'Action',
            key: 'actions',
            orderable: false,
            searchable: false,
            render: (row) => (
                <button
                    type="button"
                    onClick={() =>
                        void openChatForTenant({
                            id: row.tenant_id,
                            name: row.tenant_name,
                            domain: row.tenant_domain,
                        })
                    }
                    className="inline-flex items-center gap-1.5 !rounded-full bg-[var(--dashboard-button)] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[var(--dashboard-button-foreground)] shadow-sm transition hover:opacity-95"
                >
                    <MessageSquare className="size-3.5" />
                    Start Chat
                </button>
            ),
        },
    ];

    return (
        <div className="space-y-6 lg:space-y-7">
            <div className="grid gap-4 sm:grid-cols-3">
                <MetricCard
                    label="Total Schools"
                    value={stats.total_schools}
                    helper="All provisioned schools available for support chat"
                    accent="from-violet-600 to-indigo-600"
                    icon={Building2}
                />
                <MetricCard
                    label="Active Chat Threads"
                    value={stats.open_threads}
                    helper="Schools with an active support thread"
                    accent="from-sky-500 to-blue-600"
                    icon={MessageSquare}
                />
                <MetricCard
                    label="Unread Messages"
                    value={stats.unread_messages}
                    helper="Incoming school messages awaiting reply"
                    accent="from-rose-500 to-pink-600"
                    icon={Mail}
                />
            </div>

            <DashboardSection
                title="School Support Directory"
                subtitle="Search any school and click Start Chat to open the live support chat window."
            >
                <DataTable
                    columns={columns}
                    ajaxUrl={
                        typeof window !== 'undefined'
                            ? window.location.pathname
                            : '/admin/chat'
                    }
                    defaultOrder={{ key: 'name', dir: 'asc' }}
                    defaultPageLength={10}
                    reloadKey={reloadKey}
                />
            </DashboardSection>

            {/* Chat Window Modal */}
            <Dialog open={chatOpen} onOpenChange={setChatOpen}>
                <DialogContent className="flex h-[82vh] max-h-[760px] flex-col gap-0 overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-0 sm:max-w-2xl">
                    {/* Header */}
                    <div className="flex items-center justify-between gap-3 border-b border-[var(--dashboard-line)] bg-[var(--dashboard-button)] px-6 py-4 pr-12 text-[var(--dashboard-button-foreground)]">
                        <div className="flex min-w-0 items-center gap-3.5">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/15 text-xs font-bold backdrop-blur">
                                {activeTenant
                                    ? initials(activeTenant.name) || 'SC'
                                    : 'SC'}
                            </div>
                            <div className="min-w-0">
                                <DialogTitle className="truncate text-base font-bold text-[var(--dashboard-button-foreground)]">
                                    {activeTenant?.name ?? 'School Support'}
                                </DialogTitle>
                                <DialogDescription className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[var(--dashboard-button-foreground)]/80">
                                    <Globe2 className="size-3.5 shrink-0" />
                                    {activeTenant?.domain ??
                                        'No domain assigned'}
                                </DialogDescription>
                            </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--dashboard-button-foreground)]">
                            <Sparkles className="size-3" />
                            Live Sync
                        </span>
                    </div>

                    {/* Message Thread */}
                    <div className="flex-1 space-y-4 overflow-y-auto bg-[var(--dashboard-chip)]/25 p-5">
                        {loadingMessages ? (
                            <div className="flex h-full items-center justify-center gap-2 text-sm text-[var(--dashboard-muted)]">
                                <Loader2 className="size-4 animate-spin text-violet-600" />
                                Loading conversation...
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="flex h-full flex-col items-center justify-center text-center">
                                <div className="flex size-14 items-center justify-center rounded-2xl border border-[var(--dashboard-line)] bg-white text-violet-600 shadow-sm dark:bg-white/5 dark:text-violet-400">
                                    <MessageSquare className="size-6" />
                                </div>
                                <div className="mt-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Start chatting with {activeTenant?.name}
                                </div>
                                <div className="mt-1 max-w-xs text-xs text-[var(--dashboard-muted)]">
                                    Messages sent here are delivered immediately
                                    to the school&apos;s support chat.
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
                        className="border-t border-[var(--dashboard-line)] bg-white p-4 dark:bg-slate-950"
                        onSubmit={(event) => {
                            event.preventDefault();
                            void sendMessage();
                        }}
                    >
                        <div className="flex items-end gap-3">
                            <div className="flex-1">
                                <textarea
                                    value={body}
                                    onChange={(event) =>
                                        setBody(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                        if (
                                            event.key === 'Enter' &&
                                            !event.shiftKey
                                        ) {
                                            event.preventDefault();
                                            void sendMessage();
                                        }
                                    }}
                                    rows={2}
                                    placeholder={`Message ${activeTenant?.name ?? 'school'}... (Enter to send)`}
                                    className="block w-full resize-none rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-2.5 text-sm text-[var(--dashboard-heading)] transition outline-none placeholder:text-[var(--dashboard-muted)] focus:border-violet-500 focus:bg-white dark:bg-white/5"
                                />
                                {sendError ? (
                                    <div className="mt-1 text-xs text-rose-600">
                                        {sendError}
                                    </div>
                                ) : null}
                            </div>
                            <button
                                type="submit"
                                disabled={sending || !body.trim()}
                                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <SendHorizontal className="size-4" />
                                {sending ? 'Sending...' : 'Send'}
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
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
                className={`max-w-[82%] rounded-2xl px-4 py-3 shadow-sm ${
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
