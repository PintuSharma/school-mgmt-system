<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your School Website Is Live</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8f7fb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #12101a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8f7fb; padding: 32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 620px; background-color: #ffffff; border: 1px solid #e6e2ee; border-radius: 16px; overflow: hidden;">
                    <tr>
                        <td style="padding: 28px 32px 20px; border-bottom: 1px solid #ece9f4;">
                            <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #059669;">
                                Website Live &amp; Provisioned
                            </p>
                            <h1 style="margin: 0; font-size: 22px; line-height: 1.3; font-weight: 700; color: #12101a;">
                                Your School Website Is Live — {{ $websiteRequest->school_name }}
                            </h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 24px 32px;">
                            <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #2b2738;">
                                Hello {{ $websiteRequest->requester_name }},
                            </p>
                            <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #2b2738;">
                                Great news! Your school website and admin portal for <strong>{{ $websiteRequest->school_name }}</strong> are now live. Please check your site and sign in using the administrator credentials below.
                            </p>

                            <p style="margin: 0 0 24px;">
                                <a href="{{ $websiteUrl }}" style="display: inline-block; background-color: #12101a; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 700; padding: 12px 24px; border-radius: 999px;">
                                    Visit Live Website &rarr;
                                </a>
                            </p>

                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 0 0 20px; background-color: #faf9fc; border: 1px solid #ece9f4; border-radius: 12px;">
                                <tr>
                                    <td style="padding: 18px 20px;">
                                        <p style="margin: 0 0 10px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #6e00b3;">
                                            Admin Portal Credentials
                                        </p>
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="5" style="font-size: 14px; color: #12101a;">
                                            <tr>
                                                <td style="color: #6b657c; width: 145px;">Website URL:</td>
                                                <td style="font-weight: 600;">
                                                    <a href="{{ $websiteUrl }}" style="color: #6e00b3; text-decoration: none;">{{ $websiteUrl }}</a>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="color: #6b657c;">Admin Login URL:</td>
                                                <td style="font-weight: 600;">
                                                    <a href="{{ $loginUrl }}" style="color: #6e00b3; text-decoration: none;">{{ $loginUrl }}</a>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="color: #6b657c;">Admin Email:</td>
                                                <td style="font-weight: 600;">{{ $adminEmail }}</td>
                                            </tr>
                                            <tr>
                                                <td style="color: #6b657c;">Password:</td>
                                                <td style="font-weight: 700; font-family: monospace; font-size: 14px;">{{ $adminPassword }}</td>
                                            </tr>
                                        </table>
                                        <p style="margin: 12px 0 0; font-size: 12px; color: #6b657c;">
                                            For security, please change your password right after your first sign-in.
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 0 0 16px; background-color: #f6f1fc; border: 1px solid #e3dcf2; border-radius: 12px;">
                                <tr>
                                    <td style="padding: 18px 20px;">
                                        <p style="margin: 0 0 6px; font-size: 13px; font-weight: 700; color: #12101a;">
                                            New to the School Admin Portal?
                                        </p>
                                        <p style="margin: 0 0 14px; font-size: 13px; line-height: 1.5; color: #4b455b;">
                                            Read our step-by-step Admin User Manual &amp; Study Guide to learn how to customize your website, manage students &amp; ID cards, collect fees, build timetables, and publish exam results.
                                        </p>
                                        <a href="{{ $manualUrl }}" style="display: inline-block; background-color: #6e00b3; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 999px;">
                                            Open Admin User Manual &rarr;
                                        </a>
                                    </td>
                                </tr>
                            </table>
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
