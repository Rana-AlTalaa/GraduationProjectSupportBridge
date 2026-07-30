<?php

namespace App\Mail;

use App\Models\SupportRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SupportRequestReplyMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public readonly SupportRequest $supportRequest, public readonly string $reply) {}
    public function envelope(): Envelope { return new Envelope(subject: 'رد فريق الدعم الفني - جسر الدعم'); }
    public function content(): Content { return new Content(view: 'emails.support-request-reply'); }
}
