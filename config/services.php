<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'razorpay' => [
        'key_id' => env('RAZORPAY_KEY_ID'),
        'key_secret' => env('RAZORPAY_KEY_SECRET'),
    ],

    'openai' => [
        'api_key' => env('OPENAI_API_KEY'),
        'model' => env('OPENAI_MODEL', 'gpt-4.1-mini'),
    ],

    'godaddy' => [
        'base_url' => env('GODADDY_BASE_URL', 'https://api.godaddy.com'),
        'key' => env('GODADDY_API_KEY'),
        'secret' => env('GODADDY_API_SECRET'),
        'shopper_id' => env('GODADDY_SHOPPER_ID'),
        'timeout' => env('GODADDY_TIMEOUT', 10),
        'purchase_url_template' => env(
            'GODADDY_PURCHASE_URL_TEMPLATE',
            'https://www.godaddy.com/domainsearch/find?domainToCheck=:domain',
        ),
        'renew_url_template' => env('GODADDY_RENEW_URL_TEMPLATE'),
    ],

    'dictionary_api' => [
        'base_url' => env('DICTIONARY_API_BASE_URL', 'https://api.dictionaryapi.dev'),
        'timeout' => env('DICTIONARY_API_TIMEOUT', 10),
    ],

    'mymemory' => [
        'base_url' => env('MYMEMORY_BASE_URL', 'https://api.mymemory.translated.net'),
        'timeout' => env('MYMEMORY_TIMEOUT', 10),
        'contact_email' => env('MYMEMORY_CONTACT_EMAIL'),
    ],

];
