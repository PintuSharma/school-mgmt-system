<style>
    /* Maroon Crest design */
    .maroon-crest { background: linear-gradient(180deg, #fffafb 0%, #fef1f3 100%); }
    .maroon-crest .top-band { background: linear-gradient(120deg, #7f1d1d 0%, #be123c 56%, #fff0f4 57%, #fff0f4 100%); }
    .maroon-crest .identity-title, .maroon-crest .signature-label { color: #c81e1e; }
</style>
<div class="back-shell">
    <div class="back-accent-top"></div>
    <div class="back-accent-bottom"></div>

    <div class="back-header">
        <table class="back-brand-table" cellspacing="0" cellpadding="0">
            <tr>
                <td width="24%">
                    @if($card['school_logo_path'])
                        <img class="back-logo" src="{{ $card['school_logo_path'] }}" alt="School Logo">
                    @endif
                </td>
                <td width="76%">
                    <div class="back-brand-title">{{ $card['school_name'] }}</div>
                    @if($card['school_address'])
                        <div class="back-brand-subtitle">{{ $card['school_address'] }}</div>
                    @endif
                </td>
            </tr>
        </table>
    </div>

    <table class="back-meta-table" cellspacing="0" cellpadding="0">
        <tr>
            <td class="back-meta-label">{{ $card['labels']['issue_date'] }}</td>
            <td class="back-meta-value">{{ $card['issue_date'] }}</td>
        </tr>
        <tr>
            <td class="back-meta-label">{{ $card['labels']['expiry_date'] }}</td>
            <td class="back-meta-value">{{ $card['expiry_date'] }}</td>
        </tr>
    </table>

    <div class="back-terms-wrap">
        <div class="back-terms-title">{{ $card['labels']['terms_conditions'] }}</div>
        <div class="back-terms-list">
            @foreach($card['terms'] as $term)
                <div class="back-term-item">
                    <span class="back-term-dot"></span>
                    <span class="back-term-text">{{ $term }}</span>
                </div>
            @endforeach
        </div>
    </div>

    <div class="back-signature-area">
        <div class="back-signature-box">
            @if($card['principal_signature_path'])
                <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature">
            @endif
        </div>
        <div class="back-signature-line"></div>
        <div class="back-signature-label">{{ $card['labels']['authorised_signature'] }}</div>
        @if($card['principal_name'])
            <div class="back-signature-name">{{ $card['principal_name'] }}</div>
        @endif
    </div>
</div>
