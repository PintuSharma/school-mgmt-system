<?php

namespace App\Services\Payments;

use App\Models\Central\PaymentTransaction;
use Illuminate\Http\Client\Factory as HttpFactory;
use Illuminate\Support\Arr;
use RuntimeException;

class RazorpayGateway
{
    public function __construct(protected HttpFactory $http)
    {
    }

    public function configured(): bool
    {
        return filled(config('services.razorpay.key_id'))
            && filled(config('services.razorpay.key_secret'));
    }

    /**
     * @return array<string, mixed>
     */
    public function createOrder(PaymentTransaction $transaction): array
    {
        $response = $this->client()->post('/orders', [
            'amount' => $this->amountInSubunits($transaction->amount),
            'currency' => $transaction->currency,
            'receipt' => $transaction->uuid,
            'notes' => [
                'transaction_uuid' => $transaction->uuid,
                'purpose_type' => $transaction->purpose_type,
                'purpose_reference' => $transaction->purpose_reference,
            ],
        ]);

        if ($response->failed()) {
            throw new RuntimeException('Unable to create Razorpay order.');
        }

        return $response->json();
    }

    /**
     * @return array<string, mixed>
     */
    public function fetchOrderPayments(string $gatewayOrderId): array
    {
        $response = $this->client()->get('/orders/'.$gatewayOrderId.'/payments');

        if ($response->failed()) {
            throw new RuntimeException('Unable to verify Razorpay payment status.');
        }

        return $response->json();
    }

    /**
     * @return array<string, mixed>
     */
    public function refundPayment(string $paymentId, string $amount, ?string $reason = null): array
    {
        $response = $this->client()->post('/payments/'.$paymentId.'/refund', array_filter([
            'amount' => $this->amountInSubunits($amount),
            'notes' => array_filter([
                'reason' => $reason,
            ]),
        ], fn (mixed $value) => $value !== null));

        if ($response->failed()) {
            throw new RuntimeException($response->json('error.description') ?: 'Unable to create Razorpay refund.');
        }

        return $response->json();
    }

    /**
     * @param array<string, mixed> $payload
     */
    public function verifySignature(array $payload): bool
    {
        $orderId = (string) Arr::get($payload, 'razorpay_order_id');
        $paymentId = (string) Arr::get($payload, 'razorpay_payment_id');
        $signature = (string) Arr::get($payload, 'razorpay_signature');

        if (blank($orderId) || blank($paymentId) || blank($signature)) {
            return false;
        }

        $expected = hash_hmac(
            'sha256',
            $orderId.'|'.$paymentId,
            (string) config('services.razorpay.key_secret'),
        );

        return hash_equals($expected, $signature);
    }

    protected function client()
    {
        return $this->http
            ->baseUrl('https://api.razorpay.com/v1')
            ->acceptJson()
            ->withBasicAuth(
                (string) config('services.razorpay.key_id'),
                (string) config('services.razorpay.key_secret'),
            );
    }

    protected function amountInSubunits(string $amount): int
    {
        return (int) round(((float) $amount) * 100);
    }
}
