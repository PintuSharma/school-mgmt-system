<div class="cw-back-shell">
    <div class="cw-back-card">
        <div class="cw-back-rule"></div>
        <div class="cw-back-bottom-rule"></div>

        <div class="cw-back-title">{{ $card['school_name'] }}</div>
        <div class="cw-back-title-rule"></div>

        <div class="cw-back-qr">
            <img src="{{ $card['qr_code'] }}" alt="QR Code">
        </div>

        <div class="cw-back-note">{{ $card['labels']['student_details_verification'] }}</div>

        <div class="cw-back-section">
            <div class="cw-back-section-title">{{ $card['labels']['school_address_label'] }}:</div>
            <div class="cw-back-section-body">{{ $card['school_address'] }}</div>
        </div>

        <div class="cw-back-section">
            <div class="cw-back-validity">
                <div class="cw-back-validity-row">{{ $card['labels']['valid_from'] }}: {{ $card['issue_date'] }}</div>
                <div class="cw-back-validity-row">{{ $card['labels']['valid_till'] }}: {{ $card['expiry_date'] }}</div>
            </div>
        </div>

        <div class="cw-back-sign">
            <div class="cw-back-sign-image">
                @if($card['principal_signature_path'])
                    <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature">
                @endif
            </div>
            <div class="cw-back-sign-line"></div>
            <div class="cw-back-sign-script">{{ $card['labels']['principal'] }}</div>
            <div class="cw-back-sign-role">{{ $card['labels']['principal'] }}</div>
        </div>
    </div>
</div>
