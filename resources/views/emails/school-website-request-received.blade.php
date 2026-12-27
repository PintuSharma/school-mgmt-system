<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>School Website Request Received</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8f7fb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #12101a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8f7fb; padding: 32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border: 1px solid #e6e2ee; border-radius: 16px; overflow: hidden;">
                    <tr>
                        <td style="padding: 28px 32px 20px; border-bottom: 1px solid #ece9f4;">
                            <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #6e00b3;">
                                Request #{{ $websiteRequest->id }} Received
                            </p>
                            <h1 style="margin: 0; font-size: 22px; line-height: 1.3; font-weight: 700; color: #12101a;">
                                We Will Set Up Your School Website Soon
                            </h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 24px 32px;">
                            <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #2b2738;">
                                Hello {{ $websiteRequest->requester_name }},
                            </p>
                            <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #2b2738;">
                                Thank you for submitting your school website request for <strong>{{ $websiteRequest->school_name }}</strong>.
                                We will set up your site shortly — please wait some time while our team reviews your details and prepares your portal.
                            </p>

                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 20px 0; background-color: #faf9fc; border: 1px solid #ece9f4; border-radius: 12px;">
                                <tr>
                                    <td style="padding: 16px 20px;">
                                        <p style="margin: 0 0 10px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #6b657c;">
                                            Request Summary
                                        </p>
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="4" style="font-size: 14px; color: #12101a;">
                                            <tr>
                                                <td style="color: #6b657c; width: 140px;">School Name:</td>
                                                <td style="font-weight: 600;">{{ $websiteRequest->school_name }}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #6b657c;">Domain:</td>
                                                <td style="font-weight: 600;">{{ $websiteRequest->desired_domain ?: 'To be configured' }}</td>
                                            </tr>
                                            @if($websiteRequest->plan)
                                                <tr>
                                                    <td style="color: #6b657c;">Plan:</td>
                                                    <td style="font-weight: 600;">{{ $websiteRequest->plan->name }}</td>
                                                </tr>
                                            @endif
                                            <tr>
                                                <td style="color: #6b657c;">Status:</td>
                                                <td style="font-weight: 600;">{{ str_replace('-', ' ', ucfirst($websiteRequest->status)) }}</td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #544e66;">
                                We will notify you once your website is ready. Thank you for your patience!
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 18px 32px; background-color: #faf9fc; border-top: 1px solid #ece9f4; font-size: 12px; color: #6b657c;">
                            &copy; {{ date('Y') }} {{ config('app.name') }}. All rights reserved.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
