<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AccountStatusChangedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly string $userName,
        public readonly string $entityLabel,
        public readonly string $statusLabel,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'تحديث حالة حسابك - جسر الدعم');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.account-status-changed');
    }
}