<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Error {{ $status ?? 500 }}</title>
    <style>
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: linear-gradient(135deg, #5b6ee1 0%, #6d4fc2 100%);
            color: #111827;
        }
        .card {
            width: 100%;
            max-width: 720px;
            background: #ffffff;
            border-radius: 16px;
            padding: 32px 28px;
            box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
            text-align: center;
        }
        .title-row {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            font-size: 28px;
            font-weight: 800;
            color: #1f2937;
        }
        .badge {
            display: inline-block;
            margin-top: 8px;
            padding: 4px 12px;
            border-radius: 9999px;
            background: #f3f4f6;
            color: #4b5563;
            font-size: 12px;
            font-weight: 700;
        }
        .message {
            margin: 16px auto 0;
            max-width: 580px;
            font-size: 14px;
            line-height: 1.6;
            color: #4b5563;
            word-break: break-word;
        }
        .actions {
            margin-top: 24px;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 10px 18px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            text-decoration: none;
            border: none;
            cursor: pointer;
            transition: opacity 0.15s ease;
        }
        .btn:hover { opacity: 0.9; }
        .btn-primary { background: #1d74f5; color: #ffffff; }
        .btn-secondary { background: #6b7280; color: #ffffff; }
        .btn-dark { background: #111827; color: #ffffff; }
        .details {
            display: none;
            margin-top: 22px;
            text-align: left;
            background: #0f172a;
            color: #e2e8f0;
            border-radius: 12px;
            padding: 16px;
            font-size: 12px;
            line-height: 1.55;
            overflow-x: auto;
        }
        .details.open { display: block; }
        .details-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        }
        .details-meta {
            display: grid;
            gap: 4px;
            margin-bottom: 12px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 11.5px;
        }
        .details-meta span.label { color: #94a3b8; }
        pre.trace {
            margin: 0;
            white-space: pre-wrap;
            word-break: break-word;
            max-height: 320px;
            overflow-y: auto;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 11px;
            color: #cbd5e1;
        }
        .copy-btn {
            background: rgba(255, 255, 255, 0.12);
            color: #f8fafc;
            border: 1px solid rgba(255, 255, 255, 0.18);
            border-radius: 6px;
            padding: 4px 10px;
            font-size: 11px;
            font-weight: 600;
            cursor: pointer;
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="title-row">
            <span>&#9888;&#65039;</span>
            <span>Error</span>
        </div>
        <div>
            <span class="badge">HTTP {{ $status ?? 500 }}</span>
        </div>
        <p class="message">{{ $message }}</p>

        <div class="actions">
            <button type="button" class="btn btn-primary" onclick="window.history.back()">
                &larr; Go Back
            </button>
            <a href="{{ url('/') }}" class="btn btn-secondary">
                &#127968; Go to Home
            </a>
            @if (!empty($showDetails))
                <button type="button" id="toggle-error-btn" class="btn btn-dark" onclick="toggleErrorDetails()">
                    See Complete Error
                </button>
            @endif
        </div>

        @if (!empty($showDetails))
            <div id="complete-error-box" class="details">
                <div class="details-header">
                    <strong>Complete Error Details</strong>
                    <button type="button" class="copy-btn" onclick="copyCompleteError()">Copy Error</button>
                </div>
                <div class="details-meta" id="error-meta-text">
                    <div><span class="label">Exception:</span> {{ $exceptionClass ?? 'Unknown' }}</div>
                    <div><span class="label">Status:</span> {{ $status ?? 500 }}</div>
                    <div><span class="label">Host:</span> {{ $host ?? '' }}</div>
                    <div><span class="label">URL:</span> {{ $url ?? '' }}</div>
                    <div><span class="label">Location:</span> {{ $file ?? '' }}:{{ $line ?? '' }}</div>
                    <div><span class="label">Message:</span> {{ $message ?? '' }}</div>
                </div>
                <pre class="trace" id="error-trace-text">{{ $trace ?? '' }}</pre>
            </div>
        @endif
    </div>

    <script>
        function toggleErrorDetails() {
            var box = document.getElementById('complete-error-box');
            var btn = document.getElementById('toggle-error-btn');
            if (!box || !btn) return;
            var isOpen = box.classList.toggle('open');
            btn.textContent = isOpen ? 'Hide Complete Error' : 'See Complete Error';
        }

        function copyCompleteError() {
            var meta = document.getElementById('error-meta-text');
            var trace = document.getElementById('error-trace-text');
            var text = (meta ? meta.innerText : '') + '\n\nStack Trace:\n' + (trace ? trace.innerText : '');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text);
            }
        }
    </script>
</body>
</html>
