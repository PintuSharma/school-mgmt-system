<style>
    /* Classic Wave design */
    .card.classic-wave { border: none; border-radius: 0; background: linear-gradient(180deg, #ffffff 0%, #f5faff 100%); }
    .classic-wave .top-band { background: linear-gradient(140deg, #1187da 0%, #1f66d6 55%, #ffffff 56%, #ffffff 100%); }
    .classic-wave .identity-title, .classic-wave .signature-label { color: #1559bd; }
</style>
<div class="top-band"></div>

<div class="header-wrap">
    <table class="header-table" cellspacing="0" cellpadding="0">
        <tr>
            <td class="logo-cell">
                @if($card['school_logo_path'])
                    <img class="logo" src="{{ $card['school_logo_path'] }}" alt="School Logo">
                @endif
            </td>
            <td class="identity-cell">
                <div class="identity-title">{{ $card['labels']['identity_card'] }}</div>
            </td>
        </tr>
    </table>

    <div class="school-name">{{ $card['school_name'] }}</div>
    <div class="school-meta">
        {{ $card['school_address'] }}
        @if($card['school_contact'])
            <br>Tel. : {{ $card['school_contact'] }}
        @endif
    </div>
</div>

<div class="content">
    <table class="content-table" cellspacing="0" cellpadding="0">
        <tr>
            <td class="photo-cell">
                <div class="photo-box">
                    @if($card['student_photo_path'])
                        <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}">
                    @else
                        <div class="photo-placeholder">{{ $card['labels']['photo'] }}</div>
                    @endif
                </div>
            </td>
            <td class="details-cell">
                <div class="details">
                    <div class="detail-line"><span class="detail-label">{{ $card['labels']['name'] }} :</span> <span class="detail-value">{{ $card['name'] }}</span></div>
                    @if($card['father_name'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['father_name'] }} :</span> <span class="detail-value">{{ $card['father_name'] }}</span></div>
                    @endif
                    @if($card['mother_name'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['mother_name'] }} :</span> <span class="detail-value">{{ $card['mother_name'] }}</span></div>
                    @endif
                    @if($card['class_name'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['class_name'] }} :</span> <span class="detail-value">{{ $card['class_name'] }}</span></div>
                    @endif
                    @if($card['roll_number'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['roll_number'] }} :</span> <span class="detail-value">{{ $card['roll_number'] }}</span></div>
                    @endif
                    @if($card['session'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['session'] }} :</span> <span class="detail-value">{{ $card['session'] }}</span></div>
                    @endif
                    @if($card['date_of_birth'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['date_of_birth'] }} :</span> <span class="detail-value">{{ $card['date_of_birth'] }}</span></div>
                    @endif
                    @if($card['gender'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['gender'] }} :</span> <span class="detail-value">{{ $card['gender'] }}</span></div>
                    @endif
                    @if($card['admission_number'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['admission_number'] }} :</span> <span class="detail-value">{{ $card['admission_number'] }}</span></div>
                    @endif
                    <div class="detail-line"><span class="detail-label">{{ $card['labels']['student_nic_code'] }} :</span> <span class="detail-value">{{ $card['student_nic_code'] }}</span></div>
                    @if($card['apaar_id'])
                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['apaar_id'] }} :</span> <span class="detail-value">{{ $card['apaar_id'] }}</span></div>
                    @endif

                    @if($card['address'] || $card['contact_number'])
                        <div class="address-box">
                            @if($card['address'])
                                <div class="detail-line"><span class="detail-label">{{ $card['labels']['address'] }} :</span> <span class="detail-value">{{ $card['address'] }}</span></div>
                            @endif
                            @if($card['contact_number'])
                                <div class="detail-line"><span class="detail-label">{{ $card['labels']['contact_number'] }} :</span> <span class="detail-value">{{ $card['contact_number'] }}</span></div>
                            @endif
                        </div>
                    @endif
                </div>
            </td>
        </tr>
    </table>
</div>

<div class="footer-zone">
    <table class="footer-table" cellspacing="0" cellpadding="0">
        <tr>
            <td width="25%">
                <div class="qr-box">
                    <img src="{{ $card['qr_code'] }}" alt="QR Code">
                    <div class="qr-note">{{ $card['labels']['scan_qr'] }}</div>
                </div>
            </td>
            <td width="75%">
                <div class="signature-wrap">
                    <div class="signature-box">
                        @if($card['principal_signature_path'])
                            <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature">
                        @endif
                    </div>
                    <div class="signature-label">{{ $card['labels']['principal'] }}</div>
                    @if($card['principal_name'])
                        <div class="principal-name">{{ $card['principal_name'] }}</div>
                    @endif
                </div>
            </td>
        </tr>
    </table>
</div>
