<style>
    /* Studio Red Black design */
    .studio-red-black { background: #ffffff; }
    .studio-red-black .top-band { background: linear-gradient(90deg, #db1f26 0%, #ef2c2c 68%, #ffffff 68%, #ffffff 100%); }
    .studio-red-black .identity-title, .studio-red-black .signature-label { color: #db1f26; }
</style>
<div class="studio-shell landscape">
    <div class="studio-accent-top"></div>
    <div class="studio-accent-bottom"></div>

    <table class="studio-layout" cellspacing="0" cellpadding="0">
        <tr>
            <td class="studio-side-panel">
                <div class="studio-brand">
                    <table class="studio-brand-grid" cellspacing="0" cellpadding="0">
                        <tr>
                            <td width="30%">
                                @if($card['school_logo_path'])
                                    <img class="studio-brand-logo" src="{{ $card['school_logo_path'] }}" alt="School Logo">
                                @endif
                            </td>
                            <td width="70%">
                                <div class="studio-brand-tag">{{ $card['labels']['identity_card'] }}</div>
                            </td>
                        </tr>
                    </table>
                </div>
                <div class="studio-school-title">{{ $card['school_name'] }}</div>
                <div class="studio-school-subtitle">
                    {{ $card['school_address'] }}
                    @if($card['school_contact'])
                        <br>{{ $card['school_contact'] }}
                    @endif
                </div>
                <div class="studio-photo-stack">
                    <div class="studio-photo-frame">
                        @if($card['student_photo_path'])
                            <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}">
                        @else
                            <span class="studio-photo-placeholder">{{ $card['labels']['photo'] }}</span>
                        @endif
                    </div>
                    <div class="studio-student-name">{{ $card['name'] }}</div>
                    @if($card['class_name'])
                        <div class="studio-student-subtitle">{{ $card['class_name'] }}</div>
                    @endif
                </div>
            </td>
            <td class="studio-mid-panel">
                <div class="studio-id-badge">{{ $card['labels']['principal'] }}</div>
                <div class="studio-detail-section">
                    <table class="studio-detail-table" cellspacing="0" cellpadding="0">
                        @if($card['admission_number'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['admission_number'] }}</td><td class="studio-detail-value">{{ $card['admission_number'] }}</td></tr>
                        @endif
                        @if($card['roll_number'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['roll_number'] }}</td><td class="studio-detail-value">{{ $card['roll_number'] }}</td></tr>
                        @endif
                        @if($card['date_of_birth'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['date_of_birth'] }}</td><td class="studio-detail-value">{{ $card['date_of_birth'] }}</td></tr>
                        @endif
                        @if($card['gender'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['gender'] }}</td><td class="studio-detail-value">{{ $card['gender'] }}</td></tr>
                        @endif
                        <tr><td class="studio-detail-key">{{ $card['labels']['student_nic_code'] }}</td><td class="studio-detail-value">{{ $card['student_nic_code'] }}</td></tr>
                        @if($card['apaar_id'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['apaar_id'] }}</td><td class="studio-detail-value">{{ $card['apaar_id'] }}</td></tr>
                        @endif
                        @if($card['father_name'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['father_name'] }}</td><td class="studio-detail-value">{{ $card['father_name'] }}</td></tr>
                        @endif
                        @if($card['mother_name'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['mother_name'] }}</td><td class="studio-detail-value">{{ $card['mother_name'] }}</td></tr>
                        @endif
                        @if($card['session'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['session'] }}</td><td class="studio-detail-value">{{ $card['session'] }}</td></tr>
                        @endif
                        @if($card['contact_number'])
                            <tr><td class="studio-detail-key">{{ $card['labels']['contact_number'] }}</td><td class="studio-detail-value">{{ $card['contact_number'] }}</td></tr>
                        @endif
                    </table>
                </div>
            </td>
            <td class="studio-right-panel">
                <div class="studio-qr-box">
                    <img src="{{ $card['qr_code'] }}" alt="QR Code">
                    <div class="studio-qr-note">{{ $card['labels']['scan_qr'] }}</div>
                </div>
                <div class="studio-sign-area" style="margin-top: 2mm;">
                    <div class="studio-sign-box">
                        @if($card['principal_signature_path'])
                            <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature">
                        @endif
                    </div>
                    <div class="studio-sign-line"></div>
                    <div class="studio-sign-label">{{ $card['labels']['principal'] }}</div>
                    @if($card['principal_name'])
                        <div class="studio-sign-name">{{ $card['principal_name'] }}</div>
                    @endif
                </div>
            </td>
        </tr>
    </table>
</div>
