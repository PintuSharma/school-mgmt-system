<?php

namespace App\Mail;

use App\Models\Central\SchoolWebsiteRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SchoolWebsiteApprovedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public SchoolWebsiteRequest $websiteRequest,
        public string $websiteUrl,
        public string $loginUrl,
        public string $adminEmail,
        public string $adminPassword,
        public string $manualUrl,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Your School Website Is Live — '.$this->websiteRequest->school_name,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.school-website-approved',
        );
    }
}
