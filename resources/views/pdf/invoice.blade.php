<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <title>Invoice - {{ $tenant->name }}</title>
    <style>
        /* DejaVu Sans is built-in to DomPDF and supports the Taka symbol */
        body {
            font-family: 'DejaVu Sans', sans-serif;
            color: #333;
            line-height: 1.4;
            margin: 0;
            padding: 0;
            font-size: 12px;
        }

        .container {
            padding: 30px;
        }

        .header {
            border-bottom: 2px solid #6366f1;
            padding-bottom: 15px;
            margin-bottom: 25px;
        }

        .header table {
            width: 100%;
            border-collapse: collapse;
        }

        .logo {
            font-size: 20px;
            font-weight: bold;
            color: #6366f1;
        }

        .invoice-title {
            font-size: 28px;
            color: #1e293b;
            text-align: right;
            font-weight: bold;
        }

        .info-section {
            margin-bottom: 30px;
        }

        .info-section table {
            width: 100%;
            border-collapse: collapse;
        }

        .info-col {
            width: 50%;
            vertical-align: top;
        }

        .label {
            font-size: 9px;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 3px;
            font-weight: bold;
        }

        .value {
            font-size: 13px;
            font-weight: bold;
            color: #1e293b;
        }

        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 25px;
        }

        .items-table th {
            background: #f8fafc;
            border-bottom: 1px solid #e2e8f0;
            padding: 10px;
            text-align: left;
            font-size: 10px;
            color: #64748b;
            text-transform: uppercase;
        }

        .items-table td {
            padding: 10px;
            border-bottom: 1px solid #f1f5f9;
            font-size: 11px;
        }

        .items-table .amount {
            text-align: right;
            font-weight: bold;
        }

        .summary-container {
            width: 100%;
            margin-top: 10px;
        }

        .summary-table {
            width: 280px;
            margin-left: auto;
            border-collapse: collapse;
        }

        .summary-table td {
            padding: 6px 0;
            border-bottom: 1px solid #f1f5f9;
            font-size: 12px;
        }

        .summary-table .summary-label {
            color: #64748b;
            text-align: left;
        }

        .summary-table .summary-value {
            font-weight: bold;
            color: #1e293b;
            text-align: right;
        }

        .total-box {
            background: #6366f1;
            color: #ffffff;
            margin-top: 10px;
            border-radius: 4px;
        }

        .total-box td {
            padding: 12px;
            border-bottom: none;
            color: #ffffff;
        }

        .total-box .summary-label {
            color: #ffffff;
            font-weight: bold;
            font-size: 13px;
        }

        .total-box .summary-value {
            color: #ffffff;
            font-size: 16px;
            font-weight: bold;
        }

        .footer {
            margin-top: 50px;
            text-align: center;
            color: #94a3b8;
            font-size: 10px;
            border-top: 1px solid #f1f5f9;
            padding-top: 15px;
        }

        .status-badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 15px;
            font-size: 9px;
            font-weight: bold;
            text-transform: uppercase;
        }

        .status-paid {
            background: #dcfce7;
            color: #15803d;
        }

        .status-unpaid {
            background: #fee2e2;
            color: #b91c1c;
        }

        .status-partial {
            background: #fef3c7;
            color: #92400e;
        }

        .text-red {
            color: #b91c1c;
        }

        .text-emerald {
            color: #059669;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <table>
                <tr>
                    <td>
                        <div class="logo">RENT MANAGE PRO</div>
                        <div style="font-size: 11px; color: #64748b;">Premium Property Management Services</div>
                    </td>
                    <td class="invoice-title">STATEMENT</td>
                </tr>
            </table>
        </div>

        <div class="info-section">
            <table>
                <tr>
                    <td class="info-col">
                        <div class="label">Bill To</div>
                        <div class="value">{{ $tenant->name }}</div>
                        <div style="font-size: 11px; color: #475569; margin-top: 4px;">
                            {{ $tenant->unit->name }} · {{ $tenant->building->name }}<br>
                            Phone: {{ $tenant->phone1 }}
                        </div>
                    </td>
                    <td class="info-col" style="text-align: right;">
                        <div class="label">Generation Date</div>
                        <div class="value">{{ now()->format('d M, Y') }}</div>
                        <div style="margin-top: 12px;">
                            <div class="label">Financial Status</div>
                            <span class="status-badge status-{{ $status }}">
                                {{ $status }}
                            </span>
                        </div>
                    </td>
                </tr>
            </table>
        </div>

        <table class="items-table">
            <thead>
                <tr>
                    <th style="width: 40%;">Description</th>
                    <th style="text-align: right;">Billing Month</th>
                    <th style="text-align: right;">Amount</th>
                    <th style="text-align: right;">Paid</th>
                    <th style="text-align: right;">Due</th>
                </tr>
            </thead>
            <tbody>
                @foreach($invoices as $inv)
                    <tr>
                        <td style="font-weight: bold;">Rent & Utilities</td>
                        <td style="text-align: right; color: #64748b;">
                            {{ \Carbon\Carbon::parse($inv->month)->format('M Y') }}
                        </td>
                        <td class="amount">&#2547;{{ number_format($inv->total_amount, 2) }}</td>
                        <td class="amount text-emerald">&#2547;{{ number_format($inv->paid, 2) }}</td>
                        <td class="amount @if($inv->due > 0) text-red @endif">&#2547;{{ number_format($inv->due, 2) }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <div class="summary-container">
            <table class="summary-table">
                <tr>
                    <td class="summary-label">Total Invoiced (Rent)</td>
                    <td class="summary-value">&#2547;{{ number_format($total_invoiced, 2) }}</td>
                </tr>
                <tr>
                    <td class="summary-label">Total Collected</td>
                    <td class="summary-value">&#2547;{{ number_format($total_paid, 2) }}</td>
                </tr>
                <tr class="total-box">
                    <td class="summary-label">TOTAL OUTSTANDING</td>
                    <td class="summary-value">&#2547;{{ number_format($total_due, 2) }}</td>
                </tr>
            </table>
        </div>

        <div class="footer">
            <p>Thank you for being a valued tenant. Please ensure timely payments to maintain your status.</p>
            <p style="margin-top: 4px;">This is an automated system-generated statement. No physical signature required.
            </p>
        </div>
    </div>
</body>

</html>