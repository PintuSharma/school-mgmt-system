<?php

namespace App\Mail;

use App\Models\Central\SchoolWebsiteRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SchoolWebsiteRequestReceivedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public SchoolWebsiteRequest $websiteRequest,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'We Received Your School Website Request — '.$this->websiteRequest->school_name,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.school-website-request-received',
        );
    }
}
