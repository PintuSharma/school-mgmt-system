<style>
    /* Classic Wave design */
    .card.classic-wave { border: none; border-radius: 0; background: linear-gradient(180deg, #ffffff 0%, #f5faff 100%); }
    .classic-wave .top-band { background: linear-gradient(140deg, #1187da 0%, #1f66d6 55%, #ffffff 56%, #ffffff 100%); }
    .classic-wave .identity-title, .classic-wave .signature-label { color: #1559bd; }
</style>
<div class="cw-front-shell">
    <div class="cw-front-card">
        <div class="cw-front-header">
            <div class="cw-front-crest">
                @if($card['school_logo_path'])
                    <img src="{{ $card['school_logo_path'] }}" alt="School Logo" style="height: 100%; width: 100%; object-fit: contain;">
                @else
                    *
                @endif
            </div>
            <div class="cw-front-title">{{ $card['school_name'] }}</div>
        </div>

        <div class="cw-front-stripe"></div>

        <table class="cw-front-meta" cellspacing="0" cellpadding="0">
            <tr>
                <td class="cw-front-meta-item">
                    <span class="cw-front-meta-label">{{ $card['labels']['session'] }}</span>
                    <span class="cw-front-meta-sep">:</span>
                    <span class="cw-front-meta-value">{{ $card['session'] ?? $card['academic_session'] }}</span>
                </td>
                <td class="cw-front-meta-item">
                    <span class="cw-front-meta-label">{{ $card['labels']['class_name'] }}</span>
                    <span class="cw-front-meta-sep">:</span>
                    <span class="cw-front-meta-value">{{ $card['class_name'] ?? '-' }}</span>
                </td>
            </tr>
        </table>

        <div class="cw-front-photo">
            @if($card['student_photo_path'])
                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}">
            @else
                <span class="cw-front-photo-placeholder">{{ $card['labels']['photo'] }}</span>
            @endif
        </div>

        <table class="cw-front-table" cellspacing="0" cellpadding="0">
            <tr>
                <td class="cw-front-key">{{ $card['labels']['name'] }}</td>
                <td class="cw-front-sep">:</td>
                <td class="cw-front-value">{{ $card['name'] }}</td>
            </tr>
            @if($card['father_name'])
                <tr>
                    <td class="cw-front-key">{{ $card['labels']['father_name'] }}</td>
                    <td class="cw-front-sep">:</td>
                    <td class="cw-front-value">{{ $card['father_name'] }}</td>
                </tr>
            @endif
            @if($card['mother_name'])
                <tr>
                    <td class="cw-front-key">{{ $card['labels']['mother_name'] }}</td>
                    <td class="cw-front-sep">:</td>
                    <td class="cw-front-value">{{ $card['mother_name'] }}</td>
                </tr>
            @endif
            @if($card['date_of_birth'])
                <tr>
                    <td class="cw-front-key">{{ $card['labels']['date_of_birth'] }}</td>
                    <td class="cw-front-sep">:</td>
                    <td class="cw-front-value">{{ $card['date_of_birth'] }}</td>
                </tr>
            @endif
            <tr>
                <td class="cw-front-key">{{ $card['labels']['student_nic_code'] }}</td>
                <td class="cw-front-sep">:</td>
                <td class="cw-front-value">{{ $card['student_nic_code'] }}</td>
            </tr>
            @if($card['apaar_id'])
                <tr>
                    <td class="cw-front-key">{{ $card['labels']['apaar_id'] }}</td>
                    <td class="cw-front-sep">:</td>
                    <td class="cw-front-value">{{ $card['apaar_id'] }}</td>
                </tr>
            @endif
            <tr>
                <td class="cw-front-key">{{ $card['labels']['sr_no'] }}</td>
                <td class="cw-front-sep">:</td>
                <td class="cw-front-value">{{ $card['admission_number'] ?? $card['roll_number'] ?? '-' }}</td>
            </tr>
            @if($card['address'])
                <tr>
                    <td class="cw-front-key">{{ $card['labels']['address'] }}</td>
                    <td class="cw-front-sep">:</td>
                    <td class="cw-front-value">{{ $card['address'] }}</td>
                </tr>
            @endif
        </table>

        <div class="cw-front-footer">
            <div class="cw-front-signature">
                <div class="cw-front-sign-image">
                    @if($card['principal_signature_path'])
                        <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature">
                    @endif
                </div>
                <div class="cw-front-sign-line"></div>
                <div class="cw-front-sign-label">{{ $card['labels']['principal'] }}</div>
            </div>
        </div>
    </div>
</div>
